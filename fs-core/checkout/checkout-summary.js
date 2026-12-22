import { html, safeUrl } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { money } from '../shared/ui.js';
import { icon } from '../shared/icons.js';
import { cartItem } from '../cart/cart-item.js';
import { coupon } from './coupon.js';
import { freeOver } from './free-over.js';
import { priceCalculator } from './price-calculator.js';

export function checkoutSummary(props = {}, ctx) {
  const { cart, submit = false, method } = props;
  const total = method?.total ?? cart?.totals?.total; // the server's total for the chosen payment method
  const { t } = ctx;
  return view({
    block: 'fs-checkout-summary', state: resolveState(props, !cart?.items?.length), props, ctx,
    attributes: { 'aria-label': t('core.checkout.summary'), 'data-fs-view': 'checkout-summary', 'data-fs-submit': submit ? 'true' : null },
    empty: { iconName: 'cart', title: t('core.cart.empty') },
    ready: () => html`<div class="fs-checkout-summary__head"><h2 class="fs-app__card-title">${t('core.checkout.summary')}</h2><a class="fs-app__link" href="${safeUrl(ctx.url("/cart"))}">${t('core.checkout.edit_cart')}</a></div>
    <ul class="fs-checkout-summary__items" role="list" tabindex="0" aria-label="${t('core.cart.items', { count: cart.itemCount })}">${cart.items.map((item, i) => html`<li>${cartItem({ item, compact: true, eager: i < 4 }, ctx)}</li>`)}</ul>
    ${coupon({ coupon: cart.coupon, issue: cart.couponIssue, saved: cart.totals.discount }, ctx)}
    ${freeOver(cart, ctx)}
    ${priceCalculator({ cart, checkout: submit, method }, ctx)}
    ${submit && html`<div class="fs-checkout-summary__action"><button type="submit" form="fs-checkout-form" class="fs-app__btn fs-app__btn--primary fs-app__btn--block fs-checkout-summary__submit"><span class="fs-app__btn-label">${t('core.checkout.submit')} <span class="fs-checkout-summary__amount" data-fs-bind="cart.total">${money(total, ctx)}</span></span></button></div>
    <p class="fs-checkout-summary__note">${icon('lock', { size: 18 })}<span>${t('core.checkout.secure')}</span></p>`}`,
  });
}
