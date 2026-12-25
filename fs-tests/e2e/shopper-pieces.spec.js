// Undo in the cart, the price slider, and what a shopper sees while the next page is on its way.
import { test, expect, SHOPS } from './support/test.js';
import * as s from './support/shop.js';

const removeButton = (page) => page.locator('[data-fs-action="cart.remove"]').first();
const undo = (page, shop) => page.locator('[data-fs-toast]').getByRole('button', { name: shop.t('core.action.undo'), exact: true });

for (const shop of [SHOPS.ar, SHOPS.demoEn]) test(`a removed line comes back with its quantity, ${shop.locale}`, async ({ page }) => {
  await s.visit(page, shop, '/p/ceramic-mug');
  await s.addToCart(page);
  await s.openCart(page);
  const saved = page.waitForResponse((r) => /\/cart\/items\//.test(r.url()) && r.request().method() === 'PATCH');
  await page.locator('[data-fs-action="cart.increment"]').first().click();
  await saved;
  const line = page.locator('.fs-cart-item');
  const quantity = line.locator('[data-fs-action="cart.quantity"]');
  await expect(quantity).toHaveValue('2');
  const title = (await line.locator('.fs-cart-item__title').innerText()).trim();
  const total = await s.totalOf(page);

  await removeButton(page).click();
  await expect(page.locator('[data-fs-toast]').filter({ hasText: shop.t('core.cart.removed_item', { title }) })).toBeVisible();
  await expect(line).toHaveCount(0);
  await undo(page, shop).click();
  await expect(line).toHaveCount(1);
  await expect(undo(page, shop)).toHaveCount(0); // offered once
  await expect(quantity).toHaveValue('2');
  // Not only on the screen: the server has it again.
  await page.reload();
  await s.ready(page);
  await expect(line).toHaveCount(1);
  await expect(quantity).toHaveValue('2');
  expect(await s.totalOf(page)).toBe(total);
});

test('no undo is offered when the answers typed on the product page would be lost', async ({ page }) => {
  const shop = SHOPS.ar;
  await s.visit(page, shop, '/p/logo-design');
  await s.addToCart(page, { choose: async (form) => { for (const field of await form.locator('input[required]:visible, textarea[required]:visible').all()) await field.fill('Test answer'); for (const pick of await form.locator('select[required]:visible').all()) await pick.selectOption({ index: 1 }); } });
  await s.openCart(page);
  await removeButton(page).click();
  await expect(page.locator('.fs-cart-item')).toHaveCount(0);
  await expect(page.locator('[data-fs-toast]').first()).toBeVisible();
  await expect(undo(page, shop)).toHaveCount(0);
});

test('price slider: a handle fills its field, the end of the rail empties it, and only moved handles filter', async ({ page }) => {
  const shop = SHOPS.demoEn;
  await s.visit(page, shop, '/products');
  const count = async () => s.minor(await page.locator('.fs-filters__total').innerText(), 0);
  const all = await count();
  await page.locator('.fs-filters__toggle').click();
  const low = page.getByRole('slider', { name: new RegExp(`^${shop.t('custom.filters.price_low')}`) });
  const high = page.getByRole('slider', { name: new RegExp(`^${shop.t('custom.filters.price_high')}`) });
  const from = page.locator('input[name="minPrice"]');
  const to = page.locator('input[name="maxPrice"]');
  await expect(low).toBeVisible();
  await expect(high).toBeVisible();
  await expect(from).toHaveValue('');

  await low.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  const wanted = await low.inputValue();
  expect(Number(wanted)).toBeGreaterThan(Number(await low.getAttribute('min')));
  await expect(from).toHaveValue(wanted);
  await page.keyboard.press('Home');
  await expect(from).toHaveValue('');
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  // The handles never pass each other.
  await high.focus();
  await page.keyboard.press('Home');
  await expect(high).toHaveValue(wanted);
  await page.keyboard.press('End');
  await expect(to).toHaveValue('');

  await page.locator('.fs-filters__actions [type="submit"]').click();
  await page.waitForURL((u) => u.searchParams.has('minPrice'));
  await s.ready(page);
  const query = new URL(page.url()).searchParams;
  expect(query.get('minPrice')).toBe(wanted);
  expect(query.has('maxPrice')).toBe(false);
  const left = await count();
  expect(left).toBeGreaterThan(0);
  expect(left).toBeLessThan(all);
  const lowest = await page.evaluate(async (min) => { const r = await (await fetch(`/api/v1/products?minPrice=${min}&pageSize=100`)).json(); return r.items.map((p) => p.price.amount); }, Number(wanted) * 100);
  expect(lowest).toHaveLength(left);
  expect(Math.min(...lowest)).toBeGreaterThanOrEqual(Number(wanted) * 100);
  await page.locator('.fs-filters__toggle').click();
  await expect(low).toHaveValue(wanted); // the slider stands where the address says
});

// Lazy loading is off until the merchant turns it on, so both ways are checked; the page's own data stands in for the saved choice.
for (const lazy of [false, true]) test(`waiting: ${lazy ? 'with lazy loading on, a page comes in the shape its theme gives it' : 'the home page comes as a skeleton, every other page as a spinner'}`, async ({ page }) => {
  const shop = SHOPS.ar;
  if (lazy) await page.addInitScript(() => {
    const read = JSON.parse;
    JSON.parse = (...a) => { const v = read(...a); if (v?.theme?.settings && v.config) v.theme.settings.lazy_loading = true; return v; };
  });
  await s.visit(page, shop, '/products');
  // Every page after this one answers late, as on a slow connection.
  await page.route((u) => u.host === new URL(shop.origin).host && !/^\/(api|assets|uploads)\//.test(u.pathname), async (r) => {
    if (r.request().resourceType() === 'document') await new Promise((ok) => { setTimeout(ok, 1500); });
    await r.continue();
  });
  // Playwright's own checks wait for the new page, so the old page writes down what it showed meanwhile, and what really lay on top.
  const leave = async (link) => {
    await page.evaluate(() => {
      sessionStorage.removeItem('waiting');
      const root = document.querySelector('#fs-app');
      new MutationObserver(() => {
        const layer = root.querySelector('.fs-loading__page');
        if (!layer || sessionStorage.getItem('waiting')) return;
        const seen = (selector) => [...layer.querySelectorAll(selector)].filter((n) => { const r = n.getBoundingClientRect(); return r.width > 8 && r.height > 8 && n.checkVisibility({ visibilityProperty: true }); }).length;
        requestAnimationFrame(() => sessionStorage.setItem('waiting', JSON.stringify({
          spinners: seen('.fs-loading__spinner'), shapes: seen('.fs-loading__page--shape .fs-animation--skeleton'), old: seen('.fs-loading__home'), product: seen('.fs-product-layout'), busy: root.getAttribute('aria-busy'),
          onTop: layer.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2)), said: Boolean(layer.closest('[role="status"]') ?? layer.querySelector('[role="status"], [aria-busy="true"]')),
        })));
      }).observe(root, { childList: true });
    });
    const arrived = page.waitForEvent('domcontentloaded');
    await link.click({ noWaitAfter: true });
    await arrived;
    await s.ready(page);
    await expect(page.locator('.fs-loading__page')).toHaveCount(0);
    return JSON.parse(await page.evaluate(() => sessionStorage.getItem('waiting')));
  };
  expect(await leave(page.locator('#fs-main .fs-product-card a[href*="/p/"]').first())).toEqual({ spinners: lazy ? 0 : 1, shapes: lazy ? 1 : 0, old: 0, product: lazy ? 1 : 0, busy: 'true', onTop: true, said: true });
  await expect(page).toHaveURL(/\/p\//);
  const home = await leave(page.locator('.fs-header a[href="/"]').first());
  expect(home).toEqual({ spinners: 0, shapes: lazy ? 1 : 0, old: lazy ? 0 : 1, product: 0, busy: 'true', onTop: true, said: true });
  await expect(page).toHaveURL(`${shop.origin}/`);
});
