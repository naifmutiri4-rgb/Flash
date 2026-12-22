#!/usr/bin/env node
// Renders tools/street-scene.js to media/street-*.webp, media/block-*.webp and the layers in media/shops/.
//   npm pack three@0.188.0 && tar xzf three-0.188.0.tgz      (MIT, authoring only: not a dependency of the platform)
//   node fs-storefront/platform/tools/make-street.mjs <path to that package/>
// Layers: the empty slab with every shadow on it, and one cut-out per shop. Stacked, they repeat the whole picture,
// so the page can move one shop without a 3D engine.
import { promises as fs } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';

const HERE = import.meta.dirname;
const MEDIA = path.join(HERE, '../media');
const three = path.resolve(process.argv[2] ?? '');
await fs.access(path.join(three, 'build/three.module.js')).catch(() => { console.error('usage: make-street.mjs <three package folder>'); process.exit(2); });

const PAGE = `<!doctype html><script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script><script type="module">
import { buildStreet, streetCamera, streetRenderer } from '/street-scene.js';
const url = (canvas, q) => new Promise((ok) => canvas.toBlob((b) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }, 'image/webp', q));
window.draw = async ({ night, layout, width, height, layers }) => {
  const canvas = document.createElement('canvas');
  const renderer = streetRenderer(canvas, { width, height });
  const { scene, world, shops, ground } = buildStreet({ night, layout });
  const camera = streetCamera(width / height, layout);
  const shoot = () => renderer.render(scene, camera);
  shoot();
  const out = { whole: await url(canvas, 0.86), shops: [] };
  if (!layers) return out;
  // An unseen part still casts its shadow: it writes neither colour nor depth.
  const parts = (o) => { const a = []; o.traverse((m) => m.isMesh && a.push(m)); return a; };
  const own = new Map(); world.traverse((m) => m.isMesh && own.set(m, m.material));
  const ghosts = new Map();
  const ghost = (m) => { const o = own.get(m); if (!ghosts.has(o)) { const c = o.clone(); c.colorWrite = false; c.depthWrite = false; ghosts.set(o, c); } return ghosts.get(o); };
  const inShops = new Set(shops.flatMap(parts));
  for (const m of inShops) m.material = ghost(m);
  shoot();
  out.slab = await url(canvas, 0.86);
  for (const [m] of own) m.material = ghost(m);
  ground.visible = false;
  for (const shop of shops) {
    for (const m of parts(shop)) m.material = own.get(m);
    shoot();
    const flat = document.createElement('canvas'); flat.width = canvas.width; flat.height = canvas.height;
    const g = flat.getContext('2d', { willReadFrequently: true }); g.drawImage(canvas, 0, 0);
    const d = g.getImageData(0, 0, flat.width, flat.height).data;
    let [x0, y0, x1, y1] = [flat.width, flat.height, 0, 0];
    for (let y = 0; y < flat.height; y += 1) for (let x = 0; x < flat.width; x += 1) if (d[(y * flat.width + x) * 4 + 3] > 3) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    const cut = document.createElement('canvas'); cut.width = x1 - x0; cut.height = y1 - y0;
    cut.getContext('2d').drawImage(flat, -x0, -y0);
    out.shops.push({ id: shop.userData.id, at: [x0, y0, x1 - x0, y1 - y0], image: await url(cut, 0.86) });
    for (const m of parts(shop)) m.material = ghost(m);
  }
  return out;
};
window.ready = true;
</script>`;
const server = http.createServer(async (req, res) => {
  const file = req.url === '/street-scene.js' ? path.join(HERE, 'street-scene.js') : /^\/three\/three\.(module|core)\.js$/.test(req.url) ? path.join(three, 'build', path.basename(req.url)) : null;
  res.setHeader('content-type', file ? 'text/javascript' : 'text/html');
  res.end(file ? await fs.readFile(file) : PAGE);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForFunction('window.ready');
const save = async (name, data) => { const b = Buffer.from(data.split(',')[1], 'base64'); await fs.writeFile(path.join(MEDIA, name), b); console.log(name, b.length); };
await fs.mkdir(path.join(MEDIA, 'shops'), { recursive: true });
const STREET = { layout: 'street', width: 1840, height: 320, layers: true };
let places;
for (const night of [false, true]) {
  const tone = night ? 'dark' : 'light';
  const street = await page.evaluate((o) => window.draw(o), { ...STREET, night });
  await save(`street-${tone}.webp`, street.whole);
  await save(`shops/slab-${tone}.webp`, street.slab);
  for (const s of street.shops) await save(`shops/${s.id}-${tone}.webp`, s.image);
  // Both tones must share one box per shop, or a change of scheme would move it.
  const now = street.shops.map((s) => ({ id: s.id, at: s.at }));
  if (places && JSON.stringify(places) !== JSON.stringify(now)) throw new Error('the two tones have different outlines');
  places = now;
  await save(`block-${tone}.webp`, (await page.evaluate((o) => window.draw(o), { layout: 'block', width: 860, height: 700, night })).whole);
}
const pct = (n, of) => Number(((n / of) * 100).toFixed(3));
await fs.writeFile(path.join(MEDIA, 'shops.js'), `// Written by tools/make-street.mjs: where each cut-out sits on the picture, in percent [start, top, width] from its left edge.\nexport const SHOPS = ${JSON.stringify(places.map(({ id, at: [x, y, w, h] }) => ({ id, box: [pct(x, STREET.width), pct(y, STREET.height), pct(w, STREET.width)], size: [w, h] })), null, 1)};\n`);
await browser.close(); server.close();
