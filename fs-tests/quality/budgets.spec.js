// Transfer budgets per page type, first visit, empty cache. Numbers are what the network delivered (compressed). See budgets.json.
import fs from 'node:fs';
import { test, expect, storefront, THEMES, none, record, adminReady } from './lib/fixtures.js';
import { read, watch } from './lib/vitals.js';

const budgets = JSON.parse(fs.readFileSync(new URL('./budgets.json', import.meta.url), 'utf8'));
const byId = (id) => storefront.find((r) => r.id === id);

/** Bytes on the wire, by kind, from the browser itself. */
async function meter(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  const kinds = new Map(); const sum = { css: 0, js: 0, font: 0, image: 0, html: 0, other: 0, requests: 0, uncompressed: [] };
  cdp.on('Network.responseReceived', ({ requestId, type, response }) => {
    const kind = { Stylesheet: 'css', Script: 'js', Font: 'font', Image: 'image', Document: 'html' }[type] ?? (/javascript/.test(response.mimeType) ? 'js' : 'other');
    kinds.set(requestId, kind);
    const h = Object.fromEntries(Object.entries(response.headers).map(([k, v]) => [k.toLowerCase(), v]));
    if (['css', 'js', 'html'].includes(kind) && !h['content-encoding']) sum.uncompressed.push(new URL(response.url).pathname);
  });
  cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => { const k = kinds.get(requestId); if (k) { sum[k] += encodedDataLength; sum.requests += 1; } });
  return { cdp, sum };
}
const over = (sum, limit, name) => {
  expect(limit, `a budget for ${name}`).toBeTruthy();
  return Object.entries(limit).filter(([k, max]) => sum[k] > max).map(([k, max]) => `${name}: ${k} ${sum[k]} > ${max}`);
};
for (const theme of THEMES) for (const id of Object.keys(budgets.storefront ?? { home: 1 })) test(`budget ${theme} ${id}`, async ({ open }) => {
  let m;
  const page = await open(byId(id), { theme, locale: 'ar', width: '390', before: async (p) => { m = await meter(p); } });
  await page.waitForLoadState('networkidle');
  record('bytes', `${theme} ${id}`, m.sum);
  none(over(m.sum, budgets.storefront[id], `${theme} ${id}`), 'over budget');
  expect(m.sum.uncompressed, 'text sent without compression').toEqual([]);
});
for (const id of Object.keys(budgets.admin ?? {})) test(`budget admin ${id}`, async ({ openAdmin }) => {
  let m;
  const page = await openAdmin(id, { locale: 'ar', width: '1280', before: async (p) => { m = await meter(p); } });
  await adminReady(page);
  record('bytes', `admin ${id}`, m.sum);
  none(over(m.sum, budgets.admin[id], `admin ${id}`), 'over budget');
  expect(m.sum.uncompressed, 'text sent without compression').toEqual([]);
});
for (const theme of THEMES) test(`theme CSS of ${theme} is at most 60 KB raw`, async ({ open }) => {
  const page = await open(byId('home'), { theme, locale: 'ar', width: '390' });
  const raw = await page.evaluate(async () => { const href = document.querySelector('link[href*="/assets/theme/"]').href; return (await (await fetch(href)).arrayBuffer()).byteLength; });
  record('theme-css-raw', theme, raw);
  expect(raw).toBeLessThanOrEqual(budgets.themeCssRaw);
});

// Lab numbers: one machine, simulated phone (slow 4G as Lighthouse applies it, processor 4 times slower). Reported, not judged: they depend on the machine.
test.describe('lab', () => {
  test.describe.configure({ mode: 'serial' });
  for (const theme of THEMES) for (const id of ['home', 'product-options', 'checkout-customer']) test(`lab ${theme} ${id}`, async ({ open }) => {
    const runs = [];
    for (let i = 0; i < 3; i += 1) {
      const page = await open(byId(id), { theme, locale: 'ar', width: '390', before: async (p) => {
        await watch(p);
        const cdp = await p.context().newCDPSession(p);
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 562.5, downloadThroughput: (1474.56 * 1024) / 8, uploadThroughput: (675 * 1024) / 8 });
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
