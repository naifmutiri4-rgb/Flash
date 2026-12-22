// Nothing of one store, or of one shopper, is reachable from another.
import { test, expect } from '../support/test.js';
import { STAFF } from '../support/admin.js';
import { PORT } from '../support/env.js';
import { Client, placeOrder, send, shopper, sql, staff } from '../support/api.js';

let n = 0;
const digits = () => `${String(test.info().workerIndex % 100).padStart(2, '0')}${String(++n).padStart(3, '0')}`;
const refused = (r, what) => expect([403, 404], `${what}: ${r.status} ${r.text.slice(0, 120)}`).toContain(r.status);

test('orders and payments of store A are invisible to store B and to other shoppers', async () => {
  const phone = `+96657${digits()}00`;
  const a = await shopper('demo', phone);
  const { order, payment } = await placeOrder(a, 'gift-card');
  const stranger = await shopper('demo', `+96657${digits()}11`);
  const b = await shopper('atlas', `+121257${digits()}`);
  const stolen = new Client('atlas'); // the cookie of store A replayed at store B
  stolen.jar = new Map(a.jar);
  for (const [who, c] of Object.entries({ stranger, 'customer of the other store': b, 'cookie of A at B': stolen })) {
    for (const url of [`/api/v1/orders/${order.number}`, `/api/v1/payments/${payment.id}`]) {
      const r = await c.get(url);
      expect([401, 403, 404], `${who} ${url}`).toContain(r.status);
      expect(r.text).not.toContain(phone);
    }
    for (const url of [`/order/${order.number}`, `/sandbox-pay/${payment.id}`]) {
      const r = await c.get(url, { accept: 'text/html', 'user-agent': 'Mozilla/5.0' });
      expect([302, 303, 401, 403, 404], `${who} ${url}`).toContain(r.status);
      expect(r.text).not.toContain(phone);
    }
  }
  const pay = await stranger.post('/api/v1/payments', { orderNumber: order.number }, { 'idempotency-key': `k-${digits()}-stranger` });
  refused(pay, 'pay for someone else');
  expect((await a.get(`/api/v1/orders/${order.number}`)).status).toBe(200);
});

test('uploads are served by their own store only', async () => {
  const m = await staff(STAFF.merchant);
  const { makePng } = await import('../../../fs-guards/tests/helpers.js');
  const sid = m.session.stores[0].id;
  const up = await m.call('POST', `/api/admin/v1/stores/${sid}/uploads`, makePng(8, 8), { 'content-type': 'image/png', 'x-file-name': 'dot.png' });
  expect(up.status, up.text).toBe(201);
  const path = new URL(up.json.url, 'http://x').pathname;
  expect((await send('demo', 'GET', path)).status).toBe(200);
  expect((await send('atlas', 'GET', path)).status).toBe(404);
  for (const bad of [path.replace(/[^/]+$/, '..%2f..%2fpackage.json'), `/uploads/${sid}/../../package.json`, '/assets/../package.json', '/assets/fs-server/index.js', '/assets/fs-server/config.js', '/.env', '/.git/config']) expect((await send('demo', 'GET', bad)).status, bad).toBe(404);
});

test('a preview address works on its own store only, and only as issued', async () => {
  const d = await staff(STAFF.designer);
  const sid = d.session.stores[0].id;
  const [copy] = (await d.get(`/api/admin/v1/stores/${sid}/themes/copies`)).json.items;
  const { token } = (await d.post(`/api/admin/v1/stores/${sid}/themes/copies/${copy.id}/preview`)).json;
  const open = (host, t) => send(host, 'GET', `/?fs_preview=${encodeURIComponent(t)}`, { headers: { accept: 'text/html', 'user-agent': 'Mozilla/5.0' } });
  expect((await open('demo', token)).status).toBe(200);
  expect((await open('atlas', token)).status).toBe(404);
  expect((await open('demo', `${token.slice(0, -3)}AAA`)).status).toBe(404);
  const [body, mac] = token.split('.');
  const forged = JSON.parse(Buffer.from(body, 'base64url'));
  forged.exp = Date.now() * 2;
  expect((await open('demo', `${Buffer.from(JSON.stringify(forged)).toString('base64url')}.${mac}`)).status).toBe(404);
});

test('staff of store B get 403 or 404 on every admin route of store A', async () => {
  const [{ id: demo }] = await sql("SELECT id FROM stores WHERE slug = 'demo'");
  const [{ id: atlas }] = await sql("SELECT id FROM stores WHERE slug = 'atlas'");
  const [{ id: pid }] = await sql('SELECT id FROM products WHERE store_id = $1 LIMIT 1', [demo]);
  const [{ number }] = await sql('SELECT number FROM orders WHERE store_id = $1 AND number NOT IN (SELECT number FROM orders WHERE store_id = $2) ORDER BY number DESC LIMIT 1', [demo, atlas]); // every store counts from 1001
  const [{ id: customer }] = await sql('SELECT id FROM customers WHERE store_id = $1 LIMIT 1', [demo]);
  const [{ id: copy }] = await sql('SELECT id FROM theme_copies WHERE store_id = $1 LIMIT 1', [demo]);
  const [{ id: pub }] = await sql('SELECT id FROM theme_publications WHERE store_id = $1 LIMIT 1', [demo]);
  const m = await staff(STAFF.atlas);
  const reads = ['settings', 'products', `products/${pid}`, 'categories', 'coupons', 'orders', `orders/${number}`, 'customers', `customers/${customer}`, 'members', 'domains', 'reviews', 'payments-settings', 'stats', 'uploads', 'audit-log', 'themes/copies', `themes/copies/${copy}`, 'themes/publications', 'themes/packages', 'themes/market'];
  for (const r of reads) refused(await m.get(`/api/admin/v1/stores/${demo}/${r}`), `GET ${r}`);
  const writes = [['PATCH', 'settings', { name: 'hacked' }], ['PATCH', `products/${pid}`, { status: 'archived' }], ['DELETE', `products/${pid}`], ['PATCH', `orders/${number}`, { status: 'cancelled' }], ['POST', `orders/${number}/refund`, {}], ['POST', `customers/${customer}/wallet`, { amount: 100 }], ['POST', `themes/copies/${copy}/publish`, {}], ['POST', `themes/copies/${copy}/preview`, {}], ['POST', `themes/publications/${pub}/rollback`, {}], ['POST', 'members', { email: STAFF.atlas, role: 'merchant' }]];
  for (const [method, path, body] of writes) refused(await m.call(method, `/api/admin/v1/stores/${demo}/${path}`, body, { 'idempotency-key': `x-${digits()}-cross` }), `${method} ${path}`);
  // Own store in the address, somebody else's id behind it.
  for (const r of [`products/${pid}`, `orders/${number}`, `customers/${customer}`, `themes/copies/${copy}`]) refused(await m.get(`/api/admin/v1/stores/${atlas}/${r}`), `GET own store, foreign ${r}`);
  refused(await m.post(`/api/admin/v1/stores/${atlas}/themes/publications/${pub}/rollback`, {}, { 'idempotency-key': `x-${digits()}-roll` }), 'foreign rollback');
  expect((await m.get(`/api/admin/v1/stores/${atlas}/orders`)).status).toBe(200); // the session itself is fine
});

test('the admin API exists on the admin host only, and needs a session', async () => {
  for (const host of ['demo', 'atlas']) expect((await send(host, 'GET', '/api/admin/v1/stores')).status).toBe(404);
  expect((await send('admin', 'GET', '/api/admin/v1/stores')).status).toBe(401);
  expect((await send('admin', 'GET', '/api/v1/cart')).status).toBe(404);
  const r = await send('nobody', 'GET', '/');
  expect(r.status).toBe(404);
  expect((await send('demo', 'GET', '/api/v1/cart', { headers: { host: `evil.example:${PORT}` } })).status).toBe(404);
});
