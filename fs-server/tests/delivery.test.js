import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { ADDRESS, boot, buy, order, pay, shipTo, uniq } from './helpers.js';
import { validIban } from '../services/manual-payments.js';
let t, demo, P, m, support, S;
before(async () => { t = await boot(); demo = t.demo.id; P = t.demo.bySlug; S = `/stores/${demo}`; m = await t.admin().signIn('merchant@demo.test'); support = await t.admin().signIn('support@demo.test'); });
after(() => t?.close());
const FIELDS = [{ id: 'username', label: { ar: 'المستخدم', en: 'User' } }, { id: 'password', label: { ar: 'كلمة المرور', en: 'Password' }, secret: true }];
const PLAN = { interval: 'month', intervalCount: 1 };
const product = async (body) => { const r = await m.post(`${S}/products`, { type: 'digital', title: { ar: 'منتج', en: 'Item' }, price: 1000, digital: { kind: 'code' }, ...body }); assert.equal(r.status, 201, r.text); return r.body; };
const add = async (p, codes, variantId) => { const r = await m.post(`${S}/products/${p.id}/codes`, { codes, variantId }); assert.equal(r.status, 200, r.text); return r.body; };
const see = async (c, number) => (await c.get(`/orders/${number}`)).body;
const place = async (c, p, method, { quantity = 1, physical = false, ...extra } = {}) => { const a = await c.post('/cart/items', { productId: p.id, quantity }); assert.equal(a.status, 201, a.text); return order(c, { physical, paymentMethod: method, ...extra }); };
const confirm = (who, o, over = {}, key = uniq()) => who.post(`${S}/orders/${o.number}/confirm-payment`, { ...o.amountDue, ...over }, { key });
const renew = async (c, id) => { const r = await c.post(`/subscriptions/${id}/renew`, { paymentMethod: 'sandbox' }, { key: uniq() }); assert.equal(r.status, 201, r.text); const w = await t.webhook((await pay(c, r.body.number)).id); assert.equal(w.status, 200); return r.body; };

test('subscription credentials: labelled, encrypted, delivered once, kept on renewal', async () => {
  const p = await product({ type: 'subscription', plan: PLAN, digital: { kind: 'code', fields: FIELDS } });
  assert.equal((await add(p, [{ username: 'ann', password: 'pw-ann' }, { username: 'bob', password: 'pw-bob' }])).available, 2);
  const c = await t.shop().login(); const { order: o, payment } = await buy(t, c, p); await Promise.all([1, 2, 3].map(() => t.webhook(payment.id)));
  const [d, ...none] = (await see(c, o.number)).deliverables; assert.equal(none.length, 0); assert.equal(d.kind, 'code'); assert.deepEqual(d.fields.map((f) => [f.id, f.value, f.secret]), [['username', 'ann', false], ['password', 'pw-ann', true]]); assert.match(d.value, /ann/);
  const [s] = (await c.get('/subscriptions')).body.items; assert.equal(s.deliverables[0].fields[1].value, 'pw-ann');
  const r = await renew(c, s.id); assert.equal((await see(c, r.number)).deliverables[0].fields[0].value, 'ann'); assert.equal((await m.get(`${S}/products/${p.id}/inventory`)).body.codes.available, 1, 'renewal used no code');
  const adminView = (await m.get(`${S}/orders/${o.number}`)); assert.ok(!adminView.text.includes('pw-ann'));
  for (const table of ['digital_codes', 'audit_log', 'idempotency_keys', 'order_items']) assert.ok(!JSON.stringify(await t.q(`SELECT * FROM ${table}`)).includes('pw-ann'), table);
});
test('renewal with new credentials; a subscription that never had any gets some', async () => {
  const p = await product({ type: 'subscription', plan: PLAN, digital: { kind: 'code', renewal: 'new' } }); await add(p, ['N-1', 'N-2']);
  const c = await t.shop().login(); await buy(t, c, p); const id = (await c.get('/subscriptions')).body.items[0].id; await renew(c, id);
  const s = (await c.get('/subscriptions')).body.items[0]; assert.deepEqual(s.deliverables.map((d) => d.value), ['N-2']);
  assert.equal((await c.post(`/subscriptions/${id}/renew`, {}, { key: uniq() })).code, 'OUT_OF_STOCK');
  const q = await product({ type: 'subscription', plan: PLAN, digital: null }); const k = await t.shop().login(); await buy(t, k, q);
  await m.patch(`${S}/products/${q.id}`, { digital: { kind: 'code' } }); await add(q, ['LATE-1']); const r = await renew(k, (await k.get('/subscriptions')).body.items[0].id); assert.equal((await see(k, r.number)).deliverables[0].value, 'LATE-1');
});
test('validation of the new product settings and code entries', async () => {
  const bad = async (b) => assert.ok([400, 422].includes((await m.post(`${S}/products`, { type: 'digital', title: 'x', price: 1, ...b })).status), JSON.stringify(b));
  await bad({ type: 'service', digital: { kind: 'code' } }); await bad({ type: 'physical', stockPolicy: 'manual' }); await bad({ digital: { kind: 'code', fields: [FIELDS[0], FIELDS[0]] } }); await bad({ digital: { kind: 'code', renewal: 'new' } }); await bad({ stockPolicy: 'maybe' });
  const p = await product({ digital: { kind: 'code', fields: FIELDS } });
  for (const codes of [['plain'], [{ username: 'a' }], [{ username: 'a', password: 'SECRET-X', extra: 'z' }]]) { const r = await m.post(`${S}/products/${p.id}/codes`, { codes }); assert.ok([400, 422].includes(r.status)); assert.ok(!r.text.includes('SECRET-X')); }
  assert.deepEqual([(await add(p, [{ username: 'a', password: 'b' }])).added, (await add(p, [{ password: 'b', username: 'a' }])).skipped], [1, 1]);
});
test('out of stock: deny refuses, manual accepts, tells the truth and delivers first come first served', async () => {
  const no = await product({}); assert.equal((await t.shop().start().then((c) => c.post('/cart/items', { productId: no.id, quantity: 1 }))).code, 'OUT_OF_STOCK');
  const p = await product({ stockPolicy: 'manual', deliveryEstimate: { ar: 'خلال ساعتين', en: 'Within two hours' } });
  const view = async () => (await t.shop().get(`/products/${p.slug}?locale=en`)).body; assert.deepEqual([(await view()).inStock, (await view()).delivery], [true, { mode: 'manual', text: 'Within two hours' }]);
  const buyers = []; for (const quantity of [1, 2, 1]) { const c = await t.shop().login(); buyers.push([c, (await buy(t, c, p, { quantity })).order.number]); }
  const state = async () => { const out = []; for (const [c, n] of buyers) { const o = await see(c, n); out.push([o.fulfilment, o.deliverables.length]); } return out; };
  assert.deepEqual(await state(), [['awaiting_stock', 0], ['awaiting_stock', 0], ['awaiting_stock', 0]]);
  const list = async () => (await m.get(`${S}/orders?fulfilment=awaiting_stock&pageSize=100`)).body.items.map((o) => o.number); for (const [, n] of buyers) assert.ok((await list()).includes(n));
  assert.ok((await m.get(`${S}/stats`)).body.ordersAwaitingStock >= 3); assert.equal((await see(...buyers[0])).items[0].awaitingQuantity, 1);
  assert.equal((await add(p, ['F-1', 'F-2'])).fulfilledOrders, 2); assert.deepEqual(await state(), [[null, 1], ['awaiting_stock', 1], ['awaiting_stock', 0]]);
  await add(p, ['F-3', 'F-4', 'F-5']); assert.deepEqual(await state(), [[null, 1], [null, 2], [null, 1]]); assert.equal((await see(...buyers[0])).deliverables[0].value, 'F-1');
  assert.equal((await view()).delivery.mode, 'instant'); const c = await t.shop().start(); assert.equal((await c.post('/cart/items', { productId: p.id, quantity: 3 })).body.items[0].delivery.mode, 'manual', 'one left, three wanted');
});
test('waiting: unpaid orders get nothing, refunded ones leave the queue, the first period starts on delivery', async () => {
  const p = await product({ type: 'subscription', plan: PLAN, stockPolicy: 'manual' });
  const u = await t.shop().login(); const unpaid = (await place(u, p, 'sandbox')).body;
  const a = await t.shop().login(), oa = (await buy(t, a, p)).order.number, b = await t.shop().login(), ob = (await buy(t, b, p)).order.number;
  assert.equal((await m.post(`${S}/orders/${oa}/refund`, {}, { key: uniq() })).status, 200);
  await t.q("UPDATE subscriptions s SET starts_at = starts_at - interval '3 days', ends_at = ends_at - interval '3 days' WHERE product_id = $1", [p.id]);
  assert.equal((await b.get('/subscriptions')).body.items[0].awaitingDelivery, true);
  assert.equal((await add(p, ['W-1'])).fulfilledOrders, 1); assert.deepEqual([(await see(a, oa)).deliverables, (await see(u, unpaid.number)).deliverables], [[], []]); assert.equal((await see(b, ob)).deliverables[0].value, 'W-1');
  const [s] = (await b.get('/subscriptions')).body.items; assert.ok(Date.now() - new Date(s.startsAt) < 60000); assert.ok(new Date(s.endsAt) - Date.now() > 27 * 864e5); assert.equal(s.awaitingDelivery, false);
});
test('concurrency: codes arriving while orders are paid; every code used once and nobody forgotten', async () => {
  const p = await product({ stockPolicy: 'manual' }); const open = [];
  for (let i = 0; i < 10; i++) { const c = await t.shop().login(); const o = (await place(c, p, 'sandbox')).body; open.push({ c, o, pay: await pay(c, o.number) }); }
  await Promise.all([...open.map((x) => t.webhook(x.pay.id)), ...[0, 1, 2, 3].map((k) => add(p, [0, 1].map((n) => `C-${k}-${n}`)))]);
  await t.jobs.runOnce(['awaiting_stock']); const got = (await Promise.all(open.map((x) => see(x.c, x.o.number)))).flatMap((o) => o.deliverables.map((d) => d.value));
  assert.equal(got.length, 8); assert.equal(new Set(got).size, 8); await add(p, ['C-9', 'C-10', 'C-11']);
  const all = await Promise.all(open.map((x) => see(x.c, x.o.number))); assert.ok(all.every((o) => o.fulfilment === null && o.deliverables.length === 1));
  const [n] = await t.q("SELECT count(*)::int AS n FROM digital_codes WHERE product_id = $1 AND status = 'available'", [p.id]); assert.equal(n.n, 1);
});
test('a code released by a cancelled order reaches the next one waiting through the job', async () => {
  const p = await product({ stockPolicy: 'manual' }); await add(p, ['R-1']); const a = await t.shop().login(), held = (await place(a, p, 'sandbox')).body, b = await t.shop().login(), o = (await buy(t, b, p)).order.number;
  assert.equal((await see(b, o)).fulfilment, 'awaiting_stock'); await m.patch(`${S}/orders/${held.number}`, { status: 'cancelled' }); await t.jobs.runOnce(['awaiting_stock']); assert.equal((await see(b, o)).deliverables[0].value, 'R-1');
});

test('bank transfer: details only for the owner of the unpaid order, delivery only after confirmation', async () => {
  const c = await t.shop().login(), o = (await place(c, P['gift-card'], 'bank_transfer')).body; assert.equal(o.status, 'pending_payment');
  const mine = await see(c, o.number); assert.equal(mine.payment.instructions.accounts[0].iban, 'SA0380000000608010167519'); assert.equal(mine.payment.instructions.amount.amount, 10000); assert.deepEqual(mine.deliverables, []);
  for (const url of ['/store', '/orders', '/checkout/payment-methods']) assert.ok(!(await c.get(url)).text.includes('SA0380'), url);
  const other = await t.shop().login(); assert.equal((await other.get(`/orders/${o.number}`)).status, 404); assert.equal((await other.post(`/orders/${o.number}/transfer`, { reference: 'X' })).status, 404);
  const start = await pay(c, o.number); assert.deepEqual([start.kind, start.redirectUrl], ['manual', null]);
  await t.q("UPDATE orders SET expires_at = now() + interval '5 minutes' WHERE number = $1 AND store_id = $2", [o.number, demo]);
  const sent = await c.post(`/orders/${o.number}/transfer`, { reference: 'TRX-9', senderName: 'A' }); assert.equal(sent.status, 200, sent.text); assert.equal(sent.body.status, 'pending_payment'); assert.equal(sent.body.payment.transfer.reference, 'TRX-9'); assert.ok(new Date(sent.body.expiresAt) - Date.now() > 47 * 36e5);
  assert.ok((await m.get(`${S}/orders?payment=awaiting_confirmation&pageSize=100`)).body.items.some((x) => x.number === o.number && x.canConfirmPayment));
  assert.equal((await confirm(support, mine)).status, 403); assert.equal((await confirm(await t.admin().signIn('merchant@atlas.test'), mine)).status, 404); assert.equal((await confirm(m, mine, {}, '')).status, 400, 'key required');
  for (const over of [{ amount: 9999 }, { amount: 10001 }, { currency: 'USD' }]) assert.equal((await confirm(m, mine, over)).code, 'PAYMENT_MISMATCH');
  const key = uniq(), rs = await Promise.all([confirm(m, mine, {}, key), confirm(m, mine, {}, key), confirm(m, mine), confirm(m, mine)]); const won = rs.filter((r) => r.status === 200); assert.ok(won.length === 1 || (won.length === 2 && rs[0].status === 200 && rs[1].status === 200), 'one confirmation, or one and its replay'); assert.ok(rs.every((r) => r.status === 200 || r.code === 'NOT_CONFIRMABLE'));
  assert.equal((await t.q('SELECT count(*)::int AS n FROM payments p JOIN orders x ON x.id = p.order_id WHERE x.number = $1 AND x.store_id = $2', [o.number, demo]))[0].n, 1);
  const done = await see(c, o.number); assert.equal(done.status, 'paid'); assert.equal(done.deliverables.length, 1); assert.equal(done.payment.instructions, undefined);
  const log = (await m.get(`${S}/audit-log?action=order.payment_confirmed`)).body.items.filter((e) => e.entityId === o.number); assert.equal(log.length, 1); assert.deepEqual([log[0].after.amount, log[0].after.reference, log[0].actor.id], [10000, 'TRX-9', m.user.id]);
  const back = await m.post(`${S}/orders/${o.number}/refund`, {}, { key: uniq() }); assert.equal(back.status, 200, back.text); assert.deepEqual([back.body.refunds[0].status, back.body.refunds[0].manual], ['succeeded', true]);
});
test('no shortcut to paid: gateway orders, cancelled orders and direct SQL', async () => {
  const c = await t.shop().login(), o = (await place(c, P['gift-card'], 'sandbox')).body; assert.equal((await confirm(m, o)).code, 'NOT_MANUAL_PAYMENT'); assert.equal((await c.post(`/orders/${o.number}/transfer`, { reference: 'X' })).code, 'TRANSFER_NOT_EXPECTED');
  const d = await t.shop().login(), b = (await place(d, P['gift-card'], 'bank_transfer')).body; await t.q('UPDATE orders SET expires_at = now() WHERE number = $1 AND store_id = $2', [b.number, demo]); await t.jobs.runOnce(['order_expiry']);
  assert.equal((await see(d, b.number)).status, 'cancelled'); assert.equal((await confirm(m, b)).code, 'NOT_CONFIRMABLE');
  const [row] = await t.q('SELECT id FROM orders WHERE number = $1 AND store_id = $2', [b.number, demo]); await assert.rejects(t.as(demo, "INSERT INTO payments (store_id, order_id, provider, provider_ref, amount, currency, status) VALUES ($1,$2,'cod','x',1,'SAR','paid')", [demo, row.id]), { code: '23514' });
  assert.equal((await t.shop().raw('POST', '/webhooks/payments/bank_transfer', { body: '{}' })).status, 401);
});
test('cash on delivery: physical only, by area, server-priced fee, ships before it is paid', async () => {
  const c = await t.shop().login(); await c.post('/cart/items', { productId: P['ceramic-mug'].id, quantity: 1 });
  const cod = (await c.get('/checkout/payment-methods?country=SA')).body.items.find((x) => x.id === 'cod'); assert.deepEqual([cod.available, cod.fee.amount, cod.total.amount - cod.fee.amount], [true, 1500, (await c.get('/cart')).body.totals.total.amount]);
  assert.equal((await c.get('/checkout/payment-methods?country=AE')).body.items.find((x) => x.id === 'cod').reason, 'not_in_area');
  const stock = async () => (await m.get(`${S}/products/${P['ceramic-mug'].id}`)).body.stock, was = await stock();
  const r = await order(c, { paymentMethod: 'cod' }); assert.equal(r.status, 201, r.text); const o = r.body, a = o.totals; assert.equal(a.paymentFee.amount, 1500); assert.equal(a.total.amount, a.subtotal.amount - a.discount.amount + a.shipping.amount + 1500); assert.equal(o.amountDue.amount, a.total.amount);
  const go = (status) => m.patch(`${S}/orders/${o.number}`, { status }); assert.equal((await go('completed')).status, 409); assert.equal((await go('shipped')).status, 200); assert.equal((await go('delivered')).status, 200); assert.equal((await go('completed')).status, 409, 'not before payment');
  assert.equal((await see(c, o.number)).payment.status, 'pending'); const ok = await confirm(m, o); assert.equal(ok.status, 200, ok.text); assert.deepEqual([ok.body.status, ok.body.payment.status], ['delivered', 'paid']); assert.equal((await go('completed')).status, 200);
  const k = await t.shop().login(), x = (await place(k, P['ceramic-mug'], 'cod', { physical: true })).body; await m.patch(`${S}/orders/${x.number}`, { status: 'shipped' }); assert.equal((await m.patch(`${S}/orders/${x.number}`, { status: 'cancelled' })).status, 200); assert.equal(await stock(), was - 1, 'a refused parcel returns to stock');
  const e = await t.shop().login(); await e.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 }); assert.equal((await order(e, { physical: false, paymentMethod: 'cod' })).code, 'PAYMENT_METHOD_UNAVAILABLE'); await e.post('/cart/items', { productId: P['ceramic-mug'].id, quantity: 1 }); assert.equal((await order(e, { paymentMethod: 'cod' })).code, 'PAYMENT_METHOD_UNAVAILABLE', 'mixed cart');
  for (const extra of [{ paymentFee: 0 }, { fee: 0 }]) { const y = await t.shop().login(), z = await place(y, P['ceramic-mug'], 'cod', { physical: true, ...extra }); if (z.status === 201) assert.equal(z.body.totals.paymentFee.amount, 1500); else assert.equal(z.status, 400); }
});
test('cash fee: exclusive tax, another currency, and a wallet that covers the order', async () => {
  const am = await t.admin().signIn('merchant@atlas.test'), A = `/stores/${t.atlas.id}/payments-settings`; assert.equal((await am.patch(A, { manualMethods: [{ id: 'cod', enabled: true, config: { fee: 500 } }] })).status, 200);
  const address = { name: 'A', country: 'US', city: 'Austin', street: '1 Main St', phone: '+12025550148' }, c = await t.shop('atlas').login('+12025550148'); await c.post('/cart/currency', { currency: 'EUR' }); await c.post('/cart/items', { productId: t.atlas.bySlug['steel-bottle'].id, quantity: 1 });
  const o = (await c.post('/orders', { contact: { name: 'A', phone: '+12025550148' }, address, shippingMethodId: await shipTo(c, address), paymentMethod: 'cod' }, { key: uniq() })).body; const n = Object.fromEntries(Object.entries(o.totals).map(([k, x]) => [k, x.amount]));
  assert.equal(n.paymentFee, 460); assert.equal(n.tax, Math.round((n.subtotal + n.shipping + 460) * 0.08)); assert.equal(n.total, n.subtotal + n.shipping + 460 + n.tax);
  const w = await t.shop().login(); assert.equal((await m.post(`${S}/customers/${w.customer.id}/wallet`, { amount: 9400, reason: 'x' }, { key: uniq() })).status, 200); const free = (await place(w, P['ceramic-mug'], 'cod', { physical: true, useWallet: true })).body; assert.deepEqual([free.totals.total.amount, free.totals.paymentFee.amount, free.payment.status], [9400, 0, 'paid']);
});
test('payment settings: IBAN check, no bank account no method, masked audit, other roles kept out', async () => {
  assert.equal(validIban('SA0380000000608010167519'), true); assert.equal(validIban('SA0380000000608010167518'), false);
  const u = `${S}/payments-settings`, bank = (config, enabled = true) => m.patch(u, { manualMethods: [{ id: 'bank_transfer', enabled, config }] });
  for (const accounts of [[], [{ bankName: 'B', accountName: 'N' }], [{ bankName: 'B', accountName: 'N', iban: 'SA0380000000608010167518' }]]) assert.ok([400, 422].includes((await bank({ accounts })).status));
  const r = await bank({ accounts: [{ bankName: 'B', accountName: 'N', iban: 'sa03 8000 0000 6080 1016 7519' }], expiryHours: 24 }); assert.equal(r.status, 200, r.text); assert.equal(r.body.manualMethods[0].config.accounts[0].iban, 'SA0380000000608010167519'); assert.ok(r.body.providers.some((p) => p.id === 'sandbox'));
  assert.ok(!(await m.get(`${S}/audit-log?action=payment_settings`)).text.includes('SA0380')); assert.equal((await support.get(u)).status, 403);
  assert.ok(!(await t.shop('atlas').get('/store')).body.paymentMethods.some((x) => x.id === 'bank_transfer'), 'other store unaffected');
});
test('subscriptions renew by bank transfer and extend only on confirmation', async () => {
  const c = await t.shop().login(); await buy(t, c, P['media-library-pass']); const [s] = (await c.get('/subscriptions')).body.items, r = (await c.post(`/subscriptions/${s.id}/renew`, { paymentMethod: 'bank_transfer' }, { key: uniq() })).body;
  assert.equal(r.payment.method, 'bank_transfer'); assert.equal((await c.get('/subscriptions')).body.items[0].endsAt, s.endsAt); assert.equal((await confirm(m, r)).status, 200); assert.ok(new Date((await c.get('/subscriptions')).body.items[0].endsAt) > new Date(s.endsAt)); assert.equal(ADDRESS.country, 'SA');
});
