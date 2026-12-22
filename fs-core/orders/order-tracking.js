import { html, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { view, resolveState } from '../shared/state.js';
import { refundOpen } from '../payment/payment-status.js';
import { ORDER_STATUSES, dateTime } from './order-parts.js';

const SHIPPED_PATH = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered'];
const COD_PATH = ['pending_payment', 'processing', 'shipped', 'delivered']; // paid on arrival
const DIGITAL_PATH = ['pending_payment', 'paid', 'completed'];

const NOTES = ['transfer_submitted', 'payment_confirmed', 'codes_delivered', 'codes_partly_delivered', 'renewal', 'refund_requested', 'refund_retried', 'expired', 'booking hold expired'];
/** Notes the server writes as codes are translated; anything else is the merchant's own text. */
function noteText(note, ctx) {
  if (NOTES.includes(note)) return ctx.t(`core.order.note.${note.replaceAll(' ', '_')}`);
  const [, amount, currency] = /^partial refund (\d+) ([A-Z]{3})$/.exec(note) ?? [];
  const refunded = currency && ctx.formatMoney({ amount: Number(amount), currency }); // '' when the number is not a safe integer
  return refunded ? ctx.t('core.order.note.partial_refund', { amount: refunded }) : note;
}

/** Recorded history followed by the steps still ahead. */
export function trackingSteps(order) {
  // A repeated status without a note says nothing new.
  const past = (order.timeline ?? []).filter((entry, i, all) => entry.note || entry.status !== all[i - 1]?.status).map((entry) => ({ ...entry, done: true }));
  if (!past.length) past.push({ status: order.status, at: order.createdAt, done: true });
  const closed = ['cancelled', 'refunded', 'completed', 'delivered'].includes(order.status);
  const path = order.payment?.method === 'cod' ? COD_PATH : order.shipping || order.address ? SHIPPED_PATH : DIGITAL_PATH;
  const at = path.indexOf(order.status);
  const next = refundOpen(order) ? ['refunded'] : closed ? [] : at === -1 ? path.slice(-1) : path.slice(at + 1);
  return [...past, ...next.map((status) => ({ status, done: false }))];
}

export function orderTracking(props = {}, ctx) {
  const { order } = props;
  const { t } = ctx;
  return view({
    block: 'fs-order-tracking', state: resolveState(props, !order), props, ctx, mods: [],
    attributes: { 'aria-label': t('core.order.tracking') }, empty: { iconName: 'truck', title: t('core.order.not_found') },
    ready: () => {
      const steps = trackingSteps(order);
      // A second entry in the same status is an event of its own, so its note becomes the title.
      const title = (step, i) => (step.note && steps[i - 1]?.status === step.status ? noteText(step.note, ctx) : null);
      const last = steps.filter((s) => s.done).length - 1;
      const label = (step, i) => {
        if (step.status === 'pending_payment' && i < last) return t('core.order.received'); // no longer awaited
        return ORDER_STATUSES.includes(step.status) ? t(`core.order.status.${step.status}`) : step.status;
      };
      return html`<h2 class="fs-app__card-title">${t('core.order.tracking')}</h2>
    ${order.trackingNumber && html`<div class="fs-order-tracking__parcel">${icon('truck')}<p>${t('core.order.tracking_number')} <bdi dir="ltr" class="fs-order-tracking__number">${order.trackingNumber}</bdi></p>
      <button type="button" class="fs-app__icon-btn" data-fs-action="copy" data-fs-value="${order.trackingNumber}" aria-label="${t('core.action.copy')}: ${order.trackingNumber}">${icon('copy', { size: 20 })}</button>
      ${order.trackingUrl && html`<a class="fs-app__btn fs-app__btn--secondary fs-app__btn--small" href="${safeUrl(order.trackingUrl)}" target="_blank" rel="noopener noreferrer"><span>${t('core.order.track')}</span></a>`}</div>`}
    <ol class="fs-order-tracking__steps">${steps.map((step, i) => html`<li class="fs-order-tracking__step" data-done="${step.done ? 'true' : 'false'}"${i === last ? html` aria-current="step"` : ''}>
      <span class="fs-order-tracking__dot">${step.done && icon('check', { size: 16 })}</span>
      <div><p class="fs-order-tracking__label">${title(step, i) ?? label(step, i)}${!step.done && html`<span class="fs-app__sr"> (${t('core.order.upcoming')})</span>`}</p>
      ${step.at && html`<p class="fs-order-tracking__time"><time datetime="${step.at}">${dateTime(step.at, ctx)}</time></p>`}${step.note && !title(step, i) && html`<p class="fs-order-tracking__note">${noteText(step.note, ctx)}</p>`}</div>
    </li>`)}</ol>`;
    },
  });
}
