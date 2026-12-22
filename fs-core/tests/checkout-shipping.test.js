// Browser test of the checkout delivery and payment lists against a scripted API. Skipped where Chromium is not installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import * as core from '../index.js';
import { jsonScript } from '../shared/html.js';
import { customer, dictionary, makeCart, makeCtx, sar } from './fixtures.js';

const chromium = await import('playwright').then((m) => m.chromium, () => null);
const skip = chromium && existsSync(chromium.executablePath()) ? false : 'Chromium is not installed';
const ORIGIN = 'http://core.test';
const ROOT = new URL('../../', import.meta.url);
const method = (id, price) => ({ id, name: { ar: id, en: id }, price: sar(price) });
const SERVED = { SA: [method('standard', 2500), method('express', 4500)], AE: [method('gcc', 6500)] };
const CONTEXT = `const { t, dir } = createI18n({ locale: 'en', dictionaries: [data.dictionary] });
const ctx = { t, dir, locale: 'en', currency: 'SAR', store: data.store, customer: data.customer, slots: {}, components: {}, formatMoney: (m) => formatMoney(m, 'en'), formatDate: String, url: (p) => p };`;
const BOOT = `import * as components from '/fs-core/index.js';
import { initCore } from '/fs-core/client/index.js';
import { createFs } from '/fs-core/fs-sdk.js';
import { createI18n } from '/fs-core/shared/i18n.js';
import { formatMoney } from '/fs-core/shared/money.js';
const data = JSON.parse(document.getElementById('fs-data').textContent);
${CONTEXT}
window.fs = createFs(data.config);
initCore({ fs: window.fs, root: document.getElementById('fs-app'), components, ctx, cart: data.cart });`;

test('delivery methods follow the destination', { skip, timeout: 60000 }, async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());

  async function open() {
    const cart = { ...makeCart('en'), coupon: null, shippingMethod: null };
    const goods = cart.totals.subtotal.amount;
    const reprice = () => { const ship = cart.shippingMethod?.price.amount ?? 0; cart.totals = { ...cart.totals, discount: sar(0), shipping: sar(ship), total: sar(goods + ship) }; };
    reprice();
    const api = { requests: [], posts: [], orders: 0, delay: {}, fail: false, payFail: false, quotes: 0, order: null };
    const ctx = makeCtx('en', { customer });
    const main = core.checkout({ cart, addresses: [], shippingMethods: SERVED.SA, paymentMethods: ['card'] }, ctx);
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      const json = (body, status = 200) => route.fulfill({ status, json: body }).catch(() => {});
      if (url.pathname === '/checkout') {
        const data = jsonScript('fs-data', { config: { apiBase: '/api/v1', csrf: 'x', locale: 'en', currency: 'SAR' }, cart, store: ctx.store, customer, dictionary: dictionary('en') });
        return route.fulfill({ contentType: 'text/html', body: `<!DOCTYPE html><html lang="en">${core.app({ main }, ctx)}${data}<script type="module" src="/boot.js"></script></html>` });
      }
      if (url.pathname === '/boot.js') return route.fulfill({ contentType: 'text/javascript', body: BOOT });
      if (url.pathname.startsWith('/fs-core/')) return route.fulfill({ contentType: 'text/javascript', body: await readFile(new URL(`.${url.pathname}`, ROOT), 'utf8') });
      if (url.pathname === '/api/v1/shipping/methods') {
        const country = url.searchParams.get('country');
        api.requests.push(`${country}|${url.searchParams.get('city') ?? ''}`);
        if (api.fail) return json({ error: { code: 'UNAVAILABLE', message: 'x' } }, 503);
        await new Promise((r) => { setTimeout(r, api.delay[country] ?? 0); });
        return json({ items: SERVED[country] ?? [] });
      }
      if (url.pathname === '/api/v1/checkout/payment-methods') {
        api.quotes += 1;
        if (api.payFail) return json({ error: { code: 'UNAVAILABLE', message: 'x' } }, 503);
        const total = cart.totals.total.amount;
        const here = url.searchParams.get('country') === 'SA';
        return json({ items: [
          { id: 'card', kind: 'online', available: true, total: sar(total) },
          { id: 'cod', kind: 'manual', fee: sar(1500), total: sar(total + 1500), available: here, ...(here ? {} : { reason: 'not_in_area' }) },
        ] });
      }
      if (url.pathname === '/api/v1/cart/shipping') {
        const body = route.request().postDataJSON();
        api.posts.push(body);
        cart.shippingMethod = Object.values(SERVED).flat().find((m) => m.id === body.methodId) ?? null;
        Object.assign(cart, { shippingCountry: body.country, shippingCity: body.city ?? null });
        reprice();
        return json(cart);
      }
      if (url.pathname === '/api/v1/orders') { api.orders += 1; return json({ error: { code: api.orderError ?? 'X', message: 'x' } }, api.orderError ? 409 : 500); }
      return url.pathname === '/api/v1/cart' ? json(cart) : json({}, 404);
    });
    await page.goto(`${ORIGIN}/checkout`);
    const idle = () => page.waitForFunction(() => window.fs && !document.querySelector('.fs-checkout-form').dataset.fsRefreshing);
    await page.waitForFunction(() => window.fs);
    await idle();
    return {
      page, api, idle,
      country: page.locator('[name="address.country"]'), city: page.locator('[name="address.city"]'),
      radios: page.locator('[name="shippingMethodId"]'), submit: page.locator('.fs-checkout-summary__submit'),
      state: () => page.locator('.fs-shipping').getAttribute('data-fs-state'),
      status: () => page.locator('[data-fs-shipping-status]').textContent(),
      total: () => page.locator('.fs-price-calculator__row--total').innerText(),
    };
  }

  await t.test('loads once at start with nothing chosen, and debounces the city', async () => {
    const { page, api, idle, city } = await open();
    assert.deepEqual(api.requests, ['SA|']);
    assert.equal(api.posts.length, 0);
    await city.focus();
    // One tick, so a slow machine cannot stretch the pauses between keys past the debounce delay.
    const answered = page.waitForResponse((r) => r.url().includes('city=Jeddah'));
    await city.evaluate((input) => {
      for (const letter of 'Jeddah') { input.value += letter; input.dispatchEvent(new Event('input', { bubbles: true })); }
    });
    await answered;
    await idle();
    assert.deepEqual(api.requests, ['SA|', 'SA|Jeddah']);
    assert.equal(await page.evaluate(() => document.activeElement.name), 'address.city');
    await page.close();
  });

  await t.test('keeps a method that is still offered, clears one that is not, totals come from the server', async () => {
    const { page, api, idle, country, city, radios, status, total } = await open();
    await page.locator('[value="standard"]').check();
    await page.waitForFunction(() => window.fs.cart.current.shippingMethod);
    assert.match(await total(), /547\.00/);
    await city.fill('Abha');
    await city.blur();
    await idle();
    assert.ok(await page.locator('[value="standard"]').isChecked());
    assert.deepEqual(api.posts.at(-1), { methodId: 'standard', country: 'SA', city: 'Abha' });
    await country.selectOption('AE');
    await idle();
    assert.deepEqual(await radios.evaluateAll((all) => all.map((r) => [r.value, r.checked])), [['gcc', false]]);
    assert.equal(api.posts.at(-1).methodId, null);
    assert.match(await total(), /522\.00/);
    assert.match(await status(), /1 delivery method available\. .*Choose another/);
    assert.ok(await page.locator('#fs-shippingMethodId-error').isVisible());
    await page.close();
  });

  await t.test('an unserved destination says so and cannot be ordered', async () => {
    const { page, api, idle, country, city, submit, state, status } = await open();
    await country.selectOption('EG');
    await idle();
    assert.equal(await state(), 'empty');
    assert.match(await status(), /do not deliver to Egypt/);
    await city.fill('Cairo');
    for (const [name, value] of [['contact.name', 'A B'], ['contact.phone', '0501234567'], ['address.street', 'S'], ['address.district', 'D']]) await page.locator(`[name="${name}"]`).fill(value);
    await idle();
    await page.waitForFunction(() => document.querySelector('[data-fs-shipping-status]').textContent.includes('Cairo'));
    await submit.click();
    assert.match(await page.locator('[data-fs-form-error]').innerText(), /do not deliver to Cairo, Egypt/);
    assert.equal(api.orders, 0);
    await page.close();
  });

  await t.test('a late reply is ignored and submit stays locked meanwhile', async () => {
    const { page, api, idle, country, radios, submit, state } = await open();
    api.delay = { AE: 400, SA: 100 };
    await country.selectOption('AE');
    assert.equal(await state(), 'loading');
    assert.ok(await submit.isDisabled());
    await country.selectOption('SA');
    await idle();
    await page.waitForTimeout(500);
    assert.deepEqual(await radios.evaluateAll((all) => all.map((r) => r.value)), ['standard', 'express']);
    assert.ok(await submit.isEnabled());
    await page.close();
  });

  await t.test('a failed load can be retried by keyboard without losing focus', async () => {
    const { page, api, idle, city, state } = await open();
    api.fail = true;
    await city.pressSequentially('Tai');
    const last = page.waitForResponse((r) => r.url().includes('city=Taif'));
    await city.press('f');
    const retry = page.locator('[data-fs-action="shipping.retry"]');
    await last;
    await idle();
    await retry.waitFor();
    api.fail = false;
    const before = api.requests.length;
    await retry.focus(); // leaving the edited city fires "change": it must not replace the button
    assert.equal(api.requests.length, before);
    await page.keyboard.press('Enter');
    await idle();
    assert.equal(await state(), 'ready');
    assert.equal(await page.evaluate(() => document.activeElement.name), 'shippingMethodId');
    await page.close();
  });

  await t.test('the chosen payment method shows its fee and the total quoted by the server', async () => {
    const { page, api, idle, country, total, submit } = await open();
    await page.locator('[name="paymentMethod"][value="cod"]').check();
    assert.match(await total(), /537\.00/);
    assert.match(await submit.innerText(), /537\.00/);
    await page.locator('[value="standard"]').check();
    await page.waitForFunction(() => window.fs.cart.current.shippingMethod);
    await idle();
    assert.match(await total(), /562\.00/);
    assert.ok(await page.locator('[value="cod"]').isChecked());
    await country.selectOption('AE');
    await idle();
    assert.ok(await page.locator('[value="cod"]').isDisabled());
    assert.equal(await page.locator('[name="paymentMethod"]:checked').count(), 0); // never switched to another method silently
    assert.match(await page.locator('#fs-paymentMethod-error').innerText(), /Choose another/);
    assert.match(await total(), /522\.00/);
    api.payFail = true;
    await country.selectOption('SA');
    await idle();
    await page.locator('[data-fs-action="payment.methods-retry"]').waitFor();
    api.payFail = false;
    await page.locator('[data-fs-action="payment.methods-retry"]').click();
    await page.locator('[value="cod"]:checked').waitFor(); // the shopper's own choice comes back
    await idle();
    assert.match(await total(), /537\.00/);
    await page.close();
  });

  await t.test('too many unpaid orders: the reason links to the orders', async () => {
    const { page, api, idle, city } = await open();
    api.orderError = 'TOO_MANY_OPEN_ORDERS';
    for (const [name, value] of Object.entries({ 'contact.name': 'Sara', 'contact.phone': '0512345678', 'address.district': 'Olaya', 'address.street': 'Main', 'address.building': '1' })) {
      const input = page.locator(`[name="${name}"]`);
      if (await input.count()) await input.fill(value);
    }
    await city.fill('Riyadh');
    await page.locator('[value="standard"]').check();
    await page.waitForTimeout(600); // the city is debounced
    await idle();
    await page.locator('.fs-checkout-summary__submit').click();
    const alert = page.locator('.fs-checkout-form [data-fs-form-error]');
    await alert.waitFor();
    assert.match(await alert.innerText(), /Pay one, or ask the store to cancel it/);
    assert.equal(await alert.getByRole('link', { name: 'My orders' }).getAttribute('href'), '/orders');
    assert.equal(api.orders, 1);
    await page.close();
  });

  await t.test('the cart count in the header keeps naming the link after an update', async () => {
    const page = await browser.newPage();
    await page.setContent(core.header({ cartCount: 0 }, makeCtx('en')).toString());
    const link = page.getByRole('link', { name: /^Cart/ });
    assert.equal(await link.count(), 1);
    await page.evaluate(() => { const n = document.querySelector('[data-fs-bind="cart.count"]'); n.hidden = false; n.querySelector('bdi').textContent = '7'; });
    assert.equal(await page.getByRole('link', { name: 'Cart 7', exact: true }).count(), 1);
    await page.close();
  });
});
