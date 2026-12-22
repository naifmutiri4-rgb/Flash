import { html, safeUrl } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { slot } from '../shared/slot.js';
import { button } from '../shared/ui.js';
import { countryName } from '../shared/countries.js';
import { cartItem } from '../cart/cart-item.js';
import { priceCalculator } from '../checkout/price-calculator.js';
import { paymentStatus, refundOpen, shownStatus } from '../payment/payment-status.js';
import { orderTracking } from './order-tracking.js';
import { isManual, manualPayment, manualStatus } from './manual-payment.js';
import { deliverables, orderBadge, dateTime } from './order-parts.js';

/** Order page: result, deliverables, tracking, items and totals. */
export function orderConfirmation(props = {}, ctx) {
  const { order, payment } = props;
  const { t } = ctx;
  return view({
    block: 'fs-order-confirmation', state: resolveState(props, !order), props, ctx,
    attributes: { 'aria-label': t('core.order.title'), 'data-fs-order': order?.number },
    empty: { iconName: 'box', heading: 1, title: t('core.order.not_found'), action: { url: ctx.url('/orders'), label: t('core.order.all') } },
    ready: () => {
      const status = shownStatus(order, payment);
      const unpaid = order.status === 'pending_payment' && status !== 'paid';
      const manual = isManual(order.payment);
      const saidBelow = !refundOpen(order) && (order.status === 'paid' ? status === 'paid' : unpaid && status === 'pending'); // the payment panel says it once
      const line = [order.address?.building, order.address?.street, order.address?.district, order.address?.city, order.address?.postalCode].filter(Boolean);
      return html`<header class="fs-order-confirmation__head">
      <div><h1 class="fs-order-confirmation__title">${t(unpaid && order.payment?.method !== 'cod' ? 'core.order.awaiting' : ['cancelled', 'refunded'].includes(order.status) || refundOpen(order) ? 'core.order.title' : 'core.order.thanks')}</h1>
      <p class="fs-order-confirmation__meta">${t('core.order.number')} <bdi dir="ltr">#${order.number}</bdi> · ${dateTime(order.createdAt, ctx)}</p></div>
      ${!saidBelow && orderBadge(order, ctx)}
    </header>
    ${(order.status !== 'cancelled' || refundOpen(order)) && paymentStatus(manual
      ? { status, poll: false, ...(status === 'pending' ? manualStatus(order.payment, ctx) : {}) }
      : { status, paymentId: payment?.id, orderNumber: order.number, poll: unpaid && Boolean(payment?.id) }, ctx)}
    ${unpaid && !manual && status === 'pending' && button({ label: t('core.payment.complete'), action: 'payment.pay', iconName: 'lock', attributes: { 'data-fs-order': order.number } })}
    <div class="fs-order-confirmation__columns">
      <div class="fs-order-confirmation__main">
        ${manualPayment(order, ctx)}
        ${deliverables(order, ctx)}
        ${orderTracking({ order }, ctx)}
        ${line.length > 0 && html`<section class="fs-order-confirmation__address fs-app__card"><h2 class="fs-app__card-title">${t('core.checkout.address')}</h2><p>${order.address.name ?? order.contact?.name}</p><p>${line.join(ctx.dir === 'rtl' ? '، ' : ', ')}${order.address.country && html` · ${countryName(order.address.country, ctx.locale)}`}</p></section>`}
      </div>
      <div class="fs-order-confirmation__aside fs-app__card">
        <h2 class="fs-app__card-title">${t('core.checkout.summary')}</h2>
        <ul class="fs-order-confirmation__items" role="list">${(order.items ?? []).map((item, i) => html`<li>${cartItem({ item, compact: true, eager: i < 4 }, ctx)}</li>`)}</ul>
        ${priceCalculator({ totals: order.totals, walletApplied: order.walletApplied, amountDue: order.amountDue, taxIncluded: order.taxIncluded, coupon: order.coupon, requiresShipping: Boolean(order.shipping), shippingMethod: order.shipping }, ctx)}
      </div>
    </div>
    ${slot('order-confirmation.after', ctx)}
    <p class="fs-order-confirmation__links"><a class="fs-app__btn fs-app__btn--ghost" href="${safeUrl(ctx.url('/orders'))}">${t('core.order.all')}</a><a class="fs-app__btn fs-app__btn--secondary" href="${safeUrl(ctx.url('/products'))}">${t('core.cart.continue')}</a></p>`;
    },
  });
}
