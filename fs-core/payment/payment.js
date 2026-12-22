import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { button, formAlert, money } from '../shared/ui.js';
import { paymentStatus, shownStatus } from './payment-status.js';
import { isManual, manualStatus } from '../orders/manual-payment.js';
import { paymentMethods } from './payment-methods.js';

/** Pay (or retry paying) an existing order. The amount always comes from the order on the server. */
export function payment(props = {}, ctx) {
  const { order, payment: current, methods, headingLevel = 1 } = props;
  const { t } = ctx;
  const status = shownStatus(order, current);
  const manual = isManual(order?.payment);
  return view({
    block: 'fs-payment', state: resolveState(props, !order), props, ctx,
    attributes: { 'aria-label': t('core.payment.title') }, empty: { iconName: 'card', title: t('core.payment.nothing_due') },
    ready: () => html`${headingLevel === 1 ? html`<h1 class="fs-payment__title">${t('core.payment.title')}</h1>` : html`<h2 class="fs-payment__title">${t('core.payment.title')}</h2>`}
    <div class="fs-payment__due"><p>${t('core.payment.due')} <bdi dir="ltr">#${order.number}</bdi></p><p class="fs-payment__amount">${money(order.amountDue ?? order.totals.total, ctx)}</p></div>
    ${formAlert()}
    ${(status !== 'pending' || current?.id) && paymentStatus({ status, paymentId: current?.id }, ctx)}
    ${manual && status === 'pending' && paymentStatus({ status, poll: false, ...manualStatus(order.payment, ctx) }, ctx)}
    ${!manual && methods?.length > 0 && ['pending', 'failed'].includes(status) && paymentMethods({ methods, selected: order.payment?.method }, ctx)}
    ${!manual && (status === 'pending' || status === 'failed') && button({ label: t('core.payment.pay_now'), action: 'payment.pay', iconName: 'lock', block: true, attributes: { 'data-fs-order': order.number } })}`,
  });
}
