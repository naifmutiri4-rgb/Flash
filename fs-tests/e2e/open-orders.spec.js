// Five unpaid orders are the limit: the sixth is refused with a way out, and paying one makes room.
import { test, expect, SHOPS } from './support/test.js';
import * as s from './support/shop.js';

for (const [name, shop] of Object.entries({ ar: SHOPS.ar, en: SHOPS.demoEn })) {
  test(`unpaid orders, ${name}: the sixth is refused, the cart stays, paying one makes room`, async ({ page, watch }) => {
    test.setTimeout(120_000);
    watch.allow('POST', /^\/api\/v1\/orders$/, 409);
    await s.login(page, shop);
    const fill = async () => {
      await s.visit(page, shop, '/p/home-organising-guide');
      await s.addToCart(page);
      await s.openCart(page);
      await s.toCheckout(page);
    };
    for (let i = 0; i < 5; i++) {
      await fill();
      await s.placeOrder(page);
      await page.waitForURL(/\/sandbox-pay\//); // left there, unpaid
    }
    await fill();
    await s.placeOrder(page);
    const message = shop.t('core.errors.TOO_MANY_OPEN_ORDERS');
    const alert = page.locator('#fs-checkout-form [data-fs-form-error]');
    await expect(alert).toContainText(message);
    await expect(alert).toBeFocused();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(s.submitOrder(page)).toBeEnabled();

    await alert.locator('a[href$="/orders"]').click();
    await page.waitForURL(/\/orders$/);
    await s.ready(page);
    await page.locator('.fs-order-history a[href*="/order/"]').first().click();
    await page.waitForURL(/\/order\//);
    await s.ready(page);
    await page.locator('[data-fs-action="payment.pay"]').first().click();
    await s.pay(page, 'paid');

    await s.visit(page, shop, '/cart');
    await s.toCheckout(page); // the refused cart is still here
    await s.placeOrder(page);
    await page.waitForURL(/\/sandbox-pay\//);
  });
}
