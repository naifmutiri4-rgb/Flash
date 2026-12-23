import { html, safeUrl } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { money, picture } from '../shared/ui.js';
import { isZero } from '../shared/money.js';
import { icon } from '../shared/icons.js';
import { cartItem } from '../cart/cart-item.js';
import { coupon } from './coupon.js';
import { freeOver } from './free-over.js';
import { priceCalculator } from './price-calculator.js';

/** `ways`: names of the payment methods on offer. `open`: the list of items starts open. */
export function checkoutSummary(props = {}, ctx) {
  const { cart, submit = false, method, ways = [], open = false } = props;
  const total = method?.total ?? cart?.totals?.total; // the server's total for the chosen payment method
  const { t } = ctx;
  return view({
    block: 'fs-checkout-summary', state: resolveState(props, !cart?.items?.length), props, ctx,
    attributes: { 'aria-label': t('core.checkout.summary'), 'data-fs-view': 'checkout-summary', 'data-fs-submit': submit ? 'true' : null },
    empty: { iconName: 'cart', title: t('core.cart.empty') },
    ready: () => html`<div class="fs-checkout-summary__card">
    <div class="fs-checkout-summary__head"><h2 class="fs-app__card-title">${t('core.checkout.summary')}</h2><a class="fs-app__link" href="${safeUrl(ctx.url('/cart'))}">${t('core.checkout.edit_cart')}</a></div>
    <details class="fs-checkout-summary__box"${open || cart.items.some((item) => item.available === false) ? html` open` : ''}>
      <summary class="fs-checkout-summary__peek"><span class="fs-checkout-summary__stack" aria-hidden="true">${cart.items.slice(0, 3).map((item) => picture(typeof item.image === 'object' ? { ...item.image, alt: '' } : item.image, { className: 'fs-checkout-summary__image', width: 46, height: 46, eager: true }))}</span>
        <span class="fs-checkout-summary__what"><span class="fs-checkout-summary__count">${t('core.cart.items', { count: cart.itemCount })}</span><span class="fs-checkout-summary__names">${cart.items.map((item) => item.title).join(ctx.dir === 'rtl' ? '، ' : ', ')}</span></span>${icon('down', { size: 18 })}</summary>
      <ul class="fs-checkout-summary__items" role="list" tabindex="0" aria-label="${t('core.cart.items', { count: cart.itemCount })}">${cart.items.map((item) => html`<li>${cartItem({ item, compact: true }, ctx)}</li>`)}</ul>
    </details>
    ${coupon({ coupon: cart.coupon, issue: cart.couponIssue, saved: cart.totals.discount }, ctx)}
    ${freeOver(cart, ctx)}
    ${priceCalculator({ cart, checkout: submit, method }, ctx)}
    ${!isZero(cart.totals.discount) && html`<p class="fs-checkout-summary__saved">${icon('tag', { size: 16 })}<span>${t('core.coupon.saved', { amount: ctx.formatMoney({ ...cart.totals.discount, amount: Math.abs(cart.totals.discount.amount) }) })}</span></p>`}</div>
    ${submit && html`<div class="fs-checkout-summary__action"><button type="submit" form="fs-checkout-form" class="fs-app__btn fs-app__btn--primary fs-app__btn--block fs-checkout-summary__submit">${icon('lock', { size: 18 })}<span class="fs-app__btn-label">${t('core.checkout.submit')} <span class="fs-checkout-summary__amount" data-fs-bind="cart.total">${money(total, ctx)}</span></span></button></div>
    ${ways.length > 0 && html`<ul class="fs-checkout-summary__ways" role="list" aria-label="${t('core.footer.payments')}">${ways.map((way) => html`<li class="fs-checkout-summary__way">${way}</li>`)}</ul>`}
    <p class="fs-checkout-summary__note">${t('core.checkout.after')}</p>
    <p class="fs-checkout-summary__note">${t('core.checkout.secure')}</p>`}`,
  });
}
