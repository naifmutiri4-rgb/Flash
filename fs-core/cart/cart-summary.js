import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { link } from '../shared/ui.js';
import { icon } from '../shared/icons.js';
import { coupon as couponBox } from '../checkout/coupon.js';
import { priceCalculator } from '../checkout/price-calculator.js';

export function cartSummary(props = {}, ctx) {
  const { cart, cta = true, coupon = true } = props;
  const { t } = ctx;
  return view({
    block: 'fs-cart-summary', state: resolveState(props, !cart?.items?.length), props, ctx,
    attributes: { 'aria-label': t('core.cart.summary') }, empty: { iconName: 'cart', title: t('core.cart.empty') },
    ready: () => html`<h2 class="fs-app__card-title">${t('core.cart.summary')}</h2>
    ${coupon && couponBox({ coupon: cart.coupon, issue: cart.couponIssue }, ctx)}
    ${priceCalculator({ cart }, ctx)}
    ${cta && html`${link({ url: ctx.url('/checkout'), label: t('core.cart.checkout'), className: 'fs-app__btn fs-app__btn--primary fs-app__btn--block' })}
    <p class="fs-cart-summary__note">${icon('lock', { size: 18 })}<span>${t('core.cart.secure')}</span></p>`}`,
  });
}
