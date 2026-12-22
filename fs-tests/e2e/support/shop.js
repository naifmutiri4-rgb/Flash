// What a shopper does, with real clicks and typing.
import { test, expect } from './test.js';

let made = 0;
/** A number nobody used in this run: worker and counter are both in it. */
export function newPhone(shop) {
  const w = String(test.info().workerIndex % 100).padStart(2, '0');
  const n = String(++made).padStart(4, '0');
  return shop.host === 'atlas' ? { country: 'US', typed: `2125${w}${n}`, e164: `+12125${w}${n}` } : { country: 'SA', typed: `055${w}${n}0`, e164: `+96655${w}${n}0` };
}

export async function ready(page) {
  await expect(page.locator('html')).toHaveAttribute('data-fs-ready', 'true');
}
export async function visit(page, shop, path = '/') {
  await page.goto(shop.origin + shop.prefix + (path === '/' && shop.prefix ? '' : path));
  await ready(page);
}
export const total = (page) => page.locator('.fs-price-calculator__row--total').first();
/** Digits of a displayed amount in minor units, whatever numerals and separators are used. */
export function minor(text, decimals = 2) {
  const latin = text.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[٬,]/g, '');
  const m = /\d+(?:\.\d+)?/.exec(latin);
  return m ? Math.round(Number(m[0]) * 10 ** decimals) : NaN;
}
export const totalOf = async (page) => minor(await total(page).innerText());

/** Types a code sent by the development provider into the open code form. */
export async function enterCode(page) {
  const code = (await page.locator('.fs-otp__dev bdi').innerText()).trim();
  expect(code).toMatch(/^\d{6}$/);
  await page.locator('[data-fs-form="auth.verify"] [name="code"]').fill(code); // submits itself at six digits
  return code;
}
export async function requestCode(page, phone) {
  const form = page.locator('[data-fs-form="auth.request"]');
  await form.locator('select[name="country"]').selectOption(phone.country);
  await form.locator('[name="phone"]').fill(phone.typed);
  await form.locator('[type="submit"]').click();
  await expect(page.locator('[data-fs-form="auth.verify"]')).toBeVisible();
}
/** Full login on /login, including the name step a new customer gets. */
export async function login(page, shop, phone = newPhone(shop), { redirect, name = 'Test Shopper' } = {}) {
  await visit(page, shop, `/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`);
  await requestCode(page, phone);
  await enterCode(page);
  await registerStep(page, name);
  return phone;
}
export async function registerStep(page, name = 'Test Shopper') {
  const form = page.locator('.fs-auth [data-fs-form="account.update"]');
  await expect(form).toBeVisible();
  await form.locator('[name="name"]').fill(name);
  const left = page.waitForURL((url) => !url.pathname.endsWith('/login'));
  await form.locator('[type="submit"]').click();
  await left;
  await ready(page);
}

export async function addToCart(page, { choose } = {}) {
  const form = page.locator('form[data-fs-form="cart.add"]').first();
  if (choose) await choose(form);
  const added = page.waitForResponse((r) => r.url().endsWith('/api/v1/cart/items') && r.request().method() === 'POST');
  await form.locator('[type="submit"]').first().click();
  expect((await added).status()).toBeLessThan(300);
  await expect(page.locator('[data-fs-toast]').first()).toBeVisible();
}
/** Follows the link of the "added" message to the cart. */
export async function openCart(page) {
  await page.locator('[data-fs-toast] a[href$="/cart"]').first().click();
  await page.waitForURL(/\/cart$/);
  await ready(page);
}
export async function toCheckout(page) {
  await page.locator('.fs-cart a[href$="/checkout"]').first().click();
  await page.waitForURL(/\/checkout$/);
  await ready(page);
}

export const checkoutForm = (page) => page.locator('#fs-checkout-form');
export const submitOrder = (page) => page.locator('.fs-checkout-summary__submit');
export const paymentMethod = (page, id) => checkoutForm(page).locator(`label:has(input[name="paymentMethod"][value="${id}"])`);
export async function choosePayment(page, id) {
  await paymentMethod(page, id).click();
  await expect(paymentMethod(page, id).locator('input')).toBeChecked();
}
/** The order button after choosing the test gateway: stores may also offer bank transfer or cash on delivery. */
export async function placeOrder(page, method = 'sandbox') {
  await choosePayment(page, method);
  await submitOrder(page).click();
}
export async function settledShipping(page) {
  await expect(checkoutForm(page)).toBeVisible();
  await expect(checkoutForm(page)).not.toHaveAttribute('data-fs-refreshing', /.*/);
}
export async function fillContact(page, name = 'Test Shopper') {
  await checkoutForm(page).locator('[name="contact.name"]').fill(name);
}
export async function fillAddress(page, { country, city }) {
  const f = checkoutForm(page);
  await f.locator('[name="address.country"]').selectOption(country);
  await f.locator('[name="address.city"]').fill(city);
  await f.locator('[name="address.city"]').blur();
  await f.locator('[name="address.district"]').fill('Central');
  await f.locator('[name="address.street"]').fill('Test street 1');
  if (await f.locator('[name="address.postalCode"]').count()) await f.locator('[name="address.postalCode"]').fill('12345');
  await settledShipping(page);
}
export const methods = (page) => page.locator('.fs-shipping input[name="shippingMethodId"]');
export async function chooseMethod(page, index = 0) {
  await page.locator('.fs-shipping label').nth(index).click();
  await expect(methods(page).nth(index)).toBeChecked();
}

/** On the sandbox gateway: press the button for the outcome and land on the order page. */
export async function pay(page, result) {
  await page.waitForURL(/\/sandbox-pay\//);
  await page.locator(`button[name="result"][value="${result}"]`).click();
  await page.waitForURL(/\/order\//);
  await ready(page);
}
export const orderNumber = (page) => decodeURIComponent(new URL(page.url()).pathname.split('/').pop());
export const paymentStatus = (page) => page.locator('.fs-payment-status').first();
