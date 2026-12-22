// The platform's own page at the root address, and the light or dark choice it shares with the dashboard.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { test, expect, noOverflow } from './support/test.js';
import { ROOT, origin } from './support/env.js';

const HOME = `http://localhost:${new URL(origin('x')).port}`;
const themes = readdirSync(path.join(ROOT, 'fs-themes'), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'tests').map((d) => d.name);
/** What is painted behind the page: the body's colour, or the root's when the body has none. */
const background = (page) => page.evaluate(() => [document.body, document.documentElement].map((n) => getComputedStyle(n).backgroundColor).find((c) => !/^rgba\(.*, 0\)$/.test(c)) ?? 'rgb(255, 255, 255)');
/** 0 black to 255 white. */
const light = async (page) => { const [r, g, b] = (await background(page)).match(/\d+/g).map(Number); return (r + g + b) / 3; };
const isDark = (page) => expect.poll(() => light(page)).toBeLessThan(80);
const isLight = (page) => expect.poll(() => light(page)).toBeGreaterThan(200);

for (const [lang, at] of [['ar', '/'], ['en', '/en']]) {
  test(`platform page, ${lang}: every theme, a way in, no sign-up`, async ({ page }) => {
    await page.goto(HOME + at);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main article[data-trade]')).toHaveCount(themes.length);
    await page.evaluate(() => { for (const i of document.images) i.loading = 'eager'; });
    await expect.poll(() => page.evaluate(() => [...document.images].filter((i) => !(i.complete && i.naturalWidth)).map((i) => i.src))).toEqual([]);
    await expect(page.locator(`a[href^="${origin('admin')}"]`).first()).toBeVisible();
    await expect(page.locator('a[href*="register"], a[href*="signup"], input[type="email"]')).toHaveCount(0); // private platform
    await noOverflow(page);
    const other = page.locator('[data-part="language"]');
    await other.click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang === 'ar' ? 'en' : 'ar');
  });
}

test('light or dark on the platform page: follows the device until chosen, and the choice is kept', async ({ another, watch }) => {
  watch.allow('GET', /^\/api\/admin\/v1\/session$/, 401);
  const page = await another({ colorScheme: 'dark' });
  await page.goto(`${HOME}/en`);
  await isDark(page);
  await page.emulateMedia({ colorScheme: 'light' });
  await isLight(page);
  const choose = page.locator('select[data-fs-scheme-select]');
  await choose.selectOption('dark');
  await isDark(page);
  await expect(page.locator('html')).toHaveAttribute('data-fs-scheme', 'dark');
  await page.reload();
  await expect(choose).toHaveValue('dark');
  await isDark(page);
  await choose.selectOption('system');
  await isLight(page);
});

test('light or dark in the dashboard: chosen before signing in, kept after a reload', async ({ another, watch }) => {
  watch.allow('GET', /^\/api\/admin\/v1\/session$/, 401);
  const page = await another({ colorScheme: 'light' });
  await page.goto(`${origin('admin')}/login`);
  await isLight(page);
  const choose = page.locator('.fs-admin-app__scheme-select').first();
  await choose.selectOption('dark');
  await isDark(page);
  await page.reload();
  await expect(choose).toHaveValue('dark');
  await isDark(page);
  await noOverflow(page);
});

test('light or dark works without scripts', async ({ another }) => {
  const page = await another({ javaScriptEnabled: false, colorScheme: 'light' });
  await page.goto(`${HOME}/en`);
  await page.locator('select[name="to"]').selectOption('dark');
  await page.locator('[data-part="scheme"] button').click();
  await expect(page).toHaveURL(`${HOME}/en`);
  await expect(page.locator('html')).toHaveAttribute('data-fs-scheme', 'dark');
  await isDark(page);
});
