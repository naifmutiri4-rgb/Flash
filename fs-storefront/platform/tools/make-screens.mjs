#!/usr/bin/env node
// Photographs the real dashboard of the demo store (home and the design editor) per language and colour scheme: media/screens/<name>-<lang>-<scheme>.webp.
//   node fs-server/scripts/seed.js, start the server, then:
//   FS_SHOT_EMAIL=… FS_SHOT_PASSWORD=… node fs-storefront/platform/tools/make-screens.mjs http://admin.localhost:4100
// It only reads.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const admin = process.argv[2];
const { FS_SHOT_EMAIL: email, FS_SHOT_PASSWORD: password } = process.env;
if (!admin || !email || !password) { console.error('usage: FS_SHOT_EMAIL= FS_SHOT_PASSWORD= make-screens.mjs <admin origin>'); process.exit(2); }
const OUT = path.join(import.meta.dirname, '../media/screens');
await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const blank = await browser.newPage(); // encodes PNG to WebP; the platform has no image library
const quality = Number(process.env.FS_SHOT_QUALITY ?? 0.42); // two pictures here weigh what one did at 0.8; flat colour and text hold up at this quality
const encode = (png) => blank.evaluate(async ([b64, q]) => {
  const image = new Image(); image.src = `data:image/png;base64,${b64}`; await image.decode();
  const c = document.createElement('canvas'); c.width = image.width; c.height = image.height; c.getContext('2d').drawImage(image, 0, 0);
  return c.toDataURL('image/webp', q).split(',')[1];
}, [png.toString('base64'), quality]);

await page.goto(`${admin}/login`);
await page.fill('input[type=email]', email);
await page.fill('input[type=password]', password);
await page.keyboard.press('Enter');
await page.waitForURL(/\/s\//);
const store = /\/s\/([^/]+)/.exec(page.url())[1];
await page.goto(`${admin}/s/${store}/themes`, { waitUntil: 'networkidle' });
const editor = await page.locator('a[href*="/themes/"]').first().getAttribute('href');
/** Same names and sizes as screen() in ../index.js. The home screen is whole, with its side menu; the editor is only its working area, so its text stays readable. */
const SCREENS = [{ name: 'home', path: `/s/${store}`, viewport: { width: 1200, height: 750 } }, { name: 'design', path: editor, viewport: { width: 1440, height: 900 }, top: 56 }];
const SIZE = { width: 1200, height: 750 };
for (const lang of ['ar', 'en']) {
  await context.addCookies([{ name: 'fs_admin_lang', value: lang, url: admin }]);
  for (const scheme of ['light', 'dark']) for (const { name, path: at, viewport, top = 0 } of SCREENS) {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto(admin + at, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500); // the editor's preview is a page of its own
    const clip = { ...SIZE, x: lang === 'ar' ? 0 : viewport.width - SIZE.width, y: top };
    const file = `${name}-${lang}-${scheme}.webp`;
    const data = Buffer.from(await encode(await page.screenshot({ clip })), 'base64');
    await fs.writeFile(path.join(OUT, file), data);
    console.log(file, data.length);
  }
}
await browser.close();
