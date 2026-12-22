// Attacks on money: amounts sent by the client, forged or repeated payment messages.
import { test, expect } from '../support/test.js';
import { origin } from '../support/env.js';
import { key, paidEvent, placeOrder, product, shopper, sql, webhook, webhookSecret } from '../support/api.js';

let n = 0;
const phone = () => `+96656${String(test.info().workerIndex % 100).padStart(2, '0')}${String(++n).padStart(5, '0')}`;
const RIYADH = { country: 'SA', city: 'Riyadh' };
const state = async (c, number) => (await c.get(`/api/v1/orders/${number}`)).json;

test('prices, totals and discounts sent by the client are rejected everywhere', async () => {
  const c = await shopper('demo', phone());
  const p = await product(c, 'ceramic-mug');
  const line = { productId: p.id, quantity: 1 };
  for (const extra of [{ price: 1 }, { unitPrice: 1 }, { total: { amount: 1, currency: 'SAR' } }, { discount: 100 }, { amount: 1 }]) {
    const r = await c.post('/api/v1/cart/items', { ...line, ...extra });
    expect(r.status, JSON.stringify(extra)).toBe(400);
    expect(r.json.error.code).toBe('CLIENT_AMOUNT_REJECTED');
  }
  expect((await c.get('/api/v1/cart')).json.items).toEqual([]);
  expect((await c.post('/api/v1/cart/items', line)).status).toBeLessThan(300);
  const methods = (await c.get('/api/v1/shipping/methods?country=SA&city=Riyadh')).json.items;
  const order = { contact: { name: 'A', phone: '+966550000000' }, address: { name: 'A', phone: '+966550000000', street: 'x', district: 'y', ...RIYADH }, shippingMethodId: methods[0].id, paymentMethod: 'sandbox' };
  for (const extra of [{ total: 1 }, { totals: { total: { amount: 1, currency: 'SAR' } } }, { shippingPrice: 0 }, { tax: 0 }, { address: { ...order.address, price: 1 } }]) {
    const r = await c.post('/api/v1/orders', { ...order, ...extra }, key());
    expect(r.status, JSON.stringify(extra)).toBe(400);
  }
  expect((await c.get('/api/v1/orders')).json.total).toBe(0);
  for (const quantity of [0, -1, 1.5, 1e9, '2; DROP', null]) expect((await c.post('/api/v1/cart/items', { ...line, quantity })).status, String(quantity)).toBeGreaterThanOrEqual(400);
  const made = (await c.post('/api/v1/orders', order, key())).json;
  expect(made.totals.total.amount).toBe(6900 + 2500);
  expect((await c.post('/api/v1/payments', { orderNumber: made.number, amount: 1 }, key())).status).toBe(400);
});

test('a payment message that is unsigned, altered, old, from another store or for another amount changes nothing', async () => {
  const c = await shopper('demo', phone());
  const placed = await placeOrder(c, 'gift-card');
  const { storeId } = JSON.parse(/id="fs-data"[^>]*>([^<]+)</.exec((await c.get('/', { accept: 'text/html' })).text)[1]).config;
  const [{ id: atlas }] = await sql("SELECT id FROM stores WHERE slug = 'atlas'");
  const secret = await webhookSecret(storeId);
  const good = () => paidEvent(placed);
  const now = Math.floor(Date.now() / 1000);
  const cases = {
    unsigned: await webhook('demo', good(), null),
    'altered after signing': await webhook('demo', good(), secret, { tamper: (raw) => raw.replace('payment.paid', 'payment.paid ') }),
    'ten minutes old': await webhook('demo', good(), secret, { at: now - 600 }),
    'signed by another store': await webhook('demo', good(), await webhookSecret(atlas)),
    'one riyal': await webhook('demo', paidEvent(placed, { amount: 100 }), secret),
    'other currency': await webhook('demo', paidEvent(placed, { currency: 'USD' }), secret),
    'other order': await webhook('demo', paidEvent(placed, { orderNumber: 'FS-999999' }), secret),
  };
  for (const [name, r] of Object.entries(cases)) expect(r.status, name).toBeGreaterThanOrEqual(400);
  const after = await state(c, placed.order.number);
  expect(after.status).toBe('pending_payment');
  expect(after.deliverables ?? []).toEqual([]);
});

test('the same payment message twice, a new one for a paid order, and a late failure deliver once', async () => {
  const c = await shopper('demo', phone());
  const placed = await placeOrder(c, 'gift-card');
  const [{ store_id: storeId }] = await sql('SELECT store_id FROM orders WHERE number = $1', [placed.order.number]);
  const secret = await webhookSecret(storeId);
  const event = paidEvent(placed);
  const together = await Promise.all([1, 2, 3, 4].map(() => webhook('demo', event, secret)));
  for (const r of together) expect(r.status).toBe(200);
  const paid = await state(c, placed.order.number);
  expect(paid.payment.status).toBe('paid');
  expect(paid.deliverables).toHaveLength(1);
  expect((await webhook('demo', event, secret)).status).toBe(200);
  expect((await webhook('demo', paidEvent(placed), secret)).status).toBeLessThan(500);
  expect((await webhook('demo', paidEvent(placed, {}, 'payment.failed'), secret)).status).toBeLessThan(500);
  const after = await state(c, placed.order.number);
  expect(after).toEqual(paid);
});

test('the same order request twice makes one order; the key cannot be reused for another', async () => {
  const c = await shopper('demo', phone());
  const p = await product(c, 'leather-wallet');
  await c.post('/api/v1/cart/items', { productId: p.id, quantity: 1 });
  const method = (await c.get('/api/v1/shipping/methods?country=SA&city=Riyadh')).json.items[0].id;
  const body = { contact: { name: 'A', phone: '+966550000000' }, address: { name: 'A', phone: '+966550000000', street: 'x', district: 'y', ...RIYADH }, shippingMethodId: method, paymentMethod: 'sandbox' };
  const k = key();
  const all = await Promise.all([1, 2, 3].map(() => c.post('/api/v1/orders', body, k)));
  const done = all.filter((r) => r.status < 300);
  expect(done.length).toBeGreaterThan(0);
  expect(new Set(done.map((r) => r.json.number)).size).toBe(1);
  for (const r of all) if (r.status >= 300) expect(r.status).toBe(409);
  expect((await c.get('/api/v1/orders')).json.total).toBe(1);
  expect((await c.post('/api/v1/orders', { ...body, contact: { ...body.contact, name: 'B' } }, k)).status).toBeGreaterThanOrEqual(400);
  expect((await c.post('/api/v1/orders', body)).status).toBe(400); // no key at all
});

test('changes without the token, or from another origin, are refused', async () => {
  const c = await shopper('demo', phone());
  const p = await product(c, 'ceramic-mug');
  const line = { productId: p.id, quantity: 1 };
  expect((await c.post('/api/v1/cart/items', line, { 'x-fs-csrf': 'nope' })).status).toBe(403);
  expect((await c.post('/api/v1/cart/items', line, { origin: 'https://evil.example' })).status).toBe(403);
  expect((await c.post('/api/v1/cart/items', line, { origin: origin('atlas') })).status).toBe(403);
  expect((await c.get('/api/v1/cart')).json.items).toEqual([]);
});
