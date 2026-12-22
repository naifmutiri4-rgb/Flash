// State changes shared by orders, payments, subscriptions and jobs. Every function expects the order row to be locked by the caller.
// Lock order everywhere: idempotency key -> cart -> order -> payment -> wallet -> per product: code lock, variants (by id), slots, codes -> coupon -> counter.
import { addEntry } from './engagement.js';
import { exponent } from '../lib/money.js';
import { conflict } from '../lib/errors.js';
import { orderEvent, stockEvent, subscriptionEvent } from './events.js';

export const addEvent = (c, storeId, orderId, status, note = '') => c.query('INSERT INTO order_events (store_id, order_id, status, note) VALUES ($1,$2,$3,$4)', [storeId, orderId, status, note]);
export const lockOrder = async (c, by, value, { skip = false } = {}) => (await c.query(`SELECT * FROM orders WHERE ${by === 'id' ? 'id' : 'number'} = $1 FOR UPDATE${skip ? ' SKIP LOCKED' : ''}`, [value])).rows[0];
const itemsOf = async (c, orderId) => (await c.query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY product_id, variant_id, id', [orderId])).rows;
const soldOut = (item) => conflict('OUT_OF_STOCK', 'An item just sold out. Review your cart and try again.', { fields: { [item.slug]: 'out of stock' } });

/** Serialises everything that hands out or adds codes of one product, so nobody jumps the queue and no arrival is missed. */
export const lockCodes = (c, productId) => c.query("SELECT pg_advisory_xact_lock(hashtextextended('fs-codes:' || $1::text, 0))", [productId]);
/**
 * Allocate up to `want` codes to an order line, first come first served: codes that earlier paid orders are waiting for are left alone.
 * The caller holds lockCodes(product). Codes made for the variant go first, shared ones after.
 */
async function takeCodes(c, it, want, status) {
  const { rows: [n] } = await c.query(`WITH me AS (SELECT paid_at, id FROM orders WHERE id = $4),
      free AS (SELECT count(*) FILTER (WHERE variant_id = $2)::int AS own, count(*) FILTER (WHERE variant_id IS NULL)::int AS shared FROM digital_codes WHERE product_id = $1 AND status = 'available'),
      ahead AS (SELECT coalesce(sum(i.codes_awaiting) FILTER (WHERE i.variant_id = $2), 0)::int AS same, coalesce(sum(i.codes_awaiting) FILTER (WHERE i.variant_id IS DISTINCT FROM $2), 0)::int AS other
        FROM order_items i JOIN orders o ON o.store_id = i.store_id AND o.id = i.order_id, me
        WHERE i.product_id = $1 AND i.codes_awaiting > 0 AND i.id <> $3 AND o.payment_status = 'paid' AND (me.paid_at IS NULL OR (o.paid_at, o.id) < (me.paid_at, me.id)))
    SELECT * FROM free, ahead`, [it.product_id, it.variant_id, it.id, it.order_id]);
  const limit = Math.min(want, n.own + n.shared - n.same - Math.min(n.shared, n.other));
  if (limit <= 0) return 0;
  return (await c.query(`UPDATE digital_codes SET status = $5, order_item_id = $1, delivered_at = CASE WHEN $5 = 'delivered' THEN now() END WHERE id IN (
    SELECT id FROM digital_codes WHERE product_id = $2 AND status = 'available' AND (variant_id IS NULL OR variant_id = $3) ORDER BY (variant_id IS NULL), created_at, id LIMIT $4 FOR UPDATE)`, [it.id, it.product_id, it.variant_id, limit, status])).rowCount;
}
const setAwaiting = (c, it, n) => c.query('UPDATE order_items SET codes_awaiting = $2 WHERE id = $1', [it.id, n]);

/** Take stock, booking seats and codes. Conditional updates make overselling impossible regardless of concurrency. */
export async function reserve(c, storeId, orderId, expiresAt) {
  for (const it of await itemsOf(c, orderId)) {
    if (it.digital?.kind === 'code') await lockCodes(c, it.product_id);
    const { rows: [vr] } = await c.query('UPDATE product_variants SET stock = stock - $2 WHERE id = $1 AND (stock IS NULL OR stock >= $2) RETURNING stock', [it.variant_id, it.quantity]);
    if (!vr) throw soldOut(it);
    if (vr.stock !== null) await c.query('UPDATE order_items SET stock_held = $2 WHERE id = $1', [it.id, it.quantity]);
    if (vr.stock !== null) await stockEvent(c, storeId, it, { kind: 'stock', left: vr.stock, taken: it.quantity });
    if (it.booking_slot_id) {
      if (!(await c.query('UPDATE booking_slots SET booked = booked + $2 WHERE id = $1 AND booked + $2 <= capacity AND starts_at > now()', [it.booking_slot_id, it.quantity])).rowCount) throw soldOut(it);
      await c.query('INSERT INTO booking_holds (store_id, slot_id, order_item_id, quantity, expires_at) VALUES ($1,$2,$3,$4,$5)', [storeId, it.booking_slot_id, it.id, it.quantity, expiresAt]);
    }
    if (it.digital?.kind === 'code') {
      await reserveCodes(c, it);
    }
  }
}
/** Hold codes for one line. Short of codes, the product's policy decides: refuse, or accept the order and owe the rest. */
export async function reserveCodes(c, it) {
  await lockCodes(c, it.product_id);
  const taken = await takeCodes(c, it, it.quantity, 'reserved'), missing = it.quantity - taken;
  if (taken) await stockEvent(c, it.store_id, it, { kind: 'codes', taken, left: (await c.query("SELECT count(*)::int AS n FROM digital_codes WHERE product_id = $1 AND status = 'available'", [it.product_id])).rows[0].n });
  if (!missing) return;
  const { rows: [p] } = await c.query('SELECT stock_policy FROM products WHERE id = $1', [it.product_id]);
  if (p?.stock_policy !== 'manual') throw soldOut(it);
  await setAwaiting(c, it, missing);
}
async function giveBack(c, orderId, { codes }) {
  await c.query('UPDATE order_items SET codes_awaiting = 0 WHERE order_id = $1 AND codes_awaiting > 0', [orderId]);
  for (const it of await itemsOf(c, orderId)) {
    if (it.stock_held) {
      await c.query('UPDATE product_variants SET stock = stock + $2 WHERE id = $1 AND stock IS NOT NULL', [it.variant_id, it.stock_held]);
      await c.query('UPDATE order_items SET stock_held = 0 WHERE id = $1', [it.id]);
    }
    const { rows: [h] } = await c.query("UPDATE booking_holds SET status = 'released' WHERE order_item_id = $1 AND status <> 'released' RETURNING slot_id, quantity", [it.id]);
    if (h) await c.query('UPDATE booking_slots SET booked = booked - $2 WHERE id = $1', [h.slot_id, h.quantity]);
    if (codes === 'release') await c.query("UPDATE digital_codes SET status = 'available', order_item_id = NULL WHERE order_item_id = $1 AND status = 'reserved'", [it.id]);
    else await c.query("UPDATE digital_codes SET status = 'revoked' WHERE order_item_id = $1", [it.id]);   // a delivered code is burnt, never resold
  }
}

/** Cash on delivery moves on before it is paid, so "unpaid" is a matter of the payment, not of the order status. */
export const isUnpaid = (order) => ['pending', 'failed'].includes(order.payment_status) && !['cancelled', 'refunded'].includes(order.status);

/** Cancel an unpaid order and return everything it held. Idempotent through the status check. */
export async function cancelUnpaid(c, order, note) {
  if (!isUnpaid(order)) return false;
  await c.query("UPDATE orders SET status = 'cancelled', expires_at = NULL WHERE id = $1", [order.id]);
  await c.query("UPDATE payments SET status = 'failed', updated_at = now() WHERE order_id = $1 AND status = 'pending'", [order.id]);
  // Wallet before stock: the same order createOrder uses, so the two can never deadlock.
  if (order.wallet_applied) await addEntry(c, order.store_id, order.customer_id, 'wallet', order.wallet_applied, 'release', { orderId: order.id, dedupe: `release:${order.id}` });
  await giveBack(c, order.id, { codes: 'release' });
  const { rows: [r] } = await c.query("UPDATE coupon_redemptions SET status = 'released' WHERE order_id = $1 AND status = 'used' RETURNING coupon_id", [order.id]);
  if (r) await c.query('UPDATE coupons SET used_count = used_count - 1 WHERE id = $1 AND used_count > 0', [r.coupon_id]);
  await addEvent(c, order.store_id, order.id, 'cancelled', note);
  await orderEvent(c, order, 'order.cancelled', { status: 'cancelled' });
  return true;
}

const pointsFor = (order, store) => (store.loyalty?.enabled ? Math.floor(order.base_total / 10 ** exponent(store.baseCurrency)) * (store.loyalty.pointsPerUnit || 0) : 0);

/** The only place an order becomes paid. Callers: verified webhook, audited merchant confirmation, or an order with nothing left to pay. */
export async function markPaid(c, order, store, note = '') {
  const { rowCount } = await c.query("UPDATE orders SET status = CASE WHEN status = 'pending_payment' THEN 'paid' ELSE status END, payment_status = 'paid', paid_at = now(), expires_at = NULL WHERE id = $1 AND payment_status IN ('pending','failed') AND status NOT IN ('cancelled','refunded')", [order.id]);
  if (!rowCount) return false;
  const s = order.store_id;
  await addEvent(c, s, order.id, 'paid', note);
  const now = { status: order.status === 'pending_payment' ? 'paid' : order.status, paymentStatus: 'paid' };
  await orderEvent(c, order, 'order.paid', now);
  for (const it of await itemsOf(c, order.id)) {
    await c.query("UPDATE digital_codes SET status = 'delivered', delivered_at = now() WHERE order_item_id = $1 AND status = 'reserved'", [it.id]);
    if (it.codes_awaiting) { await lockCodes(c, it.product_id); await setAwaiting(c, it, it.codes_awaiting - await takeCodes(c, it, it.codes_awaiting, 'delivered')); }
    await c.query("UPDATE booking_holds SET status = 'confirmed', expires_at = NULL WHERE order_item_id = $1 AND status = 'held'", [it.id]);
    if (it.product_id) await c.query('UPDATE products SET sales_count = sales_count + $2 WHERE id = $1', [it.product_id, it.quantity]);
    if (it.type === 'subscription') await activateSubscription(c, order, it);
  }
  await addEntry(c, s, order.customer_id, 'loyalty', pointsFor(order, store), 'earned', { orderId: order.id, dedupe: `earned:${order.id}` });
  await completeDigital(c, order, now);
  return true;
}

/** An order with nothing to ship is fulfilled when its last code or link is out. Anything else is fulfilled when the merchant says so (orders.admin.update). */
async function completeDigital(c, order, now) {
  const items = await itemsOf(c, order.id);
  if (items.every((i) => !i.codes_awaiting && (i.type === 'subscription' || (i.type === 'digital' && i.digital)))) await orderEvent(c, order, 'order.fulfilled', now);
}

/** Give a paid order the codes it is waiting for. Returns how many it received. */
export async function fulfilWaiting(c, order) {
  if (order.payment_status !== 'paid') return 0;
  let sent = 0, left = 0;
  for (const it of await itemsOf(c, order.id)) {
    if (!it.codes_awaiting) continue;
    await lockCodes(c, it.product_id);
    const got = await takeCodes(c, it, it.codes_awaiting, 'delivered');
    left += it.codes_awaiting - got;
    if (!got) continue;
    sent += got;
    await setAwaiting(c, it, it.codes_awaiting - got);
    // The customer paid for a full period of use: a first period starts when the credentials arrive, not while waiting for them.
    if (it.type === 'subscription' && order.kind === 'order') {
      const { rows: [sub] } = await c.query(`UPDATE subscriptions s SET starts_at = now(), ends_at = s.ends_at + (now() - s.starts_at), status = CASE WHEN s.status = 'cancelled' THEN s.status ELSE 'active' END
      FROM subscription_periods p WHERE p.subscription_id = s.id AND p.order_item_id = $1 RETURNING s.*`, [it.id]);
      if (sub?.status === 'active') await subscriptionEvent(c, sub, 'subscription.activated', it.id, { order: { id: order.id, number: order.number } });
    }
  }
  if (sent) await addEvent(c, order.store_id, order.id, order.status, left ? 'codes_partly_delivered' : 'codes_delivered');
  if (sent && !left) await completeDigital(c, order);
  return sent;
}

const step = "make_interval(weeks => CASE WHEN $2 = 'week' THEN $3::int ELSE 0 END, months => CASE WHEN $2 = 'month' THEN $3::int ELSE 0 END, years => CASE WHEN $2 = 'year' THEN $3::int ELSE 0 END)";
/** One subscription_periods row per paid order item: the primary key makes activation and renewal happen exactly once. */
async function activateSubscription(c, order, it) {
  if ((await c.query('SELECT 1 FROM subscription_periods WHERE order_item_id = $1', [it.id])).rowCount) return;
  const { interval, intervalCount } = it.plan;
  let sub;
  if (order.kind === 'renewal') sub = (await c.query('SELECT * FROM subscriptions WHERE id = $1 FOR UPDATE', [order.subscription_id])).rows[0];
  // Renewing early adds to the remaining time; renewing after expiry starts now.
  const { rows: [t] } = await c.query(`SELECT GREATEST($1::timestamptz, now()) AS a, GREATEST($1::timestamptz, now()) + ${step} AS b`, [sub ? sub.ends_at : null, interval, intervalCount]);
  if (sub) sub = (await c.query("UPDATE subscriptions SET ends_at = $2, status = 'active', cancelled_at = NULL, starts_at = CASE WHEN ends_at < now() THEN $3 ELSE starts_at END WHERE id = $1 RETURNING *", [sub.id, t.b, t.a])).rows[0];
  else sub = (await c.query(`INSERT INTO subscriptions (store_id, customer_id, product_id, variant_id, product_title, status, interval, interval_count, price, currency, starts_at, ends_at)
      VALUES ($1,$2,$3,$4,$5,'active',$6,$7,$8,$9,$10,$11) RETURNING *`, [order.store_id, order.customer_id, it.product_id, it.variant_id, it.title, interval, intervalCount, it.unit_price, order.currency, t.a, t.b])).rows[0];
  await c.query('INSERT INTO subscription_periods (store_id, order_item_id, subscription_id, starts_at, ends_at) VALUES ($1,$2,$3,$4,$5)', [order.store_id, it.id, sub.id, t.a, t.b]);
  // Without its credentials a first period has not really started: fulfilWaiting reports it when they arrive.
  if (order.kind !== 'renewal' && (await c.query('SELECT 1 FROM order_items WHERE id = $1 AND codes_awaiting > 0', [it.id])).rowCount) return;
  await subscriptionEvent(c, sub, order.kind === 'renewal' ? 'subscription.renewed' : 'subscription.activated', it.id, { order: { id: order.id, number: order.number } });
}

/**
 * Bring a fully refunded order in line with its refunds. It is 'refunded' only when every one of them has succeeded; until then the
 * payment says refund_pending or refund_failed. Lock order here is refund -> order: nobody waits for a refund row while holding an order.
 */
export async function settleRefund(c, orderId) {
  const order = await lockOrder(c, 'id', orderId);
  if (!['refund_pending', 'refund_failed'].includes(order.payment_status)) return false;
  const { rows: [n] } = await c.query("SELECT bool_or(status = 'failed') AS failed, bool_or(status = 'pending') AS pending, (array_agg(reason ORDER BY created_at DESC))[1] AS reason FROM refunds WHERE order_id = $1", [orderId]);
  if (n.failed || n.pending) { await c.query('UPDATE orders SET payment_status = $2 WHERE id = $1', [orderId, n.failed ? 'refund_failed' : 'refund_pending']); return false; }
  await c.query("UPDATE orders SET status = 'refunded', payment_status = 'refunded' WHERE id = $1", [orderId]);
  await addEvent(c, order.store_id, orderId, 'refunded', n.reason ?? '');
  return true;
}

/** Effects of a full refund on a paid order. */
export async function reverseFulfilment(c, order, { restock }) {
  if (restock) await giveBack(c, order.id, { codes: 'revoke' });
  else {
    await c.query('UPDATE order_items SET codes_awaiting = 0 WHERE order_id = $1 AND codes_awaiting > 0', [order.id]);
    await c.query("UPDATE digital_codes SET status = 'revoked' WHERE order_item_id IN (SELECT id FROM order_items WHERE order_id = $1)", [order.id]);
  }
  // A refunded first purchase ends the subscription; a refunded renewal gives back only the period it paid for.
  if (order.kind === 'renewal') {
    await c.query(`UPDATE subscriptions s SET ends_at = s.ends_at - (p.ends_at - p.starts_at) FROM subscription_periods p JOIN order_items i ON i.store_id = p.store_id AND i.id = p.order_item_id
      WHERE p.subscription_id = s.id AND i.order_id = $1 AND s.ends_at - (p.ends_at - p.starts_at) > s.starts_at`, [order.id]);
  } else {
    const { rows } = await c.query("SELECT id FROM subscriptions WHERE status <> 'cancelled' AND id IN (SELECT p.subscription_id FROM subscription_periods p JOIN order_items i ON i.store_id = p.store_id AND i.id = p.order_item_id WHERE i.order_id = $1) ORDER BY id FOR UPDATE", [order.id]);
    const { rows: ended } = await c.query("UPDATE subscriptions SET status = 'cancelled', cancelled_at = now(), auto_renew = false WHERE id IN (SELECT p.subscription_id FROM subscription_periods p JOIN order_items i ON i.store_id = p.store_id AND i.id = p.order_item_id WHERE i.order_id = $1) RETURNING *", [order.id]);
    for (const s of ended) if (rows.some((r) => r.id === s.id)) await subscriptionEvent(c, s, 'subscription.cancelled', s.cancelled_at);
  }
  await c.query('UPDATE products p SET sales_count = GREATEST(0, p.sales_count - i.quantity) FROM order_items i WHERE i.order_id = $1 AND i.product_id = p.id', [order.id]);
  const { rows: [e] } = await c.query("SELECT amount FROM wallet_entries WHERE dedupe = $1", [`earned:${order.id}`]);
  if (e) await addEntry(c, order.store_id, order.customer_id, 'loyalty', -e.amount, 'reversed', { orderId: order.id, dedupe: `reversed:${order.id}` });
}
