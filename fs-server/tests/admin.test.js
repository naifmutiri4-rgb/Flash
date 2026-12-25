import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot, buy, uniq } from './helpers.js';
import { adminRoutes } from '../api/admin.js';
import { allowed, PERMISSIONS } from '../services/rbac.js';
let t, demo, m; const dnsRecords = {};
before(async () => { t = await boot({ dns: { resolveTxt: async (h) => { if (!dnsRecords[h]) throw Object.assign(new Error('nx'), { code: 'ENOTFOUND' }); return dnsRecords[h]; } } }); demo = t.demo.id; m = await t.admin().signIn('merchant@demo.test'); });
after(() => t?.close());
const S = (p = '') => `/stores/${demo}/${p}`;

test('RBAC matrix: every admin route against every role', async () => {
  const users = { merchant: m, designer: await t.admin().signIn('designer@demo.test'), support: await t.admin().signIn('support@demo.test'), platform_owner: await t.admin().signIn('owner@fs.test') };
  const outsider = await t.admin().signIn('merchant@atlas.test'); let checks = 0;
  for (const r of adminRoutes) {
    const url = r.path.replace(':storeId', demo).replace(/:(id|targetId)/, uniq()).replace(':number', '99999999');
    for (const [role, c] of Object.entries(users)) {
      const res = await c.call(r.method, url, ['GET', 'DELETE'].includes(r.method) ? undefined : {}); checks++;
      assert.notEqual(res.status, 500, `${role} ${r.method} ${r.path}: ${res.text}`); assert.notEqual(res.status, 401);
      // A route that names a member role stays shut to a platform role alone, whatever its permission says.
      if (allowed(r.can, role) && (!r.member || r.member === role)) assert.notEqual(res.status, 403, `${role} should reach ${r.method} ${r.path}: ${res.text}`);
      else assert.equal(res.status, 403, `${role} must not reach ${r.method} ${r.path}: ${res.status}`);
    }
    if (r.path.includes(':storeId')) { assert.equal((await outsider.call(r.method, url, ['GET', 'DELETE'].includes(r.method) ? undefined : {})).status, 404, `outsider ${r.method} ${r.path}`); checks++; }
    if (r.path.includes(':storeId') || r.can !== 'any') assert.equal((await t.admin().call(r.method, url, ['GET', 'DELETE'].includes(r.method) ? undefined : {})).status, 401);
  }
  assert.ok(checks > 300, `${checks} checks`);
  assert.equal(allowed('unknown:thing', 'merchant'), false); assert.equal(allowed('constructor', 'merchant'), false);
  assert.ok(!PERMISSIONS['orders:refund'].includes('support') && !PERMISSIONS['payments:write'].includes('designer'));
});
test('products: options, variants, validation, sanitised HTML, soft delete', async () => {
  const body = { type: 'physical', title: { ar: 'قميص', en: 'Tee' }, description: { en: '<p onclick="x()">Hi<script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">l</a></p>' }, price: 5000, options: [{ id: 'size', name: { en: 'Size' }, values: [{ id: 's', label: { en: 'S' } }, { id: 'm', label: { en: 'M' } }] }], variants: [{ optionValueIds: ['s'], stock: 1 }, { optionValueIds: ['m'], price: 6000, stock: 2 }] };
  const a = await m.post(S('products'), body); assert.equal(a.status, 201, a.text);
  assert.doesNotMatch(JSON.stringify(a.body.description), /script|onclick|onerror|javascript:/);
  const b = (await m.post(S('products'), { ...body, description: {} })).body; assert.notEqual(a.body.slug, b.slug);
  const [s, md] = a.body.variants;
  const upd = await m.patch(S(`products/${a.body.id}`), { variants: [{ ...md, stock: 9, available: undefined }].map(({ available, ...x }) => x) }); assert.equal(upd.status, 200, upd.text);
  assert.deepEqual(upd.body.variants.map((x) => [x.id, x.stock]), [[md.id, 9]], 'variant identity is kept');
  const off = await m.patch(S(`products/${b.id}`), { variants: b.variants.map(({ available, ...x }, i) => ({ ...x, active: i > 0 })) }); assert.equal(off.status, 200, off.text);
  const read = (await m.get(S(`products/${b.id}`))).body; assert.deepEqual(read.variants.map((x) => [x.active, x.stock]), [[false, 1], [true, 2]], 'a switched-off variant stays editable');
  assert.equal(read.available, 2); assert.equal((await t.shop().get(`/products/${b.slug}`)).body.variants.length, 1, 'and is not sold');
  for (const bad of [{ ...body, price: -1 }, { ...body, price: 1.5 }, { ...body, title: {} }, { ...body, variants: [] }, { ...body, variants: [{ optionValueIds: ['zz'] }] }, { ...body, type: 'x' }, { ...body, images: [{ url: 'https://evil.example/x.png' }] }, { ...body, type: 'subscription' }]) assert.ok([400, 422].includes((await m.post(S('products'), bad)).status), JSON.stringify(bad).slice(0, 80));
  assert.equal((await t.q('SELECT store_id FROM products WHERE id = $1', [(await m.post(S('products'), { ...body, storeId: t.atlas.id, store_id: t.atlas.id })).body.id]))[0].store_id, demo, 'unknown fields are dropped');
  assert.equal((await t.shop().get(`/products/${a.body.slug}`)).status, 200);
  assert.equal((await m.del(S(`products/${a.body.id}`))).status, 204); assert.equal((await t.shop().get(`/products/${a.body.slug}`)).status, 404);
  assert.equal((await m.post(S('products'), { ...body, slug: a.body.slug })).status, 201, 'slug is free again'); assert.equal((await m.post(S('products'), { ...body, slug: a.body.slug })).status, 409); void s;
});
test('search ignores Arabic diacritics and letter forms; filters and sorting work', async () => {
  const c = t.shop(); const slugs = async (q) => (await c.get(`/products?${q}`)).body.items.map((p) => p.slug);
  assert.ok((await slugs(`q=${encodeURIComponent('قَهوه')}`)).includes('coffee-beans')); assert.deepEqual(await slugs(`q=${encodeURIComponent("%' OR 1=1 --")}`), []);
  assert.deepEqual(new Set(await slugs('type=subscription')), new Set(['coffee-box', 'fitness-plan', 'media-library-pass']));
  const prices = (await c.get('/products?sort=price_asc&pageSize=50')).body.items.map((p) => p.price.amount); assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
  assert.equal((await c.get('/products?page=-1&pageSize=99999')).status < 500, true);
});
test('uploads: real images only, random names, scoped', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const ok = await m.call('POST', S('uploads'), undefined, { raw: png, headers: { 'x-file-name': encodeURIComponent('../../صورة.png') } }); assert.equal(ok.status, 201, ok.text);
  assert.match(ok.body.url, new RegExp(`^/uploads/${demo}/[0-9a-f]{32}\\.png$`)); assert.equal((await t.shop().raw('GET', ok.body.url)).headers['content-type'], 'image/png');
  for (const [name, raw] of [['x.png', Buffer.from('<?php echo 1;')], ['x.svg', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')], ['x.html', Buffer.from('<html><script>1</script></html>')]]) assert.equal((await m.call('POST', S('uploads'), undefined, { raw, headers: { 'x-file-name': name } })).status, 422, name);
  assert.equal((await m.call('POST', S('uploads'), undefined, { raw: Buffer.alloc(7 * 1024 * 1024) })).status, 413);
});
test('orders: only legal moves; support can move but not refund', async () => {
  const c = await t.shop().login(); const { order } = await buy(t, c, t.demo.bySlug['ceramic-mug'], { physical: true }); const u = S(`orders/${order.number}`);
  assert.equal((await m.patch(u, { note: 'x', total: 1, paymentStatus: 'refunded' })).body.totals.total.amount, order.totals.total.amount);
  assert.equal((await m.patch(u, { status: 'pending_payment' })).status >= 400, true);
  const s = await t.admin().signIn('support@demo.test'); assert.equal((await s.patch(u, { status: 'processing' })).status, 200);
  const sh = await s.patch(u, { status: 'shipped', trackingNumber: 'T1', trackingUrl: 'https://track.example/T1' }); assert.equal(sh.status, 200, sh.text);
  assert.equal((await c.get(`/orders/${order.number}`)).body.trackingNumber, 'T1'); assert.equal((await s.post(`${u}/refund`, {}, { key: uniq() })).status, 403);
  assert.ok((await m.patch(u, { trackingUrl: 'javascript:alert(1)' })).status >= 400);
});
test('audit log: append-only for everyone, including the table owner', async () => {
  const items = (await m.get(S('audit-log'))).body.items; assert.ok(items.length);
  for (const sql of ['UPDATE audit_log SET action = $1', 'DELETE FROM audit_log WHERE action <> $1']) { await assert.rejects(t.as(demo, sql, ['x'])); await assert.rejects(t.q(sql, ['x']), /append|FS004|immutable/i); }
  await assert.rejects(t.q('TRUNCATE audit_log'));
  assert.equal((await m.del(S('audit-log'))).status, 405);
});
test('order money is frozen in the database', async () => {
  const [o] = await t.q('SELECT id FROM orders WHERE store_id = $1 LIMIT 1', [demo]);
  for (const col of ['total', 'subtotal', 'tax', 'currency', 'customer_id']) await assert.rejects(t.as(demo, `UPDATE orders SET ${col} = ${col} WHERE id = $1`, [o.id]), { code: '42501' }, col);
  await assert.rejects(t.as(demo, 'DELETE FROM orders'), { code: '42501' }); await assert.rejects(t.as(demo, 'UPDATE order_items SET unit_price = 0'), { code: '42501' });
});
test('members: invitation once, role change audited, last merchant stays', async () => {
  const a = await m.post(S('members'), { email: 'new@demo.test', name: 'New', role: 'support' }); assert.equal(a.status, 201, a.text); const { token } = a.body.invite;
  const g = t.admin(); assert.ok((await g.post('/auth/accept-invite', { token, password: 'short' })).status >= 400);
  assert.equal((await g.post('/auth/accept-invite', { token, password: 'a-long-password' })).status, 200); assert.ok((await g.post('/auth/accept-invite', { token, password: 'another-password' })).status >= 400);
  assert.equal((await g.post('/auth/login', { email: 'new@demo.test', password: 'a-long-password' })).body.stores[0].role, 'support');
  const joined = (await m.get(S('members'))).body.items.find((x) => x.email === 'new@demo.test'); assert.equal((await m.patch(S(`members/${joined.id}`), { role: 'designer' })).status, 200); assert.ok((await m.get(S('audit-log'))).body.items.some((e) => e.action === 'member.role'));
  assert.equal((await m.del(S(`members/${joined.id}`))).status, 204); assert.equal((await g.get(S('settings'))).status, 404, 'access ends at once');
  const self = (await m.get(S('members'))).body.items.find((x) => x.email === 'merchant@demo.test');
  assert.equal((await m.patch(S(`members/${self.id}`), { role: 'support' })).status, 409); assert.equal((await m.del(S(`members/${self.id}`))).status, 409);
});
test('stores: owner creates; base currency locks; slug rules', async () => {
  const o = await t.admin().signIn('owner@fs.test'); const r = await o.post('/stores', { name: 'Third', slug: 'third', merchantEmail: 'third@x.test' }); assert.equal(r.status, 201, r.text); assert.ok(r.body.invite.token);
  assert.equal((await t.shop('third').raw('GET', '/', { headers: { accept: 'text/html' } })).status, 200, 'an empty store renders');
  for (const slug of ['admin', 'demo', 'a b', '-x-']) assert.ok((await o.post('/stores', { name: 'X', slug })).status >= 400, slug);
  assert.equal((await m.post('/stores', { name: 'X', slug: 'xyz' })).status, 403);
  assert.equal((await m.patch(S('settings'), { baseCurrency: 'USD' })).code, 'BASE_CURRENCY_LOCKED'); assert.equal((await m.patch(S('settings'), { tax: { rateBps: 500, included: false } })).status, 200); assert.equal((await m.patch(S('settings'), { status: 'suspended' })).body.status, 'active', 'only the platform changes the status');
});
test('custom domains: TXT proof before use, one owner', async () => {
  const d = await m.post(S('domains'), { domain: 'Shop.Example.com' }); assert.equal(d.status, 201, d.text); assert.equal(d.body.domain, 'shop.example.com');
  const x = t.shop(); x.host = 'shop.example.com'; assert.equal((await x.get('/store')).status, 404, 'not before verification');
  const v = () => m.post(S(`domains/${d.body.id}/verify`)); assert.notEqual((await v()).body.status, 'verified');
  const [row] = await t.q('SELECT token FROM store_domains WHERE id = $1', [d.body.id]);
  for (const h of ['_fs-verify.shop.example.com', '_fs.shop.example.com', '_fs-challenge.shop.example.com', d.body.txtName, d.body.record?.name, d.body.txt?.name].filter(Boolean)) dnsRecords[h] = [[d.body.txtValue ?? d.body.record?.value ?? d.body.txt?.value ?? row.token]];
  const ok = await v(); assert.equal(ok.body.status, 'verified', JSON.stringify([d.body, ok.body])); assert.equal((await x.get('/store')).body.slug, 'demo');
  assert.equal((await t.shop().raw('GET', '/internal/tls-check?domain=shop.example.com')).status, 200);
  for (const bad of ['localhost', 'admin.localhost', '127.0.0.1', 'a..b', 'x.localhost']) assert.ok((await m.post(S('domains'), { domain: bad })).status >= 400, bad);
});
test('booking slots: date window and pages', async () => {
  const base = S(`booking-slots?productId=${t.demo.bySlug.consultation.id}`), all = (await m.get(`${base}&pageSize=100`)).body; assert.equal(all.total, 30);
  const cut = encodeURIComponent(all.items[9].startsAt), n = async (q) => (await m.get(`${base}&${q}`)).body;
  assert.equal((await n(`to=${cut}`)).total, 9); assert.equal((await n(`from=${cut}`)).total, 21);
  const second = await n(`from=${cut}&pageSize=5&page=2`); assert.deepEqual(second.items.map((x) => x.id), all.items.slice(14, 19).map((x) => x.id)); assert.equal(second.total, 21);
  assert.ok((await m.get(S('booking-slots?from=zz'))).status >= 400);
});
test('stats, inventory and codes', async () => {
  const s = (await m.get(S('stats?range=7'))).body; assert.equal(s.series.length, 7); assert.ok(s.sales.amount > 0); assert.equal(s.series.reduce((n, x) => n + x.sales, 0), s.sales.amount);
  const id = t.demo.bySlug['gift-card'].id; const r = await m.post(S(`products/${id}/codes`), { codes: ['NEW-1', 'NEW-1', 'DEMO-GIFT-0001'] }); assert.equal(r.status, 200, r.text); assert.equal(r.body.added, 1); assert.ok(!r.text.includes('NEW-1'));
});
