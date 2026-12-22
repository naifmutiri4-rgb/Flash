// Layout stability in hard cases. Images and the shift of an ordinary load are checked on every page in pages.spec.js.
import { test, expect, storefront, storefrontStates, none, record } from './lib/fixtures.js';
import { read, watch } from './lib/vitals.js';

const byId = (id) => [...storefront, ...storefrontStates].find((r) => r.id === id);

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
    const data = JSON.parse(document.querySelector('#fs-data').textContent); const base = data.config.assetBase;
    const [core, custom, context] = [await import(`${base}/fs-core/index.js`), await import(`${base}/fs-custom/index.js`), await import(`${base}/fs-storefront/client/context.js`)];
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
