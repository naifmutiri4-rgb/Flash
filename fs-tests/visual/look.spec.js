// What a shopper would call broken, measured in every theme on a phone and on a computer: covered or cut words, cut pictures, a header the page
// shows through, questions that do not open or close, and loading outlines that do not match the page. Each test writes its numbers as one LOOK line.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { blocks, faults, palette, shareOf } from './look.js';

const ROOT = path.resolve(process.env.FS_VISUAL_ROOT || path.join(import.meta.dirname, '../..'));
const THEMES = readdirSync(path.join(ROOT, 'fs-themes'), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'tests').map((d) => d.name).sort();
const PAGES = { home: '/', products: '/products', product: '/p/ceramic-mug', cart: '/cart' };
const say = (theme, width, what, value) => console.log(`LOOK ${JSON.stringify([theme, width, what, value])}`);

test.beforeEach(({ page }) => { test.skip(page.viewportSize().width === 768, 'phone and computer only'); });

async function open(page, baseURL, theme, at, { lazy = false } = {}) {
  if (lazy) await page.setExtraHTTPHeaders({ 'x-fs-lazy': '1' });
  await page.goto(`http://${theme}.localhost:${new URL(baseURL).port}${at}`);
  await expect(page.locator('html')).toHaveAttribute('data-fs-ready', 'true');
}
async function tall(page) {
  const { width } = page.viewportSize();
  for (let i = 0; i < 3; i++) await page.setViewportSize({ width, height: await page.evaluate(() => document.documentElement.scrollHeight) });
  await page.evaluate(async () => {
    for (const i of document.images) i.loading = 'eager';
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((ok) => { i.onload = i.onerror = ok; }))));
    await document.fonts.ready;
  });
}

for (const theme of THEMES) {
  for (const [name, at] of Object.entries(PAGES)) test(`look ${theme} ${name}`, async ({ page, baseURL, context }, info) => {
    const { width, height } = page.viewportSize();
    await page.setViewportSize({ width, height: width === 390 ? 844 : height });
    await open(page, baseURL, theme, at);
    // The pictures a shopper meets first must not wait to be scrolled to, and with the option off nothing is marked as loading.
    const first = await page.evaluate(() => ({
      late: [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 40 && r.top < innerHeight * 0.75 && r.bottom > 0 && r.left < innerWidth && r.right > 0 && i.loading === 'lazy'; }).map((i) => i.className),
      marked: document.querySelectorAll('[data-fs-loading]').length,
    }));
    await tall(page);
    const found = await page.evaluate(faults);
    say(theme, width, `faults ${name}`, { ...found, ...first });
    if (name !== 'cart') {
      const colours = await page.evaluate(palette);
      const parts = await page.evaluate(blocks);
      const shot = await page.screenshot({ path: info.outputPath(`colours-${theme}-${name}.png`) });
      const blank = await context.newPage();
      say(theme, width, `colours ${name}`, { vars: colours, top: await blank.evaluate(shareOf, [shot.toString('base64')]) });
      if (width === 1280) { const each = []; for (const [part, y, h] of parts) each.push([part, h, await blank.evaluate(shareOf, [shot.toString('base64'), y, h])]); say(theme, width, `blocks ${name}`, each); }
      await blank.close();
    }
    expect.soft(first.marked).toBe(0);
    expect.soft(first.late, 'first pictures wait').toEqual([]);
    expect.soft(found.wide, 'sideways scroll').toBe(0);
    expect.soft(found.broken, 'broken pictures').toEqual([]);
    expect.soft(found.cutPictures, 'cut pictures').toEqual([]);
    expect.soft(found.cutWords, 'cut words').toEqual([]);
    expect.soft(found.overlaps, 'words over words').toEqual([]);
  });

  test(`look ${theme} header and questions`, async ({ page, baseURL, context }, info) => {
    const { width } = page.viewportSize();
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await open(page, baseURL, theme, '/');
    await page.evaluate(() => scrollTo(0, 900)); await page.waitForTimeout(400);
    const head = await page.evaluate(() => { const h = document.querySelector('.fs-header'); const r = h.getBoundingClientRect(); return { top: Math.round(r.top), height: Math.round(r.height), width: Math.round(r.width), x: Math.round(r.left), position: getComputedStyle(h).position, y: Math.round(scrollY) }; });
    let through = null;
    await page.screenshot({ path: info.outputPath(`scrolled-${theme}.png`) });
    if (head.top + head.height > 8) {
      // The same strip with the page behind it and without: what differs is seen through the header.
      const clip = { x: 0, y: Math.max(0, head.top), width, height: Math.min(head.height, 200) };
      const seen = (await page.screenshot({ clip })).toString('base64');
      await page.evaluate(() => { document.querySelector('#fs-main').style.visibility = 'hidden'; for (const n of document.querySelectorAll('#fs-main *')) n.style.visibility = 'hidden'; });
      const bare = (await page.screenshot({ clip })).toString('base64');
      const blank = await context.newPage();
      through = await blank.evaluate(async ([a, b]) => {
        const data = async (s) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
        const [p, q] = [await data(a), await data(b)]; let strong = 0;
        for (let i = 0; i < p.length; i += 4) if (Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])) > 40) strong += 1;
        return Math.round((strong / (p.length / 4)) * 1000) / 10;
      }, [seen, bare]).catch((e) => String(e).slice(0, 80));
      await blank.close();
      await page.evaluate(() => { for (const n of document.querySelectorAll('#fs-main, #fs-main *')) n.style.removeProperty('visibility'); });
    }
    const faq = page.locator('.fs-faq').first(); let questions = null;
    if (await faq.count()) {
      await faq.scrollIntoViewIfNeeded();
      const state = () => faq.evaluate((n) => { const d = n.querySelector('details'); const a = d.querySelector('summary ~ *'); const i = d.querySelector('summary .fs-icon')?.getBoundingClientRect(); const s = d.querySelector('summary').getBoundingClientRect(); return { open: d.open, height: Math.round(d.getBoundingClientRect().height), summary: Math.round(s.height), answer: a && d.open ? Math.round(a.getBoundingClientRect().height) : 0, icon: i ? [Math.round(i.width), Math.round(i.height), i.left >= s.left - 1 && i.right <= s.right + 1] : null }; });
      const wanted = faq.locator('details').first(); const at0 = await state();
      await wanted.locator('summary').click(); await page.waitForTimeout(500); const at1 = await state();
      await faq.screenshot({ path: info.outputPath(`faq-${theme}.png`) });
      const inside = await page.evaluate(faults, '.fs-faq');
      await wanted.locator('summary').click(); await page.waitForTimeout(500); const at2 = await state();
      questions = { at0, at1, at2, overlaps: inside.overlaps, cutWords: inside.cutWords };
    }
    say(theme, width, 'header', { ...head, through }); say(theme, width, 'questions', questions);
    if (through !== null) expect.soft(through, 'the page shows through the header').toBeLessThan(2);
    if (questions) {
      expect.soft(questions.at1.open).toBe(!questions.at0.open); expect.soft(questions.at2).toEqual(questions.at0);
      expect.soft([...questions.overlaps, ...questions.cutWords]).toEqual([]);
    }
  });

  test(`look ${theme} loading option on`, async ({ page, baseURL }) => {
    const { width } = page.viewportSize();
    await page.addInitScript(() => { window.shifts = 0; window.moved = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.shifts += e.value; for (const s of e.sources.slice(0, 3)) window.moved.push(`${Math.round(e.value * 1000) / 1000} ${String(s.node?.className ?? s.node?.nodeName).slice(0, 60)} ${Math.round(s.previousRect.top)}+${Math.round(s.previousRect.height)} to ${Math.round(s.currentRect.top)}+${Math.round(s.currentRect.height)}`); } }).observe({ type: 'layout-shift', buffered: true }); });
    let slow = false; let broken = 0;
    await page.route((u) => u.host.startsWith(`${theme}.localhost`), async (r) => {
      const type = r.request().resourceType();
      if (slow && type === 'document') await new Promise((ok) => { setTimeout(ok, 1200); });
      if (slow && type === 'image') { await new Promise((ok) => { setTimeout(ok, 900); }); if (broken++ === 0) return r.abort(); }
      return r.continue();
    });
    await open(page, baseURL, theme, '/', { lazy: true });
    const step = async (path_, sel) => {
      const y = await page.evaluate(() => { scrollTo(0, 0); return scrollY; }); slow = true; broken = 0;
      const arrive = page.waitForEvent('domcontentloaded');
      // The outline is read from inside the page while the next one is on its way: from outside, the page is already leaving.
      await page.evaluate(([s, to]) => { sessionStorage.removeItem('outline'); setTimeout(() => {
        const l = document.querySelector('.fs-loading__page--shape'); const place = (n) => { const q = n.getBoundingClientRect(); return [q.left, q.width, q.height].map(Math.round); };
        sessionStorage.setItem('outline', JSON.stringify(l && { shape: true, wide: l.scrollWidth - l.clientWidth, boxes: [...l.querySelectorAll(s)].slice(0, 4).map(place) }));
      }, 700); const a = document.createElement('a'); a.href = to; a.textContent = 'x'; document.querySelector('#fs-app').append(a); a.click(); }, [sel, path_]);
      await page.waitForTimeout(700);
      await arrive; await expect(page.locator('html')).toHaveAttribute('data-fs-ready', 'true');
      const marked = await page.evaluate(() => document.querySelectorAll('[data-fs-loading]').length);
      await page.waitForTimeout(1600);
      const after = await page.evaluate((s) => ({ boxes: [...document.querySelectorAll(`#fs-main ${s}`)].slice(0, 4).map((n) => { const q = n.getBoundingClientRect(); return [q.left, q.width, q.height].map(Math.round); }), left: [...document.querySelectorAll('[data-fs-loading] > img')].filter((i) => i.complete).length, failed: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.src).length, shifts: Math.round(window.shifts * 1000) / 1000, moved: window.moved.slice(0, 6) }), sel);
      const waiting = await page.evaluate(() => JSON.parse(sessionStorage.getItem('outline') ?? 'null'));
      slow = false;
      return { y, waiting, marked, after };
    };
    const list = await step('/products', '.fs-product-card'); const product = await step('/p/ceramic-mug', '.fs-product-gallery__viewport'); const home = await step('/', '.fs-hero');
    say(theme, width, 'loading', { list, product, home });
    for (const [name, s] of Object.entries({ list, product, home })) {
      expect.soft(s.waiting?.shape, `${name}: outline`).toBe(true);
      expect.soft(s.after.left, `${name}: a picture that came or failed is still marked`).toBe(0);
      expect.soft(s.after.shifts, `${name}: the page jumps`).toBeLessThan(0.1);
    }
    for (const [i, b] of (list.waiting?.boxes ?? []).entries()) { expect.soft(Math.abs(b[0] - list.after.boxes[i][0]), 'card place').toBeLessThanOrEqual(2); expect.soft(Math.abs(b[1] - list.after.boxes[i][1]), 'card width').toBeLessThanOrEqual(2); }
  });
}
