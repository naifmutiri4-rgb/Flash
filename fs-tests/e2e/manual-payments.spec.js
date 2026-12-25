// Payments without a gateway, and goods that arrive after the payment: the shopper on the store, the merchant in the admin.
import { test, expect, SHOPS, adminText as a, noOverflow } from './support/test.js';
import { ADMIN, STAFF, adminLogin, btn, dialog, loaded, openStore, toast } from './support/admin.js';
import { key, staff as staffApi } from './support/api.js';
import * as s from './support/shop.js';

const IBAN = 'SA0380000000608010167519';
const CODE = /DEMO-GIFT-\d{4}/;
const code = (page) => page.locator('.fs-order-confirmation__code code');
const wide = { viewport: { width: 1280, height: 900 } };

async function checkout(page, shop, ...slugs) {
  await s.login(page, shop);
  for (const slug of slugs) {
    await s.visit(page, shop, `/p/${slug}`);
    await s.addToCart(page);
  }
  await s.openCart(page);
  await s.toCheckout(page);
}
async function onOrder(page) {
  await page.waitForURL(/\/order\//);
  await s.ready(page);
  return s.orderNumber(page);
}
async function openOrder(page, email, number) {
  await adminLogin(page, email);
  const sid = await openStore(page, /./);
  await page.goto(`${ADMIN}/s/${sid}/orders/${number}`);
  await loaded(page);
  return sid;
}
async function confirmPayment(page) {
  await btn(page, 'confirmPay.open').click();
  await btn(dialog(page), 'confirmPay.submit').click(); // without saying the money arrived
  await expect(dialog(page).locator('[aria-invalid="true"], .fs-admin-field__error:visible').first()).toBeVisible();
  await dialog(page).locator('input[type="checkbox"]').check();
  await btn(dialog(page), 'confirmPay.submit').click();
  await toast(page, 'confirmPay.done');
  await expect(btn(page, 'confirmPay.open')).toHaveCount(0);
}

for (const [name, shop] of Object.entries({ ar: SHOPS.ar, en: SHOPS.demoEn })) {
  test(`bank transfer, ${name}: reference sent, merchant confirms, only then delivered`, async ({ page, another }) => {
    await checkout(page, shop, 'gift-card');
    await s.choosePayment(page, 'bank_transfer');
    expect(await page.content()).not.toContain(IBAN); // account details belong to an order
    await s.placeOrder(page, 'bank_transfer');
    const number = await onOrder(page);
    const view = page.locator('.fs-order-confirmation');
    await expect(view.locator(`[data-fs-value="${IBAN}"]`)).toBeVisible();
    await expect(view.locator(`[data-fs-value="${number}"]`)).toBeVisible();
    await expect(view.locator('[data-fs-action="payment.pay"]')).toHaveCount(0); // there is no gateway to go to
    await noOverflow(page);
    const form = page.locator('[data-fs-form="transfer.submit"]');
    await form.locator('[type="submit"]').click(); // empty on purpose
    await expect(form.locator('[name="reference"]')).toBeFocused();
    const reference = `TRX-${name}-${number}`;
    await form.locator('[name="reference"]').fill(reference);
    await form.locator('[type="submit"]').click();
    await expect(s.paymentStatus(page)).toContainText(shop.t('core.payment.manual.transfer_sent'));
    await page.reload();
    await s.ready(page);
    await expect(form.locator('[name="reference"]')).toHaveValue(reference);
    expect(await page.content()).not.toMatch(CODE); // a reference is a claim, not a payment

    const support = await another(wide);
    await openOrder(support, STAFF.support, number);
    await expect(btn(support, 'confirmPay.open')).toHaveCount(0);
    const merchant = await another(wide);
    await openOrder(merchant, STAFF.merchant, number);
    await expect(merchant.locator('.fs-admin-orders__detail')).toContainText(reference);
    await confirmPayment(merchant);

    await page.reload();
    await s.ready(page);
    await expect(code(page).filter({ hasText: CODE })).toBeVisible();
    await expect(s.paymentStatus(page)).toHaveAttribute('data-fs-status', 'paid');
    expect(await page.content()).not.toContain(IBAN);
  });

  test(`cash on delivery, ${name}: fee in the total, only where served, shipped before it is paid`, async ({ page, another }) => {
    await checkout(page, shop, 'ceramic-mug');
    await s.settledShipping(page);
    await s.fillContact(page);
    await s.fillAddress(page, { country: 'AE', city: 'Dubai' });
    await expect(s.paymentMethod(page, 'cod').locator('input')).toBeDisabled();
    await expect(s.paymentMethod(page, 'cod')).toContainText(shop.t('core.payment.not_in_area'));
    await s.fillAddress(page, { country: 'SA', city: 'Riyadh' });
    await expect(s.paymentMethod(page, 'cod').locator('input')).toBeEnabled();
    const goods = await s.totalOf(page);
    await s.chooseMethod(page, 0);
    await expect.poll(() => s.totalOf(page)).toBeGreaterThan(goods); // the delivery price is in the total before the fee is measured
    await s.choosePayment(page, 'sandbox');
    const before = await s.totalOf(page);
    await s.choosePayment(page, 'cod');
    await expect.poll(() => s.totalOf(page)).toBe(before + 1500);
    await s.placeOrder(page, 'cod');
    const number = await onOrder(page);
    expect(await s.totalOf(page)).toBe(before + 1500);
    await expect(s.paymentStatus(page)).toContainText(shop.t('core.payment.manual.cod'));
    await noOverflow(page);

    const merchant = await another(wide);
    await openOrder(merchant, STAFF.merchant, number);
    for (const status of ['shipped', 'delivered']) {
      await merchant.getByLabel(a('field.status'), { exact: true }).selectOption(status);
      await btn(merchant, 'orders.update').click();
      await expect(merchant.locator('.fs-admin-orders__status')).toContainText(a(`status.${status}`));
    }
    await page.reload();
    await expect(s.paymentStatus(page)).toHaveAttribute('data-fs-status', 'pending'); // delivered, not yet confirmed
    await confirmPayment(merchant);
    await page.reload();
    await expect(s.paymentStatus(page)).toHaveAttribute('data-fs-status', 'paid');
  });
}

test('cash on delivery is not offered when anything in the cart is not shipped', async ({ page }) => {
  await checkout(page, SHOPS.ar, 'gift-card');
  await expect(s.paymentMethod(page, 'sandbox')).toBeVisible();
  await expect(s.paymentMethod(page, 'cod')).toHaveCount(0);
  await s.visit(page, SHOPS.ar, '/p/ceramic-mug');
  await s.addToCart(page);
  await s.openCart(page);
  await s.toCheckout(page);
  await s.settledShipping(page);
  await expect(s.paymentMethod(page, 'sandbox')).toBeVisible();
  await expect(s.paymentMethod(page, 'cod')).toHaveCount(0);
});

for (const [name, shop] of Object.entries({ ar: SHOPS.ar, en: SHOPS.demoEn })) {
  test(`no codes left, ${name}: paid order waits, then receives them as the merchant adds them`, async ({ page, another }) => {
    // Precondition: a product of its own, so that nobody else waits in the same queue.
    const m = await staffApi(STAFF.merchant);
    const store = m.session.stores[0].id;
    const made = await m.post(`/api/admin/v1/stores/${store}/products`, { type: 'digital', status: 'active', title: { ar: 'مفتاح لاحق', en: 'Later key' }, price: 1000, digital: { kind: 'code' }, stockPolicy: 'manual' }, key());
    expect(made.status, made.text).toBe(201);
    await s.login(page, shop);
    await s.visit(page, shop, `/p/${made.json.slug}`);
    await s.addToCart(page);
    await s.openCart(page);
    await page.locator('[data-fs-action="cart.increment"]').first().click();
    await expect.poll(() => s.totalOf(page)).toBe(2000);
    await s.toCheckout(page);
    await s.placeOrder(page);
    await s.pay(page, 'paid');
    const number = s.orderNumber(page);
    await expect(page.locator('.fs-order-confirmation')).toContainText(shop.t('core.order.awaiting_all'));
    await expect(code(page)).toHaveCount(0);

    const merchant = await another(wide);
    const sid = await openOrder(merchant, STAFF.merchant, number);
    await expect(merchant.locator('.fs-admin-orders__status')).toContainText(a('orders.awaitingStock'));
    await merchant.getByRole('link', { name: a('orders.awaitingItem', { n: 2 }) }).click();
    await merchant.waitForURL(new RegExp(`/s/${sid}/products/${made.json.id}`));
    await loaded(merchant);
    const add = async (value) => {
      await merchant.getByLabel(a('product.codes'), { exact: true }).fill(value);
      await btn(merchant, 'product.codesAdd').click();
      await expect(merchant.locator('.fs-admin-app__toast').filter({ hasText: a('product.codesAdded', { n: 1 }) }).last()).toBeVisible();
      await expect(merchant.getByLabel(a('product.codes'), { exact: true })).toHaveValue('');
      await page.reload();
      await s.ready(page);
    };
    const [one, two] = ['A', 'B'].map((x) => `LATE-${name}-${number}-${x}`);
    await add(one);
    await expect(code(page)).toHaveText([one]);
    await expect(page.locator('.fs-order-confirmation')).toContainText(shop.t('core.order.awaiting_part'));
    await add(two);
    await expect(code(page)).toHaveCount(2);
    await expect(page.locator('.fs-order-confirmation')).toContainText(two);
    await expect(page.locator('.fs-order-confirmation')).not.toContainText(shop.t('core.order.awaiting_part'));
  });
}
