import { html, attrs, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { view, resolveState } from '../shared/state.js';
import { button, money } from '../shared/ui.js';

const ICONS = { pending: 'clock', paid: 'check', failed: 'alert', refund_pending: 'clock', refund_failed: 'alert', refunded: 'refresh' };

/** A refund that was asked for and has not gone through: the money is not back yet, whatever the payment record says. */
export const refundOpen = (order) => ['refund_pending', 'refund_failed'].includes(order?.payment?.status);
/** Status to show for an order. An open refund on the order wins over its payment. */
export const shownStatus = (order, payment) => (refundOpen(order) ? order.payment.status : payment?.status ?? order?.payment?.status ?? 'pending');

/** Payment result. While pending, client/payment.js polls the server; the browser never decides that an order is paid. */
export function paymentStatus(props = {}, ctx) {
  const { status = 'pending', paymentId, orderNumber, amount, poll = status === 'pending', title, text } = props;
  const { t } = ctx;
  const tone = ICONS[status] ? status : 'pending';
  return view({
    block: 'fs-payment-status', tag: 'div', mods: [tone.startsWith('refund_') ? 'pending' : tone], state: resolveState(props), props, ctx,
    attributes: {
      role: 'status', 'data-fs-status': tone, 'data-fs-payment': paymentId, 'data-fs-order': orderNumber, 'data-fs-poll': poll && tone === 'pending' ? 'true' : null,
    },
    ready: () => html`<span${attrs({ class: 'fs-payment-status__icon' })}>${icon(ICONS[tone], { size: 30 })}</span>
    <div class="fs-payment-status__body">
      <p class="fs-payment-status__title">${title ?? t(`core.payment.status.${tone}`)}</p>
      <p class="fs-payment-status__text">${text ?? t(`core.payment.status_text.${tone}`)}${amount && html` ${money(amount, ctx)}`}</p>
    </div>
    ${tone === 'failed' && orderNumber && html`<div class="fs-payment-status__actions">${button({ label: t('core.payment.try_again'), action: 'payment.pay', attributes: { 'data-fs-order': orderNumber } })}</div>`}
    ${props.showOrderLink && orderNumber && html`<a class="fs-app__btn fs-app__btn--secondary" href="${safeUrl(ctx.url(`/order/${encodeURIComponent(orderNumber)}`))}">${t('core.order.view')}</a>`}`,
  });
}
