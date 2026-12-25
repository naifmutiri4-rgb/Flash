// Changing one's own password, and typing it again before the few actions that hand over a store.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers.js';
import { PASSWORD } from '../scripts/seed.js';
import { adminRoutes } from '../api/admin.js';

let t, demo;
const NEXT = 'another-long-password';
before(async () => { t = await boot(); demo = t.demo.id; });
after(() => t?.close());
const sign = (email = 'merchant@demo.test') => t.admin().signIn(email, { confirm: false });
const login = async (email, password) => (await t.admin().post('/auth/login', { email, password })).status;

test('the routes that hand over a store are the ones that ask', () => {
  assert.deepEqual(adminRoutes.filter((r) => r.confirm).map((r) => `${r.method} ${r.path.replace('/stores/:storeId/', '')}`).sort(), ['PATCH members/:id', 'PATCH payments-settings', 'POST members', 'PUT code', 'PUT payments-settings']);
});
test('a stolen session cannot invite, promote, change payments or save code without the password', async () => {
  const m = await sign(), S = `/stores/${demo}`; const [staff] = (await m.get(`${S}/members`)).body.items.filter((x) => x.role === 'support');
  const calls = [() => m.post(`${S}/members`, { email: 'thief@x.test', role: 'merchant' }), () => m.patch(`${S}/members/${staff.id}`, { role: 'merchant' }), () => m.patch(`${S}/payments-settings`, { id: 'sandbox', enabled: true }), () => m.put(`${S}/payments-settings`, { id: 'sandbox', enabled: true })];
  for (const go of calls) { const r = await go(); assert.deepEqual([r.status, r.code], [403, 'PASSWORD_REQUIRED']); }
  assert.deepEqual((await m.get(`${S}/invites`)).body.items, []); assert.equal((await m.get(`${S}/members`)).body.items.find((x) => x.id === staff.id).role, 'support');
  assert.equal((await m.post('/auth/confirm', { password: 'wrong' })).code, 'WRONG_PASSWORD'); assert.equal((await calls[2]()).code, 'PASSWORD_REQUIRED', 'a wrong password opens nothing');
  await m.confirm(); assert.equal((await calls[2]()).status, 200);
  const other = await sign(); assert.equal((await other.patch(`${S}/payments-settings`, { id: 'sandbox', enabled: true })).code, 'PASSWORD_REQUIRED', 'one session confirms for itself only');
  await t.q("UPDATE admin_sessions SET confirmed_at = now() - interval '11 minutes'"); assert.equal((await calls[2]()).code, 'PASSWORD_REQUIRED', 'and only for ten minutes');
  const d = await sign('designer@demo.test'); assert.equal((await d.patch(`${S}/payments-settings`, {})).code, 'FORBIDDEN', 'someone without the permission is not asked');
});
test('both need a session and the CSRF token', async () => {
  for (const p of ['/auth/confirm', '/auth/password']) { assert.equal((await t.admin().post(p, {})).status, 401); const m = await sign(); m.csrf = 'x'; assert.equal((await m.post(p, { password: PASSWORD, current: PASSWORD })).code, 'CSRF_INVALID'); }
});
test('guesses are limited per account, whichever network they come from', async () => {
  const m = await sign('support@demo.test'), old = t.config.rateMultiplier; t.config.rateMultiplier = 1;
  try { const got = []; for (let i = 0; i < 11; i++) got.push((await m.post(i % 2 ? '/auth/confirm' : '/auth/password', { password: 'wrong-wrong', current: 'wrong-wrong' })).status); assert.deepEqual(got, [...Array(10).fill(400), 429]); }
  finally { t.config.rateMultiplier = old; await t.q('DELETE FROM rate_limits'); }
});
test('changing the password ends the other sessions and the old password', async () => {
  const email = 'designer@demo.test', a = await sign(email), b = await sign(email), bystander = await sign();
  assert.equal((await a.post('/auth/password', { current: 'wrong', password: NEXT })).code, 'WRONG_PASSWORD');
  assert.equal((await a.post('/auth/password', { current: PASSWORD, password: 'short' })).status, 400); assert.equal((await a.post('/auth/password', { current: PASSWORD, password: PASSWORD })).status, 400);
  assert.equal((await b.get('/session')).status, 200);
  assert.equal((await a.post('/auth/password', { current: PASSWORD, password: NEXT })).status, 200);
  assert.equal((await a.get('/session')).status, 200); assert.equal((await b.get('/session')).status, 401); assert.equal((await bystander.get('/session')).status, 200);
  assert.equal(await login(email, PASSWORD), 401); assert.equal(await login(email, NEXT), 200);
});
test('the database lets the server change only the password of the signed-in user, from their own session', async () => {
  const m = await sign(), d = await sign('support@demo.test'); const [{ id: theirs }] = await t.q('SELECT id FROM admin_sessions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1', [d.user.id]);
  const before_ = await t.q('SELECT id, password_hash FROM users ORDER BY id');
  assert.equal(await t.sv.db.withUser(m.user.id, async (c) => (await c.query('SELECT fs_change_password($1,$2) AS ok', [theirs, 'x'])).rows[0].ok), false);
  assert.equal(await t.sv.db.withUser(m.user.id, async (c) => (await c.query('UPDATE admin_sessions SET confirmed_at = now() WHERE id = $1', [theirs])).rowCount), 0);
  await assert.rejects(t.sv.db.withUser(m.user.id, (c) => c.query("UPDATE admin_sessions SET expires_at = now() + interval '9 years'")), { code: '42501' });
  assert.deepEqual(await t.q('SELECT id, password_hash FROM users ORDER BY id'), before_);
});
