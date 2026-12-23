// Transfer budgets per theme and page type, first visit, empty cache, normal motion (a reader with reduced motion may be spared the heavy files).
// Numbers are what the network delivered (compressed). The page is scrolled to its end, so files loaded late count too. See budgets.json and README.md.
import fs from 'node:fs';
import { test, expect, storefront, SCHEMES, THEMES, FULL, WIDTHS, none, record, adminReady } from './lib/fixtures.js';
import { read, watch } from './lib/vitals.js';

const budgets = JSON.parse(fs.readFileSync(new URL('./budgets.json', import.meta.url), 'utf8'));
const byId = (id) => storefront.find((r) => r.id === id);
const KINDS = ['html', 'css', 'js', 'font', 'image', 'other', 'requests'];
const PAGES = ['home', 'products', 'product-options', 'plans', 'login', 'cart-customer', 'checkout-customer', 'order-paid', 'account', 'blog', 'article'];
const SCREENS = ['login', 'dashboard', 'products', 'product-edit', 'customizer', 'messages', 'subscribers', 'blog'];
const ONE_PACKET = 1400; // smaller files travel in one packet with or without compression
const SLOW_4G = { offline: false, latency: 562.5, downloadThroughput: (1474.56 * 1024) / 8, uploadThroughput: (675 * 1024) / 8 };

/** Every finished response with its bytes on the wire, from the browser itself. */
async function meter(page, network) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  if (network) await cdp.send('Network.emulateNetworkConditions', network);
  const seen = new Map(); const files = []; const uncompressed = [];
  cdp.on('Network.responseReceived', ({ requestId, type, response }) => {
    const kind = { Stylesheet: 'css', Script: 'js', Font: 'font', Image: 'image', Document: 'html' }[type] ?? (/javascript/.test(response.mimeType) ? 'js' : 'other');
    seen.set(requestId, { kind, url: response.url });
    const h = Object.fromEntries(Object.entries(response.headers).map(([k, v]) => [k.toLowerCase(), v]));
    if (['css', 'js', 'html'].includes(kind) && /^http/.test(response.url) && !h['content-encoding'] && !(Number(h['content-length']) <= ONE_PACKET)) uncompressed.push(new URL(response.url).pathname);
  });
  cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => { const f = seen.get(requestId); if (f && /^http/.test(f.url)) files.push({ ...f, bytes: encodedDataLength }); });
  return { files, uncompressed };
}
const sum = (files) => { const s = Object.fromEntries(KINDS.map((k) => [k, 0])); for (const f of files) { s[f.kind] += f.bytes; s.requests += 1; } return s; };

/** Everything the page fetches by itself while it is read to the end. */
async function readThrough(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => { setTimeout(r, 60); }); } });
  await page.waitForTimeout(1_000); // work put off until the browser is idle
  await page.waitForLoadState('networkidle');
}
function judge(name, used, limit) {
  const again = test.info().repeatEachIndex;
  record('bytes', again ? `${name} #${again}` : name, used);
  expect.soft(Object.keys(limit ?? {}).sort(), `a limit of every kind for ${name}`).toEqual([...KINDS].sort());
  none(KINDS.filter((k) => used[k] > limit?.[k]).map((k) => `${name}: ${k} ${used[k]} > ${limit[k]}`), 'over budget', { soft: true });
}
/** Limits follow a measured size, ceilings do not: they hold even if somebody measures again and raises the limits. text = html + css + js + font. */
function underCeiling(name, used, ceiling) {
  const text = used.html + used.css + used.js + used.font;
  none([['text', text], ['image', used.image + used.other], ['requests', used.requests]].filter(([k, v]) => v > ceiling[k]).map(([k, v]) => `${name}: ${k} ${v} > ${ceiling[k]}`), 'over the absolute ceiling', { soft: true });
}

test('the budgets are final', () => { expect(budgets.status, `measured at ${budgets.commit}; measure again on the frozen design, see README.md`).toBe('final'); });

for (const theme of THEMES) for (const id of PAGES.filter((p) => !(theme === 'mono' && p === 'article'))) test(`budget ${theme} ${id}`, async ({ open }) => {
  let m;
  const page = await open(byId(id), { theme, locale: 'ar', width: '390', reducedMotion: 'no-preference', before: async (p) => { m = await meter(p); } });
  await readThrough(page);
  const used = sum(m.files);
  judge(`${theme} ${id}`, used, budgets.storefront[theme]?.[id]);
  underCeiling(`${theme} ${id}`, used, budgets.ceilings.storefront);
  expect(m.uncompressed, 'text sent without compression').toEqual([]);
});
for (const id of SCREENS) test(`budget admin ${id}`, async ({ openAdmin }) => {
  let m;
  const page = await openAdmin(id, { locale: 'ar', width: '1280', reducedMotion: 'no-preference', before: async (p) => { m = await meter(p); } });
  await adminReady(page);
  await readThrough(page);
  const used = sum(m.files);
  judge(`admin ${id}`, used, budgets.admin[id]);
  underCeiling(`admin ${id}`, used, budgets.ceilings.admin);
  expect(m.uncompressed, 'text sent without compression').toEqual([]);
});

// The platform page has two budgets. A file belongs to "beforePaint" when its request started before the first contentful paint on a slow 4G network,
// where the paint waits for the network and not for the processor. Everything else, down to the end of the page, belongs to "afterPaint".
for (const width of Object.keys(WIDTHS)) for (const scheme of SCHEMES) test(`budget platform ${width} ${scheme}`, async ({ openPlatform }) => {
  let m;
  const page = await openPlatform('/', { width, scheme, reducedMotion: 'no-preference', before: async (p) => { m = await meter(p, SLOW_4G); } });
  await readThrough(page);
  const early = new Set(await page.evaluate(() => {
    const paint = performance.getEntriesByName('first-contentful-paint')[0].startTime;
    return [location.href, ...performance.getEntriesByType('resource').filter((e) => e.startTime < paint).map((e) => e.name)];
  }));
  const phases = { beforePaint: sum(m.files.filter((f) => early.has(f.url))), afterPaint: sum(m.files.filter((f) => !early.has(f.url))) };
  for (const [phase, used] of Object.entries(phases)) {
    judge(`platform-${width} ${phase} ${scheme}`, used, budgets.platform[width]?.[phase]);
    underCeiling(`platform-${width} ${phase} ${scheme}`, used, budgets.ceilings.platform[phase]);
  }
  expect(m.uncompressed, 'text sent without compression').toEqual([]);
});
for (const theme of THEMES) test(`theme CSS of ${theme} is at most 60 KB raw`, async ({ open }) => {
  const page = await open(byId('home'), { theme, locale: 'ar', width: '390' });
  const raw = await page.evaluate(async () => { const href = document.querySelector('link[href*="/assets/theme/"]').href; return (await (await fetch(href)).arrayBuffer()).byteLength; });
  record('theme-css-raw', theme, raw);
  expect(raw).toBeLessThanOrEqual(budgets.themeCssRaw);
});

// Lab numbers: one machine, simulated phone (slow 4G as Lighthouse applies it, processor 4 times slower). Reported, not judged: they depend on the machine.
for (const theme of FULL) test.describe(`lab ${theme}`, () => {
  test.describe.configure({ mode: 'serial' });
  for (const id of ['home', 'product-options', 'checkout-customer']) test(`lab ${theme} ${id}`, async ({ open }) => {
    const runs = [];
    for (let i = 0; i < 3; i += 1) {
      const page = await open(byId(id), { theme, locale: 'ar', width: '390', before: async (p) => {
        await watch(p);
        const cdp = await p.context().newCDPSession(p);
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions', SLOW_4G);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      } });
      await page.waitForTimeout(1_500);
      const ready = await page.evaluate(() => performance.now());
      const v = await read(page);
      runs.push({ fcp: v.fcp, lcp: v.lcp?.ms, tbt: v.tbt, cls: +v.cls.toFixed(4), interactiveBy: Math.round(ready - 1_500), what: v.lcp?.what });
      await page.context().close();
    }
    runs.sort((a, b) => a.lcp - b.lcp);
    record('lab-slow4g-cpu4x', `${theme} ${id}`, runs[1]);
    expect(runs[1].lcp).toBeGreaterThan(0);
  });
});
