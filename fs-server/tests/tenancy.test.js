import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { boot, buy, uniq } from './helpers.js';
let t, demo, atlas;
before(async () => { t = await boot({ orders: true }); demo = t.demo.id; atlas = t.atlas.id; });
after(() => t?.close());

const tenantTables = async () => (await t.q("SELECT c.relname AS name, c.relrowsecurity AS rls, c.relforcerowsecurity AS force FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid AND a.attname = 'store_id' AND NOT a.attisdropped WHERE c.relkind = 'r' AND c.relnamespace = 'public'::regnamespace ORDER BY 1"));

test('runtime role cannot bypass row level security and owns nothing', async () => {
  const { rows: [r] } = await t.fsApp.query('SELECT rolsuper, rolbypassrls, rolcreaterole, rolcreatedb FROM pg_roles WHERE rolname = current_user');
  assert.deepEqual(r, { rolsuper: false, rolbypassrls: false, rolcreaterole: false, rolcreatedb: false });
  assert.equal((await t.q("SELECT count(*)::int AS n FROM pg_class WHERE relowner = 'fs_app'::regrole"))[0].n, 0);
  for (const sql of ['SET ROLE fs_definer', 'SET ROLE fs_admin', 'ALTER TABLE products DISABLE ROW LEVEL SECURITY', 'CREATE TABLE public.x (a int)']) await assert.rejects(t.fsApp.query(sql), sql);
});
test('every table with store_id has RLS enabled and forced', async () => {
  const tables = await tenantTables();
  assert.ok(tables.length >= 30, `found ${tables.length}`);
  assert.deepEqual(tables.filter((x) => !x.rls || !x.force).map((x) => x.name), []);
});
test('no context and foreign context: zero foreign rows in every tenant table', async () => {
  const seen = [];
  for (const { name } of await tenantTables()) {
    const read = async (ctx, where) => { try { return (await t.as(ctx, `SELECT count(*)::int AS n FROM ${name} ${where}`)).rows[0].n; } catch (e) { if (e.code === '42501') return 0; throw e; } };
    assert.equal(await read(null, ''), 0, `${name} without context`);
    assert.equal(await read(atlas, `WHERE store_id = '${demo}'`), 0, `${name} across stores`);
    if (await read(demo, '')) seen.push(name);
  }
  for (const must of ['products', 'orders', 'customers', 'payments', 'uploads', 'store_members', 'theme_copies', 'theme_publications', 'digital_codes', 'audit_log']) assert.ok(seen.includes(must), `${must} has rows for its own store`);
});
test('writes into another store are refused by the database', async () => {
  const [p] = await t.q('SELECT id FROM products WHERE store_id = $1 LIMIT 1', [demo]);
  assert.equal((await t.as(atlas, 'UPDATE products SET price = 1 WHERE id = $1', [p.id])).rowCount, 0);
  assert.equal((await t.as(atlas, 'DELETE FROM coupons')).rowCount, 1);
  await assert.rejects(t.as(atlas, "INSERT INTO coupons (store_id, code, type, value) VALUES ($1,'HACK','percent',10000)", [demo]), { code: '42501' });
  await assert.rejects(t.as(atlas, 'UPDATE coupons SET store_id = $1', [demo]), { code: '42501' });
  await assert.rejects(t.as(atlas, 'INSERT INTO product_images (store_id, product_id, url) VALUES ($1,$2,$3)', [atlas, p.id, '/x']), { code: '23503' }, 'composite foreign key');
});
test('HTTP: a merchant of one store sees nothing of another', async () => {
  const m = await t.admin().signIn('merchant@atlas.test');
  assert.deepEqual(m.stores.map((s) => s.slug), ['atlas']);
  const [order] = await t.q('SELECT number FROM orders WHERE store_id = $1 LIMIT 1', [demo]);
  const [copy] = await t.q('SELECT id FROM theme_copies WHERE store_id = $1 LIMIT 1', [demo]);
  const [pub] = await t.q('SELECT id FROM theme_publications WHERE store_id = $1 LIMIT 1', [demo]);
  const [member] = await t.q('SELECT id FROM store_members WHERE store_id = $1 LIMIT 1', [demo]);
  const product = t.demo.bySlug['linen-shirt'].id;
  const paths = ['settings', 'products', `products/${product}`, 'orders', `orders/${order.number}`, 'customers', 'members', 'uploads', 'audit-log', 'payments-settings', 'stats', 'themes/copies', `themes/copies/${copy.id}`, 'themes/packages', 'domains'];
  for (const p of paths) {
    assert.equal((await m.get(`/stores/${demo}/${p}`)).status, 404, `foreign store ${p}`);
  }
  // The attacker's own store id with the victim's record ids.
  for (const p of [`products/${product}`, `orders/${order.number}`, `themes/copies/${copy.id}`, `themes/copies/${copy.id}/schema`]) assert.equal((await m.get(`/stores/${atlas}/${p}`)).status, 404, p);
  assert.equal((await m.patch(`/stores/${atlas}/products/${product}`, { price: 1 })).status, 404);
  assert.equal((await m.patch(`/stores/${atlas}/members/${member.id}`, { role: 'support' })).status, 404);
  assert.equal((await m.post(`/stores/${atlas}/themes/publications/${pub.id}/rollback`)).status, 404);
  assert.equal((await m.post(`/stores/${atlas}/themes/copies/${copy.id}/publish`)).status, 404);
  assert.equal((await m.post(`/stores/${atlas}/themes/copies`, { name: 'x', fromCopyId: copy.id })).status, 404);
  assert.equal((await m.post(`/stores/${atlas}/products`, { type: 'physical', title: { en: 'x' }, price: 1, categoryIds: [t.demo.bySlug['linen-shirt'].categoryIds[0]] })).status >= 400, true);
});
test('HTTP: storefront sessions, orders and uploads do not cross stores or customers', async () => {
  const a = await t.shop('demo').login(); const b = await t.shop('demo').login();
  const { order } = await buy(t, a, t.demo.bySlug['gift-card']);
  assert.equal((await a.get(`/orders/${order.number}`)).status, 200);
  assert.equal((await b.get(`/orders/${order.number}`)).status, 404);
  assert.equal((await b.post('/payments', { orderNumber: order.number }, { key: uniq() })).status, 404);
  const c = t.shop('atlas'); c.cookie = a.cookie;
  assert.equal((await c.get('/orders')).status, 401, 'a demo cookie means nothing on atlas');
  const [u] = await t.q('SELECT file FROM uploads WHERE store_id = $1 LIMIT 1', [demo]);
  assert.equal((await t.shop('demo').raw('GET', `/uploads/${demo}/${u.file}`)).status, 200);
  assert.equal((await t.shop('atlas').raw('GET', `/uploads/${demo}/${u.file}`)).status, 404);
  assert.equal((await t.admin().raw('GET', `/uploads/${demo}/${u.file}`)).status, 404, 'admin host needs a session');
  const m = await t.admin().signIn('merchant@atlas.test');
  assert.equal((await m.raw('GET', `/uploads/${demo}/${u.file}`)).status, 404);
  assert.equal((await (await t.admin().signIn('owner@fs.test')).raw('GET', `/uploads/${demo}/${u.file}`)).status, 200, 'platform owner');
  const own = await t.admin().signIn('merchant@demo.test');
  assert.equal((await own.raw('GET', `/uploads/${demo}/${u.file}`)).status, 200);
});
test('previews: signed, store-bound, fixture data only, mutations blocked', async () => {
  const m = await t.admin().signIn('merchant@demo.test');
  const copy = (await m.get(`/stores/${demo}/themes/copies`)).body.items[0];
  const { body } = await m.post(`/stores/${demo}/themes/copies/${copy.id}/preview`);
  const token = new URL(body.url).searchParams.get('fs_preview');
  assert.ok(token && new Date(body.expiresAt) > new Date());
  const page = await t.shop('demo').raw('GET', `/?fs_preview=${token}`, { headers: { accept: 'text/html' } });
  assert.equal(page.status, 200);
  assert.match(page.headers['x-robots-tag'], /noindex/);
  assert.match(page.headers['content-security-policy'], /frame-ancestors 'self' http:\/\/admin\.localhost/);
  assert.equal(page.headers['set-cookie'], undefined);
  assert.doesNotMatch(page.text, /linen-shirt/, 'no tenant products');
  // The editor autosaves: a stylesheet asked for with the previous revision answers with the current settings, for this store only.
  const css = /\/assets\/[^"']*preview-[0-9a-f-]+[^"']*\.css/.exec(page.text)[0], u = `/stores/${demo}/themes/copies/${copy.id}`, cur = (await m.get(u)).body;
  assert.equal((await m.put(u, { name: cur.name, settings: { ...cur.settings, color_primary: '#123457' }, sections: cur.sections, revision: cur.revision })).status, 200);
  const styles = await t.shop('demo').raw('GET', css); assert.equal(styles.status, 200); assert.match(styles.text, /#123457/i); assert.match(styles.headers['cache-control'], /no-store/);
  assert.equal((await t.shop('atlas').raw('GET', css)).status, 404);
  await t.q("UPDATE theme_copies SET preview_until = now() - interval '1 second' WHERE id = $1", [copy.id]); assert.equal((await t.shop('demo').raw('GET', css)).status, 404, 'not after the preview expired');
  const normal = await t.shop('demo').raw('GET', '/', { headers: { accept: 'text/html' } });
  assert.match(normal.headers['content-security-policy'], /frame-ancestors 'self'$/);
  const c = await t.shop('demo').login();
  assert.equal((await c.post(`/cart/items?fs_preview=${token}`, { productId: t.demo.bySlug['gift-card'].id, quantity: 1 })).code, 'PREVIEW_READONLY');
  assert.equal((await c.post('/cart/items', { productId: t.demo.bySlug['gift-card'].id, quantity: 1 }, { headers: { referer: `http://demo.localhost/?fs_preview=${token}` } })).code, 'PREVIEW_READONLY');
  const other = await t.shop('atlas').raw('GET', `/?fs_preview=${token}`, { headers: { accept: 'text/html' } });
  assert.equal(other.status, 404);
  assert.equal((await t.shop('atlas').get(`/products?fs_preview=${token}`)).status, 404);
  assert.equal((await t.shop('demo').raw('GET', `/?fs_preview=${token.slice(0, -3)}abc`, { headers: { accept: 'text/html' } })).status, 404);
});
test('host rules: unknown hosts, suspended stores, tls-check, traversal', async () => {
  assert.equal((await t.shop('nobody').get('/store')).status, 404);
  const x = t.shop(); x.host = 'evil.example'; assert.equal((await x.get('/store')).status, 404);
  assert.equal((await t.shop('demo').raw('GET', '/api/admin/v1/session')).status, 404, 'no admin API on store hosts');
  assert.equal((await t.admin().raw('GET', '/api/v1/store')).status, 404);
  assert.equal((await t.shop().raw('GET', '/internal/tls-check?domain=demo.localhost')).status, 200);
  assert.equal((await t.shop().raw('GET', '/internal/tls-check?domain=evil.example')).status, 404);
  assert.equal((await t.shop().raw('GET', '/internal/tls-check?domain=demo.localhost', { headers: { 'x-forwarded-for': '1.2.3.4' } })).status, 404);
  for (const p of ['/uploads/../../config.js', `/uploads/${demo}/..%2f..%2fconfig.js`, '/assets/%2e%2e/package.json', `/uploads/${demo}/%00`]) assert.equal((await t.shop().raw('GET', p)).status, 404, p);
  const owner = await t.admin().signIn('owner@fs.test');
  assert.equal((await owner.patch(`/stores/${atlas}/status`, { status: 'suspended' })).status, 200);
  assert.equal((await t.shop('atlas').get('/products')).status, 503);
  assert.equal((await owner.patch(`/stores/${atlas}/status`, { status: 'active' })).status, 200);
  assert.equal((await t.shop('atlas').get('/products')).status, 200);
});
