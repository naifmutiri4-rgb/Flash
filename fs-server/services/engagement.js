import { money } from '../lib/money.js';
import { check, partial, v } from '../lib/validate.js';
import { conflict, forbidden, invalid, notFound } from '../lib/errors.js';
import { normalizePhone } from '../lib/phone.js';
import { once } from './idempotency.js';
import { displayOpts, readStore } from './store.js';
import { hydrateProducts } from './catalog.js';

const addressShape = { label: v.opt(v.str({ max: 60 }), ''), name: v.str({ min: 1, max: 120 }), phone: v.opt(v.str({ max: 32 }), ''), country: v.str({ min: 2, max: 2, re: /^[A-Za-z]{2}$/ }), city: v.str({ min: 1, max: 100 }),
  district: v.opt(v.str({ max: 100 }), ''), street: v.opt(v.str({ max: 200 }), ''), building: v.opt(v.str({ max: 60 }), ''), postalCode: v.opt(v.str({ max: 20 }), ''), notes: v.opt(v.str({ max: 300 }), ''), isDefault: v.opt(v.bool(), false) };
export const addressOut = (a) => ({ id: a.id, label: a.label, name: a.name, phone: a.phone, country: a.country, city: a.city, district: a.district, street: a.street, building: a.building, postalCode: a.postal_code, notes: a.notes, isDefault: a.is_default });
export function cleanAddress(body, country, { patch = false } = {}) {
  const b = check(patch ? partial(addressShape) : addressShape, body);
  if (b.country) b.country = b.country.toUpperCase();
  if (b.phone) { b.phone = normalizePhone(b.phone, b.country || country); if (!b.phone) throw invalid({ phone: 'Enter a valid phone number.' }); }
  return b;
}
export async function addEntry(c, storeId, customerId, kind, amount, reason, { orderId = null, dedupe = null } = {}) {
  if (!amount) return false;
  const { rowCount } = await c.query('INSERT INTO wallet_entries (store_id, customer_id, kind, amount, reason, order_id, dedupe) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING', [storeId, customerId, kind, amount, reason, orderId, dedupe]);
  if (!rowCount) return false;
  await c.query('INSERT INTO wallets (store_id, customer_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [storeId, customerId]);
  const col = kind === 'wallet' ? 'balance' : 'points';
  await c.query(`UPDATE wallets SET ${col} = ${col} + $2 WHERE customer_id = $1`, [customerId, amount]);
  return true;
}
const REASONS = { credit: ['إضافة رصيد', 'Credit added'], order: ['دفع طلب', 'Order payment'], refund: ['استرجاع', 'Refund'], release: ['إلغاء طلب', 'Order cancelled'], earned: ['نقاط شراء', 'Purchase points'], reversed: ['عكس نقاط', 'Points reversed'] };

export function createEngagementService({ db, audit }) {
  const scoped = (storeId, opts, fn) => db.withStore(storeId, async (c) => { const store = await readStore(c, storeId); return fn(c, displayOpts(store, opts), store); });
  const entries = async (c, customerId, kind, o) => (await c.query('SELECT e.*, r.number FROM wallet_entries e LEFT JOIN orders r ON r.store_id = e.store_id AND r.id = e.order_id WHERE e.customer_id = $1 AND e.kind = $2 ORDER BY e.id DESC LIMIT 50', [customerId, kind])).rows
    .map((e) => ({ id: String(e.id), note: [REASONS[e.reason]?.[o.locale === 'ar' ? 0 : 1] ?? e.reason, e.number].filter(Boolean).join(' · '), createdAt: e.at, value: e.amount }));
  return {
    wishlist: (storeId, customerId, opts) => scoped(storeId, opts, async (c, o) => {
      const { rows } = await c.query("SELECT p.* FROM wishlist_items w JOIN products p ON p.store_id = w.store_id AND p.id = w.product_id WHERE w.customer_id = $1 AND p.status = 'active' AND p.deleted_at IS NULL ORDER BY w.created_at DESC LIMIT 200", [customerId]);
      return hydrateProducts(c, rows, o);
    }),
    addWish: (storeId, customerId, body) => db.withStore(storeId, async (c) => {
      const { productId } = check({ productId: v.uuid() }, body);
      if (!(await c.query("SELECT 1 FROM products WHERE id = $1 AND status = 'active' AND deleted_at IS NULL", [productId])).rowCount) throw notFound('Product not found.');
      await c.query('INSERT INTO wishlist_items (store_id, customer_id, product_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [storeId, customerId, productId]);
      return { productId };
    }),
    removeWish: (storeId, customerId, productId) => db.withStore(storeId, (c) => c.query('DELETE FROM wishlist_items WHERE customer_id = $1 AND product_id = $2', [customerId, productId])),

    /** The wallet is kept in the base currency; the display conversion never affects the balance. */
    wallet: (storeId, customerId, opts) => scoped(storeId, opts, async (c, o) => {
      const { rows: [w] } = await c.query('SELECT * FROM wallets WHERE customer_id = $1', [customerId]);
      return { balance: money(w?.balance || 0, o.base), transactions: (await entries(c, customerId, 'wallet', o)).map(({ value, ...e }) => ({ ...e, amount: money(value, o.base) })) };
    }),
    loyalty: (storeId, customerId, opts) => scoped(storeId, opts, async (c, o, store) => {
      const { rows: [w] } = await c.query('SELECT * FROM wallets WHERE customer_id = $1', [customerId]);
      return { enabled: Boolean(store.loyalty.enabled), points: Number(w?.points || 0), value: null, transactions: (await entries(c, customerId, 'loyalty', o)).map(({ value, ...e }) => ({ ...e, points: value })) };
    }),
    creditWallet: (storeId, customerId, body, actor, key) => db.withStore(storeId, (c) => once(c, storeId, `wallet:${customerId}`, key, body, async () => {
      const b = check({ amount: v.int({ min: 1, max: 1e9 }), note: v.opt(v.str({ max: 200 }), '') }, body);
      if (!(await c.query('SELECT 1 FROM customers WHERE id = $1', [customerId])).rowCount) throw notFound('Customer not found.');
      await addEntry(c, storeId, customerId, 'wallet', b.amount, b.note || 'credit');
      await audit(c, actor, 'wallet.credit', 'customer', customerId, null, b);
      return { status: 200, body: { balance: (await c.query('SELECT balance FROM wallets WHERE customer_id = $1', [customerId])).rows[0].balance } };
    }), { userId: actor.id }),

    addresses: (storeId, customerId) => db.withStore(storeId, async (c) => (await c.query('SELECT * FROM addresses WHERE customer_id = $1 ORDER BY is_default DESC, created_at DESC', [customerId])).rows.map(addressOut)),
    addAddress: (storeId, customerId, body) => scoped(storeId, {}, async (c, _o, store) => {
      const a = cleanAddress(body, store.country);
      await c.query('SELECT 1 FROM customers WHERE id = $1 FOR UPDATE', [customerId]);
      const n = (await c.query('SELECT count(*) AS n FROM addresses WHERE customer_id = $1', [customerId])).rows[0].n;
      if (n >= 20) throw conflict('TOO_MANY_ADDRESSES', 'At most 20 addresses.');
      const dflt = a.isDefault || n === 0;
      if (dflt) await c.query('UPDATE addresses SET is_default = false WHERE customer_id = $1 AND is_default', [customerId]);
      return addressOut((await c.query('INSERT INTO addresses (store_id, customer_id, label, name, phone, country, city, district, street, building, postal_code, notes, is_default) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *',
        [storeId, customerId, a.label, a.name, a.phone, a.country, a.city, a.district, a.street, a.building, a.postalCode, a.notes, dflt])).rows[0]);
    }),
    updateAddress: (storeId, customerId, id, body) => scoped(storeId, {}, async (c, _o, store) => {
      const { rows: [cur] } = await c.query('SELECT * FROM addresses WHERE id = $1 AND customer_id = $2 FOR UPDATE', [id, customerId]);
      if (!cur) throw notFound('Address not found.');
      const a = { ...addressOut(cur), ...cleanAddress(body, store.country, { patch: true }) };
      if (a.isDefault && !cur.is_default) await c.query('UPDATE addresses SET is_default = false WHERE customer_id = $1 AND is_default', [customerId]);
      return addressOut((await c.query('UPDATE addresses SET label=$2, name=$3, phone=$4, country=$5, city=$6, district=$7, street=$8, building=$9, postal_code=$10, notes=$11, is_default=$12 WHERE id=$1 RETURNING *',
        [id, a.label, a.name, a.phone, a.country, a.city, a.district, a.street, a.building, a.postalCode, a.notes, a.isDefault])).rows[0]);
    }),
    removeAddress: (storeId, customerId, id) => db.withStore(storeId, async (c) => { if (!(await c.query('DELETE FROM addresses WHERE id = $1 AND customer_id = $2', [id, customerId])).rowCount) throw notFound('Address not found.'); }),

    /** Only people who paid for the product can review it; every review waits for moderation. */
    addReview: (storeId, customerId, slug, body) => db.withStore(storeId, async (c) => {
      const b = check({ rating: v.int({ min: 1, max: 5 }), body: v.opt(v.str({ max: 2000 }), '') }, body);
      const { rows: [p] } = await c.query("SELECT id FROM products WHERE slug = $1 AND status = 'active' AND deleted_at IS NULL", [slug]);
      if (!p) throw notFound('Product not found.');
      const bought = await c.query("SELECT 1 FROM order_items i JOIN orders o ON o.store_id = i.store_id AND o.id = i.order_id WHERE o.customer_id = $1 AND i.product_id = $2 AND o.payment_status = 'paid' LIMIT 1", [customerId, p.id]);
      if (!bought.rowCount) throw forbidden('NOT_A_BUYER', 'Only customers who bought this product can review it.');
      const { rows: [k] } = await c.query('SELECT name FROM customers WHERE id = $1', [customerId]);
      const { rows: [r] } = await c.query('INSERT INTO reviews (store_id, product_id, customer_id, author, rating, body, verified) VALUES ($1,$2,$3,$4,$5,$6,true) ON CONFLICT DO NOTHING RETURNING *', [storeId, p.id, customerId, k.name.split(' ')[0], b.rating, b.body]);
      if (!r) throw conflict('ALREADY_REVIEWED', 'You have already reviewed this product.');
      return { id: r.id, status: r.status, rating: r.rating, body: r.body, createdAt: r.created_at };
    }),
  };
}
export async function refreshRating(c, productId) {
  await c.query(`UPDATE products SET rating_count = r.n, rating_average = r.a FROM (SELECT count(*)::int AS n, coalesce(round(avg(rating), 2), 0) AS a FROM reviews WHERE product_id = $1 AND status = 'approved') r WHERE id = $1`, [productId]);
}
