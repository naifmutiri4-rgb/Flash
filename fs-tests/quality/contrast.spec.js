// Text contrast on hover and on focus, and a merchant palette that cannot be read. Contrast at rest is in pages.spec.js.
import { test, expect, storefront, storefrontStates, SCHEMES, THEMES, covers, none, record, state } from './lib/fixtures.js';
import { textContrast } from './lib/contrast.js';

const byId = (id) => [...storefront, ...storefrontStates].find((r) => r.id === id);

/** One element per look (classes of the element and its parent) is enough: they share the same rules. */
const looks = (page) => page.evaluate(() => {
  const seen = new Set(); let n = 0;
  for (const el of document.querySelectorAll('a[href],button:not(:disabled),summary,label:has(input),select,input:not([type=hidden])')) {
    if (el.closest('[inert],[hidden]') || !el.getClientRects().length || !el.innerText?.trim()) continue;
    const key = [el.localName, el.className, el.parentElement.className, el.getAttribute('aria-current'), el.closest('[class*="--tone"],[class*="fs-section--"],[class*="fs-background"]')?.className].join('|');
    if (seen.has(key)) continue;
    seen.add(key); el.dataset.qaLook = String(n); n += 1;
  }
  return n;
});
async function interactive(page, mode) {
  const total = await looks(page); const problems = [];
  for (let i = 0; i < total; i += 1) {
    const el = page.locator(`[data-qa-look="${i}"]`);
    if (!await el.isVisible()) continue;
    await el.evaluate((n) => n.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
    const box = await el.boundingBox();
    if (!box || box.width < 4 || box.height < 4) continue;
    if (mode === 'hover') await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); else { await page.keyboard.press('Shift'); await el.evaluate((n) => n.focus({ focusVisible: true, preventScroll: true })); }
    const view = page.viewportSize();
    const clip = { x: Math.max(0, Math.floor(box.x)), y: Math.max(0, Math.floor(box.y)) };
    clip.width = Math.min(view.width - clip.x, Math.ceil(box.width) + 1); clip.height = Math.min(view.height - clip.y, Math.ceil(box.height) + 1);
    if (clip.width < 4 || clip.height < 4) continue;
    const r = await textContrast(page, { root: `[data-qa-look="${i}"]`, clip });
    problems.push(...r.problems);
  }
  return { total, problems };
}
for (const theme of THEMES) for (const mode of ['hover', 'focus']) for (const id of ['home-every-section', 'product-options', 'products', 'cart-customer', 'account'].filter((x) => covers(theme, x, ['home-every-section', 'product-options']))) {
  test(`contrast on ${mode}: ${theme} ${id}`, async ({ open }) => {
    test.setTimeout(120_000);
    const page = await open(byId(id), { theme, locale: 'ar', width: '1280' });
    const r = await interactive(page, mode);
    expect(r.total).toBeGreaterThan(3);
    none(r.problems, `text under 4.5:1 on ${mode}`);
  });
}
for (const scheme of SCHEMES) for (const mode of ['hover', 'focus']) for (const id of ['dashboard', 'products', 'settings', 'customizer', 'messages', 'subscribers', 'blog']) test(`contrast on ${mode}: admin ${scheme} ${id}`, async ({ openAdmin }) => {
  test.setTimeout(120_000);
  const r = await interactive(await openAdmin(id, { locale: 'ar', width: '1280', scheme }), mode);
  none(r.problems, `text under 4.5:1 on ${mode}`);
});

for (const scheme of SCHEMES) for (const mode of ['hover', 'focus']) test(`contrast on ${mode}: platform page ${scheme}`, async ({ openPlatform }) => {
  const r = await interactive(await openPlatform('/', { width: '1280', scheme }), mode);
  none(r.problems, `text under 4.5:1 on ${mode}`);
});

test.describe('unreadable merchant palette', () => {
  test('the admin warns in the editor and again before publishing', async ({ openAdmin }) => {
    const page = await openAdmin('customizer', { locale: 'en', width: '1280' });
    const { poorSid, poorCopy } = state().admin;
    await page.goto(`${new URL(page.url()).origin}/s/${poorSid}/themes/${poorCopy}`);
    await page.locator('[role="tab"]').nth(1).click();
    const warning = page.locator('.fs-admin-theme-customizer__contrast');
    await expect(warning).toContainText('Colours that are hard to read');
    await expect(warning.locator('li').first()).toContainText(/contrast is [\d.]+, needs 4.5/);
    record('palette', 'warnings in the editor', await warning.locator('li').count());
    await page.locator('.fs-admin-theme-customizer__actions .fs-admin-app__button--primary').click();
    await expect(page.locator('.fs-admin-modal')).toContainText('hard to read');
  });
  for (const id of ['login', 'login-error', 'cart-customer', 'checkout-customer', 'checkout-invalid', 'order-paid', 'account', 'subscriptions', 'toast-added']) for (const width of ['390', '1280']) {
    test(`transactional page stays readable: ${id} ${width}`, async ({ open }) => {
      const page = await open(byId(id), { theme: 'poor', locale: 'ar', width });
      const inside = '#fs-main';
      const r = await textContrast(page, { root: id === 'toast-added' ? '[data-fs-notifications]' : inside });
      expect(r.measured).toBeGreaterThan(0);
      record('palette', `${id} ${width}`, { lowest: r.lowest, measured: r.measured });
      none(r.problems, `text under 4.5:1 with a poor palette on ${id}`);
    });
  }
});
