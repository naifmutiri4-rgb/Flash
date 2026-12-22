import { html, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { view, resolveState } from '../shared/state.js';
import { ORDER_STATUSES, dateTime } from './order-parts.js';

const SHIPPED_PATH = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered'];
const DIGITAL_PATH = ['pending_payment', 'paid', 'completed'];

/** Recorded history followed by the steps still ahead. */
export function trackingSteps(order) {
  const past = (order.timeline ?? []).map((entry) => ({ ...entry, done: true }));
  if (!past.length) past.push({ status: order.status, at: order.createdAt, done: true });
  const closed = ['cancelled', 'refunded', 'completed', 'delivered'].includes(order.status);
  const path = order.shipping || order.address ? SHIPPED_PATH : DIGITAL_PATH;
  const at = path.indexOf(order.status);
  const next = closed ? [] : at === -1 ? path.slice(-1) : path.slice(at + 1);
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
      const last = steps.filter((s) => s.done).length - 1;
      return html`<h2 class="fs-app__card-title">${t('core.order.tracking')}</h2>
    ${order.trackingNumber && html`<div class="fs-order-tracking__parcel">${icon('truck')}<p>${t('core.order.tracking_number')} <bdi dir="ltr" class="fs-order-tracking__number">${order.trackingNumber}</bdi></p>
      <button type="button" class="fs-app__icon-btn" data-fs-action="copy" data-fs-value="${order.trackingNumber}" aria-label="${t('core.action.copy')}: ${order.trackingNumber}">${icon('copy', { size: 20 })}</button>
      ${order.trackingUrl && html`<a class="fs-app__btn fs-app__btn--secondary fs-app__btn--small" href="${safeUrl(order.trackingUrl)}" target="_blank" rel="noopener noreferrer"><span>${t('core.order.track')}</span></a>`}</div>`}
    <ol class="fs-order-tracking__steps">${steps.map((step, i) => html`<li class="fs-order-tracking__step" data-done="${step.done ? 'true' : 'false'}"${i === last ? html` aria-current="step"` : ''}>
      <span class="fs-order-tracking__dot">${step.done && icon('check', { size: 16 })}</span>
      <div><p class="fs-order-tracking__label">${ORDER_STATUSES.includes(step.status) ? t(`core.order.status.${step.status}`) : step.status}${!step.done && html`<span class="fs-app__sr"> (${t('core.order.upcoming')})</span>`}</p>
      ${step.at && html`<p class="fs-order-tracking__time"><time datetime="${step.at}">${dateTime(step.at, ctx)}</time></p>`}${step.note && html`<p class="fs-order-tracking__note">${step.note}</p>`}</div>
    </li>`)}</ol>`;
    },
  });
}
