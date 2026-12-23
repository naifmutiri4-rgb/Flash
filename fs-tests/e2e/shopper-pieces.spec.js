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

test('waiting: the home page comes as a skeleton, every other page as a spinner', async ({ page }) => {
  const shop = SHOPS.ar;
  await s.visit(page, shop, '/products');
  let hold = [];
  // Only the next document waits, until the test lets it go.
  await page.route((u) => u.host === new URL(shop.origin).host && !/^\/(api|assets|uploads)\//.test(u.pathname), async (r) => {
    if (r.request().resourceType() === 'document') await new Promise((ok) => { hold.push(ok); });
    await r.continue();
  });
  const release = () => { for (const go of hold) go(); hold = []; };
  const layer = page.locator('.fs-loading__page');

  await page.locator('#fs-main .fs-product-card a[href*="/p/"]').first().click();
  await expect(layer.locator('.fs-loading__spinner')).toBeVisible();
  await expect(layer.locator('.fs-loading__home')).toHaveCount(0);
  await expect(page.locator('#fs-app')).toHaveAttribute('aria-busy', 'true');
  release();
  await page.waitForURL(/\/p\//);
  await s.ready(page);
  await expect(layer).toHaveCount(0);

  await page.locator('.fs-header a[href="/"]').first().click();
  await expect(layer.locator('.fs-loading__home')).toBeVisible();
  await expect(layer.locator('.fs-loading__card').first()).toBeVisible();
  await expect(layer.locator('.fs-loading__spinner')).toHaveCount(0);
  release();
  await page.waitForURL((u) => u.pathname === '/');
  await s.ready(page);
  await expect(layer).toHaveCount(0);
});
