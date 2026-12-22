// Whole purchases, one per product type, from the product page to the finished order.
import { test, expect, SHOPS, noOverflow } from './support/test.js';
import * as s from './support/shop.js';
import { STAFF, adminLogin, openStore, shipOrder } from './support/admin.js';

const PHYSICAL = {
  ar: { shop: SHOPS.ar, slug: 'ceramic-mug', unit: 6900, address: { country: 'SA', city: 'الرياض' }, shipping: 2500, coupon: 690, taxAdded: 0, store: /demo|متجر/i, staff: STAFF.merchant },
  en: { shop: SHOPS.en, slug: 'steel-bottle', unit: 2800, address: { country: 'US', city: 'Austin' }, shipping: 600, coupon: 280, taxAdded: 0.08, store: /atlas/i, staff: STAFF.atlas },
};

/** The order page after payment, and the same order in the history. */
async function confirmed(page, shop) {
  await expect(s.paymentStatus(page)).toHaveAttribute('data-fs-status', 'paid');
  await expect(page.locator('.fs-order-confirmation')).toHaveAttribute('data-fs-order', s.orderNumber(page));
  await noOverflow(page);
  const number = s.orderNumber(page);
  await s.visit(page, shop, '/orders');
  await expect(page.locator(`a[href$="/order/${number}"]`).first()).toBeVisible();
  return number;
}
/** Fails once, then pays: the order must survive the failure and stay unpaid until the second attempt. */
async function failThenPay(page) {
  await s.pay(page, 'failed');
  await expect(s.paymentStatus(page)).toHaveAttribute('data-fs-status', 'failed');
  await expect(page.locator('.fs-order-confirmation__code')).toHaveCount(0);
  const number = s.orderNumber(page);
  await page.locator('[data-fs-action="payment.pay"]').first().click();
  await s.pay(page, 'paid');
  expect(s.orderNumber(page)).toBe(number);
}

for (const [name, p] of Object.entries(PHYSICAL)) {
  test(`physical, ${name}: coupon, checkout with login, failed then paid, shipped by staff, tracked`, async ({ page, another }) => {
    const { shop } = p;
    await s.visit(page, shop, '/products');
    await page.locator(`a[href$="/p/${p.slug}"]`).first().click();
    await page.waitForURL(new RegExp(`/p/${p.slug}$`));
    await s.ready(page);
    await s.addToCart(page);
    await s.openCart(page);
    await expect(page.locator('[data-fs-bind="cart.count"]').first()).toContainText('1');
    const taxed = (n) => n + Math.round(n * p.taxAdded);
    expect(await s.totalOf(page)).toBe(taxed(p.unit));

    // The coupon is once per customer, so it is applied after login at checkout where the shop asks for it.
    await s.toCheckout(page);
    const phone = s.newPhone(shop);
    await s.requestCode(page, phone);
    await s.enterCode(page);
    await expect(s.checkoutForm(page)).toBeVisible();
    await s.ready(page);
    await s.settledShipping(page);

    const coupon = page.locator('[data-fs-form="coupon.apply"]').first();
    if (!(await coupon.locator('[name="code"]').isVisible())) await coupon.locator('xpath=ancestor-or-self::*[self::details or self::form][1]').locator('summary').click();
    await coupon.locator('[name="code"]').fill('welcome10');
    await coupon.locator('[type="submit"]').click();
    await expect(page.locator('.fs-coupon__applied').first()).toContainText('WELCOME10');

    await s.fillContact(page);
    await s.fillAddress(page, p.address);
    await s.chooseMethod(page, 0);
    const goods = p.unit - p.coupon;
    await expect.poll(() => s.totalOf(page)).toBe(taxed(goods + p.shipping));
    await noOverflow(page);
    await s.placeOrder(page);
    await failThenPay(page);
    expect(await s.totalOf(page)).toBe(taxed(goods + p.shipping));
    const number = await confirmed(page, shop);

    const staff = await another({ viewport: { width: 1280, height: 900 } });
    await adminLogin(staff, p.staff);
    const sid = await openStore(staff, p.store);
    const tracking = `TRK-${number}`;
    await shipOrder(staff, sid, number, tracking);

    await page.locator(`a[href$="/order/${number}"]`).first().click();
    await page.waitForURL(new RegExp(`/order/${number}$`));
    await s.ready(page);
    await expect(page.locator('.fs-order-tracking__number').first()).toContainText(tracking);
    await expect(page.locator(`a[href="https://track.example.com/${tracking}"]`)).toBeVisible();
  });
}

const DIGITAL = {
  ar: { shop: SHOPS.ar, slug: 'gift-card', value: page => page.locator('.fs-order-confirmation__code code'), text: /^DEMO-GIFT-\d{4}$/ },
  en: { shop: SHOPS.en, slug: 'field-notes-ebook', value: page => page.locator('.fs-order-confirmation').locator('a[href^="http"]').first(), text: null },
};
for (const [name, p] of Object.entries(DIGITAL)) {
  test(`digital, ${name}: delivered only after payment`, async ({ page }) => {
    const { shop } = p;
    await s.login(page, shop);
    await s.visit(page, shop, `/p/${p.slug}`);
    await s.addToCart(page);
    await s.openCart(page);
    await s.toCheckout(page);
    await expect(page.locator('.fs-shipping')).toHaveCount(0); // nothing to deliver by courier
    await expect(page.locator('[name="address.city"]')).toHaveCount(0);
    await s.placeOrder(page);
    await page.waitForURL(/\/sandbox-pay\//);
    // Unpaid: neither the page nor its data may contain the goods.
    await s.pay(page, 'failed');
    expect(await page.content()).not.toMatch(/DEMO-GIFT-\d{4}/);
    await expect(p.value(page)).toHaveCount(0);
    await page.locator('[data-fs-action="payment.pay"]').first().click();
    await s.pay(page, 'paid');
    await expect(p.value(page)).toBeVisible();
    if (p.text) expect((await p.value(page).innerText()).trim()).toMatch(p.text);
    await confirmed(page, shop);
  });
}

for (const [name, shop] of Object.entries({ ar: SHOPS.ar, en: SHOPS.demoEn })) {
  test(`service, ${name}: required fields travel to the order`, async ({ page, another }) => {
    await s.login(page, shop);
    await s.visit(page, shop, '/p/logo-design');
    const form = page.locator('form[data-fs-form="cart.add"]').first();
    await form.locator('[type="submit"]').first().click(); // empty on purpose
    await expect(form.locator('[name="fields.brand"]')).toBeFocused(); // stopped at the missing field
    await expect(page.locator('[data-fs-toast]')).toHaveCount(0);
    const brand = `Brand ${name} ${Date.now()}`;
    await s.addToCart(page, { choose: (f) => f.locator('[name="fields.brand"]').fill(brand) });
    await s.openCart(page);
    await s.toCheckout(page);
    await s.placeOrder(page);
    await failThenPay(page);
    const number = await confirmed(page, shop);
    const staff = await another({ viewport: { width: 1280, height: 900 } });
    await adminLogin(staff, STAFF.merchant);
    const sid = await openStore(staff, /./);
    await staff.goto(`${new URL(staff.url()).origin}/s/${sid}/orders/${number}`);
    await expect(staff.locator('.fs-admin-orders__detail')).toContainText(brand);
  });

  test(`booking, ${name}: a chosen time is held and shown on the order`, async ({ page }) => {
    await s.login(page, shop);
    await s.visit(page, shop, '/p/consultation');
    const form = page.locator('form[data-fs-form="cart.add"]').first();
    const slots = form.locator('[name="bookingSlotId"]:not([disabled])');
    const before = await slots.count();
    expect(before).toBeGreaterThan(0);
    const input = slots.nth((test.info().workerIndex * 5 + (name === 'ar' ? 0 : 2)) % before);
    const slotId = await input.getAttribute('value');
    await s.addToCart(page, { choose: async () => {
      const slot = form.locator(`label:has([value="${slotId}"])`).first();
      if (!(await slot.isVisible())) await form.locator('details > summary').click(); // later days are behind "more days"
      await slot.click();
    } });
    await s.openCart(page);
    await s.toCheckout(page);
    await expect(page.locator('.fs-shipping')).toHaveCount(0);
    await s.placeOrder(page);
    await failThenPay(page);
    await expect(page.locator('.fs-order-confirmation time[datetime]').first()).toBeVisible();
    await confirmed(page, shop);
    // One place per time: it is gone for everyone else.
    await s.visit(page, shop, '/p/consultation');
    await expect(page.locator(`[name="bookingSlotId"][value="${slotId}"]:not([disabled])`)).toHaveCount(0);
  });
}

const PLANS = { ar: { shop: SHOPS.ar, slug: 'fitness-plan' }, en: { shop: SHOPS.en, slug: 'member-club' } };
const plan = (page) => page.locator('[data-fs-subscription]');
const planSays = (page, shop, key) => expect(plan(page).locator('.fs-subscription-status__row')).toContainText(shop.t(`core.subscription.status.${key}`));
async function subscribe(page, shop, slug, { failFirst = false } = {}) {
  await s.login(page, shop);
  await s.visit(page, shop, `/p/${slug}`);
  await s.addToCart(page);
  await s.openCart(page);
  await s.toCheckout(page);
  await s.placeOrder(page);
  if (failFirst) {
    await s.pay(page, 'failed');
    await s.visit(page, shop, '/subscriptions');
    await expect(plan(page)).toHaveCount(0);
    await page.goBack();
    await s.ready(page);
    await page.locator('[data-fs-action="payment.pay"]').first().click();
  }
  await s.pay(page, 'paid');
  await s.visit(page, shop, '/subscriptions');
  await expect(plan(page)).toHaveCount(1);
  await planSays(page, shop, 'active');
}

for (const [name, { shop, slug }] of Object.entries(PLANS)) {
  test(`subscription, ${name}: active only after payment, then renewed`, async ({ page }) => {
    await subscribe(page, shop, slug, { failFirst: true });
    const days = async () => Number(await plan(page).locator('progress').getAttribute('max'));
    const first = await days();
    await noOverflow(page);
    await plan(page).locator('[data-fs-action="subscription.renew"]').click();
    await s.pay(page, 'paid');
    await s.visit(page, shop, '/subscriptions');
    await expect(plan(page)).toHaveCount(1);
    expect(await days()).toBeGreaterThanOrEqual(first + 28); // one more month
  });

  test(`subscription, ${name}: the shopper can cancel it`, async ({ page }) => {
    await subscribe(page, shop, slug);
    await plan(page).locator('[data-fs-action="subscription.cancel"]').click();
    const confirm = page.locator('#fs-confirm');
    await expect(confirm).toBeVisible();
    await confirm.locator('[data-fs-action="dialog.confirm"]').click();
    await planSays(page, shop, 'cancelled');
    await page.reload();
    await s.ready(page);
    await planSays(page, shop, 'cancelled');
  });

  test(`subscription, ${name}: a cancelled plan is not offered for renewal`, async ({ page }) => {
    await subscribe(page, shop, slug);
    // Cancelled through the page's own session, so this holds whatever the state of the button above.
    const id = await plan(page).getAttribute('data-fs-subscription');
    expect(await page.evaluate(async (sub) => {
      const { csrf } = JSON.parse(document.getElementById('fs-data').textContent).config;
      return (await fetch(`/api/v1/subscriptions/${sub}/cancel`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-fs-csrf': csrf }, body: '{}' })).status;
    }, id)).toBe(200);
    await page.reload();
    await s.ready(page);
    await planSays(page, shop, 'cancelled');
    await expect(plan(page).locator('[data-fs-action="subscription.renew"]')).toHaveCount(0); // the server answers 409
  });
}
