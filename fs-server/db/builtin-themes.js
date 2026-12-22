// Imports fs-themes/* as platform-owned versions. Runs with the migration owner, through the guard and the full lifecycle.
import fs from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { ROOT } from '../config.js';
import { loadGuards } from '../lib/guards.js';

export async function syncBuiltinThemes(config, { log = () => {}, dir = path.join(ROOT, 'fs-themes') } = {}) {
  const { readThemeDir, checkTheme } = await loadGuards();
  const names = (await fs.readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory() && d.name !== 'tests').map((d) => d.name).sort();
  const c = new pg.Client({ connectionString: config.adminDbUrl, application_name: 'fs-themes' }); await c.connect();
  const report = [];
  try {
    for (const id of names) {
      let files, r;
      try { files = readThemeDir(path.join(dir, id)); r = await checkTheme(files, { expectedId: id }); } catch (e) { r = { ok: false, errors: [{ code: e.code, message: e.message }] }; }
      if (!r.ok) {
        const why = r.errors.slice(0, 5).map((e) => `${e.file || ''} ${e.code} ${e.message}`).join(' | ');
        if (config.production) throw new Error(`theme ${id} was rejected by the guard: ${why}`);
        log(`theme ${id}: REJECTED by the guard: ${why}`); report.push({ id, ok: false }); continue;
      }
      const { version } = r.manifest;
      await c.query('BEGIN');
      try {
        await c.query("SELECT pg_advisory_xact_lock(hashtext('fs-theme-sync'))");
        await c.query('INSERT INTO theme_namespaces VALUES ($1, NULL) ON CONFLICT DO NOTHING', [id]);
        if ((await c.query('SELECT owner_store_id FROM theme_namespaces WHERE theme_id = $1', [id])).rows[0].owner_store_id) throw new Error('theme id already claimed by a store');
        const { rows: [cur] } = await c.query("SELECT * FROM theme_versions WHERE theme_id = $1 AND version = $2 AND status <> 'rejected'", [id, version]);
        if (cur?.hash === r.hash) { await c.query('COMMIT'); report.push({ id, version, ok: true }); continue; }
        const schemaFile = files.get(r.manifest.schema || 'theme.schema.json'); const schema = schemaFile ? JSON.parse(schemaFile.toString('utf8')) : {};
        if (cur) {
          if (config.production) throw new Error(`content of ${id}@${version} changed; published versions are immutable, bump the version`);
          // Development convenience only: replace the bytes of an unreleased version in place.
          await c.query("SET LOCAL session_replication_role = 'replica'");
          await c.query('UPDATE theme_versions SET hash=$2, manifest=$3, schema=$4, updated_at=now() WHERE id=$1', [cur.id, r.hash, r.manifest, schema]);
          await c.query('UPDATE theme_publications SET hash=$2 WHERE theme_version_id=$1', [cur.id, r.hash]);
          await c.query('DELETE FROM theme_version_files WHERE version_id=$1', [cur.id]);
          await c.query("SET LOCAL session_replication_role = 'origin'");
          for (const [p, buf] of files) await c.query('INSERT INTO theme_version_files VALUES ($1,$2,$3)', [cur.id, p, buf]);
        } else {
          const { rows: [t] } = await c.query("INSERT INTO theme_versions (theme_id, version, source, is_global, hash, manifest, schema, guard_report) VALUES ($1,$2,'builtin',true,$3,$4,$5,$6) RETURNING id", [id, version, r.hash, r.manifest, schema, { warnings: r.warnings || [] }]);
          for (const [p, buf] of files) await c.query('INSERT INTO theme_version_files VALUES ($1,$2,$3)', [t.id, p, buf]);
          let from = 'draft';
          for (const to of ['validated', 'preview', 'approved', 'published']) {
            await c.query('UPDATE theme_versions SET status = $2 WHERE id = $1', [t.id, to]);
            await c.query("INSERT INTO theme_transitions (version_id, from_status, to_status, note, hash) VALUES ($1,$2,$3,'builtin release',$4)", [t.id, from, to, r.hash]); from = to;
          }
        }
        await c.query('COMMIT'); log(`theme ${id}@${version} imported`); report.push({ id, version, ok: true });
      } catch (e) { await c.query('ROLLBACK'); if (config.production) throw e; log(`theme ${id}: ${e.message}`); report.push({ id, version, ok: false }); }
    }
  } finally { await c.end(); }
  return report;
}
