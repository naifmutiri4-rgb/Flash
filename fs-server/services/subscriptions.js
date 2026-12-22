import { money } from '../lib/money.js';
import { pick } from '../lib/i18n.js';
import { conflict, notFound } from '../lib/errors.js';
import { displayOpts, readStore } from './store.js';
import { once } from './idempotency.js';
import { subscriptionEvent } from './events.js';

export function createSubscriptionsService({ db, orders }) {
  // Status is computed from the dates as well, so a late job run never shows an expired plan as active.
  const statusOf = (s) => (s.status === 'cancelled' ? 'cancelled' : new Date(s.ends_at) <= new Date() ? 'expired' : new Date(s.ends_at) - Date.now() <= 7 * 864e5 ? 'expiring' : 'active');
  const out = (s, o) => ({ id: s.id, productTitle: pick(s.product_title, o.locale, o.fallback), status: statusOf(s), startsAt: s.starts_at, endsAt: s.ends_at, price: money(s.price, s.currency), interval: s.interval, intervalCount: s.interval_count, deliverables: [], awaitingDelivery: false,
    autoRenew: s.auto_renew, canRenew: statusOf(s) !== 'cancelled' });
  const own = async (c, customerId, id) => { const { rows: [s] } = await c.query('SELECT * FROM subscriptions WHERE id = $1 AND customer_id = $2 FOR UPDATE', [id, customerId]); if (!s) throw notFound('Subscription not found.'); return s; };
  return {
    list: (storeId, customerId, opts) => db.withStore(storeId, async (c) => {
      const o = displayOpts(await readStore(c, storeId), opts);
      const { rows } = await c.query(`SELECT s.*, EXISTS (SELECT 1 FROM subscription_periods p JOIN order_items i ON i.store_id = p.store_id AND i.id = p.order_item_id WHERE p.store_id = s.store_id AND p.subscription_id = s.id AND i.codes_awaiting > 0) AS waiting
        FROM subscriptions s WHERE customer_id = $1 ORDER BY ends_at DESC LIMIT 200`, [customerId]);
      const codes = await orders.currentCodes(c, rows.map((s) => s.id));
      // An ended period shows no credentials here; the order that delivered them still does.
      return rows.map((s) => ({ ...out(s, o), awaitingDelivery: s.waiting, deliverables: new Date(s.ends_at) > new Date() ? (codes.get(s.id) ?? []).map((d) => orders.codeOut(d, o)) : [] }));
    }),
    /** Creates (or returns the still open) renewal order; the period is extended only when that order is paid. */
    renew: (storeId, session, id, key, body, opts) => db.withStore(storeId, async (c) => once(c, storeId, `renew:${session.customerId}:${id}`, key, body, async () => {
      const store = await readStore(c, storeId); const o = displayOpts(store, opts);
      const s = await own(c, session.customerId, id);
      if (s.status === 'cancelled') throw conflict('SUBSCRIPTION_CANCELLED', 'A cancelled subscription cannot be renewed. Buy the plan again.');
      const { rows } = await c.query("SELECT * FROM orders WHERE subscription_id = $1 AND kind = 'renewal' AND status = 'pending_payment'", [id]);
      const order = rows[0] ? { ...(await orders.hydrate(c, rows, o))[0], deliverables: [] } : await orders.createRenewal(c, store, s, o, { paymentMethod: body?.paymentMethod });
      return { status: rows[0] ? 200 : 201, body: { ...order, orderNumber: order.number } };
    })),
    cancel: (storeId, session, id, opts) => db.withStore(storeId, async (c) => {
      const o = displayOpts(await readStore(c, storeId), opts);
      const s = await own(c, session.customerId, id);
      if (s.status === 'expired') throw conflict('SUBSCRIPTION_EXPIRED', 'This subscription has already ended.');
      const { rows: [next] } = await c.query("UPDATE subscriptions SET status = 'cancelled', auto_renew = false, cancelled_at = coalesce(cancelled_at, now()) WHERE id = $1 RETURNING *", [id]);
      if (s.status !== 'cancelled') await subscriptionEvent(c, next, 'subscription.cancelled', next.cancelled_at);
      return out(next, o);
    }),
    refresh: (storeId, id) => db.withStore(storeId, async (c) => {
      const { rows: [s] } = await c.query("SELECT * FROM subscriptions WHERE id = $1 AND status IN ('active','expiring') FOR UPDATE SKIP LOCKED", [id]);
      const next = s && statusOf(s);
      if (!s || next === s.status) return false;
      await c.query('UPDATE subscriptions SET status = $2 WHERE id = $1', [id, next]);
      if (next !== 'active') await subscriptionEvent(c, { ...s, status: next }, `subscription.${next}`, s.ends_at);   // expiring | expired, once per period
      return true;
    }),
  };
}
