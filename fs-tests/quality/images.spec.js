// Images and layout stability.
import { test, expect, matrix, storefront, storefrontStates, none, record } from './lib/fixtures.js';
import { read, watch } from './lib/vitals.js';

const byId = (id) => [...storefront, ...storefrontStates].find((r) => r.id === id);
const PAGES = ['home', 'home-every-section', 'products', 'category', 'product-options', 'plans', 'cart-guest', 'checkout-customer', 'order-paid', 'wishlist', 'account'];
const CLS_LIMIT = 0.02; // 0.1 is the "good" border; a server-rendered page should stay at 0, so only rounding is allowed.

for (const m of matrix) test.describe(`images ${m.id}`, () => {
  for (const id of PAGES) test(id, async ({ open }) => {
    const types = new Map();
    const page = await open(byId(id), { ...m, before: async (p) => { await watch(p); p.on('response', (r) => { if (r.request().resourceType() === 'image') types.set(new URL(r.url()).pathname, r.headers()['content-type'] ?? ''); }); } });
    await page.waitForLoadState('networkidle');
    const vitals = await read(page);
    const images = await page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length).map((i) => {
      const r = i.getBoundingClientRect();
      return { what: `img.${[...i.classList].join('.')} (${i.getAttribute('src').split('/').pop().slice(0, 14)})`, sized: i.hasAttribute('width') && i.hasAttribute('height') && i.width > 0, alt: i.hasAttribute('alt'), lazy: i.loading === 'lazy', top: Math.round(r.top + scrollY), side: r.right < 0 || r.left > innerWidth, fold: innerHeight };
    }));
    const problems = [];
    for (const i of images) {
      if (!i.sized) problems.push(`no width/height: ${i.what}`);
      if (!i.alt) problems.push(`no alt attribute: ${i.what}`);
      if (!i.lazy && (i.top > i.fold * 1.5)) problems.push(`not lazy although it starts at ${i.top}px (screen ${i.fold}px): ${i.what}`);
      if (i.lazy && i.top < i.fold * 0.5 && !i.side) problems.push(`lazy although it is on the first screen at ${i.top}px: ${i.what}`);
    }
    if (vitals.lcp?.image && vitals.lcp.loading === 'lazy') problems.push(`the largest paint is a lazy image: ${vitals.lcp.what}`);
    for (const [path, type] of types) if (!path.startsWith('/uploads/') && !/svg|webp|avif/.test(type)) problems.push(`platform image is not svg, webp or avif: ${path} ${type}`);
    if (vitals.cls > CLS_LIMIT) problems.push(`CLS ${vitals.cls.toFixed(4)}: ${vitals.shifts.slice(0, 4).join(' | ')}`);
    record('images', `${m.id} ${id}`, { count: images.length, cls: +vitals.cls.toFixed(4), lcp: vitals.lcp?.what });
    none(problems, `images and stability on ${id}`);
  });
});

test('no layout shift while a slow connection delivers styles, fonts and images', async ({ open }) => {
  const page = await open(byId('home'), { theme: 'aurora', locale: 'ar', width: '390', before: async (p) => { await watch(p); await p.route(/\.(woff2|svg|webp|png)(\?|$)/, async (r) => { await new Promise((ok) => { setTimeout(ok, 700); }); await r.continue(); }); } });
  await page.waitForTimeout(2_500);
  const v = await read(page);
  record('cls', 'home slow fonts and images', { cls: +v.cls.toFixed(4), shifts: v.shifts });
  expect(v.cls, v.shifts.join('\n')).toBeLessThan(0.1);
});
test('changing the cart does not move what the shopper did not touch', async ({ open }) => {
  const page = await open(byId('cart-guest'), { theme: 'oasis', locale: 'ar', width: '390', before: watch });
  const top = () => page.evaluate(() => ['.fs-cart-item', '.fs-cart-summary', 'h1'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY)));
  const before = await top();
  const saved = page.waitForResponse((r) => /\/cart\/items\//.test(r.url()) && r.request().method() === 'PATCH');
  await page.locator('[data-fs-action="cart.increment"]').first().click();
  await saved;
  await page.waitForTimeout(700);
  const after = await top();
  expect(after).toEqual(before);
  const back = page.waitForResponse((r) => /\/cart\/items\//.test(r.url()) && r.request().method() === 'PATCH');
  await page.locator('[data-fs-action="cart.decrement"]').first().click();
  await back;
});
test('skeletons reserve space: the loading state is within 25% of the ready height', async ({ open }) => {
  const page = await open(byId('cart-guest'), { theme: 'aurora', locale: 'ar', width: '390' });
  const sizes = await page.evaluate(async () => {
    const base = document.querySelector('link[rel=modulepreload][href*="/fs-core/index.js"]').getAttribute('href').replace('/fs-core/index.js', '');
    const [core, custom, context, data] = [await import(`${base}/fs-core/index.js`), await import(`${base}/fs-custom/index.js`), await import(`${base}/fs-storefront/client/context.js`), JSON.parse(document.querySelector('#fs-data').textContent)];
    const dictionaries = await Promise.all(context.DICTIONARIES('ar').map(async (f) => (await fetch(`${base}/${f}`)).json()));
    const ctx = context.createContext({ locale: 'ar', currency: 'SAR', csrf: '', preview: false, store: data.store, theme: data.theme, customer: null, components: { ...core, ...custom }, dictionaries, onError: (e) => { throw e; } });
    const product = (await (await fetch('/api/v1/products/ceramic-mug')).json());
    const main = document.querySelector('#fs-main'); const out = {};
    const height = (markup) => { const box = document.createElement('div'); box.style.inlineSize = '300px'; box.innerHTML = String(markup); main.append(box); const h = box.getBoundingClientRect().height; box.remove(); return Math.round(h); };
    const item = data.cart.items[0];
    out.cartItem = [height(core.cartItem({ state: 'loading' }, ctx)), height(core.cartItem({ item }, ctx))];
    out.cartSummary = [height(core.cartSummary({ state: 'loading' }, ctx)), height(core.cartSummary({ cart: data.cart }, ctx))];
    out.productCard = [height(custom.productCard({ state: 'loading' }, ctx)), height(custom.productCard({ product }, ctx))];
    return out;
  });
  record('skeletons', 'loading vs ready height at 300px', sizes);
  none(Object.entries(sizes).filter(([, [a, b]]) => a < b * 0.75 || a > b * 1.25).map(([k, [a, b]]) => `${k}: skeleton ${a}px, content ${b}px`), 'skeletons with another height');
});
