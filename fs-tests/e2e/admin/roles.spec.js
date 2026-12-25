// What each of the four roles sees, and what the server refuses them whatever they see.
import { test, expect, adminText as a } from '../support/test.js';
import { ADMIN, STAFF, adminLogin, btn, field, loaded, openStore, toast } from '../support/admin.js';
import { sql, staff } from '../support/api.js';

const ALL = ['', 'orders', 'products', 'categories', 'customers', 'reviews', 'coupons', 'themes', 'pages', 'shipping', 'payments', 'domains', 'members', 'settings', 'audit', 'automation', 'subscribers', 'messages', 'blog'];
const ROLES = {
  merchant: { email: STAFF.merchant, sees: ALL },
  designer: { email: STAFF.designer, sees: ['themes', 'pages', 'blog'] },
  support: { email: STAFF.support, sees: ['orders', 'customers', 'messages'] },
  owner: { email: STAFF.owner, sees: ['themes', 'settings', 'audit', 'members'], platform: true }, // members: to invite the first merchant of a store
};
const demoId = async () => (await sql("SELECT id FROM stores WHERE slug = 'demo'"))[0].id;

for (const [role, { email, sees, platform }] of Object.entries(ROLES)) {
  test(`${role}: the menu offers exactly the permitted areas, each opens, the rest explain themselves`, async ({ page, watch }) => {
    const sid = await demoId();
    await adminLogin(page, email);
    await page.goto(`${ADMIN}/s/${sid}/${sees[0]}`);
    await loaded(page);
    const links = await page.locator('#fs-admin-sidebar .fs-admin-sidebar__link').evaluateAll((l) => l.map((n) => n.getAttribute('href')));
    const inStore = links.filter((h) => h.startsWith('/s/')).map((h) => h.split('/').slice(3).join('/'));
    expect(inStore.sort()).toEqual([...sees].sort());
    expect(links.some((h) => h.startsWith('/platform/'))).toBe(Boolean(platform));
    for (const area of sees) await test.step(area || 'overview', async () => {
      await page.locator(`#fs-admin-sidebar a[href="/s/${sid}${area && `/${area}`}"]`).click();
      await expect(page.locator('.fs-admin-main__title')).toBeVisible();
      await expect(page.locator('.fs-admin-main__data[data-fs-state="loading"]')).toHaveCount(0);
      await expect(page.locator('.fs-admin-main__state--error')).toHaveCount(0);
    });
    watch.allow('GET', /^\/api\/admin\/v1\/stores\//, 403);
    for (const area of ALL.filter((x) => x && !sees.includes(x))) await test.step(`closed: ${area}`, async () => {
      await page.goto(`${ADMIN}/s/${sid}/${area}`);
      await expect(page.locator('#fs-admin-main')).toContainText(a('state.noAccessTitle'));
    });
    if (!sees.includes('')) { // without an overview, the store opens on the first permitted area
      await page.goto(`${ADMIN}/s/${sid}`);
      await expect.poll(() => new URL(page.url()).pathname.split('/')[3]).toMatch(new RegExp(`^(${sees.join('|')})$`));
    }
    if (!platform) for (const path of ['/platform/reviews', '/platform/guard-log']) {
      await page.goto(ADMIN + path);
      await expect(page.locator('.fs-admin-main__title')).toBeVisible();
      await expect(page.locator('.fs-admin-theme-review')).toHaveCount(0);
    }
  });
}

test('the server refuses what a role may not do', async () => {
  const sid = await demoId();
  const S = `/api/admin/v1/stores/${sid}`;
  const [{ number }] = await sql("SELECT number FROM orders WHERE store_id = $1 AND status = 'paid' LIMIT 1", [sid]);
  const [{ id: pid }] = await sql('SELECT id FROM products WHERE store_id = $1 LIMIT 1', [sid]);
  const k = () => ({ 'idempotency-key': `role-${Math.random().toString(36).slice(2)}-key` });
  const never = {
    designer: [['GET', 'orders'], ['GET', 'customers'], ['GET', 'stats'], ['PATCH', `products/${pid}`, { status: 'draft' }], ['PATCH', 'settings', { name: 'x' }], ['PATCH', `orders/${number}`, { status: 'shipped' }], ['POST', `orders/${number}/refund`, {}], ['GET', 'payments-settings'], ['GET', 'members'], ['GET', 'newsletter'], ['GET', 'messages'], ['GET', 'code'], ['PUT', 'code', { css: '', js: '' }]],
    merchant: [['PUT', 'code', { css: '', js: '', cssOn: true, jsOn: true, revision: 0 }]],
    support: [['POST', `orders/${number}/refund`, {}], ['GET', 'themes/copies'], ['GET', 'products'], ['PATCH', 'settings', { name: 'x' }], ['GET', 'reviews'], ['GET', 'coupons'], ['GET', 'payments-settings'], ['GET', 'members'], ['GET', 'audit-log'], ['GET', 'newsletter'], ['GET', 'articles'], ['POST', 'articles', { title: { ar: 'x' } }]],
    owner: [['GET', 'orders'], ['GET', 'customers'], ['POST', `orders/${number}/refund`, {}], ['PATCH', 'settings', { name: 'x' }], ['GET', 'payments-settings'], ['GET', 'newsletter'], ['GET', 'messages'], ['POST', 'articles', { title: { ar: 'x' } }], ['GET', 'code'], ['PUT', 'code', { css: '', js: '' }]],
  };
  for (const [role, calls] of Object.entries(never)) {
    const c = await staff(ROLES[role].email);
    for (const [method, path, body] of calls) expect((await c.call(method, `${S}/${path}`, body, k())).status, `${role} ${method} ${path}`).toBe(403);
  }
  for (const role of ['merchant', 'designer', 'support']) {
    const c = await staff(ROLES[role].email);
    for (const path of ['theme-reviews', 'guard-log']) expect((await c.get(`/api/admin/v1/${path}`)).status, `${role} ${path}`).toBe(403);
    expect((await c.post('/api/admin/v1/stores', { name: 'Mine', slug: `mine-${role}`, defaultLocale: 'ar', baseCurrency: 'SAR' })).status, `${role} creates a store`).toBe(403);
  }
  expect(await sql("SELECT 1 FROM stores WHERE slug LIKE 'mine-%'")).toEqual([]);
});

test('private platform: no role but the owner is offered a new store', async ({ another }) => {
  for (const role of ['merchant', 'designer', 'support']) {
    const page = await another();
    await adminLogin(page, ROLES[role].email);
    await page.goto(`${ADMIN}/stores`);
    await loaded(page);
    await expect(page.getByRole('link', { name: a('stores.create') })).toHaveCount(0);
    await page.goto(`${ADMIN}/stores/new`);
    await expect(page.locator('.fs-admin-main__title')).toBeVisible();
    await expect.soft(page.locator('#fs-admin-main form'), `${role} opens the address of the form`).toHaveCount(0);
  }
});

test('the owner creates a store and runs all of it from the same account', async ({ page, another }) => {
  const slug = `mine-${Date.now().toString(36)}`;
  await adminLogin(page, STAFF.owner);
  await page.goto(`${ADMIN}/stores`);
  await page.getByRole('link', { name: a('stores.create') }).click();
  await field(page, 'stores.name').fill('Owner shop');
  await field(page, 'stores.slug').fill(slug);
  await btn(page, 'stores.createSubmit').click();
  await toast(page, 'stores.created');
  await page.waitForURL(/\/s\/[0-9a-f-]+\/products\/new/); // no invitation: straight to the first product
  const sid = new URL(page.url()).pathname.split('/')[2];
  await expect(page.locator('#fs-admin-sidebar .fs-admin-sidebar__link').first()).toBeVisible();
  const links = await page.locator('#fs-admin-sidebar .fs-admin-sidebar__link').evaluateAll((l) => l.map((n) => n.getAttribute('href')));
  expect(links.filter((h) => h.startsWith(`/s/${sid}`)).map((h) => h.split('/').slice(3).join('/')).sort()).toEqual([...ALL].sort());
  expect(links).toContain('/platform/reviews');
  for (const area of ALL) await test.step(area || 'overview', async () => {
    await page.goto(`${ADMIN}/s/${sid}${area && `/${area}`}`);
    await expect(page.locator('.fs-admin-main__title')).toBeVisible();
    await expect(page.locator('.fs-admin-main__data[data-fs-state="loading"]')).toHaveCount(0);
    await expect(page.locator('.fs-admin-main__state--error')).toHaveCount(0);
  });
  expect((await openStore(page, 'Owner shop')).length).toBeGreaterThan(0);
  // And the new storefront is open, in the chosen language.
  const visitor = await another();
  await visitor.goto(ADMIN.replace('admin.', `${slug}.`));
  await expect(visitor.locator('html')).toHaveAttribute('data-fs-ready', 'true');
  await expect(visitor.locator('html')).toHaveAttribute('dir', 'rtl');
});
