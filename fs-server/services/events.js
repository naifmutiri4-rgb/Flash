// Domain events: a transactional outbox. emit() runs inside the transaction that makes the change, so an event exists exactly when the change does.
// The builders below are the only source of event data: ids, numbers, statuses and amounts. No names, phones, addresses, notes, codes or links.
import { money } from '../lib/money.js';

/** Every type the server emits. `customer` / `merchant` = SMS text; a type without one is for webhooks only. */
export const EVENTS = {
  'order.created': { merchant: { ar: 'طلب جديد رقم {n}', en: 'new order {n}' } },
  'order.paid': { customer: { ar: 'تم استلام دفعة طلبك رقم {n}', en: 'payment received for your order {n}' }, merchant: { ar: 'تم دفع الطلب رقم {n}', en: 'order {n} has been paid' } },
  'order.shipped': { customer: { ar: 'تم شحن طلبك رقم {n}', en: 'your order {n} is on its way' } },
  'order.fulfilled': { customer: { ar: 'تم تسليم طلبك رقم {n}', en: 'your order {n} has been delivered' } },
  'order.cancelled': { customer: { ar: 'أُلغي طلبك رقم {n}', en: 'your order {n} was cancelled' }, merchant: { ar: 'أُلغي الطلب رقم {n}', en: 'order {n} was cancelled' } },
  'refund.succeeded': { customer: { ar: 'تم رد مبلغ من طلبك رقم {n}', en: 'a refund was made for your order {n}' } },
  'refund.failed': { merchant: { ar: 'تعذر رد مبلغ الطلب رقم {n}. راجعه من لوحة التحكم', en: 'the refund of order {n} failed. Check it in the dashboard' } },
  'subscription.activated': { customer: { ar: 'بدأ اشتراكك', en: 'your subscription has started' } },
  'subscription.renewed': { customer: { ar: 'تم تجديد اشتراكك', en: 'your subscription was renewed' } },
  'subscription.expiring': { customer: { ar: 'ينتهي اشتراكك خلال أيام', en: 'your subscription ends in a few days' } },
  'subscription.expired': { customer: { ar: 'انتهى اشتراكك', en: 'your subscription has ended' } },
  'subscription.cancelled': { merchant: { ar: 'ألغي اشتراك', en: 'a subscription was cancelled' } },
  'stock.low': { merchant: { ar: 'مخزون منخفض: بقي {left} من {slug}', en: 'low stock: {left} left of {slug}' } },
  'theme.published': {},
  'theme.rolled_back': {},
};
export const EVENT_TYPES = Object.keys(EVENTS);

/** `dedupe` names the fact, so the same fact can be reported twice and is recorded once. */
export async function emit(c, storeId, type, dedupe, data) {
  if (!Object.hasOwn(EVENTS, type)) throw new Error(`unknown event type ${type}`);
  await c.query('INSERT INTO events (store_id, type, dedupe, data) VALUES ($1,$2,$3,$4) ON CONFLICT (store_id, dedupe) DO NOTHING', [storeId, type, `${type}:${dedupe}`, data]);
}

const orderRef = (o) => ({ id: o.id, number: o.number, customerId: o.customer_id });
export const orderEvent = (c, order, type, { status = order.status, paymentStatus = order.payment_status } = {}) => emit(c, order.store_id, type, order.id, {
  order: { ...orderRef(order), kind: order.kind, status, paymentStatus, paymentMethod: order.payment_method, total: money(order.total, order.currency), createdAt: order.created_at } });

/** r = the refund row: { id, amount, currency, destination, retries? }. A refund succeeds once, but can fail again after each retry by hand. */
export const refundEvent = (c, order, r, status = 'succeeded') => emit(c, order.store_id, `refund.${status}`, status === 'failed' && r.retries ? `${r.id}:${r.retries}` : r.id, {
  refund: { id: r.id, amount: money(r.amount, r.currency), destination: r.destination }, order: orderRef(order) });

/** `fact` tells apart things that can happen to one subscription more than once. */
export const subscriptionEvent = (c, s, type, fact, extra = {}) => emit(c, s.store_id, type, `${s.id}:${fact instanceof Date ? fact.toISOString() : fact}`, {
  subscription: { id: s.id, customerId: s.customer_id, productId: s.product_id, status: s.status, startsAt: s.starts_at, endsAt: s.ends_at }, ...extra });

/** Reported once, by the order line that takes the count from above the threshold to it or below. */
export async function stockEvent(c, storeId, item, { kind, left, taken }) {
  const { rows: [s] } = await c.query('SELECT low_stock_threshold AS n FROM automation_settings');
  const threshold = s?.n ?? 5;
  if (left > threshold || left + taken <= threshold) return;
  await emit(c, storeId, 'stock.low', `${kind}:${item.id}`, { product: { id: item.product_id, variantId: item.variant_id, slug: item.slug }, kind, left, threshold });
}
export const themeEvent = (c, p, type, fact) => emit(c, p.store_id, type, fact, { publication: { id: p.id, themeId: p.theme_id, version: p.version, scheduled: p.scheduled } });
