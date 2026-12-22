// The preview of a draft design: sample data only, unindexed, and unable to change anything.
import { test, expect, SHOPS, noOverflow } from './support/test.js';
import { STAFF } from './support/admin.js';
import { shopper, staff } from './support/api.js';
import * as s from './support/shop.js';

let token;
test.beforeAll(async () => {
  const d = await staff(STAFF.designer);
  const S = `/api/admin/v1/stores/${d.session.stores[0].id}/themes/copies`;
  const copy = (await d.get(S)).json.items.find((c) => c.published); // not one that another file is editing
  const r = (await d.post(`${S}/${copy.id}/preview`)).json;
  token = r.token;
});
const shop = SHOPS.ar;
const url = (path) => `${shop.origin}${path}${path.includes('?') ? '&' : '?'}fs_preview=${encodeURIComponent(token)}`;

test('pages show sample data, carry the token along and are kept out of search engines', async ({ page }) => {
  const responses = [];
  page.on('response', (r) => { if (r.request().isNavigationRequest()) responses.push(r); });
  for (const path of ['/', '/products', '/cart', '/checkout', '/account', '/orders', '/subscriptions', '/login']) await test.step(path, async () => {
    await page.goto(url(path));
    await s.ready(page);
    const h = responses.at(-1).headers();
    expect(responses.at(-1).status()).toBe(200);
    expect(h['x-robots-tag']).toContain('noindex');
    expect(h['cache-control']).toContain('no-store');
    expect(h['set-cookie']).toBeUndefined();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    const data = await page.locator('#fs-data').textContent();
    expect(data).not.toMatch(/\+966500000001|\+966500000002/); // customers of the seed
    await noOverflow(page);
  });
  await page.goto(url('/orders'));
  await s.ready(page);
  await expect(page.locator('.fs-order-history')).toContainText('FX-1002');
  await page.goto(url('/products'));
  await s.ready(page);
  await expect(page.locator('a[href*="/p/linen-shirt"]')).toHaveCount(0); // a real product
  await page.locator('#fs-main a[href*="/p/"]').first().click();
  await page.waitForURL(/\/p\//);
  expect(new URL(page.url()).searchParams.get('fs_preview')).toBe(token);
});

test('buying in a preview changes nothing', async ({ page, watch }) => {
  watch.allow('POST', /^\/api\/v1\//, 403);
  const writes = [];
  page.on('response', (r) => { if (r.request().method() !== 'GET') writes.push(`${r.status()} ${new URL(r.url()).pathname}`); });
  await page.goto(url('/p/ceramic-mug'));
  await s.ready(page);
  const button = page.locator('form[data-fs-form="cart.add"] [type="submit"]').first();
  if (await button.isEnabled()) await button.click();
  await page.waitForTimeout(500);
  for (const w of writes) expect(w).toMatch(/^403 /);
  // The same refusal without the page's help.
  const c = await shopper('demo');
  for (const [path, body] of [['/api/v1/cart/items', { productId: '00000000-0000-4000-8000-000000000000', quantity: 1 }], ['/api/v1/orders', {}], ['/api/v1/cart/coupon', { code: 'WELCOME10' }], ['/api/v1/auth/otp/request', { phone: '+966550000000' }]]) {
    const r = await c.post(`${path}?fs_preview=${encodeURIComponent(token)}`, body, { 'idempotency-key': 'preview-key-1' });
    expect(r.status, path).toBe(403);
    expect(r.json.error.code).toBe('PREVIEW_READONLY');
  }
  expect((await c.get('/api/v1/cart')).json.items).toEqual([]);
});

test('a broken or foreign token opens nothing', async ({ page, watch }) => {
  watch.allow('GET', /^\/$/, 404);
  const r = await page.goto(`${shop.origin}/?fs_preview=not-a-token`);
  expect(r.status()).toBe(404);
  const f = await page.goto(`${SHOPS.en.origin}/?fs_preview=${encodeURIComponent(token)}`);
  expect(f.status()).toBe(404);
});
