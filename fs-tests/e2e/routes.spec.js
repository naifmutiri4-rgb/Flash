// Every address of the storefront and the admin: right direction and language, no sideways scrolling, no console, CSP or network error.
import { test, expect, SHOPS, noOverflow } from './support/test.js';
import { ADMIN, STAFF, adminLogin, openStore } from './support/admin.js';
import { sql } from './support/api.js';
import * as s from './support/shop.js';

const PUBLIC = {
  demo: ['/', '/products', '/products?type=physical&sort=price-asc', '/c/home', '/search', '/search?q=mug', '/search?q=%D9%83%D9%88%D8%A8', '/search?q=zzzz', '/plans', '/cart', '/checkout', '/login', '/register', '/blog', '/blog/store-coffee-beans', '/newsletter', '/contact',
    ...['linen-shirt', 'ceramic-mug', 'gift-card', 'home-organising-guide', 'logo-design', 'home-cleaning', 'consultation', 'photo-workshop', 'coffee-box', 'fitness-plan'].map((p) => `/p/${p}`)],
  atlas: ['/', '/products', '/search?q=bottle', '/plans', '/cart', '/checkout', '/login', '/register', '/blog', '/newsletter', '/contact', ...['day-pack', 'steel-bottle', 'field-notes-ebook', 'member-club'].map((p) => `/p/${p}`)],
};
const PRIVATE = ['/account', '/orders', '/subscriptions', '/wishlist', '/wallet'];
const VIEWS = { ar: [SHOPS.ar, 'demo'], 'demo-en': [SHOPS.demoEn, 'demo'], en: [SHOPS.en, 'atlas'], 'atlas-ar': [{ ...SHOPS.en, prefix: '/ar', locale: 'ar', dir: 'rtl' }, 'atlas'] };

async function check(page, view) {
  await s.ready(page);
  await expect(page.locator('html')).toHaveAttribute('dir', view.dir);
  await expect(page.locator('html')).toHaveAttribute('lang', view.locale);
  await expect(page.locator('h1')).toHaveCount(1);
  // A missing translation shows as its key.
  expect((await page.locator('body').innerText()).match(/\b(core|custom|page)\.[a-z_]+\.[a-z_.]+/g) ?? []).toEqual([]);
  await noOverflow(page);
}

for (const [name, [view, store]] of Object.entries(VIEWS)) {
  test(`storefront ${name}: every public page`, async ({ page, watch }) => {
    test.setTimeout(120_000);
    const contact = await sql('SELECT p.slug FROM pages p JOIN stores s ON s.id = p.store_id WHERE s.slug = $1', [store]);
    for (const path of [...PUBLIC[store], ...contact.map((p) => `/pages/${p.slug}`)]) await test.step(path, async () => {
      const r = await page.goto(view.origin + view.prefix + (path === '/' && view.prefix ? '' : path));
      expect(r.status(), path).toBe(200);
      await check(page, view);
    });
    watch.allow('GET', /\/((p|blog)\/)?no-such-page$/, 404);
    for (const path of ['/no-such-page', '/p/no-such-page', '/blog/no-such-page']) {
      expect((await page.goto(view.origin + view.prefix + path)).status()).toBe(404);
      await check(page, view);
    }
  });

  test(`storefront ${name}: every page of a signed-in shopper`, async ({ page }) => {
    for (const path of PRIVATE) { await page.goto(view.origin + view.prefix + path); await expect(page).toHaveURL(/\/login\?redirect=/); }
    await s.login(page, view);
    for (const path of PRIVATE) await test.step(path, async () => {
      expect((await page.goto(view.origin + view.prefix + path)).status()).toBe(200);
      await check(page, view);
    });
  });
}

for (const lang of ['ar', 'en']) {
  test(`admin ${lang}: every page of a merchant`, async ({ page }) => {
    test.setTimeout(120_000);
    await adminLogin(page, STAFF.merchant);
    const sid = await openStore(page, /./);
    if (lang === 'ar') { await page.getByRole('button', { name: 'العربية', exact: true }).first().click(); }
    const [{ id: pid }] = await sql('SELECT id FROM products WHERE store_id = $1 ORDER BY id LIMIT 1', [sid]);
    const [{ number }] = await sql('SELECT number FROM orders WHERE store_id = $1 ORDER BY number LIMIT 1', [sid]);
    const [{ id: cid }] = await sql('SELECT id FROM theme_copies WHERE store_id = $1 ORDER BY id LIMIT 1', [sid]);
    const [{ id: aid }] = await sql('SELECT id FROM articles WHERE store_id = $1 ORDER BY id LIMIT 1', [sid]);
    for (const area of ['', 'orders', `orders/${number}`, 'products', 'products/new', 'products/new?type=booking', `products/${pid}`, 'categories', 'customers', 'reviews', 'coupons', 'themes', 'themes?tab=market', 'themes?tab=history', 'themes?tab=packages', `themes/${cid}`, 'pages', 'shipping', 'payments', 'domains', 'members', 'settings', 'audit', 'subscribers', 'messages', 'blog', 'blog/new', `blog/${aid}`]) await test.step(area || 'overview', async () => {
      await page.goto(`${ADMIN}/s/${sid}${area && `/${area}`}`);
      await expect(page.locator('.fs-admin-main__title').first()).toBeVisible();
      await expect(page.locator('.fs-admin-main__data[data-fs-state="loading"]')).toHaveCount(0);
      await expect(page.locator('.fs-admin-main__state--error')).toHaveCount(0);
      await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      await noOverflow(page);
    });
  });
}
