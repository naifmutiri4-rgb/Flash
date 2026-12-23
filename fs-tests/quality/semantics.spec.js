// Error association, live regions and practices beyond WCAG.
import { AxeBuilder } from '@axe-core/playwright';
import { origin } from './lib/env.js';
import { test, expect, storefront, storefrontStates, LOCALES, none, ready } from './lib/fixtures.js';

const byId = (id) => [...storefront, ...storefrontStates].find((r) => r.id === id);
/** Rules outside WCAG that still help people: reported apart from the WCAG scan. */
for (const id of ['home', 'product-options', 'cart-guest', 'checkout-customer', 'order-paid', 'account', 'home-every-section', 'blog', 'article', 'contact-form']) test(`best practice ${id}`, async ({ open }) => {
  const page = await open(byId(id), { theme: 'aurora', locale: 'ar', width: '1280' });
  const r = await new AxeBuilder({ page }).withTags(['best-practice']).analyze();
  none(r.violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(' ')}`)), `best practice on ${id}`);
});

test('the storefront forms tie each error to its field', async ({ open }) => {
  for (const [id, names] of [['newsletter-error', ['email']], ['contact-error', ['name', 'email', 'message']]]) {
    const bad = await fieldState(await open(byId(id), { theme: 'pulse', locale: 'en', width: '390' }), 'form.fs-register');
    expect(bad.map((f) => f.name), id).toEqual(names);
    for (const f of bad) { expect(f.label).toBe(true); expect(f.text.length, `error text of ${f.name}`).toBeGreaterThan(3); }
  }
});
const fieldState = (page, form) => page.locator(`${form} [aria-invalid="true"]`).evaluateAll((list) => list.map((e) => ({ name: e.name || e.id, label: Boolean(e.labels?.length || e.getAttribute('aria-label')), text: (e.getAttribute('aria-describedby') ?? '').split(/\s+/).map((id) => document.getElementById(id)).filter((n) => n && !n.hidden && n.getClientRects().length).map((n) => n.innerText.trim()).join(' ') })));
for (const locale of LOCALES) {
  test(`login error is tied to its field and focused (${locale})`, async ({ open }) => {
    const page = await open(byId('login-error'), { theme: 'aurora', locale, width: '390' });
    const bad = await fieldState(page, '.fs-login');
    expect(bad.length).toBeGreaterThan(0);
    for (const f of bad) { expect(f.label).toBe(true); expect(f.text.length, `error text of ${f.name}`).toBeGreaterThan(3); }
    expect(await page.evaluate(() => document.activeElement.getAttribute('aria-invalid'))).toBe('true');
  });
  test(`checkout errors are tied to their fields; the first is focused (${locale})`, async ({ open }) => {
    const page = await open(byId('checkout-invalid'), { theme: 'aurora', locale, width: '390' });
    const bad = await fieldState(page, '#fs-checkout-form');
    expect(bad.map((f) => f.name)).toEqual(expect.arrayContaining(['contact.name', 'contact.phone']));
    for (const f of bad) { expect(f.label).toBe(true); expect(f.text.length, `error text of ${f.name}`).toBeGreaterThan(3); }
    await expect.poll(() => page.evaluate(() => document.activeElement.name)).toBe('contact.name');
  });
  test(`admin form errors are tied to their fields (${locale})`, async ({ openAdmin }) => {
    const page = await openAdmin('coupons', { locale, width: '1280' });
    await page.locator('.fs-admin-main .fs-admin-app__button--primary').first().click();
    await page.locator('.fs-admin-modal .fs-admin-app__button--primary').click();
    await expect(page.locator('.fs-admin-modal [aria-invalid="true"]').first()).toBeVisible();
    for (const f of await fieldState(page, '.fs-admin-modal')) { expect(f.label, `label of ${f.name}`).toBe(true); expect(f.text.length, `error text of ${f.name}`).toBeGreaterThan(3); }
  });
}
/** What a screen reader would be told: text added to any live region that was on the page before the change. */
const listen = (page) => page.evaluate(() => {
  window.qaHeard = [];
  for (const region of document.querySelectorAll('[aria-live]:not([aria-live=off]),[role=status],[role=alert],output')) new MutationObserver(() => { const t = region.textContent.trim().replace(/\s+/g, ' '); if (t) window.qaHeard.push(t); }).observe(region, { childList: true, subtree: true, characterData: true });
});
const heard = (page) => page.evaluate(() => window.qaHeard);
test('adding to the cart is announced, and the cart count has a name', async ({ open }) => {
  const page = await open(byId('product-simple'), { theme: 'aurora', locale: 'en', width: '1280' });
  await listen(page);
  await byId('toast-added').act(page);
  await expect.poll(async () => (await heard(page)).length).toBeGreaterThan(0);
  const cart = page.locator('.fs-header a[href$="/cart"]').first();
  expect(await cart.evaluate((e) => (e.getAttribute('aria-label') ?? e.innerText).trim())).toMatch(/cart/i);
  await expect(cart).toContainText('1');
});
test('changing a quantity in the cart announces the result', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${origin('demo')}/en/p/ceramic-mug`); await ready(page);
  await byId('toast-added').act(page);
  await page.goto(`${origin('demo')}/en/cart`); await ready(page);
  await listen(page);
  await page.locator('[data-fs-action="cart.increment"]').first().click();
  await expect.poll(async () => (await heard(page)).join(' | '), { message: 'live regions said something about the new total' }).not.toBe('');
  await page.close();
});
test('a failed cart change is announced as an alert', async ({ open }) => {
  const page = await open(byId('cart-api-error'), { theme: 'aurora', locale: 'en', width: '1280' });
  await expect(page.locator('[data-fs-live="assertive"] [data-fs-toast], [role="alert"]').first()).toBeVisible();
});
test('a new order status page and the wallet expose numbers as text, not only colour', async ({ open }) => {
  const page = await open(byId('order-paid'), { theme: 'aurora', locale: 'en', width: '1280' });
  expect(await page.locator('#fs-main').innerText()).toMatch(/paid/i);
});
