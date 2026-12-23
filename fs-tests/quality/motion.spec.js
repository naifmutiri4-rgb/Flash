// Sliders: with reduced motion they wait for the reader; without it they play and can be paused. "Nothing moves" is checked on every page in pages.spec.js.
import { test, expect, storefront, storefrontStates, FULL } from './lib/fixtures.js';

const byId = (id) => [...storefront, ...storefrontStates].find((r) => r.id === id);
const position = (page) => page.locator('.fs-slider [data-fs-viewport]').first().evaluate((v) => Math.round(v.scrollLeft));
for (const theme of FULL) { // COMPACT themes use the same slider and buttons as pulse
  test(`slider does not start by itself with reduced motion: ${theme}`, async ({ open }) => {
    const page = await open(byId('home-every-section'), { theme, locale: 'ar', width: '1280' });
    await page.locator('.fs-slider').first().scrollIntoViewIfNeeded();
    const before = await position(page);
    await page.waitForTimeout(6_000); // interval of the fixture is 4s
    expect(await position(page)).toBe(before);
  });
  test(`slider plays without the preference, and its pause button stops it: ${theme}`, async ({ open }) => {
    const page = await open(byId('home-every-section'), { theme, locale: 'ar', width: '1280', reducedMotion: 'no-preference' });
    const slider = page.locator('.fs-slider').first();
    await slider.scrollIntoViewIfNeeded();
    await page.mouse.move(2, 2);
    const before = await position(page);
    await expect.poll(() => position(page), { timeout: 12_000 }).not.toBe(before);
    const pause = slider.locator('[data-fs-pause], [data-fs-play], [aria-pressed], [data-fs-toggle]').first();
    await expect(pause).toBeVisible();
    await pause.click();
    await page.evaluate(() => document.activeElement.blur()); // focus inside pauses too; the button alone must be enough
    await page.mouse.move(2, 2);
    await page.waitForTimeout(1_200);
    const still = await position(page);
    await page.waitForTimeout(6_000);
    expect(await position(page)).toBe(still);
  });
}
