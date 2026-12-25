import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { boot, buy } from './helpers.js';
import { makeZip, theme } from '../../fs-guards/tests/helpers.js';
let t, demo, m, owner, designer; const S = (p) => `/stores/${demo}/themes/${p}`;
before(async () => { t = await boot(); demo = t.demo.id; m = await t.admin().signIn('merchant@demo.test'); owner = await t.admin().signIn('owner@fs.test'); designer = await t.admin().signIn('designer@demo.test'); });
after(() => t?.close());
const pack = (id, over = {}, version = '1.0.0') => makeZip([...theme(over, { id, version })].map(([name, data]) => ({ name, data: Buffer.from(String(data).replaceAll('"nova"', `"${id}"`)) })));
const upload = (c, zip) => c.call('POST', S('packages'), undefined, { raw: zip });
const move = (c, id, to, extra = {}) => c.post(`/theme-reviews/${id}/transition`, { to, note: 'n', ...extra });
const copies = async () => (await m.get(S('copies'))).body.items;
const live = async () => (await t.sv.themes.getActive(demo));

test('copies: optimistic revision and validated settings', async () => {
  const c = (await m.post(S('copies'), { name: 'A', themeId: 'mono', version: '1.2.0' })).body; const u = S(`copies/${c.id}`);
  const full = (await m.get(u)).body; const ok = await m.put(u, { name: 'B', settings: full.settings, sections: full.sections, revision: full.revision }); assert.equal(ok.status, 200, ok.text); assert.equal(ok.body.revision, full.revision + 1);
  const stale = await m.put(u, { name: 'C', revision: full.revision }); assert.equal(stale.status, 409);
  const two = await Promise.all([1, 2].map((i) => m.put(u, { name: `R${i}`, revision: ok.body.revision }))); assert.deepEqual(two.map((r) => r.status).sort(), [200, 409]);
  const bad = await m.put(u, { settings: { ...full.settings, color_primary: 'url(javascript:1)' }, revision: ok.body.revision + 1 }); assert.ok([400, 422].includes(bad.status), bad.text);
  assert.equal((await m.get(S(`copies/${c.id}/schema`))).status, 200);
  assert.equal((await m.del(u)).status, 204);
});
test('rich text: stored as typed, escaped when rendered', async () => {
  const c = (await m.post(S('copies'), { name: 'Rich', themeId: 'aurora', version: '1.2.0' })).body, u = S(`copies/${c.id}`), cur = (await m.get(u)).body;
  const text = 'Tom & Jerry > all <b>x</b> <script>alert(1)</script> <img src=x onerror=alert(2)> [l](javascript:alert(3)) [q](https://a.example/"onmouseover="alert(4))';
  const put = await m.put(u, { sections: [{ id: 'r1', type: 'rich-text', settings: { title: { en: 'T', ar: 'T' }, body: { en: text, ar: text } } }], revision: cur.revision }); assert.equal(put.status, 200, put.text);
  const back = (await m.get(u)).body; assert.equal(back.sections[0].settings.body.ar, text);
  await m.put(u, { sections: back.sections, revision: back.revision }); assert.equal((await m.get(u)).body.sections[0].settings.body.ar, text, 'saving again changes nothing');
  assert.equal((await m.post(`${u}/publish`)).status, 201);
  const page = (await t.shop().raw('GET', '/', { headers: { accept: 'text/html' } })).text;
  assert.match(page, /Tom &amp; Jerry &gt; all &lt;b&gt;/); assert.doesNotMatch(page, /<script>alert|<img src=x|href="javascript:|"onmouseover="/i);
});
test('publications are immutable; rollback moves only the pointer', async () => {
  const c = await t.shop().login(); await buy(t, c, t.demo.bySlug['coffee-box'], { variantId: t.demo.bySlug['coffee-box'].variants[0].id });
  const snap = async () => JSON.stringify([await t.q('SELECT * FROM orders ORDER BY id'), await t.q('SELECT * FROM order_items ORDER BY id'), await t.q('SELECT * FROM subscriptions ORDER BY id'), await t.q('SELECT * FROM payments ORDER BY id'), await t.q('SELECT * FROM customers ORDER BY id'), await t.q('SELECT * FROM theme_copies ORDER BY id'), await t.q('SELECT * FROM products ORDER BY id')]);
  const first = await live(); const copy = (await copies())[0]; const full = (await m.get(S(`copies/${copy.id}`))).body;
  const e = await m.put(S(`copies/${copy.id}`), { settings: { ...full.settings, color_primary: '#7a1f3d' }, revision: full.revision }); assert.equal(e.status, 200, e.text);
  assert.equal((await live()).publicationId, first.publicationId, 'editing a copy changes nothing live');
  assert.equal((await designer.post(S(`copies/${copy.id}/publish`))).status, 201);
  const second = await live(); assert.notEqual(second.publicationId, first.publicationId); assert.equal(second.settings.color_primary, '#7a1f3d');
  const css = await t.shop().raw('GET', `/assets/store/${second.publicationId}.css`); assert.equal(css.status, 200); assert.match(css.text, /#7a1f3d/i);
  assert.equal((await t.shop('atlas').raw('GET', `/assets/store/${second.publicationId}.css`)).status, 404);
  const before_ = await snap(); assert.equal((await m.post(S(`publications/${first.publicationId}/rollback`))).status, 200);
  assert.deepEqual(await live(), first); assert.equal(await snap(), before_, 'orders, subscriptions, payments, customers, products and copies are untouched');
  for (const sql of ["UPDATE theme_publications SET settings = '{}'", 'DELETE FROM theme_publications']) { await assert.rejects(t.as(demo, sql)); await assert.rejects(t.q(sql)); }
});
test('schedule: activates once across instances, reverts, and leaves a newer publication alone', async () => {
  const copy = (await copies())[0], u = S(`copies/${copy.id}/schedule`), at = new Date(Date.now() + 3600e3).toISOString(), revertAt = new Date(Date.now() + 7200e3).toISOString();
  assert.ok((await m.post(u, { at: new Date(0).toISOString() })).status >= 400); assert.ok((await m.post(u, { at, revertAt: at })).status >= 400);
  const run = () => Promise.all([t.jobs.runOnce(), t.jobs.runOnce(), t.jobs.runOnce()]); const n = async () => (await t.q('SELECT count(*)::int AS n FROM theme_publications WHERE store_id = $1', [demo]))[0].n;
  const start = await live(), n0 = await n(); assert.equal((await m.post(u, { at, revertAt })).status, 201); await run(); assert.equal(await n(), n0, 'not yet');
  const due = () => t.q("UPDATE theme_schedules SET at = now() - interval '2 minutes' WHERE status = 'pending'"); const back = () => t.q("UPDATE theme_schedules SET revert_at = now() - interval '1 minute' WHERE status = 'live'");
  await due(); await run(); assert.equal(await n(), n0 + 1); assert.notEqual((await live()).publicationId, start.publicationId);
  await back(); await run(); assert.equal((await live()).publicationId, start.publicationId);
  await m.post(u, { at, revertAt }); await due(); await run(); await m.post(S(`copies/${copy.id}/publish`)); const newer = await live(); await back(); await run(); assert.equal((await live()).publicationId, newer.publicationId);
  assert.equal((await m.post(u, { at })).status, 201); assert.equal((await m.del(u)).status, 204); await run(); assert.equal((await live()).publicationId, newer.publicationId);
});
test('packages: guard rejects, records why, and stores nothing', async () => {
  for (const [name, zip] of [['core class', pack('evil', { 'styles.css': '[data-fs-theme="evil"] .fs-cart { display: none; }' })], ['escape', makeZip([{ name: '../x', data: 'x' }])], ['not a zip', Buffer.from('hello')]]) {
    const r = await upload(m, zip); assert.equal(r.status, 422, `${name}: ${r.text}`); assert.equal(r.code, 'THEME_REJECTED');
  }
  assert.equal((await t.q("SELECT count(*)::int AS n FROM theme_versions WHERE source = 'upload'"))[0].n, 0);
  const log = (await owner.get('/guard-log')).body; assert.ok(log.items.filter((x) => !x.ok).length >= 3 && log.items[0].errors.length);
});
test('lifecycle: no skipping, no self-approval, platform only; package stays private unless global', async () => {
  const up = await upload(m, pack('nova')); assert.equal(up.status, 201, up.text); const id = up.body.id; let status = up.body.status;
  for (const to of ['approved', 'published', 'rolled-back']) { const r = await move(owner, id, to); assert.ok(r.status === 409, `${status} -> ${to}: ${r.status} ${r.text}`); }
  if (status === 'draft') { assert.equal((await move(m, id, 'validated')).status, 200); status = 'validated'; }
  assert.equal((await move(m, id, 'preview')).status, 200);
  assert.equal((await move(m, id, 'approved')).status, 403, 'a merchant cannot approve'); assert.equal((await move(owner, id, 'published')).status, 409, 'approval cannot be skipped');
  const stranger = await t.admin().signIn('merchant@atlas.test'); assert.equal((await move(stranger, id, 'rejected')).status, 404);
  // Straight SQL as the runtime role meets the same rules.
  const [u] = await t.q("SELECT id FROM users WHERE email = 'merchant@demo.test'");
  await assert.rejects(t.as(demo, "UPDATE theme_versions SET status = 'published' WHERE id = $1", [id])); await assert.rejects(t.q("UPDATE theme_versions SET status = 'published' WHERE id = $1", [id]), 'the trigger also stops the owner of the table');
  await assert.rejects(t.q("UPDATE theme_versions SET status = 'approved', approved_by = $2 WHERE id = $1", [id, u.id]), 'uploader as approver');
  assert.equal((await move(owner, id, 'approved')).status, 200); assert.equal((await move(owner, id, 'published')).status, 200);
  const has = async (c, store) => (await c.get(`/stores/${store}/themes/market`)).body.items.some((x) => x.themeId === 'nova'); assert.equal(await has(m, demo), true); assert.equal(await has(stranger, t.atlas.id), false);
  assert.ok((await stranger.post(`/stores/${t.atlas.id}/themes/copies`, { name: 'x', themeId: 'nova', version: '1.0.0' })).status >= 400);
  assert.equal((await owner.patch(`/theme-reviews/${id}`, { isGlobal: true })).status, 200); assert.equal(await has(stranger, t.atlas.id), true);
  assert.equal((await upload(m, pack('nova'))).status, 409, 'versions are immutable'); assert.equal((await stranger.call('POST', `/stores/${t.atlas.id}/themes/packages`, undefined, { raw: pack('nova', {}, '2.0.0') })).code, 'THEME_ID_TAKEN'); assert.equal((await stranger.call('POST', `/stores/${t.atlas.id}/themes/packages`, undefined, { raw: pack('aurora', {}, '9.0.0') })).code, 'THEME_ID_TAKEN');
});
test('private mode: the owner approves their own package only with a confirmation and a note', async () => {
  await t.q("INSERT INTO store_members (store_id, user_id, role) SELECT $1, id, 'merchant' FROM users WHERE email = 'owner@fs.test'", [demo]);
  const up = await upload(owner, pack('selfie')); assert.equal(up.status, 201, up.text); if (up.body.status === 'draft') await move(owner, up.body.id, 'validated'); await move(owner, up.body.id, 'preview');
  const id = up.body.id, yes = { confirmSelfApproval: true };
  assert.equal((await move(owner, id, 'approved')).code, 'SELF_APPROVAL_CONFIRM'); assert.ok([400, 422].includes((await move(owner, id, 'approved', { ...yes, note: '  ' })).status), 'note required');
  assert.equal((await move(owner, id, 'published', yes)).status, 409, 'no skipping'); assert.equal((await move(m, id, 'approved', yes)).status, 403, 'a merchant cannot use it');
  // The runtime role alone cannot do it: without the confirmation, or with one for another version, the trigger refuses.
  const [u] = await t.q("SELECT id FROM users WHERE email = 'owner@fs.test'"), sql = "UPDATE theme_versions SET status = 'approved', approved_by = $2 WHERE id = $1";
  for (const confirm of [null, demo]) await assert.rejects(t.sv.db.withUser(u.id, async (c) => { if (confirm) await c.query("SELECT set_config('fs.confirm_self_approval', $1, true)", [confirm]); await c.query(sql, [id, u.id]); }));
  assert.equal((await move(owner, id, 'approved', { ...yes, note: 'checked in preview' })).status, 200); assert.equal((await move(owner, id, 'published')).code, 'SELF_APPROVAL_CONFIRM'); assert.equal((await move(owner, id, 'published', yes)).status, 200);
  const log = (await m.get(`/stores/${demo}/audit-log?pageSize=100`)).body.items.filter((e) => e.action === 'theme.transition.self_approved' && e.entityId === id); assert.equal(log.length, 2);
  assert.deepEqual((await t.q('SELECT to_status, self_approved FROM theme_transitions WHERE version_id = $1 ORDER BY id', [id])).filter((x) => x.self_approved).map((x) => x.to_status), ['approved', 'published']);
});
test('changed bytes are never served, published or approved; a withdrawn theme falls back', async () => {
  const c = (await m.post(S('copies'), { name: 'N', themeId: 'nova', version: '1.0.0' })).body; assert.equal((await m.post(S(`copies/${c.id}/publish`))).status, 201); assert.equal((await live()).themeId, 'nova');
  const [v] = await t.q("SELECT id FROM theme_versions WHERE theme_id = 'nova'"); const [f] = await t.q("SELECT content FROM theme_version_files WHERE version_id = $1 AND path = 'styles.css'", [v.id]);
  await assert.rejects(t.as(demo, "UPDATE theme_version_files SET content = 'x' WHERE version_id = $1", [v.id]));
  await t.q("SET session_replication_role = replica; UPDATE theme_version_files SET content = '\\x2e61' WHERE path = 'styles.css' AND version_id = '" + v.id + "'; SET session_replication_role = origin");
  await assert.rejects(t.sv.themes.getFiles('nova', '1.0.0', { storeId: demo }), { code: 'THEME_HASH_MISMATCH' }); assert.equal((await m.post(S(`copies/${c.id}/publish`))).code, 'THEME_HASH_MISMATCH');
  const client = await t.root.connect(); try { await client.query('SET session_replication_role = replica'); await client.query("UPDATE theme_version_files SET content = $2 WHERE version_id = $1 AND path = 'styles.css'", [v.id, f.content]); await client.query('SET session_replication_role = origin'); } finally { client.release(); }
  await m.post(S(`copies/${c.id}/schedule`), { at: new Date(Date.now() + 3600e3).toISOString() });
  assert.equal((await move(owner, v.id, 'rolled-back')).status, 200); const now = await live(); assert.notEqual(now.themeId, 'nova'); assert.equal((await t.shop().raw('GET', '/', { headers: { accept: 'text/html' } })).status, 200);
  await t.q("UPDATE theme_schedules SET at = now() - interval '1 minute' WHERE status = 'pending'"); await t.jobs.runOnce();
  const failed = (await m.get(S('schedules'))).body.items.find((x) => x.copyId === c.id); assert.equal(failed.status, 'failed'); assert.match(failed.error, /THEME_NOT_PUBLISHED/); assert.equal((await live()).publicationId, now.publicationId);
});
test('default theme: a new store starts with pulse, a store from before the change keeps aurora, and publishing wins over both', async () => {
  const sql = await fs.readFile(new URL('../db/migrations/008_default_theme.sql', import.meta.url), 'utf8');
  const c = await t.root.connect();
  try {   // the migration itself, over a database that already has stores
    await c.query('BEGIN'); await c.query('ALTER TABLE store_settings DROP COLUMN default_theme'); await c.query(sql);
    assert.deepEqual((await c.query('SELECT DISTINCT default_theme FROM store_settings')).rows, [{ default_theme: 'aurora' }]);
  } finally { await c.query('ROLLBACK'); c.release(); }
  const made = async (slug) => { const r = await owner.post('/stores', { name: slug, slug }); assert.equal(r.status, 201, r.text); return r.body.id; };
  const fresh = await made('fresh-shop'), old = await made('older-shop'), active = (id) => t.sv.themes.getActive(id);
  await t.q("UPDATE store_settings SET default_theme = 'aurora' WHERE store_id = $1", [old]);
  assert.equal((await active(fresh)).themeId, 'pulse'); assert.equal((await active(old)).themeId, 'aurora');
  const page = await t.shop('fresh-shop').raw('GET', '/', { headers: { accept: 'text/html' } }); assert.equal(page.status, 200); assert.match(page.text, /data-fs-theme="pulse"/);
  const [mono] = (await t.sv.themes.market(fresh)).filter((x) => x.themeId === 'mono'), actor = { id: owner.user.id };
  await t.sv.themes.publish(fresh, (await t.sv.themes.createCopy(fresh, { name: 'Main', themeId: 'mono', version: mono.version }, actor)).id, actor);
  assert.equal((await active(fresh)).themeId, 'mono'); assert.equal((await active(demo)).publicationId, (await live()).publicationId);
});
