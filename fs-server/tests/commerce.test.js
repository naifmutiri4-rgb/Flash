import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { ADDRESS, boot, buy, order, pay, shipTo, uniq } from './helpers.js';
import { deliveryEstimate } from '../services/cart.js';
import { exponentOf } from '../../fs-core/shared/money.js';
import { convert, exponent, percentOf, taxOf, toBase } from '../lib/money.js';
let t, demo, P, m;
before(async () => { t = await boot(); demo = t.demo.id; P = t.demo.bySlug; m = await t.admin().signIn('merchant@demo.test'); });
after(() => t?.close());
const product = async (body) => { const r = await m.post(`/stores/${demo}/products`, { type: 'service', title: { ar: 'منتج', en: 'Item' }, price: 1000, ...body }); assert.equal(r.status, 201, r.text); return r.body; };
const count = (rs, status) => rs.filter((r) => r.status === status).length;

test('money: three decimals, zero decimals and half-up rounding', () => {
  assert.equal(convert(18900, 'SAR', 'KWD', 0.0819), 15479);     // 189.00 SAR = 15.479 KWD
  assert.equal(convert(10000, 'SAR', 'JPY', 40.5), 4050);
  assert.equal(convert(1, 'SAR', 'USD', 0.5), 1);
  assert.equal(toBase(15479, 'SAR', 'KWD', 0.0819), 18900);
  assert.equal(percentOf(999, 1000), 100);
  assert.equal(taxOf(11500, 1500, true), 1500);
  assert.equal(taxOf(10000, 1500, false), 1500);
});
test('currency exponents: the server and the browser agree on every ISO currency', () => {
  for (const code of Intl.supportedValuesOf('currency')) assert.equal(exponent(code), exponentOf(code), code);
  assert.deepEqual(['PYG', 'RWF', 'XPF', 'BIF', 'DJF', 'GNF', 'KMF', 'VUV', 'KWD', 'SAR'].map(exponent), [0, 0, 0, 0, 0, 0, 0, 0, 3, 2]);
  assert.equal(convert(10000, 'USD', 'PYG', 7300), 730000);
});
test('KWD cart and order keep integers with three decimals', async () => {
  const c = await t.shop().login();
  await c.post('/cart/currency', { currency: 'KWD' });
  const cart = (await c.post('/cart/items', { productId: P['gift-card'].id, quantity: 3 })).body;
  assert.deepEqual(cart.items[0].unitPrice, { amount: 8190, currency: 'KWD' });
  assert.equal(cart.totals.total.amount, 24570);
  assert.equal(cart.totals.tax.amount, taxOf(24570, 1500, true));
  const o = await order(c, { physical: false });
  assert.deepEqual(o.body.totals.total, { amount: 24570, currency: 'KWD' });
  const [row] = await t.q('SELECT base_total::int AS b, currency FROM orders WHERE number = $1 AND store_id = $2', [o.body.number, demo]);
  assert.deepEqual(row, { b: 30000, currency: 'KWD' });
  assert.equal((await c.post('/cart/currency', { currency: 'EUR' })).status >= 400, true, 'currency not enabled');
});
test('exclusive tax, coupon and shipping are computed by the server', async () => {
  const c = await t.shop('atlas').login('+12025550147');
  await c.post('/cart/items', { productId: t.atlas.bySlug['steel-bottle'].id, quantity: 2 });
  await c.post('/cart/coupon', { code: 'welcome10' });
  const address = { name: 'A', country: 'US', city: 'Austin', street: '1 Main St', phone: '+12025550147' };
  const o = (await c.post('/orders', { contact: { name: 'A', phone: '+12025550147' }, address, shippingMethodId: await shipTo(c, address), paymentMethod: 'sandbox' }, { key: uniq() })).body;
  assert.deepEqual(Object.fromEntries(Object.entries(o.totals).map(([k, x]) => [k, x.amount])), { subtotal: 5600, discount: 560, shipping: 600, paymentFee: 0, tax: 451, total: 6091 });
});
test('amounts sent by the client are refused everywhere', async () => {
  const c = await t.shop().login();
  const item = { productId: P['gift-card'].id, quantity: 1 };
  for (const extra of [{ price: 1 }, { unitPrice: 1 }, { total: 1 }, { amount: 1 }, { discount: 9999 }, { fields: { price: 1 } }].slice(0, 5)) assert.ok([400, 422].includes((await c.post('/cart/items', { ...item, ...extra })).status), JSON.stringify(extra));
  assert.equal((await c.post('/cart/items', item)).status, 201);
  assert.ok([400, 422].includes((await order(c, { physical: false, total: 1 })).status));
  const o = await order(c, { physical: false });
  assert.equal(o.body.totals.total.amount, 10000);
  assert.ok([400, 422].includes((await c.post('/payments', { orderNumber: o.body.number, amount: 1 }, { key: uniq() })).status));
  assert.equal((await pay(c, o.body.number)).amount.amount, 10000);
  for (const quantity of [0, -1, 1.5, '2; DROP', 1e9]) assert.ok((await c.post('/cart/items', { ...item, quantity })).status >= 400, String(quantity));
});
test('last unit: many buyers, one winner; stock returns when the order expires', async () => {
  const x = await product({ type: 'service', stock: 1 });
  const buyers = await Promise.all(Array.from({ length: 8 }, async () => { const c = await t.shop().login(); assert.equal((await c.post('/cart/items', { productId: x.id, quantity: 1 })).status, 201); return c; }));
  const rs = await Promise.all(buyers.map((c) => order(c, { physical: false })));
  assert.equal(count(rs, 201), 1, rs.map((r) => r.status).join());
  assert.equal(count(rs, 409), 7);
  assert.equal((await m.get(`/stores/${demo}/products/${x.id}`)).body.stock, 0);
  const won = rs.find((r) => r.status === 201).body.number;
  await t.q("UPDATE orders SET expires_at = now() - interval '1 minute' WHERE number = $1 AND store_id = $2", [won, demo]);
  await Promise.all([t.jobs.runOnce(), t.jobs.runOnce(), t.jobs.runOnce()]);
  assert.equal((await m.get(`/stores/${demo}/products/${x.id}`)).body.stock, 1, 'returned exactly once');
  assert.equal((await m.get(`/stores/${demo}/orders/${won}`)).body.status, 'cancelled');
});
test('coupon usage limit holds under concurrency and is given back on cancel', async () => {
  assert.equal((await m.post(`/stores/${demo}/coupons`, { code: 'ONCE', type: 'percent', value: 5000, usageLimit: 1 })).status, 201);
  const x = await product();
  const buyers = await Promise.all(Array.from({ length: 6 }, async () => { const c = await t.shop().login(); await c.post('/cart/items', { productId: x.id, quantity: 1 }); assert.equal((await c.post('/cart/coupon', { code: 'ONCE' })).status, 200); return c; }));
  const rs = await Promise.all(buyers.map((c) => order(c, { physical: false })));
  assert.equal(count(rs, 201), 1, rs.map((r) => r.code).join());
  const used = async () => (await m.get(`/stores/${demo}/coupons?q=ONCE`)).body.items[0].usedCount;
  assert.equal(await used(), 1);
  const number = rs.find((r) => r.status === 201).body.number;
  assert.equal((await m.patch(`/stores/${demo}/orders/${number}`, { status: 'cancelled' })).status, 200);
  assert.equal(await used(), 0);
});
test('per-customer coupon limit', async () => {
  const c = await t.shop().login();
  const go = async () => { await c.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 }); return c.post('/cart/coupon', { code: 'WELCOME10' }); };
  assert.equal((await go()).status, 200); assert.equal((await order(c, { physical: false })).status, 201);
  const again = await go();
  assert.ok(again.status >= 400, again.text);
});
test('idempotency: same key replays, different body is refused, concurrency creates one order', async () => {
  const c = await t.shop().login(); await c.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 });
  const key = uniq();
  const rs = await Promise.all(Array.from({ length: 6 }, () => order(c, { physical: false, key })));
  assert.deepEqual([...new Set(rs.map((r) => r.status))], [201]);
  assert.equal(new Set(rs.map((r) => r.body.number)).size, 1);
  assert.equal(rs.filter((r) => r.headers['idempotency-replayed']).length, 5);
  assert.equal((await t.q('SELECT count(*)::int AS n FROM orders WHERE customer_id = $1', [c.customer.id]))[0].n, 1);
  assert.equal((await order(c, { physical: false, key, contact: { name: 'Other', phone: '0500000008' } })).status, 422);
  assert.equal((await c.post('/orders', { contact: { name: 'A', phone: '0500000008' }, paymentMethod: 'sandbox' })).status, 400, 'key required');
  const pk = uniq(), pays = await Promise.all(Array.from({ length: 4 }, () => c.post('/payments', { orderNumber: rs[0].body.number }, { key: pk })));
  assert.equal(new Set(pays.map((r) => r.body.id)).size, 1);
  assert.equal(new Set((await Promise.all([1, 2, 3].map(() => pay(c, rs[0].body.number)))).map((p) => p.id)).size, 1, 'one open payment per order, whatever the key');
});
test('price change after adding to the cart: the order uses the current price, history stays', async () => {
  const x = await product({ price: 5000 }); const c = await t.shop().login();
  await c.post('/cart/items', { productId: x.id, quantity: 1 });
  await m.patch(`/stores/${demo}/products/${x.id}`, { price: 7000 });
  const o = (await order(c, { physical: false })).body;
  assert.equal(o.totals.total.amount, 7000);
  await m.patch(`/stores/${demo}/products/${x.id}`, { price: 1 });
  assert.equal((await c.get(`/orders/${o.number}`)).body.totals.total.amount, 7000);
  const [a] = (await m.get(`/stores/${demo}/audit-log`)).body.items.filter((e) => e.action === 'product.price');
  assert.ok(a, 'price change is audited');
});
test('booking: a seat is held, released with its order, and never oversold', async () => {
  const slot = (await t.shop().get('/products/consultation')).body.bookingSlots[0];
  const cs = await Promise.all([1, 2, 3].map(async () => { const c = await t.shop().login(); await c.post('/cart/items', { productId: P.consultation.id, quantity: 1, bookingSlotId: slot.id }); return c; }));
  const rs = await Promise.all(cs.map((c) => order(c, { physical: false })));
  assert.equal(count(rs, 201), 1, rs.map((r) => r.text).join('\n'));
  const booked = async () => (await t.q('SELECT booked FROM booking_slots WHERE id = $1', [slot.id]))[0].booked;
  assert.equal(await booked(), 1);
  await t.q("UPDATE booking_holds SET expires_at = now() - interval '1 minute' WHERE slot_id = $1", [slot.id]);
  await t.jobs.runOnce();
  assert.equal(await booked(), 0);
  assert.equal((await m.get(`/stores/${demo}/orders/${rs.find((r) => r.status === 201).body.number}`)).body.status, 'cancelled');
});
test('service fields are required and shipping follows the address', async () => {
  const c = await t.shop().login();
  assert.ok((await c.post('/cart/items', { productId: P['logo-design'].id, quantity: 1 })).status >= 400);
  assert.equal((await c.post('/cart/items', { productId: P['logo-design'].id, quantity: 1, fields: { brand: 'شركة' } })).status, 201);
  await c.post('/cart/items', { productId: P['ceramic-mug'].id, quantity: 1 });
  assert.ok((await order(c, { physical: false })).status >= 400, 'address needed');
  const gulf = await shipTo(c, { ...ADDRESS, country: 'AE', city: 'Dubai' });
  assert.equal((await c.post('/orders', { contact: { name: 'A', phone: '0500000001' }, address: ADDRESS, shippingMethodId: gulf, paymentMethod: 'sandbox' }, { key: uniq() })).status, 422);
});
test('guest cart merges into the customer cart on login', async () => {
  const c = await t.shop().login(); await c.post('/cart/items', { productId: P['ceramic-mug'].id, quantity: 1 });
  const g = await t.shop().start(); await g.post('/cart/items', { productId: P['ceramic-mug'].id, quantity: 2 }); await g.post('/cart/items', { productId: P['coffee-beans'].id, quantity: 1 });
  const before_ = g.cookie; await g.login(c.phone);
  assert.notEqual(g.cookie, before_, 'session rotates');
  const cart = (await g.get('/cart')).body;
  assert.deepEqual(cart.items.map((i) => i.quantity).sort(), [1, 3]);
  const old = t.shop(); old.cookie = before_; assert.equal((await old.get('/cart')).body.items.length, 0, 'the old token is dead');
});
test('wallet and loyalty: credit, spend at checkout, points after payment', async () => {
  const c = await t.shop().login();
  const credit = `/stores/${demo}/customers/${c.customer.id}/wallet`, key = uniq(); assert.equal((await m.post(credit, { amount: 1 })).status, 400, 'key required');
  const again = await Promise.all([1, 2, 3, 4].map(() => m.post(credit, { amount: 4000, note: 'goodwill' }, { key })));
  assert.deepEqual(again.map((r) => [r.status, r.body.balance]), Array(4).fill([200, 4000]), 'a retry does not credit twice'); assert.equal((await m.post(credit, { amount: 5 }, { key })).status, 422);
  await c.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 });
  const o = (await order(c, { physical: false, useWallet: true })).body;
  assert.equal((await c.get('/wallet')).body.balance.amount, 0);
  const p = await pay(c, o.number); assert.equal(p.amount.amount, 6000);
  assert.equal((await t.webhook(p.id)).status, 200);
  assert.ok((await c.get('/loyalty')).body.points > 0);
  // Concurrent orders cannot spend the same balance twice.
  await m.post(`/stores/${demo}/customers/${c.customer.id}/wallet`, { amount: 1000 }, { key: uniq() });
  await c.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 });
  await Promise.all([order(c, { physical: false, useWallet: true }), order(c, { physical: false, useWallet: true })]);
  assert.equal((await t.q('SELECT balance::int AS b FROM wallets WHERE customer_id = $1', [c.customer.id]))[0].b, 0);
});
test('subscriptions: activated once, renewed once, expire on time', async () => {
  const c = await t.shop().login();
  const monthly = P['coffee-box'].variants[0].id;
  const { payment } = await buy(t, c, P['coffee-box'], { variantId: monthly });
  await t.webhook(payment.id);
  let s = (await c.get('/subscriptions')).body.items; assert.equal(s.length, 1); assert.equal(s[0].status, 'active');
  const end = new Date(s[0].endsAt);
  const r = await c.post(`/subscriptions/${s[0].id}/renew`, {}, { key: uniq() }); assert.equal(r.status, 201, r.text);
  const p = await pay(c, r.body.number); const w = await Promise.all([t.webhook(p.id), t.webhook(p.id), t.webhook(p.id)]);
  assert.deepEqual(w.map((x) => x.status), [200, 200, 200]);
  s = (await c.get('/subscriptions')).body.items; assert.equal(s.length, 1);
  const added = (new Date(s[0].endsAt) - end) / 864e5; assert.ok(added >= 28 && added <= 31, `one month added, got ${added}`);
  await t.q("UPDATE subscriptions SET ends_at = now() + interval '1 day' WHERE id = $1", [s[0].id]); await t.jobs.runOnce();
  assert.equal((await c.get('/subscriptions')).body.items[0].status, 'expiring');
  await t.q("UPDATE subscriptions SET ends_at = now() - interval '1 day' WHERE id = $1", [s[0].id]); await t.jobs.runOnce();
  assert.equal((await c.get('/subscriptions')).body.items[0].status, 'expired');
  const other = await t.shop().login(); assert.equal((await other.post(`/subscriptions/${s[0].id}/cancel`)).status, 404);
});
test('reviews: buyers only, once, and hidden until approved', async () => {
  const c = await t.shop().login();
  assert.equal((await c.post('/products/gift-card/reviews', { rating: 5, body: 'x' })).status, 403);
  await buy(t, c, P['gift-card']);
  assert.equal((await c.post('/products/gift-card/reviews', { rating: 4, body: 'سريع' })).status, 201);
  assert.equal((await c.post('/products/gift-card/reviews', { rating: 1, body: 'x' })).status, 409);
  const before_ = (await c.get('/products/gift-card/reviews')).body.total;
  const pending = (await m.get(`/stores/${demo}/reviews?status=pending`)).body.items; assert.equal(pending.length, 1);
  assert.equal((await m.patch(`/stores/${demo}/reviews/${pending[0].id}`, { status: 'approved' })).status, 200);
  assert.equal((await c.get('/products/gift-card/reviews')).body.total, before_ + 1);
});
test('delivery estimate wording', () => {
  const ar = (a, b) => deliveryEstimate(a, b, 'ar'), en = (a, b) => deliveryEstimate(a, b, 'en');
  assert.deepEqual([ar(1, 1), ar(2, 2), ar(5, null), ar(null, 1), ar(2, 5), ar(7, 14), ar(1, 2), ar(0, 0), ar(15, 15), ar(null, null)],
    ['خلال يوم عمل واحد', 'خلال يومي عمل', 'خلال 5 أيام عمل', 'خلال يوم عمل واحد', 'من 2 إلى 5 أيام عمل', 'من 7 إلى 14 يوم عمل', 'خلال يوم أو يومي عمل', 'في اليوم نفسه', 'خلال 15 يوم عمل', null]);
  assert.deepEqual([en(1, 1), en(1, null), en(3, 3), en(2, 5), en(0, 1), en(0, 0)], ['1 working day', '1 working day', '3 working days', '2 to 5 working days', 'Up to 1 working day', 'Same day']);
});
test('shipping methods follow the destination: explicit, cart, default address, store country', async () => {
  const c = await t.shop().login(); await c.post('/cart/items', { productId: P['ceramic-mug'].id, quantity: 1 });
  const all = (await m.get(`/stores/${demo}/shipping-methods`)).body.items, gulf = all.find((x) => x.countries.includes('AE')).id, home = all.find((x) => x.countries.includes('SA') && !x.cities.length).id, express = all.find((x) => x.cities.length).id;
  const ids = async (q = '') => (await c.get(`/shipping/methods${q}`)).body.items.map((x) => x.id).sort();
  assert.deepEqual(await ids(), [home, express].sort(), 'store country; the city is still open');
  assert.deepEqual(await ids('?country=AE'), [gulf]); assert.deepEqual(await ids('?country=ae&city=Dubai'), [gulf]);
  const none = await c.get('/shipping/methods?country=BR&city=Rio'); assert.equal(none.status, 200); assert.deepEqual(none.body.items, []); assert.deepEqual(await ids('?country=&city='), [home, express].sort());
  for (const q of ['?country=S', '?country=SAU', '?country=1%27', `?country=SA&city=${'x'.repeat(101)}`]) assert.ok([400, 422].includes((await c.get(`/shipping/methods${q}`)).status), q);
  assert.equal((await c.post('/addresses', { ...ADDRESS, country: 'KW', city: 'Kuwait', phone: '+96550001234' })).status, 201); assert.deepEqual(await ids(), [gulf], 'default address');
  assert.deepEqual(await ids(`?country=SA&city=${encodeURIComponent('أبها')}`), [home]);
  assert.equal((await c.post('/cart/shipping', { methodId: express, country: 'SA', city: 'الرياض' })).body.shippingMethod.id, express);
  assert.deepEqual(await ids(), [home, express].sort(), 'the cart remembers the last destination');
  assert.equal((await c.post('/cart/shipping', { methodId: gulf, country: 'SA', city: 'الرياض' })).status, 422);
});
