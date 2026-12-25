import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot, phone, uniq } from './helpers.js';
import { loadConfig } from '../config.js';
import { createServices } from '../services/index.js';
import { redact } from '../lib/log.js';
let t, P;
before(async () => { t = await boot({ rateMultiplier: 1 }); P = t.demo.bySlug; });
after(() => t?.close());
const reset = () => t.q('DELETE FROM rate_limits');

test('OTP: at most five guesses, then even the right code fails; the code is stored as a keyed hash', async () => {
  await reset(); const c = await t.shop().start(), number = phone();
  const { body } = await c.post('/auth/otp/request', { phone: number });
  assert.match(body.devCode, /^\d{4,8}$/); assert.equal(body.expiresIn, 300);
  const [row] = await t.q('SELECT * FROM otp_challenges ORDER BY created_at DESC LIMIT 1');
  assert.ok(!JSON.stringify(row).includes(body.devCode) && !JSON.stringify(row).includes(Buffer.from(body.devCode).toString('hex')));
  const wrong = String((Number(body.devCode) + 1) % 10 ** body.devCode.length).padStart(body.devCode.length, '0');
  const rs = await Promise.all(Array.from({ length: 12 }, () => c.post('/auth/otp/verify', { challengeId: body.challengeId, code: wrong })));
  assert.ok(rs.every((r) => r.status >= 400)); assert.equal(new Set(rs.map((r) => r.text)).size, 1, 'uniform answer');
  assert.ok((await c.post('/auth/otp/verify', { challengeId: body.challengeId, code: body.devCode })).status >= 400);
});
test('OTP: bound to its session and store, single use, expires', async () => {
  await reset(); const c = await t.shop().start(), other = await t.shop().start(), atlas = await t.shop('atlas').start();
  const ask = async () => { await reset(); return (await c.post('/auth/otp/request', { phone: phone() })).body; };
  let a = await ask(); const use = (who) => who.post('/auth/otp/verify', { challengeId: a.challengeId, code: a.devCode });
  assert.ok((await use(other)).status >= 400); assert.ok((await use(atlas)).status >= 400);
  const both = await Promise.all([use(c), use(c)]); assert.equal(both.filter((r) => r.status === 200).length, 1, both.map((r) => r.status).join());
  await c.start(); a = await ask(); await t.q("UPDATE otp_challenges SET expires_at = now() - interval '1 second'"); assert.ok((await use(c)).status >= 400);
});
test('OTP: per-phone limit is shared by formats and sessions, with Retry-After; same answer for known and new numbers', async () => {
  await reset(); const codes = [];
  for (const p of ['0501112233', '+966501112233', '966501112233', '٠٥٠١١١٢٢٣٣']) { const c = await t.shop().start(); const r = await c.post('/auth/otp/request', { phone: p }); codes.push(r.status); if (r.status === 429) assert.ok(Number(r.headers['retry-after']) > 0); }
  assert.deepEqual(codes, [200, 200, 200, 429]);
  await reset(); const c = await t.shop().login(); await reset();
  const g = await t.shop().start(); const known = await g.post('/auth/otp/request', { phone: c.phone }), fresh = await g.post('/auth/otp/request', { phone: phone() });
  assert.equal(known.status, fresh.status); assert.deepEqual(Object.keys(known.body), Object.keys(fresh.body));
  assert.ok((await g.post('/auth/otp/request', { phone: '123' })).status >= 400);
});
test('CSRF and Origin: required, session-bound, uniform for every mutation', async () => {
  await reset(); const c = await t.shop().start(), d = await t.shop().start(), item = { productId: P['ceramic-mug'].id, quantity: 1 };
  const go = (headers) => c.post('/cart/items', item, { headers });
  assert.equal((await go({ 'x-fs-csrf': '' })).code, 'CSRF_INVALID');
  assert.equal((await go({ 'x-fs-csrf': d.csrf })).code, 'CSRF_INVALID');
  assert.equal((await go({ origin: 'http://evil.example' })).code, 'ORIGIN_MISMATCH');
  assert.equal((await go({ origin: `http://atlas.localhost:${t.app.port}` })).code, 'ORIGIN_MISMATCH');
  assert.equal((await go({ origin: 'null' })).status, 403);
  assert.equal((await go({ 'content-type': 'text/plain' })).status, 415);
  assert.equal((await go({})).status, 201);
  const noOrigin = await c.raw('POST', '/api/v1/cart/items', { body: JSON.stringify(item), headers: { 'content-type': 'application/json', 'x-fs-csrf': c.csrf } }); assert.equal(noOrigin.code, 'ORIGIN_REQUIRED');
  const m = await t.admin().signIn('merchant@demo.test'); assert.equal((await m.post('/auth/logout', {}, { headers: { 'x-fs-csrf': c.csrf } })).code, 'CSRF_INVALID');
});
test('cookies and headers', async () => {
  await reset(); const r = await t.shop().raw('GET', '/', { headers: { accept: 'text/html' } }); const cookie = r.headers['set-cookie'][0];
  assert.match(cookie, /^fs_sid=/); assert.match(cookie, /HttpOnly/); assert.match(cookie, /SameSite=Lax/); assert.doesNotMatch(cookie, /Domain/i);
  assert.equal(r.headers['x-content-type-options'], 'nosniff'); assert.ok(r.headers['referrer-policy']); assert.doesNotMatch(r.headers['content-security-policy'], /unsafe-inline|unsafe-eval/);
  const token = cookie.split(';')[0].split('=')[1]; const rows = await t.q('SELECT token_hash::text AS h FROM sessions'); assert.ok(rows.every((x) => !x.h.includes(token)));
  const big = await t.shop().raw('POST', '/webhooks/payments/sandbox', { body: 'x'.repeat(70000) }); assert.equal(big.status, 413);
});
test('admin login: uniform failure, rate limited, session ends on logout', async () => {
  await reset(); const c = t.admin();
  const a = await c.post('/auth/login', { email: 'merchant@demo.test', password: 'wrong-password' }), b = await c.post('/auth/login', { email: 'nobody@demo.test', password: 'wrong-password' });
  assert.equal(a.status, 401); assert.equal(a.text, b.text);
  assert.equal((await c.get(`/stores/${t.demo.id}/products`)).status, 401);
  const codes = []; for (let i = 0; i < 12; i++) codes.push((await c.post('/auth/login', { email: 'designer@demo.test', password: 'wrong-password' })).status);
  assert.equal(codes.at(-1), 429); assert.equal(codes.filter((x) => x === 401).length, 10);
  await reset(); const m = await t.admin().signIn('merchant@demo.test'), old = m.cookie; assert.equal((await m.post('/auth/logout')).status, 204);
  m.cookie = old; assert.equal((await m.get('/session')).status, 401);
});
test('production configuration fails closed', async () => {
  assert.throws(() => loadConfig({ FS_ENV: 'production' }), /FS_SECRET is required[\s\S]*FS_ROOT_DOMAIN/);
  const env = { FS_ENV: 'production', FS_SECRET: 'x'.repeat(48), FS_ROOT_DOMAIN: 'shop.example', DATABASE_APP_URL: t.config.appDbUrl.replace(t.config.appPassword, 'a-random-one') };
  assert.throws(() => loadConfig({ ...env, FS_SECRET: 'short' }), /FS_SECRET/);
  for (const sample of ['fs_app_dev', 'fs_dev']) {
    assert.throws(() => loadConfig({ ...env, DATABASE_APP_URL: `postgres://fs_app:${sample}@db.internal/fs` }), (e) => /DATABASE_APP_URL still has the sample password/.test(e.message) && !e.message.includes(sample));
    assert.throws(() => loadConfig({ ...env, DATABASE_ADMIN_URL: `postgres://fs_admin:${sample}@db.internal/fs` }), /DATABASE_ADMIN_URL still has the sample password/);
    assert.equal(loadConfig({ DATABASE_APP_URL: `postgres://fs_app:${sample}@127.0.0.1/fs` }).production, false, 'development keeps working');
  }
  assert.throws(() => createServices(t.app.pool, { config: loadConfig({ ...env, FS_SMS_PROVIDER: 'console' }) }), /not allowed in production/);
  const sv = createServices(t.app.pool, { config: loadConfig(env), log: { error() {}, info() {}, warn() {} } });
  const g = await sv.auth.createGuest(t.demo.id); await reset();
  await assert.rejects(sv.auth.requestOtp(t.demo.id, g.session, { phone: phone() }, { ip: '1', locale: 'ar' }), (e) => e.status === 503);
  const sent = [], live = createServices(t.app.pool, { config: loadConfig(env), log: { error() {}, info() {}, warn() {} }, sms: { name: 'x', enabled: true, send: async (m) => sent.push(m) } });
  const r = await live.auth.requestOtp(t.demo.id, g.session, { phone: phone() }, { ip: '1', locale: 'ar' }); assert.equal(sent.length, 1); assert.ok(!('devCode' in r));
  assert.equal((await t.q('SELECT sandbox FROM store_settings WHERE store_id = $1', [t.demo.id]))[0].sandbox, true);
  assert.ok(!(await live.payments.methods(t.demo.id)).some((x) => x.id === 'sandbox'), 'no test payments in production, whatever the store says');
});
test('log redaction', () => {
  const s = JSON.stringify(redact({ password: 'p1', headers: { cookie: 'c1', authorization: 'a1' }, nested: [{ token: 't1', secret: 's1', code: 'k1' }], ok: 1 }));
  for (const x of ['p1', 'c1', 'a1', 't1', 's1']) assert.ok(!s.includes(x), `${x} in ${s}`);
});
