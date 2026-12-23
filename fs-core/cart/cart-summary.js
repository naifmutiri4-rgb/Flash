import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { link, money } from '../shared/ui.js';
import { icon } from '../shared/icons.js';
import { coupon as couponBox } from '../checkout/coupon.js';
import { freeOver } from '../checkout/free-over.js';
import { priceCalculator } from '../checkout/price-calculator.js';

export function cartSummary(props = {}, ctx) {
  const { cart, cta = true, coupon = true } = props;
  const { t } = ctx;
  return view({
    block: 'fs-cart-summary', state: resolveState(props, !cart?.items?.length), props, ctx, skeleton: { variant: 'lines', count: 12 },
    attributes: { 'aria-label': t('core.cart.summary') }, empty: { iconName: 'cart', title: t('core.cart.empty') },
    ready: () => html`<h2 class="fs-app__card-title">${t('core.cart.summary')}</h2>
    ${coupon && couponBox({ coupon: cart.coupon, issue: cart.couponIssue, saved: cart.totals.discount }, ctx)}
    ${freeOver(cart, ctx)}
    ${priceCalculator({ cart }, ctx)}
    ${cta && html`<div class="fs-cart-summary__action">${link({ url: ctx.url('/checkout'), before: icon('lock', { size: 20 }), label: html`<span class="fs-app__btn-label">${t('core.cart.checkout')} <span class="fs-cart-summary__amount">${money(cart.totals.total, ctx)}</span></span>`, className: 'fs-app__btn fs-app__btn--primary fs-app__btn--block' })}</div>
    <p class="fs-cart-summary__note">${t('core.cart.secure')}</p>`}
    ${link({ url: ctx.url('/products'), label: t('core.cart.continue'), className: 'fs-cart-summary__continue' })}`,
  });
}
