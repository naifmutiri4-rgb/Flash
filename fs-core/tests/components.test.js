import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as core from '../index.js';
import { SafeHtml, html } from '../shared/html.js';
import { cssFiles, layerOrder } from '../css.js';
import * as ui from '../shared/ui.js';
import { notificationItem } from '../shared/notification.js';
import { initials } from '../account/account.js';
import { createToasts } from '../client/toast.js';
import { leavesTo, pageLoading } from '../client/loading.js';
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
  add('core.payment.status', ['pending', 'paid', 'failed', 'refund_pending', 'refund_failed', 'refunded']);
  add('core.payment.status_text', ['pending', 'paid', 'failed', 'refund_pending', 'refund_failed', 'refunded']);
  for (const g of ['method', 'method_text']) add(`core.payment.${g}`, ['card', 'mada', 'applepay', 'stcpay', 'bank_transfer', 'cod', 'wallet', 'sandbox']);
  add('core.subscription.status', ['active', 'expiring', 'expired', 'cancelled']);
  add('core.account.nav', ['profile', 'orders', 'subscriptions', 'addresses', 'wishlist', 'wallet']);
  for (const file of ['auth', 'cart']) for (const [, code] of read(`fs-server/services/${file}.js`).matchAll(/'((?:COUPON|OTP|SMS)_[A-Z_]+|OUT_OF_STOCK|QUANTITY_UNAVAILABLE|VARIANT_REQUIRED|SLOT_REQUIRED|CART_FULL|SHIPPING_UNAVAILABLE)'/g)) used.add(`core.errors.${code}`);
  add('core.errors', ['TOO_MANY_OPEN_ORDERS', 'TRANSFER_NOT_EXPECTED', 'CART_EMPTY', 'TOO_MANY_ADDRESSES', 'CART_CHANGED', 'PAYMENT_METHOD_UNAVAILABLE', 'ORDER_NOT_PAYABLE', 'WALLET_CURRENCY', 'SUBSCRIPTION_CANCELLED', 'SUBSCRIPTION_EXPIRED', 'CURRENCY_UNAVAILABLE']);
  for (const g of ['manual', 'manual_text']) add(`core.payment.${g}`, ['cod', 'transfer', 'transfer_sent']);
  add('core.payment.account', ['name', 'iban', 'number', 'swift']);
  add('core.payment.transfer', ['reference', 'senderName']);
  add('core.order.note', ['refund_requested', 'refund_retried', 'transfer_submitted', 'payment_confirmed', 'codes_delivered', 'codes_partly_delivered', 'renewal', 'expired', 'booking_hold_expired']);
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
  // Tokens live in fs-tokens/core.css; a block may keep private ones in its own core file.
  const defined = new Set([...[...new Set(['fs-tokens/core.css', ...cssFiles.map((c) => c.file)])].map(read).join('\n').matchAll(/(--fs-core-[\w-]+)\s*:/g)].map((m) => m[1]));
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

const transferOrder = (payment = {}, more = {}) => ({ ...order, status: 'pending_payment', deliverables: [], ...more, payment: {
  id: null, status: 'pending', method: 'bank_transfer', kind: 'manual', transfer: null,
  instructions: { accounts: [{ bankName: 'Test Bank', accountName: 'Demo Store', iban: 'SA0380000000608010167519', accountNumber: '', swift: '' }], reference: '1001', text: 'Line 1\nLine 2', amount: sar(16300), expiresAt: '2026-12-24T10:00:00Z' }, ...payment } });
const show = (o) => core.orderConfirmation({ order: o }, makeCtx('en')).toString();

test('bank transfer: accounts, order reference and a form; never "pay now", never "paid"', () => {
  const page = show(transferOrder());
  assertBalanced(page, 'transfer');
  assert.match(page, /SA03 8000 0000 6080 1016 7519/);
  assert.match(page, /data-fs-value="SA0380000000608010167519"/);
  assert.match(page, /data-fs-value="1001"/);
  assert.match(page, /Line 1<br>Line 2/);
  assert.match(page, /data-fs-form="transfer\.submit" data-fs-order="FS-10024"/);
  assert.doesNotMatch(page, /payment\.pay|data-fs-poll|SWIFT|Account number/);
  const sent = show(transferOrder({ transfer: { reference: 'TRX<1>', senderName: '', submittedAt: '2026-12-22T10:00:00Z' } }));
  assert.match(sent, /We received your reference[\s\S]*value="TRX&lt;1&gt;"[\s\S]*Update the reference/);
  assert.doesNotMatch(sent, /Payment received/);
  assert.doesNotMatch(core.payment({ order: transferOrder(), methods: ['card'] }, makeCtx('en')).toString(), /payment\.pay|type="radio"/);
});

test('cash on delivery stays unpaid while the parcel travels', () => {
  const cod = { ...order, status: 'shipped', deliverables: [], payment: { id: null, status: 'pending', method: 'cod', kind: 'manual', transfer: null, instructions: { text: null } }, timeline: [], totals: { ...order.totals, paymentFee: sar(1500) } };
  const page = show(cod);
  assert.match(page, /Pay on delivery/);
  assert.match(page, /Payment fee[\s\S]*15\.00/);
  assert.doesNotMatch(page, /Payment received|payment\.pay|data-fs-form/);
});

test('credentials: one row per field, secrets masked, waiting items explained', () => {
  const fields = [{ id: 'user', label: 'User', value: 'u@example.com', secret: false }, { id: 'pass', label: 'Password', value: 'p"4ss', secret: true }];
  const page = show({ ...order, fulfilment: 'awaiting_stock', deliverables: [{ productTitle: 'Pass', kind: 'code', value: 'x', fields }], items: [{ ...order.items[0], awaitingQuantity: 1, delivery: { mode: 'manual', text: 'Within a day' } }] });
  assert.match(page, /<code dir="auto">u@example\.com<\/code>/);
  assert.match(page, /<code dir="auto">•+<\/code><button[^>]*secret\.toggle/);
  assert.equal(page.split('p&quot;4ss').length - 1, 2); // only in the reveal and copy buttons
  assert.match(page, /Part of your order is delivered[\s\S]*Not delivered yet: 1[\s\S]*Within a day/);
  const sub = core.subscription({ subscriptions: [{ ...propsFor().subscription.subscriptions[0], awaitingDelivery: true, deliverables: [{ productTitle: 'Pass', kind: 'code', value: 'x', fields }] }] }, makeCtx('en')).toString();
  assert.match(sub, /being prepared[\s\S]*secret\.toggle/);
});

test('a passed first step no longer says that payment is awaited', () => {
  const at = order.createdAt;
  const labels = (timeline) => [...core.orderTracking({ order: { ...order, status: timeline.at(-1).status, timeline } }, makeCtx('en')).toString().matchAll(/order-tracking__label">([^<]*)/g)].map((m) => m[1]);
  assert.equal(labels([{ status: 'pending_payment', at }, { status: 'paid', at }])[0], 'Order received');
  assert.equal(labels([{ status: 'pending_payment', at }])[0], 'Awaiting payment');
});

test('names and Arabic text are not set in the code font', () => {
  const accounts = [{ bankName: 'Bank', accountName: 'Flash Trading', iban: 'SA0380000000608010167519' }];
  const page = core.orderConfirmation({ order: { ...order, status: 'pending_payment', deliverables: [], payment: { id: null, status: 'pending', method: 'bank_transfer', kind: 'manual', transfer: null, instructions: { text: null, amount: order.totals.total, reference: 'متجر-1', accounts } } } }, makeCtx('en')).toString();
  assert.match(page, /<span class="fs-order-confirmation__code-text" dir="auto">Flash Trading</);
  assert.match(page, /<span class="fs-order-confirmation__code-text" dir="auto">متجر-1</);
  assert.match(page, /<code dir="auto">SA03 8000/);
  assert.match(page, /name="reference"[^>]*spellcheck="false"/);
});

test('a refund that has not gone through never reads as refunded, whatever the payment record says', () => {
  const at = order.createdAt;
  const text = (markup) => markup.toString().replace(/<span class="fs-app__sr">[^<]*<\/span>/g, ' (upcoming)').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  for (const [status, title, more] of [['refund_pending', 'Refund in progress', 'The store has started your refund'], ['refund_failed', 'Your refund is delayed', 'The store is handling it']]) {
    const o = { ...order, status: 'paid', deliverables: [], payment: { id: 'p1', method: 'card', status }, timeline: [{ status: 'pending_payment', at }, { status: 'paid', at }, { status: 'paid', at, note: 'refund_requested' }] };
    const page = core.orderConfirmation({ order: o, payment: { id: 'p1', status: 'refunded' } }, makeCtx('en'));
    const shown = text(page);
    assert.match(shown, new RegExp(`${title}[\\s\\S]*${title}[\\s\\S]*${more}`)); // badge, then the status panel
    assert.match(shown, /The store requested your refund/);
    assert.deepEqual(shown.match(/\b(?:Payment r|R)efunded\b.{0,12}/g).map((s) => s.trim()), ['Refunded (upcoming)']); // only as the step still ahead
    assert.doesNotMatch(shown, /Thank|Completed|Try again|Pay now/i);
    assert.doesNotMatch(page.toString(), /data-fs-poll="true"|payment\.pay/);
    const list = text(core.orderHistory({ orders: { items: [o], page: 1, pageSize: 10, total: 1 } }, makeCtx('en')));
    assert.match(list, new RegExp(title));
    const pay = core.payment({ order: o, methods: ['card'] }, makeCtx('en')).toString();
    assert.doesNotMatch(pay, /payment\.pay|name="paymentMethod"/);
  }
});

test('timeline notes sent as codes are translated, other notes are shown as written', () => {
  const page = core.orderTracking({ order: { ...order, timeline: [{ status: 'paid', at: order.createdAt, note: 'payment_confirmed' }, { status: 'shipped', at: order.createdAt, note: 'By courier' }] } }, makeCtx('en')).toString();
  assert.match(page, /The store confirmed your payment[\s\S]*By courier/);
  const closed = core.orderTracking({ order: { ...order, status: 'cancelled', timeline: [{ status: 'pending_payment', at: order.createdAt, note: 'renewal' }, { status: 'cancelled', at: order.createdAt, note: 'booking hold expired' }] } }, makeCtx('en')).toString();
  assert.match(closed, /Subscription renewal[\s\S]*The time to pay for the booking ran out/);
});

test('payment methods: impossible ones are hidden, out-of-area ones explained, totals come from the server', () => {
  const methods = [{ id: 'cod', kind: 'manual', available: false, reason: 'not_in_area', total: sar(1) }, { id: 'bank_transfer', kind: 'manual', available: true, fee: sar(500), total: sar(99999) }, { id: 'card', available: false, reason: 'physical_only' }];
  const list = core.paymentMethods({ methods }, makeCtx('en')).toString();
  assert.match(list, /value="cod" disabled[\s\S]*Not available for the chosen address/);
  assert.match(list, /value="bank_transfer" checked/);
  assert.doesNotMatch(list, /value="card"/);
  const page = core.checkout({ ...propsFor().checkout, paymentMethods: methods }, makeCtx('en')).toString();
  assert.match(page, /Total, VAT included[\s\S]*999\.99[\s\S]*fs-checkout-summary__submit[\s\S]*999\.99/);
});

test('partial refund notes show a formatted amount; look-alikes stay escaped text', () => {
  const note = (text, locale = 'en') => /order-tracking__note">([\s\S]*?)<\/p>/.exec(core.orderTracking({ order: { ...order, timeline: [{ status: 'paid', at: order.createdAt, note: text }] } }, makeCtx(locale)).toString())[1].replace(/\u00a0/g, ' ');
  assert.equal(note('partial refund 2550 SAR'), 'Partly refunded: SAR 25.50');
  assert.equal(note('partial refund 2550 KWD'), 'Partly refunded: KWD 2.550');
  assert.equal(note('partial refund 2550 JPY'), 'Partly refunded: ¥2,550');
  assert.match(note('partial refund 2550 SAR', 'ar'), /^استُرد جزء من المبلغ: .*25\.50/);
  for (const text of ['partial refund 25.50 SAR', 'partial refund -5 SAR', 'partial refund 5 sar', 'partial refund 5 SAR extra', 'Partial refund 5 SAR', 'partial refund 99999999999999999999 SAR']) assert.equal(note(text), text);
  assert.equal(note('partial refund 5 SAR<b>'), 'partial refund 5 SAR&lt;b&gt;');
});

test('subscription buttons follow the server: running plans can be cancelled, cancelled ones not renewed', () => {
  const of = (more) => core.subscriptionRenewal({ subscription: { ...propsFor().subscriptionRenewal.subscription, ...more } }, makeCtx('en')).toString();
  assert.match(of({ autoRenew: false, canRenew: true }), /subscription\.renew[\s\S]*subscription\.cancel/);
  assert.doesNotMatch(of({ status: 'cancelled', autoRenew: false, canRenew: false }), /subscription\.(renew|cancel)"/);
  assert.match(of({ status: 'expired', autoRenew: false }), /subscription\.renew"/);
  assert.doesNotMatch(of({ status: 'expired', autoRenew: false }), /subscription\.cancel"/);
});

test('order progress: an event in the same status is titled by what happened, not by the status again', () => {
  const at = order.createdAt;
  const page = core.orderTracking({ order: { ...order, status: 'pending_payment', payment: { method: 'bank_transfer', kind: 'manual' }, timeline: [{ status: 'pending_payment', at }, { status: 'pending_payment', at }, { status: 'pending_payment', at, note: 'transfer_submitted' }] } }, makeCtx('en')).toString();
  assert.equal(page.split('Order received').length - 1, 1);
  assert.doesNotMatch(page, /Awaiting payment/);
  assert.equal(page.split('You sent the transfer reference').length - 1, 1);
  assert.doesNotMatch(page, /transfer_submitted/);
});

test('order history: filters appear only when all orders are on the page and there is something to tell apart', () => {
  const list = [{ ...order, status: 'shipped' }, { ...order, status: 'delivered' }, { ...order, status: 'cancelled' }];
  const page = (props) => core.orderHistory(props, makeCtx('en')).toString();
  assert.deepEqual([...page({ orders: list }).matchAll(/name="fs-order-filter" value="(\w+)"/g)].map((m) => m[1]), ['all', 'live', 'done']);
  assert.deepEqual([...page({ orders: list }).matchAll(/data-group="(\w+)"/g)].map((m) => m[1]), ['live', 'done', 'other']);
  assert.doesNotMatch(page({ orders: list, page: 1, pageSize: 3, total: 9 }), /fs-order-filter/); // the rest is on other pages
  assert.doesNotMatch(page({ orders: [list[0]] }), /fs-order-filter/);
});

test('a deduction keeps its minus on the left of its digits in Arabic, and its amount is the server\'s', () => {
  assert.match(core.priceCalculator({ cart: makeCart() }, makeCtx('ar')).toString(), /<bdi dir="ltr">−52[.]20<\/bdi>/);
});

test('login: short country label on the control, full names in its options', () => {
  const page = core.login({ country: 'SA' }, makeCtx('ar')).toString();
  assert.match(page, /<option value="SA" selected>\+966 المملكة العربية السعودية<\/option>/);
  assert.match(page, /fs-login__dial" aria-hidden="true">SA \+966</);
});

test('scroll padding on html matches the bar heights', () => {
  // The floating bars set their own heights on .fs-app; html cannot read them, so the numbers repeat there.
  const css = read('fs-core/shared/shared.css');
  const height = (name) => Number(new RegExp(`--fs-core-${name}-height:\\s*(\\d+)px`).exec(css)[1]);
  const [, top, bottom] = /html:has\(\.fs-app\) \{ scroll-padding-block: (\d+)px calc\((\d+)px/.exec(css);
  assert.deepEqual([Number(top), Number(bottom)], [height('header') + 12, height('tabbar') + 12]);
});

test('code step: one real field over one drawn box per digit', () => {
  for (const [length, boxes] of [[undefined, 6], [4, 4], [8, 8], [40, 8]]) {
    const page = core.otp({ phone: '+966500000001', length }, makeCtx('ar')).toString();
    assert.equal(page.match(/class="fs-otp__box"/g).length, boxes);
    assert.equal(page.match(/ data-fs-next/g).length, 1);
    assert.equal(page.match(/<input[^>]*name="code"/g).length, 1);
    assert.match(page, /class="fs-otp__boxes" aria-hidden="true"/);
    assert.match(page, /autocomplete="one-time-code"/);
  }
});

test('floating label keeps a real label tied to its field; selects never float', () => {
  const box = ui.field({ name: 'name', label: 'Name', floating: true }).toString();
  const [, id] = /<label[^>]* for="([^"]+)"/.exec(box);
  assert.match(box, new RegExp(`<input[^>]* id="${id}"`));
  assert.match(box, /fs-app__field--float/);
  assert.doesNotMatch(ui.field({ name: 'c', label: 'C', type: 'select', options: [{ value: 'a', label: 'A' }], floating: true }).toString(), /--float/);
});

test('initials: first and last name, one letter for one name, nothing for other text', () => {
  assert.equal(initials('Sara Bint Ali', 'en'), 'S A');
  assert.equal(initials('سارة العتيبي', 'ar'), 'س ا');
  assert.equal(initials('Sara', 'en'), 'S');
  for (const none of ['', null, '  ', '123', '<b>']) assert.equal(initials(none, 'en'), '');
});

test('header: added strips stay outside the bar; many links give the name the start of the bar', () => {
  const ctx = makeCtx('en', { slots: { 'header.start': [html`<i>strip</i>`] } });
  const page = core.header({ links: [{ url: '/a', label: 'One' }] }, ctx).toString();
  assert.ok(page.indexOf('<i>strip</i>') < page.indexOf('fs-header__bar'));
  assert.doesNotMatch(page, /fs-header--wide/);
  assert.match(core.header({ links: Array.from({ length: 9 }, (_, i) => ({ url: `/c${i}`, label: 'A long section' })) }, makeCtx('en')).toString(), /fs-header--wide/);
});

test('long path: the steps in between also exist as one named step for phones', () => {
  const crumbs = ['Home', 'Shop', 'Audio', 'Headphones'].map((label, i) => ({ label, url: `/${i}` }));
  const page = core.layout({ breadcrumbs: crumbs }, makeCtx('en')).toString();
  assert.equal(page.match(/fs-layout__crumb--more/g).length, 1);
  assert.match(page, /--more"><a[^>]*href="\/2"[^>]*aria-label="Audio"|--more"><a[^>]*aria-label="Audio"[^>]*href="\/2"/);
  assert.match(page, /fs-app__sr">Home</);
  assert.doesNotMatch(core.layout({ breadcrumbs: crumbs.slice(0, 3) }, makeCtx('en')).toString(), /--more/);
});

test('undo: the action of a message runs once and takes the message away', () => {
  const page = notificationItem({ message: 'Removed', action: { label: 'Undo', run() {} } }, makeCtx('en')).toString();
  assert.match(page, /<button type="button" class="fs-notification__action" data-fs-toast-action>Undo<\/button>/);
  let click, ran = 0, removed = 0;
  const actionButton = { addEventListener: (name, fn, options) => { assert.deepEqual([name, options], ['click', { once: true }]); click = fn; } };
  const item = { dataset: {}, addEventListener() {}, matches: () => false, remove: () => { removed++; }, querySelector: () => actionButton };
  const list = { children: [], append() {} };
  const had = globalThis.document;
  globalThis.document = { createElement: () => ({ content: { firstElementChild: item } }) };
  try {
    createToasts({ querySelector: () => list }, makeCtx('en'))({ message: 'Removed', action: { label: 'Undo', run: () => { ran++; } } });
    click();
  } finally { globalThis.document = had; }
  assert.deepEqual([ran, removed], [1, 1]);
});

test('numbered pages: first, last and neighbours; the open page is not a link', () => {
  const at = (page, pages) => ui.pagination({ page, pages, href: (n) => `/p?page=${n}` }, makeCtx('en')).toString();
  const cells = (markup) => [...markup.matchAll(/>(\d+|…)<\//g)].map((m) => m[1]).join(' ');
  assert.equal(at(1, 1), '');
  assert.equal(cells(at(1, 3)), '1 2 3');
  assert.equal(cells(at(5, 24)), '1 … 4 5 6 … 24');
  assert.match(at(5, 24), /<span class="fs-app__page" aria-current="page" aria-label="Page 5 of 24">5</);
  assert.doesNotMatch(at(1, 3), /rel="prev"/);
  assert.match(at(1, 3), /rel="next" href="\/p\?page=2"/);
  assert.equal(cells(at(99, 3)), '1 2 3');
});

test('leaving a page: the home page is announced as a skeleton, others as a spinner', () => {
  assert.match(pageLoading(true, makeCtx('ar')).toString(), /role="status"[\s\S]*fs-loading__card/);
  assert.match(pageLoading(false, makeCtx('ar')).toString(), /role="status"[\s\S]*fs-loading__spinner/);
  const drawn = pageLoading(false, makeCtx('ar'), html`<b class="x"></b>`).toString();
  assert.match(drawn, /fs-loading__page--shape" role="status"><span class="fs-app__sr">[^<]+<\/span><div aria-hidden="true"><b class="x">/);
  assert.doesNotMatch(drawn, /fs-loading__spinner|fs-loading__home/);
  const here = 'https://shop.test/products?page=2';
  const link = (href, more = {}, attributes = []) => ({ type: 'click', button: 0, target: { closest: () => ({ href, target: '', hasAttribute: (name) => attributes.includes(name) }) }, ...more });
  assert.equal(leavesTo(link('https://shop.test/cart'), here).pathname, '/cart');
  for (const [event, why] of [
    [link('https://shop.test/products?page=2#top'), 'same page'], [link('https://other.test/'), 'another site'], [link('mailto:a@b.test'), 'mail'], [link('https://shop.test/api/v1/file'), 'a file'],
    [link('https://shop.test/cart', { ctrlKey: true }), 'new tab'], [link('https://shop.test/cart', { defaultPrevented: true }), 'handled'], [link('https://shop.test/a', {}, ['download']), 'download'],
    [{ type: 'submit', target: { method: 'post', action: 'https://shop.test/x' } }, 'post form'],
  ]) assert.equal(leavesTo(event, here), null, why);
  assert.equal(leavesTo({ type: 'submit', target: { method: 'get', action: 'https://shop.test/search' } }, here).pathname, '/search');
});
