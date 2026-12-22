import { html, safeUrl } from '../shared/html.js';
import { badge } from '../shared/ui.js';
import { icon } from '../shared/icons.js';
import { formatDate } from '../shared/money.js';

export const ORDER_STATUSES = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded'];
const TONES = { pending_payment: 'warning', paid: 'success', processing: 'info', shipped: 'info', delivered: 'success', completed: 'success', cancelled: 'danger', refunded: 'neutral' };

export const statusBadge = (status, ctx) => badge(ORDER_STATUSES.includes(status) ? ctx.t(`core.order.status.${status}`) : status, TONES[status] ?? 'neutral');

export function dateTime(iso, ctx) {
  const options = { dateStyle: 'medium', timeStyle: 'short' };
  if (ctx.store?.timezone) options.timeZone = ctx.store.timezone;
  return formatDate(iso, ctx.locale, options);
}

export function deliverables(items, ctx) {
  if (!items?.length) return html``;
  const { t } = ctx;
  return html`<section class="fs-order-confirmation__deliverables fs-app__card"><h2 class="fs-app__card-title">${t('core.order.deliverables')}</h2>
  <ul class="fs-order-confirmation__delivery-list" role="list">${items.map((d) => html`<li class="fs-order-confirmation__delivery">
    <p class="fs-order-confirmation__delivery-title">${d.productTitle}</p>
    ${d.kind === 'code' && html`<div class="fs-order-confirmation__code"><code dir="ltr">${d.value}</code><button type="button" class="fs-app__icon-btn" data-fs-action="copy" data-fs-value="${d.value}" aria-label="${t('core.action.copy')}: ${d.productTitle}">${icon('copy', { size: 20 })}</button></div>`}
    ${d.kind === 'link' && html`<a class="fs-app__btn fs-app__btn--secondary" href="${safeUrl(d.value)}" target="_blank" rel="noopener noreferrer">${icon('external', { size: 20 })}<span>${t('core.order.open_link')}</span></a>`}
    ${d.kind === 'booking' && html`<p class="fs-order-confirmation__booking">${icon('clock', { size: 20 })}<span>${/^\d{4}-\d\d-\d\dT/.test(d.value) ? dateTime(d.value, ctx) : d.value}</span></p>`}
  </li>`)}</ul></section>`;
}
