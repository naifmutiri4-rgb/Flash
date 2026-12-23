import fs from 'node:fs/promises';
import path from 'node:path';
import { ROOT, originFor, storeHost } from '../config.js';
import { ApiError, conflict, forbidden, invalid, notFound, unprocessable } from '../lib/errors.js';
import { check, paging, v } from '../lib/validate.js';
import { requestScope } from '../db/pool.js';
import { hashFiles, loadGuards } from '../lib/guards.js';
import { themeEvent } from './events.js';

const PREVIEW_TTL = 30 * 60 * 1000;
const engine = async () => {
  const [e, s] = await Promise.all([import('../../fs-custom/schema/engine.js'), import('../../fs-custom/schema/sections.js')]);
  return { ...e, sectionSchemas: s.sectionSchemas };
};
const baseSchema = async () => JSON.parse(await fs.readFile(path.join(ROOT, 'fs-themes/theme.schema.json'), 'utf8'));

const problems = (list) => Object.fromEntries((list || []).slice(0, 50).map((e, i) => [e.field || `error${i}`, e.message || e.code]));

export function createThemesService({ db, audit, config, vault, log }) {
  /** Read a package and prove its bytes still match the recorded hash. Every transition, publish and serve goes through here. */
  async function loadVerified(c, version) {
    const { rows } = await c.query('SELECT path, content FROM theme_version_files WHERE version_id = $1', [version.id]);
    const files = new Map(rows.map((r) => [r.path, r.content]));
    if (hashFiles(files) !== version.hash) {
      log.error('theme hash mismatch', { theme: version.theme_id, version: version.version });
      throw new ApiError(409, 'THEME_HASH_MISMATCH', 'The stored theme package does not match its recorded hash.');
    }
    return files;
  }
  const mergedSchema = async (version) => (await engine()).mergeSchema(await baseSchema(), version.schema || {});

  async function validate(version, settings, sections, { strict = true } = {}) {
    const e = await engine(); const schema = await mergedSchema(version);
    const s = e.validateSettings(schema, settings ?? {}), x = e.validateSections(schema, sections ?? []);
    if (strict && (!s.ok || !x.ok)) throw invalid({ ...problems(s.errors), ...problems(x.errors) });
    // Rich text stays exactly as typed: it is Markdown, and fs-custom/shared/rich-text.js escapes it when rendering.
    return { settings: s.values, sections: x.sections, warnings: [...(s.warnings || []), ...(x.warnings || [])] };
  }
  async function defaultsFor(version) {
    const e = await engine(); const schema = await mergedSchema(version);
    const x = await validate(version, e.defaults(schema), schema.sections?.default ?? [], { strict: false });
    return { settings: x.settings, sections: x.sections };
  }

  const copyOut = (r) => ({ id: r.id, name: r.name, themeId: r.theme_id, version: r.version, settings: r.settings, sections: r.sections, revision: r.revision, createdAt: r.created_at, updatedAt: r.updated_at,
    schedule: r.schedule_at ? { at: r.schedule_at, revertAt: r.schedule_revert } : null });
  const COPY = "SELECT c.*, s.at AS schedule_at, s.revert_at AS schedule_revert FROM theme_copies c LEFT JOIN theme_schedules s ON s.store_id = c.store_id AND s.copy_id = c.id AND s.status = 'pending'";
  const readCopy = async (c, id) => { const { rows: [r] } = await c.query(`${COPY} WHERE c.id = $1`, [id]); if (!r) throw notFound('Theme copy not found.'); return r; };
  const readVersion = async (c, id) => { const { rows: [r] } = await c.query('SELECT * FROM theme_versions WHERE id = $1', [id]); if (!r) throw notFound('Theme version not found.'); return r; };
  const findPublished = async (c, themeId, version) => (await c.query("SELECT * FROM theme_versions WHERE theme_id = $1 AND version = $2 AND status = 'published'", [themeId, version])).rows[0];
  const pubOut = (p, activeId) => ({ id: p.id, copyId: p.copy_id, name: p.copy_name, revision: p.copy_revision, themeId: p.theme_id, version: p.version, hash: p.hash, scheduled: p.scheduled,
    publishedAt: p.published_at, publishedBy: p.published_by_name || null, active: p.id === activeId });
  const versionOut = (r) => ({ id: r.id, themeId: r.theme_id, version: r.version, name: r.manifest.name, status: r.status, hash: r.hash, storeId: r.owner_store_id, isGlobal: r.is_global, uploadedBy: r.uploaded_by, approvedBy: r.approved_by,
    warnings: r.guard_report?.warnings || [], preview: r.manifest.preview || null, createdAt: r.created_at, updatedAt: r.updated_at });

  /** Lock order for everything that moves the active pointer: the store row first. */
  const lockStore = (c, storeId) => c.query('SELECT 1 FROM store_settings WHERE store_id = $1 FOR UPDATE', [storeId]);
  const activeId = async (c) => (await c.query('SELECT publication_id FROM theme_active')).rows[0]?.publication_id || null;
  const activate = (c, storeId, publicationId) => c.query('INSERT INTO theme_active (store_id, publication_id) VALUES ($1,$2) ON CONFLICT (store_id) DO UPDATE SET publication_id = EXCLUDED.publication_id, activated_at = now()', [storeId, publicationId]);

  async function publishCopy(c, storeId, copyId, { actorId = null, scheduled = false } = {}) {
    await lockStore(c, storeId);
    const copy = await readCopy(c, copyId);
    const version = await readVersion(c, copy.theme_version_id);
    if (version.status !== 'published') throw conflict('THEME_NOT_PUBLISHED', 'This theme version is not available for publishing.');
    await loadVerified(c, version);
    const clean = await validate(version, copy.settings, copy.sections);
    const { rows: [pub] } = await c.query(`INSERT INTO theme_publications (store_id, copy_id, copy_name, copy_revision, theme_version_id, theme_id, version, hash, settings, sections, published_by, scheduled)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [storeId, copy.id, copy.name, copy.revision, version.id, version.theme_id, version.version, version.hash, clean.settings, JSON.stringify(clean.sections), actorId, scheduled]);
    await activate(c, storeId, pub.id);
    await themeEvent(c, pub, 'theme.published', pub.id);
    return pub;
  }
  async function move(c, t, to, actor, note, self = false) {
    const { rows: [next] } = await c.query("UPDATE theme_versions SET status = $2, approved_by = CASE WHEN $2 = 'approved' THEN $3::uuid ELSE approved_by END, updated_at = now() WHERE id = $1 RETURNING *", [t.id, to, actor.id]);
    if (!next) throw forbidden();
    await c.query('INSERT INTO theme_transitions (version_id, from_status, to_status, actor_id, note, hash, self_approved) VALUES ($1,$2,$3,$4,$5,$6,$7)', [t.id, t.status, to, actor.id, note, t.hash, self]);
    return next;
  }
  const activeShape = (p, extra = {}) => ({ publicationId: p.id, themeId: p.theme_id, version: p.version, hash: p.hash, settings: p.settings, sections: p.sections, ...extra });

  return {
    // ------------------------------------------------------------ storefront reads
    getActive: (storeId) => db.withStore(storeId, async (c) => {
      // A version recalled by the platform stops being served; the newest still-valid publication takes over.
      const { rows: [p] } = await c.query(`SELECT p.* FROM theme_publications p JOIN theme_versions tv ON tv.id = p.theme_version_id AND tv.status = 'published' AND tv.hash = p.hash
        LEFT JOIN theme_active a ON a.store_id = p.store_id AND a.publication_id = p.id ORDER BY (a.publication_id IS NOT NULL) DESC, p.published_at DESC LIMIT 1`);
      if (p) return activeShape(p);
      // Nothing published: the theme this store started with (older stores: aurora, newer: pulse; see migration 008), then any platform theme.
      const { rows: [t] } = await c.query("SELECT * FROM theme_versions WHERE is_global AND status = 'published' ORDER BY (theme_id = (SELECT default_theme FROM store_settings)) DESC, (theme_id = 'lapis') DESC, created_at DESC LIMIT 1");
      return t ? { publicationId: `default-${t.id}`, themeId: t.theme_id, version: t.version, hash: t.hash, ...(await defaultsFor(t)) } : null;
    }),
    /** token -> { publicationId: 'preview-<cid>-<rev>', ... } or null. The host store must match the token's store. */
    async getPreview(token) {
      const p = vault.verify('preview', token);
      const scope = requestScope.getStore();
      if (!p || (scope?.storeId && scope.storeId !== p.s)) return null;
      return db.withStore(p.s, async (c) => {
        const { rows: [r] } = await c.query('SELECT c.*, v.hash FROM theme_copies c JOIN theme_versions v ON v.id = c.theme_version_id WHERE c.id = $1', [p.c]);
        return r ? activeShape({ ...r, id: `preview-${r.id}-${r.revision}` }, { preview: true, storeId: p.s, copyName: r.name, expiresAt: new Date(p.exp).toISOString() }) : null;
      });
    },
    /** Hash-verified package. Private packages resolve only for their own store. */
    async getFiles(themeId, version, { storeId = requestScope.getStore()?.storeId, userId = requestScope.getStore()?.userId } = {}) {
      const run = async (c) => {
        const { rows: [t] } = await c.query("SELECT * FROM theme_versions WHERE theme_id = $1 AND version = $2 AND status <> 'rejected'", [String(themeId), String(version)]);
        return t ? { hash: t.hash, files: await loadVerified(c, t) } : null;
      };
      return storeId ? db.withStore(storeId, run, { userId }) : db.withUser(userId || null, run);
    },
    async getSettingsFor(publicationId, storeId = requestScope.getStore()?.storeId) {
      if (!storeId) return null;
      const id = String(publicationId || '');
      const pv = /^preview-([0-9a-f-]{36})-(\d{1,9})$/.exec(id), df = /^default-([0-9a-f-]{36})$/.exec(id);
      return db.withStore(storeId, async (c) => {
        if (pv) {
          // The revision only makes the URL unique. A copy saved between the page and its stylesheet must still get styles: the latest ones, never cached.
          const { rows: [r] } = await c.query('SELECT * FROM theme_copies WHERE id = $1 AND preview_until > now()', [pv[1]]);
          return r ? { storeId, themeId: r.theme_id, version: r.version, settings: r.settings } : null;
        }
        if (df) {
          const { rows: [t] } = await c.query("SELECT * FROM theme_versions WHERE id = $1 AND is_global AND status = 'published'", [df[1]]);
          return t ? { storeId, themeId: t.theme_id, version: t.version, settings: (await defaultsFor(t)).settings } : null;
        }
        if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) return null;
        const { rows: [p] } = await c.query('SELECT * FROM theme_publications WHERE id = $1', [id]);
        return p ? { storeId, themeId: p.theme_id, version: p.version, settings: p.settings } : null;
      });
    },

    // ------------------------------------------------------------ merchant: market and copies
    market: (storeId) => db.withStore(storeId, async (c) => (await c.query("SELECT * FROM theme_versions WHERE status = 'published' ORDER BY is_global DESC, theme_id, created_at DESC")).rows
      .map((r) => ({ id: r.id, themeId: r.theme_id, version: r.version, name: r.manifest.name, description: r.manifest.description, author: r.manifest.author, pages: r.manifest.pages, supports: r.manifest.supports,
        isGlobal: r.is_global, hash: r.hash, preview: r.manifest.preview ? `/assets/theme/${r.theme_id}/${r.version}/files/${r.manifest.preview}` : null }))),
    listCopies: (storeId) => db.withStore(storeId, async (c) => {
      const active = await activeId(c);
      const live = active ? (await c.query('SELECT copy_id, copy_revision FROM theme_publications WHERE id = $1', [active])).rows[0] : null;
      return (await c.query(`${COPY} ORDER BY c.updated_at DESC`)).rows.map((r) => ({ ...copyOut(r), published: live?.copy_id === r.id, publishedRevision: live?.copy_id === r.id ? live.copy_revision : null }));
    }),
    getCopy: (storeId, id) => db.withStore(storeId, async (c) => copyOut(await readCopy(c, id))),
    async createCopy(storeId, body, actor) {
      const b = check({ name: v.str({ min: 1, max: 80 }), themeId: v.opt(v.str({ max: 40 })), version: v.opt(v.str({ max: 40 })), fromCopyId: v.opt(v.nullable(v.uuid())) }, body);
      return db.withStore(storeId, async (c) => {
        let version, clean;
        if (b.fromCopyId) {   // same theme, or switch theme while keeping every section (unsupported ones come back disabled)
          const from = await readCopy(c, b.fromCopyId);
          version = b.themeId ? await findPublished(c, b.themeId, b.version ?? from.version) : await readVersion(c, from.theme_version_id);
          if (!version) throw notFound('Theme not found.');
          clean = await validate(version, from.settings, from.sections, { strict: false });
        } else {
          version = b.themeId && b.version && await findPublished(c, b.themeId, b.version);
          if (!version) throw notFound('Theme not found.');
          clean = await defaultsFor(version);
        }
        if ((await c.query('SELECT count(*) AS n FROM theme_copies')).rows[0].n >= 50) throw unprocessable('TOO_MANY_COPIES', 'Delete an old copy first (limit 50).');
        const { rows: [r] } = await c.query('INSERT INTO theme_copies (store_id, name, theme_version_id, theme_id, version, settings, sections, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
          [storeId, b.name, version.id, version.theme_id, version.version, clean.settings, JSON.stringify(clean.sections), actor?.id || null]);
        await audit(c, actor, 'theme.copy.create', 'theme_copy', r.id, null, { name: b.name, themeId: r.theme_id, version: r.version });
        return copyOut(r);
      }, { userId: actor?.id });
    },
    async updateCopy(storeId, id, body, actor) {
      const b = check({ name: v.opt(v.str({ min: 1, max: 80 })), settings: v.opt(v.record({ maxKeys: 200, maxLen: 2000 })), sections: v.opt((x) => (Array.isArray(x) ? { value: x } : { error: 'must be a list' })), revision: v.int({ min: 1 }) }, body);
      return db.withStore(storeId, async (c) => {
        const { rows: [cur] } = await c.query('SELECT * FROM theme_copies WHERE id = $1 FOR UPDATE', [id]);
        if (!cur) throw notFound('Theme copy not found.');
        if (cur.revision !== b.revision) throw conflict('STALE_REVISION', 'This copy was changed elsewhere. Reload it before saving.', { revision: cur.revision });
        const clean = await validate(await readVersion(c, cur.theme_version_id), b.settings ?? cur.settings, b.sections ?? cur.sections);
        await c.query('UPDATE theme_copies SET name=$2, settings=$3, sections=$4, revision=revision+1, updated_at=now() WHERE id=$1', [id, b.name ?? cur.name, clean.settings, JSON.stringify(clean.sections)]);
        await audit(c, actor, 'theme.copy.update', 'theme_copy', id, { revision: cur.revision }, { revision: cur.revision + 1 });
        return { ...copyOut(await readCopy(c, id)), warnings: clean.warnings };
      }, { userId: actor?.id });
    },
    deleteCopy: (storeId, id, actor) => db.withStore(storeId, async (c) => {
      const copy = await readCopy(c, id);
      const { rowCount } = await c.query('SELECT 1 FROM theme_active a JOIN theme_publications p ON p.store_id = a.store_id AND p.id = a.publication_id WHERE p.copy_id = $1', [id]);
      if (rowCount) throw conflict('COPY_IS_LIVE', 'The published copy cannot be deleted.');
      await c.query('DELETE FROM theme_copies WHERE id = $1', [id]);
      await audit(c, actor, 'theme.copy.delete', 'theme_copy', id, { name: copy.name }, null);
    }, { userId: actor?.id }),
    copySchema: (storeId, id) => db.withStore(storeId, async (c) => mergedSchema(await readVersion(c, (await readCopy(c, id)).theme_version_id))),
    preview: (storeId, id, actor) => db.withStore(storeId, async (c) => {
      const copy = await readCopy(c, id);
      const { rows: [s] } = await c.query('SELECT slug FROM stores');
      const exp = Date.now() + PREVIEW_TTL;
      await c.query('UPDATE theme_copies SET preview_until = $2 WHERE id = $1', [id, new Date(exp)]);
      const token = vault.sign('preview', { s: storeId, c: copy.id, u: actor?.id, exp });
      return { url: `${originFor(config, storeHost(config, s.slug))}/?fs_preview=${token}`, token, expiresAt: new Date(exp).toISOString() };
    }, { userId: actor?.id }),
    /** Cheap signature check for the HTTP layer, which blocks mutations before any handler runs. */
    verifyPreviewToken: (token) => vault.verify('preview', token),

    // ------------------------------------------------------------ publish / schedule / rollback
    publish: (storeId, id, actor) => db.withStore(storeId, async (c) => {
      const before = await activeId(c);
      const pub = await publishCopy(c, storeId, id, { actorId: actor?.id });
      await audit(c, actor, 'theme.publish', 'theme_publication', pub.id, { publicationId: before }, { publicationId: pub.id, themeId: pub.theme_id, version: pub.version, hash: pub.hash });
      return pubOut(pub, pub.id);
    }, { userId: actor?.id }),
    async schedule(storeId, id, body, actor) {
      const b = check({ at: v.date(), revertAt: v.opt(v.nullable(v.date())) }, body);
      if (new Date(b.at) <= new Date()) throw invalid({ at: 'must be in the future' });
      if (b.revertAt && new Date(b.revertAt) <= new Date(b.at)) throw invalid({ revertAt: 'must be after the start' });
      return db.withStore(storeId, async (c) => {
        const copy = await readCopy(c, id);
        await validate(await readVersion(c, copy.theme_version_id), copy.settings, copy.sections);
        await c.query("UPDATE theme_schedules SET status = 'cancelled' WHERE copy_id = $1 AND status = 'pending'", [id]);
        const { rows: [s] } = await c.query('INSERT INTO theme_schedules (store_id, copy_id, at, revert_at, created_by) VALUES ($1,$2,$3,$4,$5) RETURNING *', [storeId, id, b.at, b.revertAt ?? null, actor?.id || null]);
        await audit(c, actor, 'theme.schedule', 'theme_copy', id, null, { at: b.at, revertAt: b.revertAt ?? null });
        return { id: s.id, copyId: id, at: s.at, revertAt: s.revert_at, status: s.status };
      }, { userId: actor?.id });
    },
    unschedule: (storeId, id, actor) => db.withStore(storeId, async (c) => {
      if (!(await c.query("UPDATE theme_schedules SET status = 'cancelled' WHERE copy_id = $1 AND status = 'pending'", [id])).rowCount) throw notFound('No pending schedule.');
      await audit(c, actor, 'theme.unschedule', 'theme_copy', id, null, null);
    }, { userId: actor?.id }),
    schedules: (storeId) => db.withStore(storeId, async (c) => (await c.query('SELECT s.*, c.name FROM theme_schedules s JOIN theme_copies c ON c.store_id = s.store_id AND c.id = s.copy_id ORDER BY s.at DESC LIMIT 50')).rows
      .map((s) => ({ id: s.id, copyId: s.copy_id, copyName: s.name, at: s.at, revertAt: s.revert_at, status: s.status, error: s.error }))),
    publications: (storeId) => db.withStore(storeId, async (c) => {
      const active = await activeId(c);
      return (await c.query('SELECT p.*, u.name AS published_by_name FROM theme_publications p LEFT JOIN users u ON u.id = p.published_by ORDER BY p.published_at DESC LIMIT 100')).rows.map((p) => pubOut(p, active));
    }),
    /** Moves the active pointer only. Copies, settings, orders, customers and subscriptions are never touched. */
    rollback: (storeId, pid, actor) => db.withStore(storeId, async (c) => {
      await lockStore(c, storeId);
      const { rows: [p] } = await c.query('SELECT * FROM theme_publications WHERE id = $1', [pid]);
      if (!p) throw notFound('Publication not found.');
      const version = await readVersion(c, p.theme_version_id);
      if (version.status !== 'published' || version.hash !== p.hash) throw conflict('THEME_NOT_PUBLISHED', 'That theme version was withdrawn and cannot be restored.');
      await loadVerified(c, version);
      const before = await activeId(c);
      await activate(c, storeId, pid);
      await themeEvent(c, p, 'theme.rolled_back', crypto.randomUUID());
      await audit(c, actor, 'theme.rollback', 'theme_publication', pid, { publicationId: before }, { publicationId: pid });
      return pubOut(p, pid);
    }, { userId: actor?.id }),

    // ------------------------------------------------------------ jobs
    async runSchedule(storeId, scheduleId) {
      try {
        return await db.withStore(storeId, async (c) => {
          const { rows: [s] } = await c.query("SELECT * FROM theme_schedules WHERE id = $1 AND status = 'pending' AND at <= now() FOR UPDATE SKIP LOCKED", [scheduleId]);
          if (!s) return false;
          await lockStore(c, storeId);
          const previous = await activeId(c);
          const pub = await publishCopy(c, storeId, s.copy_id, { actorId: s.created_by, scheduled: true });
          await c.query('UPDATE theme_schedules SET status = $2, publication_id = $3, previous_publication_id = $4 WHERE id = $1', [s.id, s.revert_at ? 'live' : 'done', pub.id, previous]);
          await audit(c, { id: s.created_by, name: 'scheduler' }, 'theme.publish.scheduled', 'theme_publication', pub.id, { publicationId: previous }, { publicationId: pub.id });
          return true;
        });
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;   // infrastructure trouble: stays pending; the job runner tries again after a growing delay
        const reason = `${e.code}: ${e.message}${e.fields ? ` ${JSON.stringify(e.fields)}` : ''}`.slice(0, 500);
        await db.withStore(storeId, async (c) => {
          const r = await c.query("UPDATE theme_schedules SET status = 'failed', error = $2 WHERE id = $1 AND status = 'pending'", [scheduleId, reason]);
          if (r.rowCount) await audit(c, { name: 'scheduler' }, 'theme.publish.failed', 'theme_schedule', scheduleId, null, { reason });
        });
        return false;
      }
    },
    runRevert: (storeId, scheduleId) => db.withStore(storeId, async (c) => {
      const { rows: [s] } = await c.query("SELECT * FROM theme_schedules WHERE id = $1 AND status = 'live' AND revert_at <= now() FOR UPDATE SKIP LOCKED", [scheduleId]);
      if (!s) return false;
      await lockStore(c, storeId);
      const current = await activeId(c);
      let status = 'done', error = null;
      if (current !== s.publication_id) error = 'A newer publication is active; nothing was reverted.';
      else if (!s.previous_publication_id) error = 'There was no earlier publication to restore.';
      else {
        const { rows: [ok] } = await c.query("SELECT v.*, p.scheduled FROM theme_publications p JOIN theme_versions v ON v.id = p.theme_version_id AND v.hash = p.hash AND v.status = 'published' WHERE p.id = $1", [s.previous_publication_id]);
        try { if (!ok) throw conflict('THEME_NOT_PUBLISHED'); await loadVerified(c, ok); await activate(c, storeId, s.previous_publication_id); await themeEvent(c, { ...ok, id: s.previous_publication_id, store_id: storeId }, 'theme.rolled_back', s.id); status = 'reverted'; }
        catch (e) { if (!(e instanceof ApiError)) throw e; status = 'failed'; error = `${e.code}: the earlier theme version is no longer valid.`; }
      }
      await c.query('UPDATE theme_schedules SET status = $2, error = $3 WHERE id = $1', [s.id, status, error]);
      await audit(c, { id: s.created_by, name: 'scheduler' }, `theme.revert.${status}`, 'theme_publication', s.previous_publication_id || '', { publicationId: current }, { publicationId: await activeId(c), note: error });
      return status === 'reverted';
    }),

    // ------------------------------------------------------------ uploaded packages and review
    async upload(storeId, zip, actor) {
      const { readThemeZip, checkTheme } = await loadGuards();
      let files, r;
      try { files = await readThemeZip(zip); r = await checkTheme(files); } catch (e) {
        if (e.name !== 'GuardError') throw e;
        r = { ok: false, errors: [{ code: e.code, message: e.message, file: e.file }], warnings: [] };
      }
      const schemaOf = () => { const f = files.get(r.manifest.schema || 'theme.schema.json'); return f ? JSON.parse(f.toString('utf8')) : {}; };
      if (r.ok) try { (await engine()).mergeSchema(await baseSchema(), schemaOf()); } catch (e) { r = { ...r, ok: false, errors: [{ code: 'THEME_SCHEMA_INVALID', message: e.message, file: r.manifest.schema }] }; }
      await db.withStore(storeId, (c) => c.query('INSERT INTO guard_log (store_id, actor_id, subject, ok, hash, errors, warnings) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [storeId, actor.id, r.manifest?.id ? `${r.manifest.id}@${r.manifest.version}`.slice(0, 200) : 'package', r.ok, r.hash || null, JSON.stringify((r.errors || []).slice(0, 100)), JSON.stringify((r.warnings || []).slice(0, 100))]), { userId: actor.id });
      if (!r.ok) throw new ApiError(422, 'THEME_REJECTED', 'The package did not pass the theme guard.', { fields: Object.fromEntries(r.errors.slice(0, 50).map((e, i) => [`${e.file || 'package'}${e.line ? `:${e.line}` : ''}#${i + 1}`, `${e.code}: ${e.message}`])) });
      return versionOut(await db.withStore(storeId, async (c) => {
        if (!(await c.query('SELECT fs_theme_claim($1) AS ok', [r.manifest.id])).rows[0].ok) throw conflict('THEME_ID_TAKEN', 'This theme id belongs to someone else. Choose another id in manifest.json.');
        const { rows: [t] } = await c.query(`INSERT INTO theme_versions (theme_id, version, source, owner_store_id, hash, manifest, schema, guard_report, uploaded_by)
          VALUES ($1,$2,'upload',$3,$4,$5,$6,$7,$8) RETURNING *`, [r.manifest.id, r.manifest.version, storeId, r.hash, r.manifest, schemaOf(), { warnings: r.warnings || [] }, actor.id]);
        for (const [p, buf] of files) await c.query('INSERT INTO theme_version_files VALUES ($1,$2,$3)', [t.id, p, buf]);
        await c.query("INSERT INTO theme_transitions (version_id, from_status, to_status, actor_id, note, hash) VALUES ($1,NULL,'draft',$2,'upload',$3)", [t.id, actor.id, t.hash]);
        await audit(c, actor, 'theme.package.upload', 'theme_version', t.id, null, { themeId: t.theme_id, version: t.version, hash: t.hash });
        return move(c, t, 'validated', actor, 'theme guard passed');
      }, { userId: actor.id }));
    },
    packages: (storeId) => db.withStore(storeId, async (c) => (await c.query('SELECT * FROM theme_versions WHERE owner_store_id = $1 ORDER BY created_at DESC', [storeId])).rows.map(versionOut)),
    reviews: (actor, query = {}) => db.withUser(actor.id, async (c) => {
      const { page, pageSize, offset } = paging(query, { size: 50 });
      const status = query.status ? String(query.status) : null;
      const where = "source = 'upload' AND ($1::text IS NULL OR status = $1)";
      const total = (await c.query(`SELECT count(*) AS n FROM theme_versions WHERE ${where}`, [status])).rows[0].n;
      const { rows } = await c.query(`SELECT * FROM theme_versions WHERE ${where} ORDER BY updated_at DESC LIMIT ${pageSize} OFFSET ${offset}`, [status]);
      const { rows: hist } = await c.query('SELECT * FROM theme_transitions WHERE version_id = ANY($1) ORDER BY id', [rows.map((r) => r.id)]);
      const stores = new Map((await c.query('SELECT id, name, slug FROM fs_platform_stores($1)', [actor.id])).rows.map((s) => [s.id, s]));
      return { items: rows.map((r) => ({ ...versionOut(r), store: stores.get(r.owner_store_id) || null,
        history: hist.filter((h) => h.version_id === r.id).map((h) => ({ from: h.from_status, to: h.to_status, note: h.note, actorId: h.actor_id, selfApproved: h.self_approved, at: h.at })) })), page, pageSize, total };
    }),
    /** Platform rights are proven twice: here and by the database trigger. Members act only inside their own stores (memberStoreIds). */
    async transition(versionId, body, actor, memberStoreIds = []) {
      const b = check({ to: v.oneOf(['validated', 'preview', 'approved', 'published', 'rejected', 'rolled-back']), note: v.opt(v.str({ max: 1000 }), ''), isGlobal: v.opt(v.bool()), confirmSelfApproval: v.opt(v.bool(), false) }, body);
      const platform = actor.platformRole === 'platform_owner';
      const run = async (c) => {
        const { rows: [t] } = await c.query("SELECT * FROM theme_versions WHERE id = $1 AND source = 'upload'", [versionId]);
        if (!t || !(platform || memberStoreIds.includes(t.owner_store_id))) return null;
        await c.query('SELECT 1 FROM theme_versions WHERE id = $1 FOR UPDATE', [versionId]);
        const { rows: [fresh] } = await c.query('SELECT * FROM theme_versions WHERE id = $1', [versionId]);
        const { rows: [rule] } = await c.query('SELECT * FROM theme_transition_rules WHERE from_status = $1 AND to_status = $2', [fresh.status, b.to]);
        if (['approved', 'published', 'rolled-back'].includes(b.to) && !platform) throw forbidden('FORBIDDEN', 'Only the platform owner can do this.');
        if (!rule) throw conflict('ILLEGAL_TRANSITION', `A theme cannot move from ${fresh.status} to ${b.to}.`);
        if (rule.platform_only && !platform) throw forbidden('FORBIDDEN', 'Only the platform owner can do this.');
        const self = ['approved', 'published'].includes(b.to) && fresh.uploaded_by === actor.id;
        if (self) {
          // A solo owner has nobody else to ask. Private mode allows it, but only as a deliberate, recorded act; the trigger checks the same.
          if (config.platformMode !== 'private') throw forbidden('SELF_APPROVAL', 'The uploader cannot approve or publish their own theme.');
          if (!b.confirmSelfApproval) throw forbidden('SELF_APPROVAL_CONFIRM', 'You uploaded this theme yourself. Confirm that you reviewed it.');
          if (!b.note.trim()) throw invalid({ note: 'required when approving your own theme' });
          await c.query("SELECT set_config('fs.confirm_self_approval', $1, true)", [fresh.id]);
        }
        await loadVerified(c, fresh);
        const next = await move(c, fresh, b.to, actor, b.note, self);
        next.self = self;
        if (platform && b.isGlobal !== undefined) next.is_global = (await c.query('UPDATE theme_versions SET is_global = $2 WHERE id = $1 RETURNING is_global', [t.id, b.isGlobal])).rows[0].is_global;
        return next;
      };
      let next = null;
      if (platform) next = await db.withUser(actor.id, run);
      else for (const s of memberStoreIds) { next = await db.withStore(s, run, { userId: actor.id }); if (next) break; }
      if (!next) throw notFound('Theme version not found.');
      await db.withStore(next.owner_store_id, (c) => audit(c, actor, next.self ? 'theme.transition.self_approved' : 'theme.transition', 'theme_version', next.id, null, { to: b.to, note: b.note, hash: next.hash, isGlobal: next.is_global, ...(next.self ? { selfApproved: true } : {}) }), { userId: actor.id });
      return versionOut(next);
    },
    async setGlobal(versionId, body, actor) {
      const b = check({ isGlobal: v.bool() }, body);
      const t = await db.withUser(actor.id, async (c) => (await c.query("UPDATE theme_versions SET is_global = $2, updated_at = now() WHERE id = $1 AND source = 'upload' RETURNING *", [versionId, b.isGlobal])).rows[0]);
      if (!t) throw notFound('Theme version not found.');
      await db.withStore(t.owner_store_id, (c) => audit(c, actor, 'theme.visibility', 'theme_version', t.id, null, b), { userId: actor.id });
      return versionOut(t);
    },
    guardLog(actor, query = {}, storeId = null) {
      const run = async (c) => {
        const { page, pageSize, offset } = paging(query, { size: 50 });
        const total = (await c.query('SELECT count(*) AS n FROM guard_log')).rows[0].n;
        return { items: (await c.query(`SELECT * FROM guard_log ORDER BY id DESC LIMIT ${pageSize} OFFSET ${offset}`)).rows.map((g) => ({ id: g.id, storeId: g.store_id, subject: g.subject, ok: g.ok, hash: g.hash, errors: g.errors, warnings: g.warnings, at: g.at })), page, pageSize, total };
      };
      return storeId ? db.withStore(storeId, run) : db.withUser(actor.id, run);
    },
  };
}
