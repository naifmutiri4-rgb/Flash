import { expect, test } from '@playwright/test';
import { SCREENS } from './fixture/screens.js';

for (const locale of ['ar', 'en']) for (const [name, screen] of Object.entries(SCREENS)) {
  test(`${name} ${locale}`, async ({ page }) => {
    const problems = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    await page.goto(`/screen/${locale}/${name}`);
    if (screen.open) await page.locator(screen.open).evaluate((n) => { n.hidden = false; });
    // Every face used in the picture is loaded before it is taken; a fallback font would be a different picture.
    await page.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load())); await document.fonts.ready; });
    expect(await page.evaluate(() => [...document.fonts].every((f) => f.status === 'loaded') && document.fonts.size)).toBe(4);
    expect(problems).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'horizontal overflow').toBe(0);
    const shot = `${name}-${locale}.png`;
    if (screen.target) {
      // Shown only at some widths (such as a wide menu) would be a zero-size picture: fail loudly instead.
      await expect(page.locator(screen.target)).toBeVisible();
      await expect(page.locator(screen.target)).toHaveScreenshot(shot);
    } else await expect(page).toHaveScreenshot(shot, { fullPage: !screen.viewport });
  });
}
