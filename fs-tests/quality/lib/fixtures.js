// Shared fixtures: the matrix (theme, language, width), route lists, ready checks and the measurement log.
import fs from 'node:fs';
import path from 'node:path';
import { test as base, expect } from '@playwright/test';
import { REPORT_DIR, STATE_FILE, origin } from './env.js';
import { FULL, THEMES, covers } from './themes.js';

let cache;
export const state = () => (cache ??= JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')));

export { FULL, THEMES, covers };
export const SCHEMES = ['light', 'dark'];
export const LOCALES = ['ar', 'en'];
export const WIDTHS = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 900 } };
export const matrix = THEMES.flatMap((theme) => LOCALES.flatMap((locale) => Object.keys(WIDTHS).map((width) => ({ theme, locale, width, id: `${theme}-${locale}-${width}` }))))
  .filter((m) => FULL.includes(m.theme) || (m.locale === 'ar') === (m.width === '390'));

/** A message slides and fades in: colours are measured once it stands still. */
export const settled = async (page) => { await expect(page.locator('[data-fs-toast]').first()).toBeVisible(); await page.locator('[data-fs-notifications]').first().evaluate(async (box) => { const moving = () => box.getAnimations({ subtree: true }).filter((a) => Number.isFinite(a.effect.getComputedTiming().endTime) && a.playState !== 'finished'); for (let list = moving(); list.length; list = moving()) await Promise.all(list.map((a) => a.finished.catch(() => {}))); }); };
const add = async (page) => {
  await page.locator('form[data-fs-form="cart.add"] [data-fs-submit], form[data-fs-form="cart.add"] [type="submit"]').first().click();
  await settled(page);
};
/** Presses a control that the page can show but the fixtures cannot reach (no subscription of the fixtures renews by itself). The real delegated handler runs. */
const press = (page, box, action) => page.locator(box).first().evaluate((el, name) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'QA'; b.dataset.fsAction = name; b.dataset.fsId = '00000000-0000-4000-8000-000000000000'; b.dataset.qaOpener = ''; el.append(b); b.focus(); b.click(); }, action);
const login = async (page, phone) => { await page.locator('.fs-login input[name="phone"]').fill(phone); await page.locator('.fs-login [type="submit"]').click(); };

/** Pages of the core, without a theme's sections: one older theme and the default one show whether they hold up. */
const SAMPLE = ['aurora', 'pulse'];
/** Storefront pages and states. `themes`: only these. `as`: none | guest (filled cart) | full (customer with data) | fresh (customer without data). */
export const storefront = [
  { id: 'home', path: () => '/' },
  { id: 'home-every-section', path: () => '/', sink: true },
  { id: 'products', path: () => '/products' },
  { id: 'category', path: (s) => `/c/${s.category}` },
  { id: 'product-options', path: (s) => `/p/${s.products.variant}` },
  { id: 'product-simple', path: (s) => `/p/${s.products.simpleSlug}` },
  { id: 'product-booking', path: (s) => s.products.booking && `/p/${s.products.booking}` },
  { id: 'product-service', path: (s) => s.products.service && `/p/${s.products.service}` },
  { id: 'product-subscription', path: (s) => `/p/${s.products.subscription}` },
  { id: 'plans', path: () => '/plans' },
  { id: 'search-prompt', path: () => '/search' },
  { id: 'search-results', path: () => '/search?q=a' },
  { id: 'search-none', path: () => '/search?q=zzzzqq' },
  { id: 'products-none', path: () => '/products?minPrice=900000' },
  { id: 'page-about', path: () => '/pages/about' },
  { id: 'page-policy', path: () => '/pages/shipping' },
  { id: 'blog', path: () => '/blog' }, // mono sells in a store without articles: its empty state
  { id: 'blog-pages', themes: ['pulse'], path: () => '/blog?page=2' }, // numbered pages: only this store has enough articles
  { id: 'article', path: (s) => s.article && `/blog/${s.article}` },
  { id: 'newsletter-form', themes: SAMPLE, path: () => '/newsletter' },
  { id: 'contact-form', themes: SAMPLE, path: () => '/contact' },
  { id: 'unsubscribe', themes: SAMPLE, path: (s) => `/newsletter/unsubscribe?token=${encodeURIComponent(s.unsubscribe)}` },
  { id: 'not-found', path: () => '/nothing-here' },
  { id: 'login', path: () => '/login' },
  { id: 'register', path: () => '/register' },
  { id: 'cart-empty', path: () => '/cart' },
  { id: 'checkout-empty', path: () => '/checkout' },
  { id: 'cart-guest', path: () => '/cart', as: 'guest' },
  { id: 'checkout-guest', path: () => '/checkout', as: 'guest' },
  { id: 'cart-customer', path: () => '/cart', as: 'full' },
  { id: 'checkout-customer', path: () => '/checkout', as: 'full' },
  { id: 'order-paid', path: (s) => `/order/${s.paid}`, as: 'full' },
  { id: 'order-unpaid', path: (s) => `/order/${s.unpaid}`, as: 'full' },
  { id: 'sandbox-pay', path: (s) => `/sandbox-pay/${s.sandboxPayment}`, as: 'full', plain: true, raw: true },
  { id: 'orders', path: () => '/orders', as: 'full' },
  { id: 'account', path: () => '/account', as: 'full' },
  { id: 'subscriptions', path: () => '/subscriptions', as: 'full' },
  { id: 'wishlist', path: () => '/wishlist', as: 'full' },
  { id: 'wallet', path: () => '/wallet', as: 'full' },
  { id: 'addresses', path: () => '/account/addresses', as: 'full' },
  { id: 'addresses-empty', path: () => '/account/addresses', as: 'fresh' },
  { id: 'orders-empty', path: () => '/orders', as: 'fresh' },
  { id: 'subscriptions-empty', path: () => '/subscriptions', as: 'fresh' },
  { id: 'wishlist-empty', path: () => '/wishlist', as: 'fresh' },
  { id: 'register-profile', path: () => '/register', as: 'fresh' },
];
/** Sends an empty form past the browser's own check, so that the server answers with its messages. */
const sendEmpty = async (page) => { await page.locator('form.fs-register').evaluate((f) => { f.noValidate = true; }); await Promise.all([page.waitForNavigation(), page.locator('form.fs-register [type="submit"]').click()]); await ready(page); await expect(page.locator('form.fs-register [aria-invalid="true"]').first()).toBeVisible(); };
/** States reached by using the page. */
export const storefrontStates = [
  { id: 'drawer-open', path: () => '/', only: '390', act: async (page) => { await page.locator('[data-fs-action="nav.open"]').first().click(); await expect(page.locator('#fs-mobile-nav')).toBeVisible(); } },
  { id: 'login-error', path: () => '/login', act: async (page) => { await login(page, '1'); await expect(page.locator('.fs-login [aria-invalid="true"], .fs-login [data-fs-form-error]:not([hidden])').first()).toBeVisible(); } },
  { id: 'otp-step', path: () => '/login', act: async (page) => { await login(page, `55500${String(Math.floor(Math.random() * 1e4)).padStart(4, '0')}`); await expect(page.locator('.fs-otp')).toBeVisible(); } },
  { id: 'newsletter-error', themes: SAMPLE, path: () => '/newsletter', act: sendEmpty },
  { id: 'contact-error', themes: SAMPLE, path: () => '/contact', act: sendEmpty },
  { id: 'toast-undo', themes: SAMPLE, path: () => '/cart', act: async (page, s) => {
    // A visitor with a cart of their own: no other test sees this line.
    await page.evaluate(async (slug) => { const { config } = JSON.parse(document.querySelector('#fs-data').textContent); const p = await (await fetch(`/api/v1/products/${slug}`)).json(); const r = await fetch('/api/v1/cart/items', { method: 'POST', headers: { 'content-type': 'application/json', 'x-fs-csrf': config.csrf }, body: JSON.stringify({ productId: p.id, quantity: 1 }) }); if (!r.ok) throw new Error(`cart ${r.status}`); }, s.products.simpleSlug);
    await page.reload(); await ready(page);
    await page.locator('[data-fs-action="cart.remove"]').first().click(); await expect(page.locator('[data-fs-toast-action]')).toBeVisible(); await settled(page);
  } },
  { id: 'toast-added', path: (s) => `/p/${s.products.simpleSlug}`, act: add },
  { id: 'checkout-invalid', path: () => '/checkout', as: 'full', act: async (page) => { await page.locator('#fs-checkout-form [name="contact.name"]').fill(''); await page.locator('#fs-checkout-form [name="contact.phone"]').fill(''); await page.locator('button[form="fs-checkout-form"], #fs-checkout-form [type="submit"]').locator('visible=true').first().click(); await expect(page.locator('#fs-checkout-form [aria-invalid="true"]').first()).toBeVisible(); } },
  { id: 'address-new', path: () => '/checkout', as: 'full', act: async (page) => { await page.locator('#fs-checkout-form [name="addressId"][value="new"]').check({ force: true }); await expect(page.locator('[data-fs-new-address]')).toBeVisible(); } },
  { id: 'address-dialog', path: () => '/account/addresses', as: 'full', act: async (page) => { await page.locator('[data-fs-action="address.new"]').first().click(); await expect(page.locator('.fs-modal')).toBeVisible(); } },
  { id: 'confirm-dialog', path: () => '/subscriptions', as: 'full', act: async (page) => { await press(page, '.fs-subscription-renewal__actions', 'subscription.cancel'); await expect(page.locator('.fs-modal')).toBeVisible(); } },
  { id: 'search-suggestions', path: () => '/search', act: async (page, s) => { const q = page.locator('[data-fs-search] input[type="search"]').locator('visible=true').first(); await q.fill(s.defaultLocale === 'en' ? 'lamp' : 'كوب'); await expect(page.locator('[data-fs-search-results]').locator('visible=true').first()).toBeVisible(); } },
  { id: 'cart-api-error', path: () => '/cart', as: 'guest', act: async (page) => { await page.route('**/api/v1/cart/**', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x"}}' })); await page.locator('[data-fs-action="cart.increment"]').first().click(); await settled(page); } },
];

export const admin = (a) => [
  { id: 'login', path: '/login', as: null }, { id: 'invite', path: '/invite#token', as: null },
  { id: 'stores', path: '/stores', as: 'owner' }, { id: 'store-new', path: '/stores/new', as: 'owner' },
  { id: 'theme-reviews', path: '/platform/reviews', as: 'owner' }, { id: 'guard-log', path: '/platform/guard-log', as: 'owner' },
  ...['', 'products', 'products/new', 'categories', 'orders', 'customers', 'coupons', 'shipping', 'payments', 'reviews', 'pages', 'domains', 'members', 'automation', 'audit', 'settings', 'themes', 'subscribers', 'messages', 'blog', 'blog/new'].map((p) => ({ id: p.replace('/', '-') || 'dashboard', path: `/s/${a.sid}${p && `/${p}`}`, as: 'merchant' })),
  { id: 'product-edit', path: `/s/${a.sid}/products/${a.product}`, as: 'merchant' }, { id: 'order', path: `/s/${a.sid}/orders/${a.order}`, as: 'merchant' },
  { id: 'page-edit', path: `/s/${a.sid}/pages/${a.page}`, as: 'merchant' }, { id: 'article-edit', path: `/s/${a.sid}/blog/${a.article}`, as: 'merchant' }, { id: 'customizer', path: `/s/${a.sid}/themes/${a.copy}`, as: 'merchant' },
  { id: 'not-found', path: `/s/${a.sid}/nothing`, as: 'merchant' },
  { id: 'empty-dashboard', path: `/s/${a.bareSid}`, as: 'merchant' }, { id: 'empty-products', path: `/s/${a.bareSid}/products`, as: 'merchant' }, { id: 'empty-orders', path: `/s/${a.bareSid}/orders`, as: 'merchant' }, { id: 'empty-coupons', path: `/s/${a.bareSid}/coupons`, as: 'merchant' },
   ...['subscribers', 'messages', 'blog'].map((p) => ({ id: `empty-${p}`, path: `/s/${a.bareSid}/${p}`, as: 'merchant' })),
];
// The ids are needed when tests are declared, before the fixtures exist.
export const adminIds = admin({}).map((x) => x.id);

export const urlFor = (route, theme, locale) => {
  const shop = state().shops[theme];
  const host = route.sink ? 'demo' : shop.host;
  const first = route.sink ? 'ar' : shop.defaultLocale;
  const p = route.path(shop);
  if (!p) return null;
  const [pathname, query = ''] = p.split('?');
  const prefix = locale === first || route.raw ? '' : `/${locale}`;
  const q = route.sink ? state().sink[theme] : query && `?${query}`;
  return `${origin(host)}${(prefix + pathname).replace(/(.)\/$/, '$1')}${q}${route.raw ? `?locale=${locale}` : ''}`;
};

export async function ready(page) {
  await page.waitForFunction(() => document.documentElement.dataset.fsReady === 'true' || !document.querySelector('#fs-data'));
  await page.evaluate(() => document.fonts.ready.then(() => true));
}
/** Admin screens load their data after the shell. */
export async function adminReady(page) {
  await page.waitForSelector('#fs-admin-app[data-fs-state="ready"]');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#fs-admin-app .fs-admin-main [aria-busy="true"]')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

/** Embedded maps and videos of other companies are not under test, and a frame that never answers stops every screenshot: only this machine is reached. */
const stayHere = (context) => context.route((url) => /^https?:$/.test(url.protocol) && !/(^|\.)localhost$/.test(url.hostname), (r) => r.abort());

export const test = base.extend({
  /** open(route, { theme, locale, width, reducedMotion }) -> page ready for measuring */
  open: async ({ browser }, use, info) => {
    const made = [];
    await use(async (route, { theme, locale, width, viewport, reducedMotion = 'reduce', before, ...options }) => {
      const url = urlFor(route, theme, locale);
      info.skip(!url, `${theme}: the store sells nothing of this type`);
      const context = await browser.newContext({ viewport: viewport ?? WIDTHS[width], hasTouch: Number(width) === 390, isMobile: Number(width) === 390, reducedMotion, locale: locale === 'ar' ? 'ar-SA' : 'en-US', storageState: route.as ? state().shops[theme][route.as] : undefined, ...options });
      made.push(context);
      await stayHere(context);
      const page = await context.newPage();
      page.response0 = null;
      await before?.(page);
      page.response0 = await page.goto(url);
      await ready(page);
      if (route.act) await route.act(page, state().shops[theme]);
      return page;
    });
    await Promise.all(made.map((c) => c.close()));
  },
  /** The platform's own page at the root host. `scheme`: light or dark by the reader's choice, or null to follow the device (`colorScheme`). */
  openPlatform: async ({ browser }, use) => {
    const made = [];
    await use(async (pathname, { width, scheme = null, before, ...options }) => {
      const cookies = scheme ? [{ name: 'fs_admin_scheme', value: scheme, domain: 'localhost', path: '/', expires: -1, httpOnly: false, secure: false, sameSite: 'Lax' }] : [];
      const context = await browser.newContext({ viewport: WIDTHS[width], hasTouch: Number(width) === 390, isMobile: Number(width) === 390, reducedMotion: 'reduce', storageState: { cookies, origins: [] }, ...options });
      made.push(context);
      await stayHere(context);
      const page = await context.newPage();
      await before?.(page);
      await page.goto(origin('') + pathname);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      return page;
    });
    await Promise.all(made.map((c) => c.close()));
  },
  openAdmin: async ({ browser }, use) => {
    const made = [];
    await use(async (id, { locale, width, scheme = 'light', viewport, reducedMotion = 'reduce', before, ...options }) => {
      const screen = admin(state().admin).find((x) => x.id === id);
      const saved = screen.as ? structuredClone(state().admin[screen.as]) : { cookies: [], origins: [] };
      saved.cookies.push({ name: 'fs_admin_lang', value: locale, domain: 'admin.localhost', path: '/', expires: -1, httpOnly: false, secure: false, sameSite: 'Lax' });
      saved.cookies.push({ name: 'fs_admin_scheme', value: scheme, domain: 'admin.localhost', path: '/', expires: -1, httpOnly: false, secure: false, sameSite: 'Lax' });
      const context = await browser.newContext({ viewport: viewport ?? WIDTHS[width], hasTouch: Number(width) === 390, isMobile: Number(width) === 390, reducedMotion, storageState: saved, ...options });
      made.push(context);
      await stayHere(context);
      const page = await context.newPage();
      await before?.(page);
      await page.goto(origin('admin') + screen.path);
      await adminReady(page);
      return page;
    });
    await Promise.all(made.map((c) => c.close()));
  },
});
export { expect };

/** Numbers for the final report; global-teardown.js joins them into measured.json. */
export function record(kind, name, value) {
  fs.writeFileSync(path.join(REPORT_DIR, 'measured', `${kind}__${name.replace(/[^\w.-]+/g, '_')}.json`), JSON.stringify({ kind, name, value }));
}
/** One readable assertion for a list of problems. */
export function none(problems, what, { soft = false } = {}) {
  const lines = problems.map((p) => (typeof p === 'string' ? p : JSON.stringify(p)));
  (soft ? expect.soft : expect)(lines.length, `${what}:\n${lines.slice(0, 40).join('\n')}\n`).toBe(0);
}
