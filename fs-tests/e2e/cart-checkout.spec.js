// The cart and checkout under pressure: changing destinations, fast clicks, double submits, reloads and several tabs.
import { test, expect, SHOPS } from './support/test.js';
import * as s from './support/shop.js';

const CASES = { ar: { shop: SHOPS.ar, slug: 'ceramic-mug', unit: 6900, tax: 0, home: { country: 'SA', city: 'Riyadh' } }, en: { shop: SHOPS.en, slug: 'steel-bottle', unit: 2800, tax: 0.08, home: { country: 'US', city: 'Austin' } } };
const withTax = (c, n) => n + Math.round(n * c.tax);

async function atCheckout(page, c) {
  await s.login(page, c.shop);
  await s.visit(page, c.shop, `/p/${c.slug}`);
  await s.addToCart(page);
  await s.openCart(page);
  await s.toCheckout(page);
  await s.settledShipping(page);
}

test('delivery methods and totals follow the destination: SA, AE, unserved, SA', async ({ page }) => {
  const c = CASES.ar;
  await atCheckout(page, c);
  const country = page.locator('[name="address.country"]');
  const names = () => page.locator('.fs-shipping label').allInnerTexts();
  await s.fillAddress(page, c.home);
  await expect(s.methods(page)).toHaveCount(2);
  const home = await names();
  await s.chooseMethod(page, 0);
  await expect.poll(() => s.totalOf(page)).toBe(c.unit + 2500);

  await country.selectOption('AE');
  await s.settledShipping(page);
  await expect(s.methods(page)).toHaveCount(1);
  expect(await names()).not.toEqual(home);
  await expect.poll(() => s.totalOf(page)).toBe(c.unit); // the Saudi price has left the total
  await s.chooseMethod(page, 0);
  await expect.poll(() => s.totalOf(page)).toBe(c.unit + 6500);

  await country.selectOption('US');
  await s.settledShipping(page);
  await expect(s.methods(page)).toHaveCount(0);
  await expect.poll(() => s.totalOf(page)).toBe(c.unit);
  await s.placeOrder(page);
  await expect(page.locator('#fs-checkout-form [data-fs-form-error]')).toBeVisible(); // no order to a place nobody delivers to
  await expect(page).toHaveURL(/\/checkout$/);

  await country.selectOption('SA');
  await s.settledShipping(page);
  await expect(s.methods(page)).toHaveCount(2);
  expect(await names()).toEqual(home);
  await s.chooseMethod(page, 1);
  await expect.poll(() => s.totalOf(page)).toBe(c.unit + 4500);
  await s.placeOrder(page);
  await s.pay(page, 'paid');
  expect(await s.totalOf(page)).toBe(c.unit + 4500);
});

test('fast switching between countries ends on the last one', async ({ page }) => {
  await atCheckout(page, CASES.ar);
  const country = page.locator('[name="address.country"]');
  await page.locator('[name="address.city"]').fill('Riyadh');
  for (const code of ['AE', 'US', 'KW', 'SA', 'US', 'AE']) await country.selectOption(code);
  await s.settledShipping(page);
  await expect(s.methods(page)).toHaveCount(1);
  await s.chooseMethod(page, 0);
  await expect.poll(() => s.totalOf(page)).toBe(6900 + 6500);
});

for (const [name, c] of Object.entries(CASES)) {
  test(`rapid quantity clicks, ${name}: field, badge and server total agree`, async ({ page }) => {
    await s.visit(page, c.shop, `/p/${c.slug}`);
    await s.addToCart(page);
    await s.openCart(page);
    const up = page.locator('[data-fs-action="cart.increment"]').first();
    const down = page.locator('[data-fs-action="cart.decrement"]').first();
    const input = page.locator('.fs-cart-quantity__input').first();
    for (let i = 0; i < 7; i++) await up.click({ delay: 0 });
    for (let i = 0; i < 3; i++) await down.click({ delay: 0 });
    await expect(input).toHaveValue('5');
    await expect(page.locator('[data-fs-view="cart"]').first()).not.toHaveAttribute('aria-busy', 'true');
    await expect.poll(() => s.totalOf(page)).toBe(withTax(c, 5 * c.unit));
    await page.reload();
    await s.ready(page);
    await expect(input).toHaveValue('5');
    expect(await s.totalOf(page)).toBe(withTax(c, 5 * c.unit));
    await expect(page.locator('[data-fs-bind="cart.count"]').first()).toContainText(/5|٥/);
  });

  test(`double submit, reload and back, ${name}: one order`, async ({ page }) => {
    await atCheckout(page, c);
    await s.fillAddress(page, c.home);
    await s.chooseMethod(page, 0);
    const posts = [];
    page.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/api/v1/orders')) posts.push(r.headers()['idempotency-key']); });
    await s.submitOrder(page).dblclick();
    await page.waitForURL(/\/sandbox-pay\//);
    expect(new Set(posts).size).toBe(1);
    await page.reload(); // the gateway again, not a second payment
    // Back from the gateway lands on the order, not on a checkout that could order twice.
    await page.goBack();
    await page.waitForURL(/\/order\//);
    await s.ready(page);
    const number = s.orderNumber(page);
    await page.reload();
    await s.ready(page);
    expect(s.orderNumber(page)).toBe(number);
    await s.visit(page, c.shop, '/orders');
    await expect(page.locator('.fs-order-history a[href*="/order/"]').filter({ hasText: number })).toHaveCount(1);
    expect(new Set((await page.locator('a[href*="/order/"]').evaluateAll((l) => l.map((a) => a.pathname)))).size).toBe(1);
    await s.visit(page, c.shop, '/checkout');
    await expect(s.submitOrder(page)).toHaveCount(0); // the cart became the order
  });
}

test('two tabs: a change in one shows in the other, and only one order comes out', async ({ page, context }) => {
  const c = CASES.ar;
  await atCheckout(page, c);
  await s.fillAddress(page, c.home);
  await s.chooseMethod(page, 0);
  const other = await context.newPage();
  await s.visit(other, c.shop, '/cart');
  await other.locator('[data-fs-action="cart.increment"]').first().click();
  await expect.poll(() => s.totalOf(page)).toBe(2 * c.unit + 2500);
  await s.placeOrder(page);
  await page.waitForURL(/\/sandbox-pay\//);
  await other.bringToFront();
  await s.visit(other, c.shop, '/checkout');
  await expect(s.submitOrder(other)).toHaveCount(0);
  await s.visit(other, c.shop, '/orders');
  expect(new Set((await other.locator('a[href*="/order/"]').evaluateAll((l) => l.map((a) => a.pathname)))).size).toBe(1);
});

test('coupons: unknown code explained in the shopper\'s language, valid one applied and removed', async ({ page, watch }) => {
  watch.allow('POST', /\/cart\/coupon$/, 400, 404, 409, 422);
  const { shop, unit } = CASES.ar;
  await s.visit(page, shop, '/p/ceramic-mug');
  await s.addToCart(page);
  await s.openCart(page);
  const form = page.locator('[data-fs-form="coupon.apply"]');
  await form.locator('[name="code"]').fill('NOPE');
  await form.locator('[type="submit"]').click();
  const error = form.locator('.fs-app__field-error');
  await expect(error).toBeVisible();
  await expect(error).toHaveText(/[\u0600-\u06ff]/);
  expect(await s.totalOf(page)).toBe(unit);
  await form.locator('[name="code"]').fill('WELCOME10');
  await form.locator('[type="submit"]').click();
  await expect.poll(() => s.totalOf(page)).toBe(unit * 0.9);
  await page.locator('[data-fs-action="coupon.remove"]').click();
  await expect.poll(() => s.totalOf(page)).toBe(unit);
});
