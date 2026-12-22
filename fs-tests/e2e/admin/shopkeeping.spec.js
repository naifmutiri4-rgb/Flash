// Daily work: a new product reaches the store, support ships, the merchant refunds and moderates reviews.
import { test, expect, SHOPS, adminText as a } from '../support/test.js';
import { ADMIN, STAFF, adminLogin, btn, field, dialog, loaded, openStore, shipOrder, toast } from '../support/admin.js';
import * as s from '../support/shop.js';

const shop = SHOPS.ar;
async function buy(page, slug, { address } = {}) {
  await s.login(page, shop);
  await s.visit(page, shop, `/p/${slug}`);
  await s.addToCart(page);
  await s.openCart(page);
  await s.toCheckout(page);
  if (address) { await s.settledShipping(page); await s.fillAddress(page, address); await s.chooseMethod(page); }
  await s.placeOrder(page);
  await s.pay(page, 'paid');
  return s.orderNumber(page);
}

test('merchant adds a product; shoppers find it and can buy it', async ({ page, another }) => {
  const name = `Vase ${Date.now().toString(36)}`;
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  await page.goto(`${ADMIN}/s/${sid}/products`);
  await page.getByRole('link', { name: a('product.add') }).first().click();
  const title = page.locator('.fs-admin-field').filter({ hasText: a('product.title') }).first();
  await btn(page, 'action.save').click(); // empty on purpose
  await expect(page.locator('[aria-invalid="true"]').first()).toBeFocused();
  for (const lang of ['ar', 'en']) await title.locator(`input[lang="${lang}"]`).fill(lang === 'ar' ? `مزهرية ${name}` : name).catch(async () => { await title.getByRole('tab', { name: lang === 'ar' ? 'العربية' : 'English' }).click(); await title.locator('input:visible').first().fill(lang === 'ar' ? `مزهرية ${name}` : name); });
  await field(page, 'product.price').fill('49.95');
  await field(page, 'product.stock').fill('3');
  await field(page, 'field.status').selectOption('active');
  await btn(page, 'action.save').click();
  await toast(page, 'product.created');
  await page.waitForURL(/\/products\/[0-9a-f-]+$/);
  const link = page.getByRole('link', { name: a('product.view') });
  const visitor = await another();
  await visitor.goto(await link.getAttribute('href'));
  await s.ready(visitor);
  await expect(visitor.locator('h1')).toContainText(name);
  await s.addToCart(visitor);
  await s.openCart(visitor);
  expect(await s.totalOf(visitor)).toBe(4995);
  for (let i = 0; i < 2; i++) await visitor.locator('[data-fs-action="cart.increment"]').first().click();
  await expect(visitor.locator('[data-fs-action="cart.increment"]').first()).toBeDisabled(); // three in stock
});

test('support ships an order but is offered neither refund nor design', async ({ page, another }) => {
  const visitor = await another();
  const number = await buy(visitor, 'leather-wallet', { address: { country: 'SA', city: 'Riyadh' } });
  await adminLogin(page, STAFF.support);
  const sid = await openStore(page, /./);
  await shipOrder(page, sid, number, `SUP-${number}`);
  await expect(btn(page, 'refund.open')).toHaveCount(0);
  await visitor.reload();
  await expect(visitor.locator('.fs-order-tracking__number').first()).toContainText(`SUP-${number}`);
});

test('merchant refunds part of an order, then the rest; the shopper sees it', async ({ page, another, watch }) => {
  watch.allow('POST', /\/refund$/, 400, 409, 422);
  const visitor = await another();
  const number = await buy(visitor, 'coffee-beans', { address: { country: 'SA', city: 'Riyadh' } });
  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  await page.goto(`${ADMIN}/s/${sid}/orders/${number}`);
  await loaded(page);
  const refund = async (amount) => {
    await btn(page, 'refund.open').click();
    if (amount) await dialog(page).getByLabel(a('refund.amount')).fill(amount);
    await btn(dialog(page), 'refund.confirm').click();
  };
  await refund('9999');
  await expect(dialog(page)).toContainText(a('error.REFUND_TOO_LARGE'));
  await btn(dialog(page), 'action.cancel').click();
  await refund('10');
  await toast(page, 'refund.done');
  await expect(page.locator('#fs-admin-main')).toContainText(a('refund.list'));
  await expect(btn(page, 'refund.open')).toBeVisible();
  await refund();
  await expect(page.locator('.fs-admin-modal')).toHaveCount(0);
  await expect(btn(page, 'refund.open')).toHaveCount(0);
  await visitor.reload();
  await s.ready(visitor);
  await expect(visitor.locator('.fs-order-confirmation__head')).toContainText(shop.t('core.order.status.refunded'));
});

test('a review waits for the merchant; only buyers may write one', async ({ page, another, watch }) => {
  watch.allow('POST', /\/reviews$/, 403, 409);
  const text = `ممتاز ${Date.now().toString(36)}`;
  const write = async (p, slug) => {
    await s.visit(p, shop, `/p/${slug}`);
    const form = p.locator('[data-fs-review-form]');
    await form.locator('label:has(input[name="rating"][value="5"]), input[name="rating"][value="5"] + label').first().click();
    await form.locator('[name="body"]').fill(text);
    await form.locator('[type="submit"]').click();
    await expect(form.locator('[data-fs-review-status]')).toBeVisible();
    return form.locator('[data-fs-review-status]');
  };
  const visitor = await another();
  await buy(visitor, 'home-organising-guide');
  // Not bought: refused, in the language of the page.
  const refused = await write(visitor, 'table-lamp');
  await expect(refused).toHaveAttribute('data-fs-tone', 'error');
  await expect.soft(refused, 'the reason is written in Arabic').toHaveText(/[\u0600-\u06ff]/);
  await expect(await write(visitor, 'home-organising-guide')).toHaveAttribute('data-fs-tone', 'success');
  await visitor.reload();
  await expect(visitor.locator('.fs-reviews__item').filter({ hasText: text })).toHaveCount(0);

  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  await page.goto(`${ADMIN}/s/${sid}/reviews`);
  await btn(page.getByRole('row').filter({ hasText: text }), 'reviews.approve').click();
  await toast(page, 'reviews.approvedDone');
  await visitor.reload();
  await expect(visitor.locator('.fs-reviews__item').filter({ hasText: text })).toHaveCount(1);
});
