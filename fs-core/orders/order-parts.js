import { html, safeUrl } from '../shared/html.js';
import { badge } from '../shared/ui.js';
import { icon } from '../shared/icons.js';
import { formatDate } from '../shared/money.js';
import { refundOpen } from '../payment/payment-status.js';

export const ORDER_STATUSES = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded'];
const TONES = { pending_payment: 'warning', paid: 'success', processing: 'info', shipped: 'info', delivered: 'success', completed: 'success', cancelled: 'danger', refunded: 'neutral' };

/** Order status; while a refund is open, that is what the shopper needs to know. */
export function orderBadge({ status, payment }, ctx) {
  if (refundOpen({ payment })) return badge(ctx.t(`core.payment.status.${payment.status}`), 'warning');
  return badge(ORDER_STATUSES.includes(status) ? ctx.t(`core.order.status.${status}`) : status, TONES[status] ?? 'neutral');
}

const STATES = { pending_payment: ['warn', 'clock'], processing: ['live'], shipped: ['live'], cancelled: ['off', 'close'], refunded: ['warn', 'refresh'] };

/** The same status as a look: `tone` is live (under way), warn, off or done; no icon means a pulsing dot. */
export function orderState({ status, payment }, ctx) {
  const open = refundOpen({ payment });
  const [tone, iconName] = open ? ['warn', 'refresh'] : STATES[status] ?? ['done', 'check'];
  return { tone, iconName, text: open ? ctx.t(`core.payment.status.${payment.status}`) : ORDER_STATUSES.includes(status) ? ctx.t(`core.order.status.${status}`) : status };
}

export function dateTime(iso, ctx) {
  const options = { dateStyle: 'medium', timeStyle: 'short' };
  if (ctx.store?.timezone) options.timeZone = ctx.store.timezone;
  return formatDate(iso, ctx.locale, options);
}

const MASK = '••••••••';
const ARABIC = /\p{Script=Arabic}/u; // monospace fonts break its joined letters

/** Value with a copy button; a secret stays masked until the shopper asks to see it. `plain` is for names, which are not codes. */
function codeRow({ value, shown = value, secret, name, plain = ARABIC.test(shown) }, ctx) {
  const tool = (action, iconName, label, extra) => html`<button type="button" class="fs-app__icon-btn" data-fs-action="${action}" data-fs-value="${value}"${extra} aria-label="${label}: ${name}">${icon(iconName, { size: 20 })}</button>`;
  return html`<div class="fs-order-confirmation__code">${plain && !secret ? html`<span class="fs-order-confirmation__code-text" dir="auto">${shown}</span>` : html`<code dir="auto">${secret ? MASK : shown}</code>`}${secret && tool('secret.toggle', 'eye', ctx.t('core.action.show'), html` data-fs-mask="${MASK}" aria-pressed="false"`)}${tool('copy', 'copy', ctx.t('core.action.copy'))}</div>`;
}
/** The same with a visible label. `context` completes the buttons' accessible names. */
export const copyRow = ({ label, context, ...row }, ctx) => html`<div class="fs-app__field"><p class="fs-app__label">${label}</p>${codeRow({ ...row, name: context ? `${label}, ${context}` : label }, ctx)}</div>`;

/** Codes, links and bookings the shopper received. */
export function deliverableList(items, ctx, { under } = {}) { // `under`: a heading above that already names the product
  return html`<ul class="fs-order-confirmation__delivery-list" role="list">${items.map((d) => html`<li class="fs-order-confirmation__delivery">
    ${d.productTitle !== under && html`<p class="fs-order-confirmation__delivery-title">${d.productTitle}</p>`}
    ${d.kind === 'code' && (d.fields?.length ? d.fields.map((f) => copyRow({ ...f, context: d.productTitle }, ctx)) : codeRow({ value: d.value, name: d.productTitle }, ctx))}
    ${d.kind === 'link' && html`<a class="fs-app__btn fs-app__btn--secondary" href="${safeUrl(d.value)}" target="_blank" rel="noopener noreferrer">${icon('external', { size: 20 })}<span>${ctx.t('core.order.open_link')}</span></a>`}
    ${d.kind === 'booking' && html`<p class="fs-order-confirmation__booking">${icon('clock', { size: 20 })}<span>${/^\d{4}-\d\d-\d\dT/.test(d.value) ? dateTime(d.value, ctx) : d.value}</span></p>`}
  </li>`)}</ul>`;
}

export function deliverables(order, ctx) {
  const items = order.deliverables ?? [];
  const waiting = order.fulfilment === 'awaiting_stock';
  if (!items.length && !waiting) return html``;
  return html`<section class="fs-order-confirmation__deliverables fs-app__card"><h2 class="fs-app__card-title">${ctx.t('core.order.deliverables')}</h2>
  ${waiting && html`<p class="fs-order-confirmation__booking">${icon('clock', { size: 20 })}<span>${ctx.t(items.length ? 'core.order.awaiting_part' : 'core.order.awaiting_all')}</span></p>`}
  ${items.length > 0 && deliverableList(items, ctx)}</section>`;
}
