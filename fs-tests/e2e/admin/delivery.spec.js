// What waits for the merchant: counted on the dashboard, listed one click away, settled by adding codes made of several values.
import { test, expect, SHOPS, adminText as a } from '../support/test.js';
import { STAFF, adminLogin, btn, loaded, openStore } from '../support/admin.js';
import { key, staff as staffApi } from '../support/api.js';
import * as s from '../support/shop.js';

test('codes with several values: counter, list, mistakes named by line, preview, delivery', async ({ page, another }) => {
  const shop = SHOPS.demoEn;
  // Precondition: a product of its own, with nothing to hand out yet.
  const m = await staffApi(STAFF.merchant);
  const made = await m.post(`/api/admin/v1/stores/${m.session.stores[0].id}/products`, {
    type: 'digital', status: 'active', title: { ar: 'حساب', en: 'Account access' }, price: 1000, stockPolicy: 'manual',
    digital: { kind: 'code', fields: [{ id: 'username', label: { ar: 'المستخدم', en: 'User' } }, { id: 'password', label: { ar: 'كلمة المرور', en: 'Password' }, secret: true }] },
  }, key());
  expect(made.status, made.text).toBe(201);
  const visitor = await another();
  await s.login(visitor, shop);
  await s.visit(visitor, shop, `/p/${made.json.slug}`);
  await s.addToCart(visitor);
  await s.openCart(visitor);
  await s.toCheckout(visitor);
  await s.placeOrder(visitor);
  await s.pay(visitor, 'paid');
  const number = s.orderNumber(visitor);

  await adminLogin(page, STAFF.merchant);
  const sid = await openStore(page, /./);
  const counter = page.locator('#fs-admin-main a[href$="todo=awaiting_stock"]');
  await expect(counter).toContainText(/\d/);
  await expect(page.locator('#fs-admin-main a[href$="todo=awaiting_confirmation"]')).toContainText(/\d/); // seeded transfer and cash orders
  await counter.click();
  await page.waitForURL(/todo=awaiting_stock/);
  await loaded(page);
  await page.getByRole('link', { name: `#${number}`, exact: true }).click();
  await loaded(page);
  await expect(page.locator('.fs-admin-orders__status')).toContainText(a('orders.awaitingStock'));
  await page.getByRole('link', { name: a('orders.awaitingItem', { n: 1 }) }).click();
  await page.waitForURL(new RegExp(`/s/${sid}/products/${made.json.id}`));
  await loaded(page);

  const box = page.getByLabel(a('product.codes'), { exact: true });
  const [user, secret] = [`user-${number}`, `pw-${number}`];
  await box.fill(`${user} | ${secret}\nonly-one-value`);
  await btn(page, 'product.codesAdd').click();
  await expect(page.locator('#fs-admin-main')).toContainText(a('product.codesBadLines', { lines: '2', n: 2 }));
  await expect(box).toBeFocused();
  await box.fill(`${user} | ${secret}`);
  await expect(page.locator('#fs-admin-main')).toContainText(a('product.codesFirst'));
  await btn(page, 'product.codesAdd').click();
  await expect(page.locator('.fs-admin-app__toast').last()).toContainText(a('product.codesFulfilled', { n: 1 }));
  await page.reload();
  await loaded(page);
  expect(await page.content()).not.toContain(secret); // codes go in and are never shown again

  await visitor.reload();
  await s.ready(visitor);
  const code = visitor.locator('.fs-order-confirmation__code');
  await expect(code.first()).toContainText(user);
  await expect(code.nth(1).locator('code')).not.toContainText(secret); // masked until asked for
  await code.nth(1).locator('[data-fs-action="secret.toggle"]').click();
  await expect(code.nth(1).locator('code')).toHaveText(secret);
});
