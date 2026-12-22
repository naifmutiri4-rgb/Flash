#!/usr/bin/env node
// Photographs the real theme studio of the demo store once per theme, language and colour scheme: media/studio/<theme>-<lang>-<scheme>.webp.
//   node fs-server/scripts/seed.js, start the server, then:
//   FS_SHOT_EMAIL=… FS_SHOT_PASSWORD=… node fs-storefront/platform/tools/make-screens.mjs http://admin.localhost:4100
// It adds one copy of each theme to the first store of that account and removes it again. Use a development database.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const admin = process.argv[2];
const { FS_SHOT_EMAIL: email, FS_SHOT_PASSWORD: password } = process.env;
if (!admin || !email || !password) { console.error('usage: FS_SHOT_EMAIL= FS_SHOT_PASSWORD= make-screens.mjs <admin origin>'); process.exit(2); }
const OUT = path.join(import.meta.dirname, '../media/studio');
await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const blank = await browser.newPage(); // encodes PNG to WebP; the platform has no image library
const encode = (png) => blank.evaluate(async (b64) => {
  const image = new Image(); image.src = `data:image/png;base64,${b64}`; await image.decode();
  const c = document.createElement('canvas'); c.width = image.width; c.height = image.height; c.getContext('2d').drawImage(image, 0, 0);
  return c.toDataURL('image/webp', 0.8).split(',')[1];
}, png.toString('base64'));

await page.goto(`${admin}/login`);
await page.fill('input[type=email]', email);
await page.fill('input[type=password]', password);
await page.keyboard.press('Enter');
await page.waitForURL(/\/s\//);
const store = /\/s\/([^/]+)/.exec(page.url())[1];
const api = (method, url, body) => page.evaluate(async ([m, u, b]) => {
  const { csrf } = await (await fetch('/api/admin/v1/session')).json();
  const r = await fetch(`/api/admin/v1/stores/${u}`, { method: m, headers: { 'x-fs-csrf': csrf, ...(b && { 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) });
  if (!r.ok) throw new Error(`${m} ${u}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}, [method, url, body]);

const market = await api('GET', `${store}/themes/market`);
for (const theme of (market.items ?? market).filter((t) => t.isGlobal)) {
  const copy = await api('POST', `${store}/themes/copies`, { name: theme.name.ar, themeId: theme.themeId, version: theme.version });
  try {
    for (const lang of ['ar', 'en']) {
      await context.addCookies([{ name: 'fs_admin_lang', value: lang, url: admin }]);
      for (const scheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto(`${admin}/s/${store}/themes/${copy.id}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(1200);
        const name = `${theme.themeId}-${lang}-${scheme}.webp`;
        const data = Buffer.from(await encode(await page.screenshot()), 'base64');
        await fs.writeFile(path.join(OUT, name), data);
        console.log(name, data.length);
      }
    }
  } finally { await api('DELETE', `${store}/themes/copies/${copy.id}`); }
}
await browser.close();
