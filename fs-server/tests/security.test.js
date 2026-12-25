import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot, buy, order, pay, uniq } from './helpers.js';
import { loadConfig } from '../config.js';
import { createServices } from '../services/index.js';
import { ipKey } from '../services/ratelimit.js';
import { createOwner } from '../scripts/create-owner.js';
import { getProvider } from '../providers/payments/index.js';
import { signWebhook } from '../providers/payments/sandbox.js';
import { PASSWORD } from '../scripts/seed.js';

let t, demo, atlas, m, am, owner, P;
const quiet = { error() {}, warn() {}, info() {}, debug() {} };
before(async () => { t = await boot(); demo = t.demo.id; atlas = t.atlas.id; P = t.demo.bySlug; m = await t.admin().signIn('merchant@demo.test'); am = await t.admin().signIn('merchant@atlas.test'); owner = await t.admin().signIn('owner@fs.test'); });
after(() => t?.close());
const PW = 'a-long-password';
const invite = (who, store, email, role = 'support') => who.post(`/stores/${store}/members`, { email, name: 'N', role });
const accept = (who, token, password) => who.post('/auth/accept-invite', { token, ...(password ? { password } : {}) });
const view = (who, token) => who.post('/auth/invite', { token });
const login = async (email, password = PW) => { const c = t.admin(), r = await c.post('/auth/login', { email, password }); c.csrf = r.body.csrf; c.stores = r.body.stores; c.status = r.status; c.session = r.body; if (r.status === 200) await c.confirm(password); return c; };
const linkToken = (link) => decodeURIComponent(link.split('#')[1]);
const stores = async (email) => (await t.q('SELECT s.slug FROM store_members x JOIN users u ON u.id = x.user_id JOIN stores s ON s.id = x.store_id WHERE u.email = $1 ORDER BY 1', [email])).map((r) => r.slug);
const fill = (c) => c.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 });

test('invitation: nothing until accepted; listed, replaced, cancelled, audited', async () => {
  const a = await invite(m, demo, 'one@x.test'); assert.equal(a.status, 201, a.text); assert.equal(a.body.status, 'pending'); assert.deepEqual(await stores('one@x.test'), []);
  assert.ok(!(await m.get(`/stores/${demo}/members`)).body.items.some((x) => x.email === 'one@x.test'));
  const listed = async () => (await m.get(`/stores/${demo}/invites`)).body.items; assert.deepEqual((await listed()).map((x) => [x.id, x.email, x.role]), [[a.body.id, 'one@x.test', 'support']]); assert.ok(!JSON.stringify(await listed()).includes('token'));
  const b = await invite(m, demo, 'one@x.test', 'designer'); assert.equal((await listed()).length, 1); assert.equal((await view(t.admin(), a.body.invite.token)).code, 'INVITE_INVALID', 'the older link stops working');
  assert.deepEqual((await view(t.admin(), b.body.invite.token)).body, { email: 'one@x.test', role: 'designer', storeName: (await m.get(`/stores/${demo}/settings`)).body.name, action: 'set_password' });
  assert.equal((await am.del(`/stores/${atlas}/invites/${b.body.id}`)).status, 404, 'another store cannot cancel it'); assert.equal((await m.del(`/stores/${demo}/invites/${b.body.id}`)).status, 204);
  assert.equal((await accept(t.admin(), b.body.invite.token, PW)).code, 'INVITE_INVALID');
  const c = await invite(m, demo, 'one@x.test'); assert.equal((await accept(t.admin(), c.body.invite.token)).code, 'INVITE_PASSWORD_REQUIRED'); assert.equal((await accept(t.admin(), c.body.invite.token, PW)).body.storeId, demo);
  assert.deepEqual((await login('one@x.test')).stores.map((s) => [s.slug, s.role]), [['demo', 'support']]); assert.equal((await invite(m, demo, 'one@x.test')).code, 'ALREADY_MEMBER');
  const log = (await m.get(`/stores/${demo}/audit-log?pageSize=100`)).body.items; for (const x of ['invite.issue', 'invite.cancel', 'invite.accept']) assert.ok(log.some((e) => e.action === x), x);
  assert.ok(![a, b, c].some((x) => JSON.stringify(log).includes(x.body.invite.token)));
});
test('A1: another store cannot use the invitation of a pending merchant to get in', async () => {
  const s = await owner.post('/stores', { name: 'Victim', slug: 'victim', merchantEmail: 'victim@x.test' }); assert.equal(s.status, 201, s.text); assert.deepEqual(await stores('victim@x.test'), []);
  const r = await invite(am, atlas, 'victim@x.test'); assert.equal(r.code, 'INVITE_UNAVAILABLE'); assert.ok(!r.text.includes('Victim'));
  assert.equal((await accept(t.admin(), s.body.invite.token, PW)).status, 200); assert.deepEqual((await login('victim@x.test')).stores.map((x) => [x.slug, x.role]), [['victim', 'merchant']]);
  // A membership without a password from before this rule: only its own store can send the first link.
  await t.q("INSERT INTO users (email) VALUES ('legacy@x.test')"); await t.q("INSERT INTO store_members (store_id, user_id, role) SELECT $1, id, 'merchant' FROM users WHERE email = 'legacy@x.test'", [atlas]);
  assert.equal((await invite(m, demo, 'legacy@x.test')).code, 'INVITE_UNAVAILABLE'); const own = await invite(am, atlas, 'legacy@x.test', 'merchant'); assert.equal(own.status, 201, own.text);
});
test('A2: nobody can invite a platform account; a promotion voids links already out', async () => {
  const link = linkToken((await createOwner(t.config, { email: 'owner2@x.test', force: true })).link);
  for (const who of [[m, demo], [am, atlas]]) assert.equal((await invite(...who, 'owner2@x.test')).code, 'INVITE_UNAVAILABLE');
  assert.equal((await invite(m, demo, 'owner@fs.test')).code, 'INVITE_UNAVAILABLE');
  assert.deepEqual((await view(t.admin(), link)).body, { email: 'owner2@x.test', role: 'platform_owner', storeName: null, action: 'set_password' }); assert.equal((await accept(t.admin(), link, PW)).status, 200); assert.equal((await login('owner2@x.test')).session.user.platformRole, 'platform_owner');
  const held = (await invite(m, demo, 'rising@x.test', 'merchant')).body.invite.token; const real = linkToken((await createOwner(t.config, { email: 'rising@x.test', force: true })).link);
  assert.equal((await accept(t.admin(), held, PW)).code, 'INVITE_INVALID'); assert.equal((await accept(t.admin(), real, PW)).status, 200);
});
test('A3: an account registered in advance gains nothing without both the link and the login', async () => {
  const early = (await invite(am, atlas, 'future@x.test')).body.invite.token; await accept(t.admin(), early, PW); const attacker = await login('future@x.test');
  const s = await owner.post('/stores', { name: 'Later', slug: 'later', merchantEmail: 'future@x.test' }); assert.equal(s.status, 201); const { token } = s.body.invite;
  assert.deepEqual(await stores('future@x.test'), ['atlas']); assert.equal((await attacker.get(`/stores/${s.body.id}/settings`)).status, 404);
  const g = t.admin(); assert.equal((await view(g, token)).body.action, 'sign_in'); assert.equal((await accept(g, token, 'chosen-by-somebody')).code, 'INVITE_SIGN_IN'); assert.equal((await login('future@x.test', 'chosen-by-somebody')).status, 401, 'the link never changes a password');
  assert.equal((await view(m, token)).body.action, 'switch_account'); assert.equal((await accept(m, token)).code, 'INVITE_WRONG_ACCOUNT'); assert.deepEqual(await stores('merchant@demo.test'), ['demo']);
  assert.equal((await attacker.post('/auth/accept-invite', { token }, { headers: { 'x-fs-csrf': '' } })).code, 'CSRF_INVALID');
  // Whoever holds both the link and the login is the invited person, by definition.
  assert.equal((await view(attacker, token)).body.action, 'accept'); assert.equal((await accept(attacker, token)).status, 200); assert.deepEqual(await stores('future@x.test'), ['atlas', 'later']);
});
test('promotion with create-owner ends the old password, sessions and links', async () => {
  const tk = (await invite(am, atlas, 'climber@x.test')).body.invite.token; await accept(t.admin(), tk, PW); const c = await login('climber@x.test'); assert.equal((await c.get('/session')).status, 200);
  const pending = (await invite(m, demo, 'climber@x.test')).body.invite.token;
  const r = await createOwner(t.config, { email: 'climber@x.test', force: true }); assert.ok(r.link);
  assert.equal((await c.get('/session')).status, 401); assert.equal((await login('climber@x.test')).status, 401); assert.equal((await accept(t.admin(), pending, PW)).code, 'INVITE_INVALID');
  assert.equal((await accept(t.admin(), linkToken(r.link), 'a-new-password')).status, 200); assert.equal((await login('climber@x.test', 'a-new-password')).session.user.platformRole, 'platform_owner');
  assert.equal((await createOwner(t.config, { email: 'climber@x.test' })).link, null, 'an owner with a password keeps it');
});
test('concurrency: one accept wins; two stores cannot both hold a first password', async () => {
  const { token } = (await invite(m, demo, 'race@x.test')).body.invite;
  const rs = await Promise.all(Array.from({ length: 6 }, (_, i) => accept(t.admin(), token, `password-number-${i}`))); assert.equal(rs.filter((r) => r.status === 200).length, 1, rs.map((r) => r.text).join());
  const winner = rs.findIndex((r) => r.status === 200); for (const i of [0, 1, 2, 3, 4, 5]) assert.equal((await login('race@x.test', `password-number-${i}`)).status, i === winner ? 200 : 401);
  for (let i = 0; i < 5; i++) { const two = await Promise.all([invite(m, demo, `both${i}@x.test`), invite(am, atlas, `both${i}@x.test`)]); assert.deepEqual(two.map((r) => r.status).sort(), [201, 409], two.map((r) => r.text).join()); }
  const x = (await invite(m, demo, 'late@x.test')).body; const [a, b] = await Promise.all([accept(t.admin(), x.invite.token, PW), m.del(`/stores/${demo}/invites/${x.id}`)]); assert.notEqual(a.status === 200, b.status === 204, `${a.text} ${b.status}`); assert.equal((await stores('late@x.test')).length, a.status === 200 ? 1 : 0);
});
test('an invitation ends with its issuer; the owner manages a store only while it has no merchant', async () => {
  const tk = (await invite(m, demo, 'second@x.test', 'merchant')).body.invite.token; await accept(t.admin(), tk, PW); const second = await login('second@x.test');
  const given = (await invite(second, demo, 'friend@x.test', 'merchant')).body.invite.token; const row = (await m.get(`/stores/${demo}/members`)).body.items.find((x) => x.email === 'second@x.test'); assert.equal((await m.del(`/stores/${demo}/members/${row.id}`)).status, 204);
  assert.equal((await accept(t.admin(), given, PW)).code, 'INVITE_INVALID');
  assert.equal((await invite(owner, demo, 'spy@x.test', 'merchant')).status, 403); assert.equal((await invite(owner, demo, 'owner@fs.test', 'merchant')).status, 403); assert.deepEqual((await owner.get(`/stores/${demo}/invites`)).body.items, []);
  const s = (await owner.post('/stores', { name: 'Waiting', slug: 'waiting', merchantEmail: 'slow@x.test' })).body, list = (await owner.get(`/stores/${s.id}/invites`)).body.items; assert.deepEqual(list.map((x) => x.email), ['slow@x.test']);
  const again = await invite(owner, s.id, 'slow@x.test', 'merchant'); assert.equal(again.status, 201); assert.equal((await owner.del(`/stores/${s.id}/invites/${again.body.id}`)).status, 204);
  const self = await invite(owner, s.id, 'owner@fs.test', 'merchant'); assert.equal(self.body.status, 'active', self.text); assert.equal(self.body.invite, undefined); assert.equal((await owner.get(`/stores/${s.id}/orders`)).status, 200);
});
test('SQL: the server role cannot add members, move them or read invitations', async () => {
  const [{ id }] = await t.q("SELECT id FROM users WHERE email = 'merchant@atlas.test'"), [{ id: boss }] = await t.q("SELECT id FROM users WHERE email = 'owner@fs.test'");
  const run = (userId, sql, args) => t.sv.db.withStore(demo, (c) => c.query(sql, args), { userId }), add = 'INSERT INTO store_members (store_id, user_id, role) VALUES ($1,$2,$3)';
  for (const [who, args] of [[id, [demo, id, 'merchant']], [m.user.id, [demo, id, 'support']], [boss, [demo, boss, 'merchant']], [boss, [demo, id, 'merchant']]]) await assert.rejects(run(who, add, args), { code: '42501' });
  await assert.rejects(run(m.user.id, 'UPDATE store_members SET user_id = $1', [id]), { code: '42501' }); await assert.rejects(run(m.user.id, 'SELECT * FROM user_invites'), { code: '42501' });
});

test('open unpaid orders are capped, also in parallel; order requests are limited', async () => {
  const c = await t.shop().login(), cap = t.config.maxOpenOrders; let last;
  for (let i = 0; i < cap - 1; i++) { await fill(c); last = await order(c, { physical: false }); assert.equal(last.status, 201, last.text); }
  await fill(c); const rs = await Promise.all([1, 2, 3].map(() => order(c, { physical: false }))); assert.equal(rs.filter((r) => r.status === 201).length, 1, rs.map((r) => r.text).join());
  await fill(c); assert.equal((await order(c, { physical: false })).code, 'TOO_MANY_OPEN_ORDERS');
  await t.webhook((await pay(c, last.body.number)).id); assert.equal((await order(c, { physical: false })).status, 201, 'paying one makes room');
  const old = t.config.rateMultiplier; t.config.rateMultiplier = 1;
  try { await t.q('DELETE FROM rate_limits'); const d = await t.shop().login(); const codes = []; for (let i = 0; i < 21; i++) codes.push((await order(d, { physical: false })).status); assert.equal(codes.at(-1), 429); assert.ok(!codes.slice(0, 20).includes(429)); } finally { t.config.rateMultiplier = old; await t.q('DELETE FROM rate_limits'); }
});
test('strangers cannot lock out a known admin, a known customer or a store', async () => {
  const sv = createServices(t.app.pool, { config: { ...t.config, rateMultiplier: 1 }, log: quiet, sms: { name: 'x', enabled: true, send: async () => {} } }); await t.q('DELETE FROM rate_limits');
  const go = (ip, password = 'wrong-password', device) => sv.auth.adminLogin({ email: 'merchant@demo.test', password }, { ip, device }).then((r) => r, (e) => e.status);
  const { device } = await go('192.0.2.1', PASSWORD); assert.ok(device);
  const one = []; for (let i = 0; i < 12; i++) one.push(await go('198.51.100.1')); assert.deepEqual(one.slice(-2), [429, 429]); assert.ok((await go('203.0.113.5', PASSWORD)).token, 'one attacker does not reach anybody else');
  let guesses = 0; for (let n = 0; n < 12; n++) for (let i = 0; i < 9; i++) if (await go(`198.51.100.${10 + n}`) === 401) guesses++; assert.ok(guesses <= 40, `${guesses} guesses from many networks`);
  assert.equal(await go('203.0.113.6', PASSWORD), 429, 'unknown browsers wait'); assert.ok((await go('203.0.113.6', PASSWORD, device)).token, 'the admin\'s own browser does not');
  for (const bad of [`${device}x`, 'junk', (await sv.auth.adminLogin({ email: 'merchant@atlas.test', password: PASSWORD }, { ip: '192.0.2.9' })).device]) assert.equal(await go('203.0.113.7', PASSWORD, bad), 429, 'a token is for one account');
  const mine = []; for (let i = 0; i < 11; i++) mine.push(await go('203.0.113.8', 'wrong-password', device)); assert.equal(mine.at(-1), 429, 'a known browser is limited too');

  await t.q('DELETE FROM rate_limits'); const g = await sv.auth.createGuest(demo), otp = (phone, ip, d) => sv.auth.requestOtp(demo, g.session, { phone }, { ip, locale: 'en', device: d }).then((r) => r, (e) => e.status);
  const first = await otp('0555000001', '192.0.2.1'), dev = (await sv.auth.verifyOtp(demo, g.session, { challengeId: first.challengeId, code: first.devCode }, { ip: '192.0.2.1' })).device;
  g.session = (await sv.auth.createGuest(demo)).session;   // signing in replaced the first one
  let sent = 0; for (let n = 0; n < 12; n++) for (let i = 0; i < 3; i++) if ((await otp('0555000001', `198.51.100.${n}`)).challengeId) sent++; assert.ok(sent <= 20, `${sent} codes to one number`);
  assert.equal(await otp('0555000001', '192.0.2.1'), 429); assert.ok((await otp('0555000001', '192.0.2.1', dev)).challengeId, 'the customer\'s own browser still gets a code'); assert.equal(await otp('0555000001', '192.0.2.77', `${dev}x`), 429);
  for (let i = 0; i < 505; i++) await sv.limit.over('otp-store', demo, 500, 3600);
  for (const n of ['0555000100', '0555000101', '0555000102']) assert.ok((await otp(n, '192.0.2.50')).challengeId, 'a flooded store stays open'); assert.equal(await otp('0555000103', '192.0.2.50'), 429, 'but each network gets little');
  assert.equal(ipKey('2001:db8:1:2:3:4:5:6'), ipKey('2001:db8:1:2::9')); assert.notEqual(ipKey('2001:db8:1:3::1'), ipKey('2001:db8:1:2::1')); assert.equal(ipKey('::ffff:192.0.2.1'), '192.0.2.1'); await t.q('DELETE FROM rate_limits');
});
test('coupon, transfer and guest limits count an IPv6 network once', async () => {
  const { rateMultiplier, trustProxy } = t.config; await t.q('DELETE FROM rate_limits');
  const c = await t.shop().login(), from = (ip) => ({ headers: { 'x-forwarded-for': ip } });
  Object.assign(t.config, { rateMultiplier: 1, trustProxy: true });
  try {
    const v6 = (i) => `2001:db8:1:2::${(i + 1).toString(16)}`;
    const coupon = async (ip) => (await c.post('/cart/coupon', { code: 'NOPE' }, from(ip))).status;
    for (let i = 0; i < 60; i++) assert.notEqual(await coupon(v6(i)), 429); assert.equal(await coupon(v6(60)), 429, 'a new address of the same network'); assert.notEqual(await coupon('2001:db8:1:3::1'), 429, 'the neighbour is free');
    const transfer = async (ip) => (await c.post('/orders/1/transfer', { reference: 'x' }, from(ip))).status;
    for (let i = 0; i < 30; i++) assert.notEqual(await transfer(v6(i)), 429); assert.equal(await transfer(v6(30)), 429); assert.notEqual(await transfer('2001:db8:1:3::1'), 429);
    const guest = async (ip) => Boolean((await t.shop().raw('GET', '/api/v1/session', from(ip))).headers['set-cookie']);
    assert.equal(await guest(v6(0)), true); await t.q("UPDATE rate_limits SET hits = 600 WHERE bucket LIKE 'guest:%'"); assert.equal(await guest(v6(1)), false); assert.equal(await guest('2001:db8:1:3::1'), true);
  } finally { Object.assign(t.config, { rateMultiplier, trustProxy }); await t.q('DELETE FROM rate_limits'); }
});
test('invalid text is the client\'s mistake, never a 500', async () => {
  const c = await t.shop().start();
  for (const u of ['/products/%00', '/products/a%00b', '/pages/%00', '/products/%0a', '/products/%', '/products?q=%00', '/products?category=%00', '/orders/%00', '/reviews?productSlug=%00']) { const r = await c.get(u); assert.ok(r.status < 500, `${u} ${r.status}`); }
  assert.equal((await c.get('/products/%00')).status, 404);
  for (const p of ['/product/%00', '/%00', '/category/%00', '/page/%00', '/products?q=%00', '/search?q=%00']) { const r = await c.raw('GET', p, { headers: { accept: 'text/html' } }); assert.ok(r.status < 500, `${p} ${r.status}`); }
  const r = await m.patch(`/stores/${demo}/settings`, { description: { en: 'a\u0000b' } }); assert.equal(r.status, 400, r.text); assert.equal((await m.patch(`/stores/${demo}/settings`, { contact: { x: 'a\u0000b' } })).status, 400);
  assert.ok((await m.get(`/stores/${demo}/orders?q=%00`)).status < 500); assert.ok((await m.get(`/stores/${demo}/orders?customerId=%00`)).status < 500);
});

test('refunds: the order tells the truth while the gateway fails, and the merchant can try the same refund again', async () => {
  const gateway = getProvider('sandbox'), real = gateway.refund, seen = []; let up = false;
  gateway.refund = async (x) => { seen.push(x.refundId); if (!up) throw new Error('gateway down'); return real(x); };
  const exhaust = async (id) => { for (let i = 0; i < 7; i++) await t.sv.payments.processRefund(demo, id).catch(() => {}); };
  try {
    const c = await t.shop().login(), { order: o } = await buy(t, c, P['gift-card']), u = `/stores/${demo}/orders/${o.number}`, read = async () => (await m.get(u)).body, mine = async () => (await c.get(`/orders/${o.number}`)).body;
    const r = await m.post(`${u}/refund`, { reason: 'broken' }, { key: uniq() }); assert.equal(r.status, 200, r.text); assert.deepEqual([r.body.status, r.body.payment.status, r.body.refunds[0].status], ['paid', 'refund_pending', 'pending']); assert.deepEqual(r.body.nextStatuses, []);
    assert.deepEqual((await mine()).deliverables, [], 'access ends with the request'); assert.equal((await m.patch(u, { status: 'completed' })).status, 409);
    const { id } = r.body.refunds[0]; assert.equal((await m.post(`${u}/refunds/${id}/retry`)).code, 'REFUND_NOT_FAILED');
    await exhaust(id);
    let now = await read(); assert.deepEqual([now.status, now.payment.status, now.refunds[0].status, now.refunds[0].canRetry], ['paid', 'refund_failed', 'failed', true]); assert.equal((await mine()).payment.status, 'refund_failed'); assert.equal((await m.post(`${u}/refund`, {}, { key: uniq() })).code, 'NOT_REFUNDABLE');
    const s = await t.admin().signIn('support@demo.test'); assert.equal((await s.post(`${u}/refunds/${id}/retry`)).status, 403); assert.equal((await am.post(`/stores/${atlas}/orders/${o.number}/refunds/${id}/retry`)).status, 404);
    const still = await m.post(`${u}/refunds/${id}/retry`); assert.equal(still.body.payment.status, 'refund_pending', still.text); await exhaust(id);
    up = true; const both = await Promise.all([1, 2].map(() => m.post(`${u}/refunds/${id}/retry`))); assert.deepEqual(both.map((x) => x.status).sort(), [200, 409], both.map((x) => x.text).join());
    now = await read(); assert.deepEqual([now.status, now.payment.status, now.refunds.map((x) => [x.id, x.status])], ['refunded', 'refunded', [[id, 'succeeded']]]); assert.deepEqual([...new Set(seen)], [id], 'one refund id throughout'); assert.equal(now.timeline.filter((e) => e.status === 'refunded').length, 1);
    assert.equal((await t.q("SELECT count(*)::int AS n FROM audit_log WHERE store_id = $1 AND action = 'order.refund_retry' AND entity_id = $2", [demo, o.number]))[0].n, 2);
    assert.equal((await t.q("SELECT count(*)::int AS n FROM events WHERE type = 'refund.failed' AND data->'refund'->>'id' = $1", [id]))[0].n, 2, 'each failure is reported');
    // A partial refund that fails leaves a paid order, and refunding the rest does not hide it.
    up = false; const b = await buy(t, c, P['gift-card']), w = `/stores/${demo}/orders/${b.order.number}`; const part = (await m.post(`${w}/refund`, { amount: 100 }, { key: uniq() })).body; assert.deepEqual([part.payment.status, part.refunds[0].status], ['paid', 'pending']); await exhaust(part.refunds[0].id);
    up = true; const rest = (await m.post(`${w}/refund`, {}, { key: uniq() })).body; assert.deepEqual([rest.status, rest.payment.status], ['paid', 'refund_failed']); assert.equal((await m.post(`${w}/refunds/${part.refunds[0].id}/retry`)).body.status, 'refunded');
  } finally { gateway.refund = real; }
});
test('development settings never run on a public address', () => {
  for (const env of [{ FS_ROOT_DOMAIN: 'shop.example' }, { FS_ENV: 'test', FS_ROOT_DOMAIN: 'shop.example' }, { FS_BIND: '0.0.0.0' }, { FS_BIND: '::' }, { FS_TRUST_PROXY: '1' }, { FS_ROOT_DOMAIN: 'localhost.example.com' }, { FS_ROOT_DOMAIN: '127.0.0.1.example.com' }]) assert.throws(() => loadConfig(env), /FS_ENV=production/, JSON.stringify(env));
  for (const env of [{}, { FS_ROOT_DOMAIN: 'fs.localhost' }, { FS_ROOT_DOMAIN: '127.0.0.1' }, { FS_BIND: '127.0.0.1' }, { FS_BIND: '::1' }]) assert.equal(loadConfig(env).production, false);
});
test('test payments in production: not offered, not startable, not accepted', async () => {
  const live = createServices(t.app.pool, { config: { ...t.config, production: true }, log: quiet, sms: { name: 'x', enabled: true, send: async () => {} } });
  const c = await t.shop().login(); await fill(c); const o = (await order(c, { physical: false })).body, p = await pay(c, o.number); await fill(c); const next = (await order(c, { physical: false })).body;   // both from before the switch to production
  assert.ok(!(await live.payments.methods(demo)).some((x) => x.id === 'sandbox')); assert.equal((await live.payments.settings.read(demo)).providers[0].available, false);
  await assert.rejects(live.payments.create(demo, { customerId: c.customer.id }, uniq(), { orderNumber: next.number }), (e) => e.code === 'PAYMENT_METHOD_UNAVAILABLE');
  const { raw } = await live.payments.sandboxEvent(demo, c.customer.id, p.id, 'paid');
  await assert.rejects(live.payments.handleWebhook('sandbox', raw, { 'x-fs-signature': signWebhook(raw, live.payments.sandboxSecret(demo)) }), (e) => e.status === 401);
  const left = (await c.get(`/orders/${o.number}`)).body; assert.deepEqual([left.status, left.deliverables], ['pending_payment', []]);
});
test('primary domain: the earliest verified one', async () => {
  assert.equal(await t.sv.store.primaryDomain(atlas), null);
  const add = (d, status, at) => t.q(`INSERT INTO store_domains (store_id, domain, token, status, verified_at) VALUES ($1,$2,'x',$3,${at})`, [atlas, d, status]);
  await add('b.example.com', 'verified', 'now()'); await add('a.example.com', 'verified', "now() - interval '1 day'"); await add('z.example.com', 'pending', 'NULL');
  assert.equal(await t.sv.store.primaryDomain(atlas), 'a.example.com');
});
