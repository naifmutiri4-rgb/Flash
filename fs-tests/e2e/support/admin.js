// What a member of staff does in the admin, in English, with real clicks.
import { expect, watchOf, adminText as a } from './test.js';
import { PASSWORD, origin } from './env.js';

export const ADMIN = origin('admin');
export const STAFF = { owner: 'owner@fs.test', merchant: 'merchant@demo.test', designer: 'designer@demo.test', support: 'support@demo.test', atlas: 'merchant@atlas.test' };

export async function adminLogin(page, email, next, admin = ADMIN) {
  watchOf(page).allow('GET', /^\/api\/admin\/v1\/session$/, 401); // the app asks who is signed in before it shows the login form
  await page.goto(`${admin}/login${next ? `?next=${encodeURIComponent(next)}` : ''}`);
  const english = page.getByRole('button', { name: 'English', exact: true });
  await expect(page.locator('input[type="password"]')).toBeVisible();
  if (await english.count()) await english.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByLabel(a('auth.email')).fill(email);
  await page.getByLabel(a('auth.password')).fill(PASSWORD);
  await page.getByRole('button', { name: a('auth.login'), exact: true }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}
export const btn = (scope, key, vars) => scope.getByRole('button', { name: a(key, vars), exact: true });
/** One of the less used actions behind a card's "More" button. */
export async function more(card, key) {
  await card.getByRole('button', { name: a('action.moreFor', { name: '' }).trim() }).click();
  await btn(card, key).click();
}
/** A field by its label; required fields carry a star. */
export const field = (scope, key) => scope.getByLabel(new RegExp(`^${a(key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\*?$`));
export const dialog = (page) => page.locator('.fs-admin-modal').last();
/** Runs a sensitive action. The server refuses it once per ten minutes until the password is typed again; then the same request goes through. */
export async function confirmPassword(page, act) {
  watchOf(page).allow('*', /\/(members|payments-settings|code)(\/|$)/, 403);
  const answer = page.waitForResponse((r) => /\/(members|payments-settings|code)$/.test(new URL(r.url()).pathname) && r.request().method() !== 'GET');
  await act();
  if ((await answer).status() !== 403) return;
  const ask = page.locator('.fs-admin-modal').filter({ hasText: a('password.confirmTitle') });
  await field(ask, 'password.current').fill(PASSWORD);
  await btn(ask, 'password.confirm').click();
}
export const toast = (page, key, vars) => expect(page.locator('.fs-admin-app__toast', { hasText: a(key, vars) })).toBeVisible();
export const loaded = (page) => expect(page.locator('.fs-admin-main__data').first()).toHaveAttribute('data-fs-state', /ready|empty/);

/** Store id from the address after opening the store from the list, as staff do. */
export async function openStore(page, name) {
  await page.goto(ADMIN);
  await expect(page.locator('.fs-admin-main__title')).toBeVisible();
  if (!/\/s\//.test(page.url())) {
    await page.getByRole('link', { name }).first().click();
    await page.waitForURL(/\/s\//);
  }
  return new URL(page.url()).pathname.split('/')[2];
}
export async function shipOrder(page, sid, number, tracking) {
  await page.goto(`${ADMIN}/s/${sid}/orders/${number}`);
  await loaded(page);
  await page.getByLabel(a('field.status'), { exact: true }).selectOption('shipped');
  await page.getByLabel(a('orders.tracking')).fill(tracking);
  await page.getByLabel(a('orders.trackingUrl')).fill(`https://track.example.com/${tracking}`);
  await btn(page, 'orders.update').click();
  await toast(page, 'orders.updated');
}
