// Keyboard: visible focus, order, no traps, skip link, focus never under a sticky bar, dialogs keep and return focus.
import { test, expect, storefront, storefrontStates, SCHEMES, THEMES, WIDTHS, covers, none, record } from './lib/fixtures.js';
import { walk } from './lib/focus.js';

const byId = (id) => [...storefront, ...storefrontStates].find((r) => r.id === id);
const PAGES = ['home', 'home-every-section', 'products', 'product-options', 'product-booking', 'plans', 'login', 'otp-step', 'cart-guest', 'checkout-customer', 'order-paid', 'account', 'addresses', 'subscriptions', 'wishlist', 'not-found', 'blog', 'article', 'contact-form'];

test.describe.configure({ timeout: 150_000 });
for (const theme of THEMES) for (const width of Object.keys(WIDTHS)) for (const id of PAGES.filter((x) => covers(theme, x, ['home-every-section', 'product-options', 'checkout-customer']))) {
  test(`tab through ${theme} ${width} ${id}`, async ({ open }) => {
    const page = await open(byId(id), { theme, width, locale: theme === 'mono' ? 'en' : 'ar' });
    const r = await walk(page);
    expect(r.stops, 'stops').toBeGreaterThan(4);
    record('focus', `${theme}-${width} ${id}`, { stops: r.stops, looksCompared: r.looks });
    none(r.problems, `keyboard problems on ${id}`);
  });
}
for (const theme of THEMES) for (const width of Object.keys(WIDTHS)) {
  test(`skip link ${theme} ${width}`, async ({ open }) => {
    const page = await open(byId('products'), { theme, width, locale: 'ar' });
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); return { href: e.getAttribute('href'), visible: r.width > 40 && r.height > 20 && r.top >= 0 && r.left >= 0 && r.right <= innerWidth }; });
    expect(first).toEqual({ href: '#fs-main', visible: true });
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => document.activeElement.id || location.hash)).toMatch(/fs-main/);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement.closest('#fs-main')))).toBe(true);
  });
}
const dialog = async (page, box, opener) => {
  const inside = () => page.evaluate((s) => Boolean(document.activeElement?.closest(s)), box);
  expect(await inside(), 'focus moved into the dialog').toBe(true);
  for (let i = 0; i < 25; i += 1) { await page.keyboard.press(i % 5 === 4 ? 'Shift+Tab' : 'Tab'); expect(await inside(), `focus stays inside (step ${i})`).toBe(true); }
  await page.keyboard.press('Escape');
  await expect(page.locator(box)).toBeHidden();
  expect(await page.evaluate((s) => Boolean(document.activeElement?.matches(s)), opener), 'focus returned to the opener').toBe(true);
};
test('drawer keeps focus and returns it', async ({ open }) => { await dialog(await open(byId('drawer-open'), { theme: 'aurora', width: '390', locale: 'ar' }), '#fs-mobile-nav', '[data-fs-action="nav.open"]'); });
test('confirmation keeps focus and returns it', async ({ open }) => { await dialog(await open(byId('confirm-dialog'), { theme: 'aurora', width: '1280', locale: 'ar' }), '.fs-modal', '[data-qa-opener]'); });

for (const id of ['login', 'stores', 'dashboard', 'products', 'product-edit', 'orders', 'order', 'settings', 'themes', 'shipping', 'members', 'messages', 'subscribers', 'blog', 'article-edit']) for (const width of Object.keys(WIDTHS)) for (const scheme of SCHEMES) {
  test(`tab through admin ${id} ${width} ${scheme}`, async ({ openAdmin }) => {
    const page = await openAdmin(id, { locale: 'ar', width, scheme });
    const r = await walk(page);
    record('focus', `admin-${width}-${scheme} ${id}`, { stops: r.stops, looksCompared: r.looks });
    none(r.problems, `keyboard problems in admin ${id}`);
  });
}
for (const width of Object.keys(WIDTHS)) for (const scheme of SCHEMES) test(`tab through platform page ${width} ${scheme}`, async ({ openPlatform }) => {
  const r = await walk(await openPlatform('/', { width, scheme }));
  expect(r.stops).toBeGreaterThan(3);
  none(r.problems, 'keyboard problems on the platform page');
});
test('admin customizer: every control before the preview is reachable and visible', async ({ openAdmin }) => {
  const page = await openAdmin('customizer', { locale: 'ar', width: '1280' });
  const r = await walk(page);
  none(r.problems.filter((p) => !p.startsWith('iframe in the way')), 'keyboard problems in the customizer'); // the preview is another document, tested on its own
});
test('admin dialog keeps focus and returns it', async ({ openAdmin }) => {
  const page = await openAdmin('coupons', { locale: 'ar', width: '1280' });
  const opener = '.fs-admin-main .fs-admin-app__button--primary';
  await page.locator(opener).first().click();
  await expect(page.locator('.fs-admin-modal')).toBeVisible();
  await dialog(page, '.fs-admin-modal', opener);
});
