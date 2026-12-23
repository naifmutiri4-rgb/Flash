// Every storefront route and state (every theme, 2 languages, 390 and 1280), every admin screen and the platform page (2 languages, 2 widths, light and dark).
// One page load answers several questions, each reported on its own:
//   images and layout shift · reduced motion · axe WCAG 2.2 A + AA · contrast on pixels · at 390: touch targets, reflow at 320px · at 1280: structure, zoom 200% (640px)
import { test, expect, matrix, storefront, storefrontStates, adminIds, LOCALES, SCHEMES, THEMES, covers, WIDTHS, none, record, state, adminReady, ready } from './lib/fixtures.js';
import { origin } from './lib/env.js';
import { audit } from './lib/axe.js';
import { textContrast } from './lib/contrast.js';
import { read, watch } from './lib/vitals.js';
import { images, moving, outline, overflow, targets, watchImages } from './lib/checks.js';

const soft = { soft: true };
/** `before` for open(): starts the observers ahead of the first byte. */
const observed = (more) => async (page) => { await watch(page); page.qaImages = watchImages(page); await more?.(page); };
const resize = async (page, width, height) => { await page.setViewportSize({ width, height }); await page.waitForTimeout(200); }; // charts redraw in a ResizeObserver
async function check(page, name, { locale, width, acted = false }) {
  await page.waitForLoadState('networkidle');
  const vitals = await read(page);
  if (!acted) { // opening a dialog is a change the reader asked for
    const i = await images(page, page.qaImages, vitals);
    record('images', name, { count: i.count, cls: +vitals.cls.toFixed(4), lcp: vitals.lcp?.what });
    none(i.problems, 'images and stability', soft);
  }
  none(await moving(page), 'motion left with prefers-reduced-motion', soft);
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
    await resize(page, 320, 568);
    none(await overflow(page), 'reflow at 320px', soft);
  } else {
    expect.soft(await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir, document.title.trim().length > 0])).toEqual([locale, locale === 'ar' ? 'rtl' : 'ltr', true]);
    none(await outline(page), 'structure', soft);
    await resize(page, 640, 450);
    none(await overflow(page), 'zoom 200%', soft);
  }
}

for (const m of matrix) test.describe(m.id, () => {
  for (const route of [...storefront, ...storefrontStates].filter((r) => (!r.only || r.only === m.width) && (r.themes ? r.themes.includes(m.theme) : covers(m.theme, r.id)))) {
    test(route.id, async ({ open }) => { await check(await open(route, { ...m, before: observed() }), `${m.id} ${route.id}`, { ...m, acted: Boolean(route.act) }); });
  }
});

test.describe('store without products', () => {
  for (const width of Object.keys(WIDTHS)) for (const p of ['/', '/products', '/plans', '/en']) test(`${p} ${width}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: WIDTHS[width], reducedMotion: 'reduce' });
    const page = await context.newPage();
    await observed()(page);
    await page.goto(origin(state().bareHost) + p);
    await ready(page);
    await check(page, `bare ${p} ${width}`, { locale: p === '/en' ? 'en' : 'ar', width });
    await context.close();
  });
});

test.describe('platform page', () => {
  for (const locale of LOCALES) for (const width of Object.keys(WIDTHS)) for (const scheme of SCHEMES) for (const [id, path] of [['home', locale === 'en' ? '/en' : '/'], ['not-found', locale === 'en' ? '/en/nothing' : '/nothing']]) {
    test(`${id} ${locale}-${width}-${scheme}`, async ({ openPlatform }) => {
      const page = await openPlatform(path, { width, scheme, before: observed() });
      expect(await page.locator('h1').count(), 'this is the platform page').toBe(1);
      await check(page, `platform ${locale}-${width}-${scheme} ${id}`, { locale, width });
    });
  }
});

for (const scheme of SCHEMES) for (const locale of LOCALES) for (const width of Object.keys(WIDTHS)) test.describe(`admin ${locale}-${width}-${scheme}`, () => {
  const m = { locale, width, scheme, before: observed() };
  const acted = { ...m, acted: true };
  const name = (id) => `admin ${locale}-${width}-${scheme} ${id}`;
  for (const id of adminIds) test(id, async ({ openAdmin }) => { await check(await openAdmin(id, m), name(id), m); });

  if (width === '390') test('menu open', async ({ openAdmin }) => {
    const page = await openAdmin('dashboard', m);
    await page.locator('.fs-admin-topbar__menu').click();
    await check(page, name('menu'), acted);
  });
  test('form dialog with errors', async ({ openAdmin }) => {
    const page = await openAdmin('coupons', m);
    await page.locator('.fs-admin-main .fs-admin-app__button--primary').first().click();
    await expect(page.locator('.fs-admin-modal')).toBeVisible();
    await page.locator('.fs-admin-modal .fs-admin-app__button--primary').click();
    await expect(page.locator('.fs-admin-modal [aria-invalid="true"]').first()).toBeVisible();
    await check(page, name('dialog'), acted);
  });
  test('message open', async ({ openAdmin }) => {
    const page = await openAdmin('messages', m);
    await page.locator('.fs-admin-main .fs-admin-table__link').first().click();
    await expect(page.locator('.fs-admin-modal')).toBeVisible();
    await check(page, name('message'), acted);
  });
  test('customizer design tab', async ({ openAdmin }) => {
    const page = await openAdmin('customizer', m);
    await page.locator('[role="tab"]').nth(1).click();
    await check(page, name('design'), acted);
  });
  test('error state', async ({ openAdmin }) => {
    const page = await openAdmin('dashboard', { ...m, before: observed((p) => p.route('**/orders?**', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x"}}' }))) });
    await page.goto(`${origin('admin')}/s/${state().admin.sid}/orders`);
    await adminReady(page);
    await expect(page.locator('.fs-admin-main [role="alert"], .fs-admin-main .fs-admin-app__state--error').first()).toBeVisible();
    await check(page, name('error'), acted);
  });
});

for (const theme of THEMES) for (const id of ['home', 'product-options', 'cart-customer', 'checkout-customer']) test(`text spacing (WCAG 1.4.12) ${theme} ${id}`, async ({ open }) => {
  const page = await open(storefront.find((r) => r.id === id), { theme, locale: 'en', width: '390' });
  await page.evaluate(() => { const s = new CSSStyleSheet(); s.replaceSync('*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}'); document.adoptedStyleSheets = [s]; });
  none(await overflow(page), `${id} with WCAG text spacing`);
});
