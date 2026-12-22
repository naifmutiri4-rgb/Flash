import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as core from '../index.js';
import { SafeHtml, html } from '../shared/html.js';
import { cssFiles, layerOrder } from '../css.js';
import { customer, dictionary, makeCart, makeCtx, order, propsFor, sar } from './fixtures.js';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const kebab = (name) => `fs-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
const names = Object.keys(core);
const sources = readdirSync(new URL('fs-core/', root), { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.js') && !f.startsWith('tests'));

const CORE = 'app container layout grid responsive header footer navbar mobile-nav sidebar auth login register otp account cart cart-item cart-summary cart-quantity checkout checkout-form checkout-summary coupon price-calculator payment payment-methods payment-status order-confirmation order-history order-tracking subscription subscription-status subscription-renewal modal notification error loading'.split(' ');
const EXTENSION = ['shipping', 'address', 'wallet', 'loyalty'];

/** Every tag of the markup with quoted values removed, so text cannot look like an attribute. */
const tags = (markup) => (markup.match(/<[a-z](?:"[^"]*"|[^">])*>/gi) ?? []).map((tag) => tag.replace(/"[^"]*"/g, '""'));
function assertClean(markup, label) {
  for (const tag of tags(markup)) assert.doesNotMatch(tag, /\s(on[a-z]+|style|srcdoc)\s*=/i, `${label}: ${tag}`);
  assert.doesNotMatch(markup, /<script|<style|undefined|\[object|NaN/i, label);
}
function assertBalanced(markup, label) {
  const stack = [];
  for (const [, close, name] of markup.matchAll(/<(\/?)([a-z0-9]+)(?:"[^"]*"|[^">])*>/gi)) {
    if (/^(input|img|br|path|circle|rect)$/.test(name)) continue;
    if (!close) stack.push(name); else assert.equal(stack.pop(), name, `${label}: </${name}>`);
  }
  assert.equal(stack.length, 0, label);
}

test('exactly 37 core + 4 extension components, each in JS and CSS', () => {
  assert.equal(CORE.length, 37);
  assert.deepEqual(names.map(kebab).sort(), [...CORE, ...EXTENSION].map((c) => `fs-${c}`).sort());
  const css = cssFiles.map(({ file }) => read(file)).join('\n');
  for (const name of names) {
    const cls = kebab(name);
    assert.match(css, new RegExp(`\\.${cls}(?![\\w-])`), `${cls} in CSS`);
    assert.match(core[name](propsFor()[name], makeCtx('en', { customer })).toString(), new RegExp(`class="${cls}(?![\\w-])`), `${cls} in JS`);
  }
});

for (const locale of ['ar', 'en']) {
  test(`all 41 components render in 4 states (${locale})`, () => {
    let rendered = 0;
    for (const name of names) {
      for (const state of ['loading', 'empty', 'error', 'ready']) {
        for (const [i, props] of [propsFor()[name], {}].entries()) {
          if (state === 'ready' && i === 1) continue; // forced ready needs data
          const out = core[name]({ ...props, state }, makeCtx(locale, { customer }));
          assert.ok(out instanceof SafeHtml, name);
          const markup = out.toString();
          assert.match(markup, new RegExp(`data-fs-state="${state}"`), `${name}/${state}`);
          if (state === 'loading') assert.match(markup, /aria-busy="true"|fs-loading/, name);
          assertClean(markup, `${name}/${state}`);
          assertBalanced(markup, `${name}/${state}`);
          assert.doesNotMatch(markup, /core\.[a-z_]+\.[a-z_.]+/, `${name}/${state}: untranslated key`);
          rendered += 1;
        }
      }
      assert.ok(core[name]({}, makeCtx(locale)) instanceof SafeHtml, `${name} with no props`);
    }
    assert.equal(rendered, 41 * 7);
  });
}

test('hostile strings never become markup', () => {
  const evil = '"><img src=x onerror=alert(1)><script>x</script>';
  const poison = (value) => {
    if (value instanceof SafeHtml) return value;
    if (Array.isArray(value)) return value.map(poison);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, ['currency', 'state', 'createdAt', 'at', 'startsAt', 'endsAt', 'now', 'variant', 'mode', 'step'].includes(k) ? v : poison(v)]));
    return typeof value === 'string' ? evil : value;
  };
  const ctx = makeCtx('en', { customer: poison(customer), store: { name: evil, logo: { url: 'javascript:alert(1)' } } });
  for (const name of names) {
    const markup = core[name](poison(propsFor()[name]), ctx).toString();
    assertClean(markup.replaceAll('undefined', ''), name);
    assert.doesNotMatch(markup, /<img src=x|href="javascript:|src="javascript:/, name);
    assertBalanced(markup, name);
  }
});

test('every label, aria reference and id resolves; ids are unique', () => {
  const page = core.app({ header: core.header(propsFor().header, makeCtx()), mobileNav: core.mobileNav(propsFor().header, makeCtx()), main: core.checkout(propsFor().checkout, makeCtx()), footer: core.footer(propsFor().footer, makeCtx()) }, makeCtx()).toString();
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'duplicate id');
  for (const [, attr, value] of page.matchAll(/\s(for|form|aria-(?:labelledby|describedby|controls))="([^"]+)"/g)) for (const id of value.split(' ')) assert.ok(ids.includes(id), `${attr} -> ${id}`);
  assert.equal(page.match(/<h1/g).length, 1);
});

test('i18n: ar and en have the same keys, and every key used exists', () => {
  const [ar, en] = [dictionary('ar'), dictionary('en')];
  assert.deepEqual(Object.keys(ar), Object.keys(en));
  const used = new Set();
  for (const file of sources) for (const [, key] of read(`fs-core/${file}`).matchAll(/'(core\.[a-zA-Z_.]+[a-zA-Z_])'/g)) used.add(key);
  const add = (prefix, list) => list.forEach((x) => used.add(`${prefix}.${x}`));
  add('core.order.status', ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded']);
  add('core.payment.status', ['pending', 'paid', 'failed', 'refunded']);
  add('core.payment.status_text', ['pending', 'paid', 'failed', 'refunded']);
  for (const g of ['method', 'method_text']) add(`core.payment.${g}`, ['card', 'mada', 'applepay', 'stcpay', 'bank_transfer', 'cod', 'wallet', 'sandbox']);
  add('core.subscription.status', ['active', 'expiring', 'expired', 'cancelled']);
  add('core.account.nav', ['profile', 'orders', 'subscriptions', 'wishlist', 'wallet']);
  for (const file of ['auth', 'cart']) for (const [, code] of read(`fs-server/services/${file}.js`).matchAll(/'((?:COUPON|OTP|SMS)_[A-Z_]+|OUT_OF_STOCK|QUANTITY_UNAVAILABLE|VARIANT_REQUIRED|SLOT_REQUIRED|CART_FULL|SHIPPING_UNAVAILABLE)'/g)) used.add(`core.errors.${code}`);
  add('core.errors', ['CART_EMPTY', 'TOO_MANY_ADDRESSES', 'CART_CHANGED', 'PAYMENT_METHOD_UNAVAILABLE', 'ORDER_NOT_PAYABLE', 'WALLET_CURRENCY', 'SUBSCRIPTION_CANCELLED', 'SUBSCRIPTION_EXPIRED', 'CURRENCY_UNAVAILABLE']);
  add('core.nav', ['home', 'products', 'search', 'cart', 'account']);
  add('core.address', ['country', 'city', 'district', 'street', 'building', 'postalCode']);
  for (const s of ['login', 'otp', 'register']) add(`core.auth.${s}`, ['title', 'text']);
  assert.ok(used.size > 200);
  assert.deepEqual([...used].filter((k) => !(k in ar)), [], 'missing');
  assert.deepEqual(Object.keys(ar).filter((k) => !used.has(k)), [], 'unused');
  for (const key of Object.keys(ar)) {
    const vars = (v) => [...new Set(JSON.stringify(v).match(/\{\w+\}/g) ?? [])].sort();
    assert.deepEqual(vars(ar[key]), vars(en[key]), key);
  }
});

test('templates hold no literal UI text', () => {
  for (const file of sources.filter((f) => !f.startsWith('shared') && f !== 'navigation/footer.js')) assert.doesNotMatch(read(`fs-core/${file}`).replace(/'،[^']*'/g, ''), /[\u0621-\u064a]{2,}/, file);
});

test('CSS rules: no colours outside tokens, no @layer/@import, logical properties, breakpoints, !important only for reduced motion', () => {
  assert.equal(layerOrder.at(-1), 'fs-core');
  for (const { file } of cssFiles) {
    const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(css, /@layer|@import/, file);
    if (file !== 'fs-tokens/core.css') assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b(?!\s*[{,.:])|\b(rgb|hsl|oklch|lab|lch)a?\(|:\s*(white|black|red|gray|grey)\b/i, file);
    assert.doesNotMatch(css, /[;{\s](margin|padding|border)-(left|right|top|bottom)|[;{\s](left|right|top|bottom|width|height|min-width|max-width|min-height|max-height)\s*:|text-align:\s*(left|right)/, file);
    for (const [, width] of css.matchAll(/@media[^{]*?width:\s*([\d.]+)px/g)) assert.ok(['768', '767.98', '1280', '1279.98'].includes(width), `${file}: ${width}`);
    for (const [, frame] of css.matchAll(/@keyframes\s+([\w-]+)/g)) assert.match(frame, /^fs-core-/);
    const rest = css.replace(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\n\}/, '');
    assert.doesNotMatch(rest, /!important/, file);
    assert.equal((css.match(/\{/g) ?? []).length, (css.match(/\}/g) ?? []).length, file);
  }
  const defined = new Set([...read('fs-tokens/core.css').matchAll(/(--fs-core-[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const { file } of cssFiles) for (const [, token] of read(file).matchAll(/var\((--fs-core-[\w-]+)/g)) assert.ok(defined.has(token), `${file}: ${token}`);
});

test('every fs-* class in core is a child or modifier of a registered core block', () => {
  const allowed = [...CORE, ...EXTENSION];
  const text = [...sources.map((f) => `fs-core/${f}`), ...cssFiles.map((c) => c.file)].map((f) => read(f).replace(/--fs-[\w-]+/g, '')).join('\n');
  for (const [, block] of text.matchAll(/[.\s"'`]fs-([a-z]+(?:-[a-z]+)*)(?:__|--)[a-z]/g)) assert.ok(allowed.includes(block), block);
});

test('amounts are displayed as received, never recalculated', () => {
  const cart = makeCart('en');
  cart.totals.total = sar(77777); // inconsistent on purpose
  assert.match(core.cart({ cart }, makeCtx('en')).toString(), /777\.77/);
});

test('a partly wallet-paid order asks for the amount due, not the total', () => {
  const partial = { ...order, status: 'pending_payment', payment: { status: 'pending', method: 'card' }, walletApplied: sar(5000), amountDue: sar(41980) };
  assert.match(core.payment({ order: partial }, makeCtx('en')).toString(), /fs-payment__amount"><bdi[^>]*>SAR\s419\.80/);
  assert.match(core.orderConfirmation({ order: partial }, makeCtx('en')).toString(), /Left to pay[\s\S]*419\.80/);
});

test('cart link: the visible count is part of its accessible name', () => {
  for (const [cartCount, name] of [[3, 'Cart 3'], [0, 'Cart 0']]) {
    const link = /<a class="[^"]*fs-header__cart"[\s\S]*?<\/a>/.exec(core.header({ cartCount }, makeCtx('en')).toString())[0];
    assert.doesNotMatch(link, /aria-label/);
    assert.equal(link.replace(/<[^>]+>/g, '').trim(), name);
    assert.equal(/data-fs-bind="cart\.count" hidden/.test(link), cartCount === 0); // hidden = not in the name either
  }
});

test('shipping: names an unserved destination and retries without a page reload', () => {
  assert.match(core.shipping({ methods: [], place: 'France' }, makeCtx('en')).toString(), /data-fs-state="empty"[\s\S]*We do not deliver to France yet/);
  assert.match(core.shipping({ state: 'error', retryAction: 'shipping.retry' }, makeCtx('en')).toString(), /data-fs-action="shipping\.retry"/);
  assert.match(core.error({}, makeCtx('en')).toString(), /data-fs-action="ui\.retry"/);
  assert.match(core.checkoutForm(propsFor().checkoutForm, makeCtx('en')).toString(), /role="status" data-fs-shipping-status/);
});

test('order page offers payment only while unpaid; guests see sign-in at checkout', () => {
  const unpaid = { ...order, status: 'pending_payment', payment: { status: 'pending', method: 'card' }, deliverables: [] };
  assert.match(core.orderConfirmation({ order: unpaid }, makeCtx()).toString(), /data-fs-action="payment\.pay"/);
  assert.doesNotMatch(core.orderConfirmation({ order }, makeCtx()).toString(), /payment\.pay/);
  const guest = core.checkout({ cart: makeCart() }, makeCtx()).toString();
  assert.match(guest, /data-fs-form="auth\.request"/);
  assert.doesNotMatch(guest, /checkout\.submit/);
});

test('ctx slots are rendered in their places', () => {
  const ctx = makeCtx('ar', { customer, slots: Object.fromEntries(['header.start', 'header.end', 'footer.before', 'cart.before-items', 'cart.after-summary', 'checkout.before', 'order-confirmation.after', 'account.after'].map((n) => [n, [html`<i>${n}</i>`]])) });
  const p = propsFor();
  const out = ['header', 'footer', 'cart', 'checkout', 'orderConfirmation', 'account'].map((n) => core[n](p[n], ctx)).join('');
  for (const name of Object.keys(ctx.slots)) assert.equal(out.split(`data-fs-slot="${name}"`).length, 2, name);
});

test('slot wrappers contain merchant content; only non-transactional slots may overflow', () => {
  const css = read('fs-core/layout/layout.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /\.fs-layout__slot \{[^}]*position: relative;[^}]*isolation: isolate/);
  const [, open] = /\.fs-layout__slot:not\(([^)]*)\) \{[^}]*contain: paint/.exec(css) ?? [];
  assert.deepEqual([...open.matchAll(/data-fs-slot="([^"]+)"/g)].map((m) => m[1]), ['home.main', 'product.after-details', 'category.before-grid']);
});
