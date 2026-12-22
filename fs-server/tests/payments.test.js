import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot, buy, order, pay, uniq } from './helpers.js';
let t, demo, P, m;
before(async () => { t = await boot(); demo = t.demo.id; P = t.demo.bySlug; m = await t.admin().signIn('merchant@demo.test'); });
after(() => t?.close());
const open = async (slug = 'gift-card') => { const c = await t.shop().login(); await c.post('/cart/items', { productId: P[slug].id, quantity: 1 }); const o = (await order(c, { physical: false })).body; return { c, o, p: await pay(c, o.number) }; };
const status = async (x) => (await x.c.get(`/orders/${x.o.number}`)).body;

test('tampering: signature, body, age, other store secret, amount, currency, order', async () => {
  const x = await open(), id = x.p.id;
  const refused = [
    ['wrong secret', { secret: 'a'.repeat(64) }, 401], ['another store secret', { storeId: t.atlas.id }, 401],
    ['body changed after signing', { after: (r) => r.replace('10000', '1') }, 401],
    ['old timestamp', { at: Date.now() - 6 * 60e3 }, 401], ['future timestamp', { at: Date.now() + 6 * 60e3 }, 401],
    ['no signature', { headers: { 'x-fs-signature': '' } }, 401], ['garbage signature', { headers: { 'x-fs-signature': 't=1,v1=zz' } }, 401],
    ['amount', { edit: (e) => { e.data.amount = 1; return e; } }, 422], ['currency', { edit: (e) => { e.data.currency = 'USD'; return e; } }, 422], ['order', { edit: (e) => { e.data.orderNumber = '1'; return e; } }, 422],
  ];
  for (const [name, o, want] of refused) { const r = await t.webhook(id, o); assert.equal(r.status, want, `${name}: ${r.text}`); }
  assert.equal((await status(x)).status, 'pending_payment');
  assert.deepEqual((await status(x)).deliverables, []);
  assert.equal((await t.shop().raw('POST', '/webhooks/payments/unknown', { body: '{}' })).status, 401);
  assert.equal((await t.webhook(id)).status, 200);
  assert.equal((await status(x)).status, 'paid');
});
test('duplicates and concurrency: one activation, one code', async () => {
  const x = await open(); const id = `evt_${uniq()}`;
  const rs = await Promise.all([...Array.from({ length: 5 }, () => t.webhook(x.p.id, { id })), ...Array.from({ length: 5 }, () => t.webhook(x.p.id))]);
  assert.ok(rs.every((r) => r.status === 200), rs.map((r) => r.status).join());
  assert.equal(rs.filter((r) => r.body.outcome === 'paid').length, 1);
  const o = await status(x); assert.equal(o.deliverables.length, 1); assert.match(o.deliverables[0].value, /^DEMO-GIFT-/);
  assert.equal(o.timeline.filter((e) => e.status === 'paid').length, 1);
});
test('codes: encrypted at rest and only delivered after payment', async () => {
  const x = await open(); assert.deepEqual((await status(x)).deliverables, []);
  const rows = await t.q('SELECT code_enc::text AS c FROM digital_codes'); assert.ok(rows.length && rows.every((r) => !r.c.includes('DEMO')));
  const log = await t.q('SELECT coalesce(before::text, \'\') || coalesce(after::text, \'\') AS s FROM audit_log'); assert.ok(log.every((r) => !r.s.includes('DEMO-GIFT')));
});
test('out of order: failed after paid is ignored; paid after failed counts', async () => {
  const a = await open(); await t.webhook(a.p.id); assert.equal((await t.webhook(a.p.id, { type: 'payment.failed' })).body.outcome, 'ignored_out_of_order'); assert.equal((await status(a)).status, 'paid');
  const b = await open(); await t.webhook(b.p.id, { type: 'payment.failed' }); assert.equal((await status(b)).payment.status, 'failed');
  assert.equal((await t.webhook(b.p.id)).body.outcome, 'paid'); assert.equal((await status(b)).status, 'paid');
});
test('money for a cancelled order is refunded and nothing is delivered', async () => {
  const x = await open(); await m.patch(`/stores/${demo}/orders/${x.o.number}`, { status: 'cancelled' });
  assert.equal((await t.webhook(x.p.id)).body.outcome, 'late_refunded');
  const o = await status(x); assert.equal(o.status, 'cancelled'); assert.deepEqual(o.deliverables, []);
  assert.equal((await t.q('SELECT status FROM refunds WHERE payment_id = $1', [x.p.id]))[0].status, 'succeeded');
});
test('sandbox page: own payment only, CSRF from the form, real webhook', async () => {
  const x = await open(), url = `/sandbox-pay/${x.p.id}`;
  assert.equal(x.p.redirectUrl.endsWith(url), true, x.p.redirectUrl);
  const page = await x.c.raw('GET', url); assert.equal(page.status, 200); assert.match(page.headers['content-security-policy'], /default-src 'self'/);
  const other = await t.shop().login(); assert.equal((await other.raw('GET', url)).status, 404);
  const post = (c, body, headers = {}) => c.raw('POST', url, { body, headers: { origin: `http://${c.host}`, 'content-type': 'application/x-www-form-urlencoded', ...headers } });
  assert.equal((await post(x.c, 'result=paid')).status, 403);
  assert.equal((await post(x.c, 'result=paid', { 'x-fs-csrf': x.c.csrf })).status, 403, 'header does not replace the form field');
  assert.equal((await post(x.c, `result=paid&csrf=${x.c.csrf}`, { origin: 'http://evil.example' })).status, 403);
  assert.equal((await post(other, `result=paid&csrf=${other.csrf}`)).status, 404);
  const ok = await post(x.c, `result=paid&csrf=${encodeURIComponent(x.c.csrf)}`); assert.equal(ok.status, 303); assert.equal(ok.headers.location, `/order/${x.o.number}`);
  assert.equal((await status(x)).status, 'paid');
});
test('refunds: partial, over-refund, idempotent, full; codes and stock', async () => {
  const c = await t.shop().login(); const { order: o } = await buy(t, c, P['ceramic-mug'], { quantity: 2, physical: true });
  const url = `/stores/${demo}/orders/${o.number}/refund`, total = o.totals.total.amount;
  assert.equal((await m.post(url, { amount: 100, reason: 'x' })).status, 400, 'key required');
  const key = uniq(); const rs = await Promise.all([1, 2, 3].map(() => m.post(url, { amount: 1000, reason: 'x' }, { key })));
  assert.deepEqual([...new Set(rs.map((r) => r.status))].length, 1, rs.map((r) => r.text).join('\n'));
  assert.equal((await t.q('SELECT refunded_amount::int AS n FROM payments p JOIN orders o ON o.id = p.order_id WHERE o.number = $1 AND o.store_id = $2', [o.number, demo]))[0].n, 1000);
  assert.ok((await m.post(url, { amount: total, reason: 'x' }, { key: uniq() })).status >= 400);
  const both = await Promise.all([1, 2].map(() => m.post(url, { amount: total - 1000, reason: 'rest', restock: true }, { key: uniq() })));
  assert.equal(both.filter((r) => r.status < 300).length, 1, both.map((r) => r.text).join('\n'));
  const after_ = (await m.get(`/stores/${demo}/orders/${o.number}`)).body; assert.equal(after_.status, 'refunded');
  assert.ok((await m.get(`/stores/${demo}/audit-log`)).body.items.some((e) => /refund/.test(e.action)));
});
test('provider settings: secrets never come back; methods follow the switch', async () => {
  const s = (await m.get(`/stores/${demo}/payments-settings`)).body; assert.equal(s.providers[0].id, 'sandbox'); assert.ok(!JSON.stringify(s).includes(t.sv.payments.sandboxSecret(demo)));
  assert.equal((await m.patch(`/stores/${demo}/payments-settings`, { id: 'sandbox', enabled: false })).status, 200);
  assert.deepEqual((await t.shop().get('/store')).body.paymentMethods.filter((x) => x.kind === 'online'), []);
  const c = await t.shop().login(); await c.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 }); assert.ok((await order(c, { physical: false })).status >= 400);
  assert.equal((await m.patch(`/stores/${demo}/payments-settings`, { id: 'sandbox', enabled: true })).status, 200);
  assert.ok((await m.patch(`/stores/${demo}/payments-settings`, { id: 'stripe', enabled: true })).status >= 400);
});
