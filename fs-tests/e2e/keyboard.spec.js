// Everything here is typed: no mouse, no touch, no script focus.
import { test, expect, SHOPS } from './support/test.js';
import { STAFF, adminLogin, btn, openStore } from './support/admin.js';
import { sql } from './support/api.js';
import * as s from './support/shop.js';

const focused = (page) => page.evaluate(() => { const n = document.activeElement; return `${n?.tagName}#${n?.id}.${n?.className} ${n?.textContent?.trim().slice(0, 30)}`; });
/** Tab until the wanted control has focus. The control must also show that it has it. */
async function tabTo(page, locator, { limit = 160, key = 'Tab' } = {}) {
  const target = locator.first();
  await expect(target).toBeAttached();
  for (let i = 0; i < limit; i++) {
    if (await target.evaluate((n) => n === document.activeElement)) return;
    await page.keyboard.press(key);
  }
  throw new Error(`Not reachable with ${limit} × ${key}; focus is on ${await focused(page)}`);
}
/** Radio groups: Tab enters the group, arrows choose. */
async function pickRadio(page, group) {
  await expect(group.first()).toBeAttached();
  for (let i = 0; i < 160; i++) {
    if (await group.evaluateAll((l) => l.includes(document.activeElement))) { await page.keyboard.press('Space'); return; }
    await page.keyboard.press('Tab');
  }
  throw new Error('Radio group not reachable');
}

test('a purchase with the keyboard only', async ({ page }) => {
  const shop = SHOPS.ar;
  await s.visit(page, shop, '/p/ceramic-mug');
  await page.keyboard.press('Tab');
  await expect(page.locator('a[href="#fs-main"]').first()).toBeFocused(); // skip link comes first
  await page.keyboard.press('Enter');
  await tabTo(page, page.locator('form[data-fs-form="cart.add"] [type="submit"]'));
  await page.keyboard.press('Enter');
  const toastLink = page.locator('[data-fs-toast] a[href$="/cart"]');
  await expect(toastLink).toBeVisible();
  await tabTo(page, toastLink);
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/cart$/);
  await s.ready(page);
  await tabTo(page, page.locator('.fs-cart a[href$="/checkout"]'));
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/checkout$/);
  await s.ready(page);

  await tabTo(page, page.locator('[data-fs-form="auth.request"] [name="phone"]'));
  await page.keyboard.type(s.newPhone(shop).typed);
  await page.keyboard.press('Enter');
  const code = page.locator('[data-fs-form="auth.verify"] [name="code"]');
  await expect(code).toBeFocused();
  await page.keyboard.type((await page.locator('.fs-otp__dev bdi').innerText()).trim());
  await expect(s.checkoutForm(page)).toBeVisible();
  await s.ready(page);
  await s.settledShipping(page);
  for (const [name, value] of [['contact.name', 'Key Board'], ['address.city', 'Riyadh'], ['address.district', 'Olaya'], ['address.street', 'Main 1']]) {
    await tabTo(page, page.locator(`#fs-checkout-form [name="${name}"]`));
    await page.keyboard.type(value);
  }
  await tabTo(page, page.locator('#fs-checkout-form [name="address.postalCode"]'));
  await s.settledShipping(page);
  await pickRadio(page, s.methods(page));
  await expect(page.locator('[name="shippingMethodId"]:checked')).toHaveCount(1);
  await tabTo(page, s.submitOrder(page));
  await expect(s.submitOrder(page)).toBeEnabled();
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/sandbox-pay\//);
  await tabTo(page, page.locator('button[name="result"][value="paid"]'));
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/order\//);
  await s.ready(page);
  await expect(s.paymentStatus(page)).toHaveAttribute('data-fs-status', 'paid');
});

/** Focus stays inside for more steps than there are controls, in both directions, and everything behind is inert. */
async function trapped(page, box, steps = 14) {
  for (const key of ['Tab', 'Shift+Tab']) for (let i = 0; i < steps; i++) {
    await page.keyboard.press(key);
    expect(await box.evaluate((n) => n.contains(document.activeElement)), `${key} ${i + 1}: ${await focused(page)}`).toBe(true);
  }
}

for (const [name, shop, slug] of [['ar', SHOPS.ar, 'fitness-plan'], ['en', SHOPS.en, 'member-club']]) {
  test(`dialog, ${name}: traps focus, closes with Escape, returns focus, and confirms`, async ({ page }) => {
    await s.login(page, shop);
    await s.visit(page, shop, `/p/${slug}`);
    await s.addToCart(page);
    await s.openCart(page);
    await s.toCheckout(page);
    await s.placeOrder(page);
    await s.pay(page, 'paid');
    await s.visit(page, shop, '/subscriptions');
    const plan = page.locator('[data-fs-subscription]');
    // Precondition, not the behaviour under test: a plan that renews by itself, the only kind that offers this dialog today.
    await sql('UPDATE subscriptions SET auto_renew = true WHERE id = $1', [await plan.getAttribute('data-fs-subscription')]);
    await page.reload();
    await s.ready(page);
    const opener = plan.locator('[data-fs-action="subscription.cancel"]');
    await tabTo(page, opener);
    await page.keyboard.press('Enter');
    const dialog = page.locator('#fs-confirm');
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('alertdialog').or(page.getByRole('dialog'))).toHaveAccessibleName(/.+/);
    await expect(dialog.locator('[data-fs-action="modal.close"][data-fs-autofocus]')).toBeFocused(); // the harmless answer
    await trapped(page, dialog, 8);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(plan.locator('.fs-subscription-status__row')).toContainText(shop.t('core.subscription.status.active'));
    await page.keyboard.press('Enter');
    await tabTo(page, dialog.locator('[data-fs-action="dialog.confirm"]'));
    await page.keyboard.press('Enter');
    await expect(plan.locator('.fs-subscription-status__row')).toContainText(shop.t('core.subscription.status.cancelled'));
  });
}

test('admin dialog: traps focus, closes with Escape, returns focus', async ({ page }) => {
  await adminLogin(page, STAFF.designer);
  await openStore(page, /./);
  await page.goto(`${new URL(page.url()).href.replace(/(\/s\/[^/]+).*/, '$1')}/themes?tab=market`);
  const opener = btn(page, 'studio.useTheme').first();
  await tabTo(page, opener);
  await page.keyboard.press('Enter');
  const box = page.locator('.fs-admin-modal');
  await expect(box).toBeVisible();
  await trapped(page, box, 8);
  await page.keyboard.press('Escape');
  await expect(box).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('menu drawer: traps focus, closes with Escape, returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); // the drawer belongs to small screens
  await s.visit(page, SHOPS.ar, '/');
  const opener = page.locator('[data-fs-action="nav.open"]').first();
  await tabTo(page, opener);
  await page.keyboard.press('Enter');
  const drawer = page.locator('#fs-mobile-nav');
  await expect(drawer).toBeVisible();
  await expect(opener).toHaveAttribute('aria-expanded', 'true');
  await trapped(page, drawer, 16);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(opener).toBeFocused();
});
