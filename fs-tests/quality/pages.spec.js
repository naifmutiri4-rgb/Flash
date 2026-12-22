// Every storefront route and state (3 themes, 2 languages, 390 and 1280) and every admin screen (2 languages, 2 widths).
// One page load answers several questions, each reported on its own:
//   axe WCAG 2.2 A + AA · contrast on pixels · at 390: touch targets, reflow at 320px · at 1280: structure, zoom 200% (640px)
import { test, expect, matrix, storefront, storefrontStates, adminIds, LOCALES, WIDTHS, none, record, state, adminReady, ready } from './lib/fixtures.js';
import { origin } from './lib/env.js';
import { audit } from './lib/axe.js';
import { textContrast } from './lib/contrast.js';
import { outline, overflow, targets } from './lib/checks.js';

const soft = { soft: true };
async function check(page, name, { locale, width }) {
  const axe = await audit(page);
  expect(axe.passes, 'axe ran on a real page').toBeGreaterThan(5);
  none(axe.problems, 'axe', soft);

  const c = await textContrast(page);
  expect(c.measured, 'texts measured').toBeGreaterThan(0);
  none(c.problems, 'contrast under 4.5:1', soft);
  record('page', name, { axePasses: axe.passes, axeNeedsReview: axe.unsure, stickyOverlapsCleared: axe.cleared, contrastLowest: c.lowest, texts: c.measured, textsNotMeasured: c.unmeasured });

  if (width === '390') {
    const t = await targets(page);
    expect(t.checked).toBeGreaterThan(0);
    record('targets', name, { checked: t.checked, inlineLinksExempt: t.inline });
    none(t.small, 'targets under 44x44', soft);
    await page.setViewportSize({ width: 320, height: 568 });
    none(await overflow(page), 'reflow at 320px', soft);
  } else {
    expect.soft(await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir, document.title.trim().length > 0])).toEqual([locale, locale === 'ar' ? 'rtl' : 'ltr', true]);
    none(await outline(page), 'structure', soft);
    await page.setViewportSize({ width: 640, height: 450 });
    none(await overflow(page), 'zoom 200%', soft);
  }
}

for (const m of matrix) test.describe(m.id, () => {
  for (const route of [...storefront, ...storefrontStates].filter((r) => !r.only || r.only === m.width)) {
    test(route.id, async ({ open }) => { await check(await open(route, m), `${m.id} ${route.id}`, m); });
  }
});

test.describe('store without products', () => {
  for (const width of Object.keys(WIDTHS)) for (const p of ['/', '/products', '/plans', '/en']) test(`${p} ${width}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: WIDTHS[width], reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(origin(state().bareHost) + p);
    await ready(page);
    await check(page, `bare ${p} ${width}`, { locale: p === '/en' ? 'en' : 'ar', width });
    await context.close();
  });
});

for (const locale of LOCALES) for (const width of Object.keys(WIDTHS)) test.describe(`admin ${locale}-${width}`, () => {
  const m = { locale, width };
  const name = (id) => `admin ${locale}-${width} ${id}`;
  for (const id of adminIds) test(id, async ({ openAdmin }) => { await check(await openAdmin(id, m), name(id), m); });

  if (width === '390') test('menu open', async ({ openAdmin }) => {
    const page = await openAdmin('dashboard', m);
    await page.locator('.fs-admin-topbar__menu').click();
    await check(page, name('menu'), m);
  });
  test('form dialog with errors', async ({ openAdmin }) => {
    const page = await openAdmin('coupons', m);
    await page.locator('.fs-admin-main .fs-admin-app__button--primary').first().click();
    await expect(page.locator('.fs-admin-modal')).toBeVisible();
    await page.locator('.fs-admin-modal .fs-admin-app__button--primary').click();
    await expect(page.locator('.fs-admin-modal [aria-invalid="true"]').first()).toBeVisible();
    await check(page, name('dialog'), m);
  });
  test('customizer design tab', async ({ openAdmin }) => {
    const page = await openAdmin('customizer', m);
    await page.locator('[role="tab"]').nth(1).click();
    await check(page, name('design'), m);
  });
  test('error state', async ({ openAdmin }) => {
    const page = await openAdmin('dashboard', { ...m, before: (p) => p.route('**/orders?**', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x"}}' })) });
    await page.goto(`${origin('admin')}/s/${state().admin.sid}/orders`);
    await adminReady(page);
    await expect(page.locator('.fs-admin-main [role="alert"], .fs-admin-main .fs-admin-app__state--error').first()).toBeVisible();
    await check(page, name('error'), m);
  });
});

for (const theme of ['aurora', 'mono', 'oasis']) for (const id of ['home', 'product-options', 'cart-customer', 'checkout-customer']) test(`text spacing (WCAG 1.4.12) ${theme} ${id}`, async ({ open }) => {
  const page = await open(storefront.find((r) => r.id === id), { theme, locale: 'en', width: '390' });
  await page.evaluate(() => { const s = new CSSStyleSheet(); s.replaceSync('*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}'); document.adoptedStyleSheets = [s]; });
  none(await overflow(page), `${id} with WCAG text spacing`);
});
