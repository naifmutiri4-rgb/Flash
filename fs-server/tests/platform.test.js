import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { boot } from './helpers.js';
import { loadConfig } from '../config.js';
import { migrate } from '../db/migrate.js';
import { startServer } from '../index.js';
import { createOwner } from '../scripts/create-owner.js';
import { seed } from '../scripts/seed.js';
import { makeZip, theme } from '../../fs-guards/tests/helpers.js';

let t, demo, owner, m;
before(async () => { t = await boot(); demo = t.demo.id; owner = await t.admin().signIn('owner@fs.test'); m = await t.admin().signIn('merchant@demo.test'); });
after(() => t?.close());
const pack = (id) => makeZip([...theme({}, { id })].map(([name, data]) => ({ name, data: Buffer.from(String(data).replaceAll('"nova"', `"${id}"`)) })));
const script = (args, env) => new Promise((resolve) => { execFile(process.execPath, [fileURLToPath(new URL('../scripts/create-owner.js', import.meta.url)), ...args], { env: { ...process.env, ...env } }, (e, stdout, stderr) => resolve({ code: e ? e.code : 0, stdout, stderr })); });

test('private is the default; other values are refused', () => {
  assert.equal(loadConfig({}).platformMode, 'private'); assert.equal(loadConfig({ FS_PLATFORM_MODE: 'open' }).platformMode, 'open'); assert.throws(() => loadConfig({ FS_PLATFORM_MODE: 'public' }), /private\|open/);
});
test('only the platform owner creates stores, over HTTP and in SQL', async () => {
  const body = { name: 'X', slug: 'someone-elses' };
  for (const email of ['merchant@demo.test', 'designer@demo.test', 'support@demo.test', 'merchant@atlas.test']) assert.equal((await (await t.admin().signIn(email)).post('/stores', body)).status, 403, email);
  assert.equal((await t.admin().post('/stores', body)).status, 401);
  for (const p of ['/stores', `/stores/${demo}/themes/market`, '/theme-reviews', '/guard-log']) assert.equal((await t.admin().get(p)).status, 401, `${p} is never public`);
  assert.equal((await t.shop().raw('GET', '/api/admin/v1/stores')).status, 404); assert.match((await t.admin().raw('GET', '/')).headers['x-robots-tag'], /noindex/);
  const id = crypto.randomUUID(); await assert.rejects(t.sv.db.withStore(id, (c) => c.query('INSERT INTO stores (id, slug, name) VALUES ($1,$2,$3)', [id, 'by-sql', 'X']), { userId: m.user.id }), { code: '42501' });
});
test('one account: the owner of a new store is its merchant; the session lists the union of permissions', async () => {
  const r = await owner.post('/stores', { name: 'Mine', slug: 'mine' }); assert.equal(r.status, 201, r.text); assert.equal(r.body.invite, undefined);
  const s = (await owner.get('/session')).body, mine = s.stores.find((x) => x.slug === 'mine'); assert.equal(s.platformMode, 'private'); assert.equal(mine.role, 'merchant');
  for (const p of ['products:write', 'orders:refund', 'payments:write', 'themes:publish', 'platform:stores', 'platform:reviews']) assert.ok(mine.permissions.includes(p), p);
  assert.ok(s.platformPermissions.includes('platform:reviews') && !s.platformPermissions.includes('products:write'));
  const u = `/stores/${mine.id}`; assert.equal((await owner.post(`${u}/products`, { type: 'service', title: { en: 'A' }, price: 100 })).status, 201); assert.equal((await owner.patch(`${u}/settings`, { description: { en: 'd' } })).status, 200); assert.equal((await owner.get('/theme-reviews')).status, 200);
  const all = (await owner.get('/stores')).body.items; assert.equal(all.find((x) => x.id === mine.id).role, 'merchant'); assert.equal(all.find((x) => x.id === demo).role, null);
  // No membership: the read limits of before.
  assert.equal((await owner.get(`/stores/${demo}/settings`)).status, 200); assert.equal((await owner.get(`/stores/${demo}/orders`)).status, 403); assert.equal((await owner.post(`/stores/${demo}/products`, {})).status, 403);
  assert.ok((await t.q("SELECT 1 FROM audit_log WHERE store_id = $1 AND action = 'member.add'", [mine.id])).length);
});
test('naming another merchant, and inviting staff, still work', async () => {
  const r = await owner.post('/stores', { name: 'Theirs', slug: 'theirs', merchantEmail: 'partner@x.test' }); assert.equal(r.status, 201); assert.ok(r.body.invite.token);
  assert.ok(!(await owner.get('/session')).body.stores.some((x) => x.slug === 'theirs')); assert.equal((await owner.get(`/stores/${r.body.id}/orders`)).status, 403);
  const [mine] = (await owner.get('/session')).body.stores, staff = await owner.post(`/stores/${mine.id}/members`, { email: 'staff@x.test', name: 'S', role: 'support' }); assert.equal(staff.status, 201);
  const g = t.admin(); assert.equal((await g.post('/auth/accept-invite', { token: staff.body.invite.token, password: 'a-long-password' })).status, 200);
  const s = (await g.post('/auth/login', { email: 'staff@x.test', password: 'a-long-password' })).body; assert.deepEqual(s.stores.map((x) => x.slug), ['mine']); assert.deepEqual(s.stores[0].permissions.sort(), ['customers:read', 'messages:read', 'messages:write', 'orders:read', 'orders:write', 'settings:read']); assert.deepEqual(s.platformPermissions, []);
  g.csrf = s.csrf; assert.equal((await g.post('/stores', { name: 'X', slug: 'staff-store' })).status, 403);
});
test('create-owner: one-time link, repeatable, one owner in private mode', async () => {
  const c = t.config; await assert.rejects(createOwner(c, { email: 'boss@x.test' }), /already has an owner/); await assert.rejects(createOwner(c, { email: 'nope' }), /valid address/);
  const same = await createOwner(c, { email: 'OWNER@fs.test' }); assert.deepEqual([same.created, same.link], [false, null]);
  const env = { FS_ENV: 'test', FS_DB_NAME: c.dbName }; const no = await script(['--email', 'boss@x.test'], env); assert.equal(no.code, 1); assert.match(no.stderr, /--force/);
  const yes = await script(['--email', 'boss@x.test', '--name', 'Boss', '--force'], env); assert.equal(yes.code, 0, yes.stderr); const token = (out) => decodeURIComponent(/\/invite#(\S+)/.exec(out)[1]), first = token(yes.stdout);
  const second = token((await script(['--email', 'boss@x.test'], env)).stdout); assert.notEqual(first, second);
  const g = t.admin(), accept = (tk, password = 'a-long-password') => g.post('/auth/accept-invite', { token: tk, password }); assert.equal((await accept(first)).status, 400, 'an older link stops working'); assert.equal((await accept(second)).status, 200); assert.equal((await accept(second)).status, 400, 'once');
  const s = (await g.post('/auth/login', { email: 'boss@x.test', password: 'a-long-password' })).body; assert.equal(s.user.platformRole, 'platform_owner');
  const again = (await createOwner(c, { email: 'boss@x.test', reset: true })).link; assert.equal((await g.get('/session')).status, 401, 'reset ends sessions'); assert.equal((await g.post('/auth/login', { email: 'boss@x.test', password: 'a-long-password' })).status, 401); assert.equal((await accept(token(again), 'another-password')).status, 200);
  assert.equal((await t.q("SELECT count(*)::int AS n FROM users WHERE password_hash LIKE '%a-long%'"))[0].n, 0); assert.equal((await script(['--email', 'a@b.co', '--password', 'x'], env)).code, 1, 'no password on the command line');
  await assert.rejects(createOwner(c, { email: 'merchant@demo.test', reset: true, force: true }), /existing owner/);
});
test('demo data is refused in production', async () => {
  const c = loadConfig({ FS_ENV: 'production', FS_SECRET: 'x'.repeat(48), FS_ROOT_DOMAIN: 'shop.example', DATABASE_APP_URL: t.config.appDbUrl.replace(t.config.appPassword, 'a-random-one'), DATABASE_ADMIN_URL: 'postgres://fs_admin:another-random-one@127.0.0.1:5432/postgres' });
  const n = async () => (await t.q('SELECT count(*)::int AS n FROM stores'))[0].n, before_ = await n(); await assert.rejects(seed(c, { reset: true }), /production/); assert.equal(await n(), before_);
});
test('open mode: self-approval stays impossible, no automatic merchant; a mode mismatch stops the server', async () => {
  const open = { ...t.config, platformMode: 'open' }; await assert.rejects(startServer({ config: open, port: 0, jobs: false }), /platform mode "private".*run scripts\/migrate\.js/);
  await assert.rejects(t.as(demo, "UPDATE platform_settings SET mode = 'open'"), { code: '42501' }, 'the server cannot change the mode');
  await migrate(open); const app = await startServer({ config: open, port: 0, jobs: false });
  try {
    const o = await new owner.constructor(app, 'admin').signIn('owner@fs.test'); assert.equal(o.session.platformMode, 'open'); const mine = o.stores.find((s) => s.slug === 'mine');
    const up = await o.call('POST', `/stores/${mine.id}/themes/packages`, undefined, { raw: pack('solo') }); assert.equal(up.status, 201, up.text);
    const go = (to) => o.post(`/theme-reviews/${up.body.id}/transition`, { to, note: 'n', confirmSelfApproval: true }); if (up.body.status === 'draft') await go('validated'); assert.equal((await go('preview')).status, 200); assert.equal((await go('approved')).code, 'SELF_APPROVAL');
    await assert.rejects(t.sv.db.withUser(owner.user.id, async (c) => { await c.query("SELECT set_config('fs.confirm_self_approval', $1, true)", [up.body.id]); await c.query("UPDATE theme_versions SET status = 'approved', approved_by = $2 WHERE id = $1", [up.body.id, owner.user.id]); }), 'the trigger agrees');
    const s = await o.post('/stores', { name: 'Free', slug: 'free' }); assert.equal(s.status, 201); assert.ok(!(await o.get('/session')).body.stores.some((x) => x.slug === 'free'));
    assert.equal((await createOwner(open, { email: 'third@x.test' })).created, true);
  } finally { await app.close(); await migrate(t.config); }
});
