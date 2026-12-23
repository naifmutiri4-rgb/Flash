import { readdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const ROOT = path.resolve(process.env.FS_VISUAL_ROOT || path.join(import.meta.dirname, '../..'));
const THEMES = readdirSync(path.join(ROOT, 'fs-themes'), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'tests').map((d) => d.name).sort();
const PAGES = { home: '/', product: '/p/ceramic-mug', cart: '/cart', checkout: '/checkout' };

test('all fourteen themes are pictured', () => { expect(THEMES).toEqual(['aurora', 'cloud', 'dukhoon', 'fihris', 'ink', 'lapis', 'metal', 'mono', 'oasis', 'pulse', 'ramz', 'sofra', 'souq', 'tayya']); });

for (const theme of THEMES) for (const locale of ['ar', 'en']) for (const [name, at] of Object.entries(PAGES)) {
  test(`${theme} ${name} ${locale}`, async ({ page, baseURL }) => {
    const problems = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    const url = `http://${theme}.localhost:${new URL(baseURL).port}${locale === 'en' ? `/en${at === '/' ? '' : at}` : at}`;
    const answer = await page.goto(url);
    expect(answer.status(), answer.ok() ? '' : await answer.text()).toBe(200);
    await expect(page.locator('#fs-app')).toHaveAttribute('data-fs-theme', theme);
    await expect(page.locator('html')).toHaveAttribute('data-fs-ready', 'true');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('[data-fs-refreshing]')).toHaveCount(0);
    // A window as tall as the page: otherwise the tab bar of phones lies across the middle of the picture and hides what is under it.
    const { width } = page.viewportSize();
    for (let i = 0; i < 3; i++) await page.setViewportSize({ width, height: await page.evaluate(() => document.documentElement.scrollHeight) });
    // Pictures below the fold and every font the page uses are there before it is taken.
    await page.evaluate(async () => {
      for (const i of document.images) i.loading = 'eager';
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((ok) => { i.onload = i.onerror = ok; }))));
      await document.fonts.ready;
    });
    expect(await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src)), 'broken pictures').toEqual([]);
    expect(await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'error' || f.status === 'loading').map((f) => f.family)), 'fonts not loaded').toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'horizontal overflow').toBe(0);
    // Checked by name, not only by picture: a baseline taken with the fault in it would keep the fault.
    // Title and price never touch the photo. The buttons may lie on it (the card's design), but then they are painted over it and leave the title, price and badges free.
    expect(await page.evaluate(() => [...document.querySelectorAll('.fs-product-card')].flatMap((card) => {
      const image = card.querySelector('.fs-product-image');
      const photo = image?.getBoundingClientRect();
      if (!photo?.width) return [];
      const shared = (p, q) => ({ left: Math.max(p.left, q.left), right: Math.min(p.right, q.right), top: Math.max(p.top, q.top), bottom: Math.min(p.bottom, q.bottom) });
      const meet = (r) => r.right - r.left > 1 && r.bottom - r.top > 1;
      const said = (n) => `${n.className}: ${n.textContent.trim().slice(0, 40)}`;
      const words = [...card.querySelectorAll('.fs-product-card__title, .fs-product-card__price')].filter((n) => meet(shared(n.getBoundingClientRect(), photo))).map((n) => `on the photo: ${said(n)}`);
      const buttons = [...card.querySelectorAll('.fs-product-card__actions')].flatMap((n) => {
        const r = n.getBoundingClientRect();
        const on = shared(r, photo);
        const hidden = meet(on) && [0.1, 0.5, 0.9].some((x) => { const top = document.elementFromPoint(on.left + (on.right - on.left) * x, (on.top + on.bottom) / 2); return top && image.contains(top) && [...n.children].some((c) => meet(shared(c.getBoundingClientRect(), { left: on.left + (on.right - on.left) * x - 1, right: on.left + (on.right - on.left) * x + 1, top: on.top, bottom: on.bottom }))); });
        const covers = [...card.querySelectorAll('.fs-product-card__title, .fs-product-card__price, .fs-badge')].filter((o) => !n.contains(o) && o.getClientRects().length && meet(shared(o.getBoundingClientRect(), r)));
        return [...(hidden ? [`under the photo: ${said(n)}`] : []), ...covers.map((o) => `${said(n)} covers ${said(o)}`)];
      });
      return [...words, ...buttons];
    })), 'title and price clear of the photo, buttons on top of it').toEqual([]);
    expect(problems).toEqual([]);
    // ramz stacks scaled, rounded sheets behind its cards: the browser draws up to 6 pixels, always at the same corners, differently from run to run (measured over 60 pictures). Everything else must match exactly.
    await expect(page).toHaveScreenshot(['themes', `${theme}-${name}-${locale}.png`], { fullPage: true, maxDiffPixels: theme === 'ramz' && name === 'home' ? 8 : 0 });
  });
}
