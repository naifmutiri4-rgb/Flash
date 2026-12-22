import { convert, money, toBase, taxOf } from '../lib/money.js';
import { pick } from '../lib/i18n.js';
import { check, paging, v } from '../lib/validate.js';
import { badRequest, conflict, invalid, notFound, unprocessable } from '../lib/errors.js';
import { normalizePhone } from '../lib/phone.js';
import { displayOpts, readStore } from './store.js';
import { covers, couponProblem, findCart, priceCart } from './cart.js';
import { addEntry, addressOut, cleanAddress } from './engagement.js';
import { addEvent, cancelUnpaid, lockOrder, markPaid, reserve, reverseFulfilment } from './fulfilment.js';
import { once } from './idempotency.js';

/** Merchant-driven status changes. "paid" and "refunded" are deliberately absent: only a webhook or a refund sets them. */
export const TRANSITIONS = { pending_payment: ['cancelled'], paid: ['processing', 'shipped', 'delivered', 'completed'], processing: ['shipped', 'delivered', 'completed'], shipped: ['delivered', 'completed'], delivered: ['completed'], completed: [], cancelled: [], refunded: [] };

export function createOrdersService({ db, audit, config, vault, payments, log }) {
  const codeAad = (storeId, productId) => `code:${storeId}:${productId}`;

  async function hydrate(c, rows, o, { admin = false } = {}) {
    if (!rows.length) return [];
    const ids = rows.map((r) => r.id);
    const by = async (sql, key = 'order_id') => { const m = new Map(ids.map((id) => [id, []])); for (const r of (await c.query(sql, [ids])).rows) m.get(r[key]).push(r); return m; };
    const items = await by('SELECT * FROM order_items WHERE order_id = ANY($1) ORDER BY sort');
    const events = await by('SELECT * FROM order_events WHERE order_id = ANY($1) ORDER BY id');
    const pays = await by('SELECT * FROM payments WHERE order_id = ANY($1) ORDER BY created_at DESC');
    const codes = await by("SELECT d.*, i.order_id, i.title FROM digital_codes d JOIN order_items i ON i.store_id = d.store_id AND i.id = d.order_item_id WHERE i.order_id = ANY($1) AND d.status = 'delivered' ORDER BY d.created_at, d.id");
    const refunds = admin ? await by('SELECT * FROM refunds WHERE order_id = ANY($1) ORDER BY created_at') : null;
    const l = (x) => pick(x, o.locale, o.fallback);
    return rows.map((r) => {
      const m = (n) => money(n, r.currency);
      const paid = r.payment_status === 'paid';
      const deliverables = !paid ? [] : [
        ...codes.get(r.id).map((d) => ({ productTitle: l(d.title), kind: 'code', value: admin ? '••••' : vault.decrypt(d.code_enc, codeAad(r.store_id, d.product_id)) })),
        ...items.get(r.id).filter((i) => i.digital?.kind === 'link' && i.digital.url).map((i) => ({ productTitle: l(i.title), kind: 'link', value: i.digital.url })),
        ...items.get(r.id).filter((i) => i.slot).map((i) => ({ productTitle: l(i.title), kind: 'booking', value: i.slot.startsAt, endsAt: i.slot.endsAt })),
      ];
      const live = pays.get(r.id)[0];
      return {
        number: r.number, status: r.status, kind: r.kind, createdAt: r.created_at, expiresAt: r.expires_at, currency: r.currency,
        items: items.get(r.id).map((i) => ({ id: i.id, productId: i.product_id, variantId: i.variant_id, slug: i.slug, title: l(i.title), type: i.type, image: i.image ? { ...i.image, alt: l(i.image.alt) || l(i.title) } : null, optionsLabel: l(i.options_label),
          unitPrice: m(i.unit_price), quantity: i.quantity, maxQuantity: i.quantity, lineTotal: m(i.line_total), ...(i.slot ? { booking: i.slot } : {}), fields: Object.entries(i.fields).map(([id, f]) => ({ id, label: l(f.label), value: f.value })) })),
        totals: { subtotal: m(r.subtotal), discount: m(r.discount), shipping: m(r.shipping), tax: m(r.tax), total: m(r.total) }, taxIncluded: r.tax_included, taxRateBps: r.tax_rate_bps,
        walletApplied: m(r.wallet_applied), amountDue: m(r.payment_status === 'pending' || r.payment_status === 'failed' ? r.total - r.wallet_applied : 0),
        coupon: r.coupon, contact: r.contact, address: r.address, shipping: r.shipping_method ? { id: r.shipping_method.id, name: l(r.shipping_method.name), estimate: r.shipping_method.estimate, price: m(r.shipping) } : null,
        payment: { id: live?.id ?? null, status: r.payment_status, method: r.payment_method },
        timeline: events.get(r.id).map((e) => ({ status: e.status, at: e.at, note: e.note })), deliverables, trackingNumber: r.tracking_number, trackingUrl: r.tracking_url,
        ...(admin ? { id: r.id, customerId: r.customer_id, nextStatuses: TRANSITIONS[r.status], refunds: refunds.get(r.id).map((x) => ({ id: x.id, amount: m(x.amount), destination: x.destination, status: x.status, reason: x.reason, lastError: x.last_error, createdAt: x.created_at })) } : {}),
      };
    });
  }
  const scoped = (storeId, opts, fn, x) => db.withStore(storeId, async (c) => { const store = await readStore(c, storeId); return fn(c, displayOpts(store, opts), store); }, x);
  const nextNumber = async (c) => String((await c.query('UPDATE store_counters SET order_seq = order_seq + 1 RETURNING order_seq')).rows[0].order_seq);
  const contactShape = { name: v.str({ min: 1, max: 120 }), phone: v.str({ min: 5, max: 32 }), email: v.opt(v.nullable(v.str({ max: 200, lower: true, re: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ })), '') };

  async function settle(c, order, store, storeId, o) {
    if (order.total - order.wallet_applied === 0) await markPaid(c, order, store);
    return (await hydrate(c, (await c.query('SELECT * FROM orders WHERE id = $1', [order.id])).rows, o))[0];
  }

  return {
    hydrate,
    list: (storeId, customerId, query = {}, opts = query) => scoped(storeId, opts, async (c, o) => {
      const { page, pageSize, offset } = paging(query, { size: 20 });
      const total = (await c.query('SELECT count(*) AS n FROM orders WHERE customer_id = $1', [customerId])).rows[0].n;
      const { rows } = await c.query(`SELECT * FROM orders WHERE customer_id = $1 ORDER BY created_at DESC, number DESC LIMIT ${pageSize} OFFSET ${offset}`, [customerId]);
      return { items: await hydrate(c, rows, o), page, pageSize, total };
    }),
    get: (storeId, customerId, number, opts) => scoped(storeId, opts, async (c, o) => (await hydrate(c, (await c.query('SELECT * FROM orders WHERE number = $1 AND customer_id = $2', [String(number), customerId])).rows, o))[0] || null),

    async create(storeId, session, key, body, opts) {
      const b = check({ contact: v.obj(contactShape), addressId: v.opt(v.nullable(v.uuid())), address: v.opt(v.nullable(v.record())), shippingMethodId: v.opt(v.nullable(v.uuid())), paymentMethod: v.opt(v.nullable(v.str({ max: 40 })), ''), useWallet: v.opt(v.bool(), false) }, body);
      const customerId = session.customerId;
      return scoped(storeId, opts, async (c, o, store) => {
        const phone = normalizePhone(b.contact.phone, store.country);
        if (!phone) throw invalid({ 'contact.phone': 'Enter a valid mobile number.' });
        const contact = { name: b.contact.name, phone, email: b.contact.email || '' };
        return once(c, storeId, `order:${customerId}`, key, body, async () => {
          const cart = await findCart(c, session, { lock: true });
          let address = null;
          if (b.addressId) {
            const { rows: [a] } = await c.query('SELECT * FROM addresses WHERE id = $1 AND customer_id = $2', [b.addressId, customerId]);
            if (!a) throw notFound('Address not found.');
            address = addressOut(a);
          } else if (b.address) address = cleanAddress(b.address, store.country);
          const p = await priceCart(c, store, cart, o, { customerId, destination: address, shippingMethodId: b.shippingMethodId ?? undefined });
          if (!p.lines.length) throw conflict('CART_EMPTY', 'Your cart is empty.');
          const bad = p.lines.filter((x) => !x.ok);
          if (bad.length) throw conflict('CART_CHANGED', 'Some items are no longer available in the requested quantity.', { fields: Object.fromEntries(bad.map((x) => [x.row.id, `max ${x.max}`])) });
          if (p.couponIssue) throw unprocessable(p.couponIssue, 'The coupon can no longer be used with this cart.');
          let method = null;
          if (p.requiresShipping) {
            if (!address) throw invalid({ address: 'A delivery address is required.' });
            const wanted = b.shippingMethodId ?? cart.shipping_method_id;
            if (!wanted) throw invalid({ shippingMethodId: 'Choose a shipping method.' });
            method = (await c.query('SELECT * FROM shipping_methods WHERE id = $1 AND active', [wanted])).rows[0];
            if (!method || !covers(method, address) || !p.shippingMethod) throw unprocessable('SHIPPING_UNAVAILABLE', 'This shipping method does not serve the chosen address.');
          } else address = null;

          const { subtotal, discount, shipping, tax, total } = p.amounts;
          let walletApplied = 0;
          if (b.useWallet && total > 0) {
            if (o.currency !== o.base) throw unprocessable('WALLET_CURRENCY', `The wallet can only be used when paying in ${o.base}.`);
            const { rows: [w] } = await c.query('SELECT balance FROM wallets WHERE customer_id = $1 FOR UPDATE', [customerId]);
            walletApplied = Math.min(total, w?.balance || 0);
          }
          const due = total - walletApplied;
          let methodName = walletApplied ? 'wallet' : 'free';
          if (due > 0) {
            const allowed = await payments.methodsFor(c, store);
            if (!allowed.some((x) => x.id === b.paymentMethod)) throw badRequest('PAYMENT_METHOD_UNAVAILABLE', 'Choose one of the payment methods offered by this store.', { paymentMethod: 'unavailable' });
            methodName = b.paymentMethod;
          }
          const minutes = p.lines.some((x) => x.row.type === 'booking') ? Math.min(config.bookingTtlMin, config.orderTtlMin) : config.orderTtlMin;
          const expiresAt = new Date(Date.now() + minutes * 60000);
          const { rows: [order] } = await c.query(`INSERT INTO orders (store_id, number, customer_id, currency, fx_rate, tax_rate_bps, tax_included, subtotal, discount, shipping, tax, total, base_total, wallet_applied, coupon, contact, address, shipping_method, payment_method, expires_at)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20) RETURNING *`,
          [storeId, `T${crypto.randomUUID()}`, customerId, o.currency, String(o.rate), store.tax.rateBps, store.tax.included, subtotal, discount, shipping, tax, total, toBase(total, o.base, o.currency, o.rate), walletApplied,
            p.coupon ? p.coupon.view : null, contact, address, method ? { id: method.id, name: method.name, estimate: p.shippingMethod.estimate } : null, methodName, expiresAt]);
          for (const [i, x] of p.lines.entries()) {
            const r = x.row;
            const fields = Object.fromEntries(Object.entries(r.fields).map(([id, value]) => [id, { label: r.field_defs.find((f) => f.id === id)?.label ?? id, value }]));
            await c.query(`INSERT INTO order_items (store_id, order_id, product_id, variant_id, booking_slot_id, slug, title, type, image, options_label, sku, unit_price, quantity, line_total, fields, plan, digital, slot, sort)
              VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
            [storeId, order.id, r.product_id, r.variant_id, r.booking_slot_id, r.slug, r.title, r.type, r.url ? { url: r.url, alt: r.alt, width: r.width, height: r.height } : null, x.optionsLabel, r.sku, x.unit, r.quantity, x.unit * r.quantity, fields,
              x.plan ? { interval: x.plan.interval, intervalCount: x.plan.intervalCount } : null, r.digital, r.booking_slot_id ? { startsAt: r.starts_at, endsAt: r.ends_at } : null, i]);
          }
          await reserve(c, storeId, order.id, expiresAt);
          if (p.coupon) {
            // The row update serialises everyone using this coupon, so the per-customer count below is exact.
            const { rows: [k] } = await c.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1 AND active AND (usage_limit IS NULL OR used_count < usage_limit) RETURNING *', [p.coupon.id]);
            if (!k) throw unprocessable('COUPON_USED_UP', 'This coupon has just been used up.');
            const problem = await couponProblem(c, { ...k, used_count: k.used_count - 1 }, { subtotal, conv: (n) => convert(n, o.base, o.currency, o.rate), customerId });
            if (problem) throw unprocessable(problem, 'The coupon can no longer be used with this cart.');
            await c.query('INSERT INTO coupon_redemptions (store_id, coupon_id, order_id, customer_id) VALUES ($1,$2,$3,$4)', [storeId, k.id, order.id, customerId]);
          }
          if (walletApplied) await addEntry(c, storeId, customerId, 'wallet', -walletApplied, 'order', { orderId: order.id, dedupe: `order:${order.id}` });
          await c.query("UPDATE carts SET status = 'ordered' WHERE id = $1", [cart.id]);
          await c.query("UPDATE customers SET name = CASE WHEN name = '' THEN $2 ELSE name END, email = CASE WHEN email = '' THEN $3 ELSE email END WHERE id = $1", [customerId, contact.name, contact.email]);
          order.number = await assignNumber(c, order.id);  // last, so the per-store counter lock is held as briefly as possible
          await addEvent(c, storeId, order.id, 'pending_payment');
          return { status: 201, body: await settle(c, order, store, storeId, o) };
        });
      });
    },

    // ------------------------------------------------------------ renewal order (called by subscriptions)
    async createRenewal(c, store, sub, o, { paymentMethod }) {
      const cur = store.currencies.find((x) => x.code === sub.currency);
      if (!cur) throw conflict('CURRENCY_UNAVAILABLE', 'The store no longer sells in the currency of this subscription.');
      const tax = taxOf(sub.price, store.tax.rateBps, store.tax.included);
      const total = store.tax.included ? sub.price : sub.price + tax;
      const methods = await payments.methodsFor(c, store);
      const method = total === 0 ? 'free' : (methods.find((x) => x.id === paymentMethod) ?? methods[0])?.id;
      if (!method) throw conflict('PAYMENT_METHOD_UNAVAILABLE', 'This store has no payment method enabled.');
      const { rows: [k] } = await c.query('SELECT * FROM customers WHERE id = $1', [sub.customer_id]);
      const { rows: [order] } = await c.query(`INSERT INTO orders (store_id, number, customer_id, kind, subscription_id, currency, fx_rate, tax_rate_bps, tax_included, subtotal, tax, total, base_total, contact, payment_method, expires_at)
        VALUES ($1,$2,$3,'renewal',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14, now() + make_interval(mins => $15)) RETURNING *`,
      [store.id, `T${crypto.randomUUID()}`, sub.customer_id, sub.id, sub.currency, String(cur.rate), store.tax.rateBps, store.tax.included, sub.price, tax, total, toBase(total, store.baseCurrency, sub.currency, cur.rate), { name: k.name, phone: k.phone, email: k.email }, method, config.orderTtlMin]);
      const { rows: [p] } = await c.query('SELECT p.slug, i.url, i.alt, i.width, i.height FROM products p LEFT JOIN LATERAL (SELECT * FROM product_images x WHERE x.store_id = p.store_id AND x.product_id = p.id ORDER BY sort LIMIT 1) i ON true WHERE p.id = $1', [sub.product_id]);
      await c.query("INSERT INTO order_items (store_id, order_id, product_id, variant_id, slug, title, type, image, unit_price, quantity, line_total, plan) VALUES ($1,$2,$3,$4,$5,$6,'subscription',$7,$8,1,$8,$9)",
        [store.id, order.id, sub.product_id, sub.variant_id, p?.slug ?? '', sub.product_title, p?.url ? { url: p.url, alt: p.alt, width: p.width, height: p.height } : null, sub.price, { interval: sub.interval, intervalCount: sub.interval_count }]);
      order.number = await assignNumber(c, order.id);
      await addEvent(c, store.id, order.id, 'pending_payment', 'renewal');
      return settle(c, order, store, store.id, o);
    },

    // ------------------------------------------------------------ jobs
    expire: (storeId, id) => db.withStore(storeId, async (c) => {
      const order = await lockOrder(c, 'id', id, { skip: true });
      if (!order || order.status !== 'pending_payment' || !order.expires_at || new Date(order.expires_at) > new Date()) return false;
      return cancelUnpaid(c, order, 'expired');
    }),
    /** A hold never outlives its unpaid order: expiring the hold cancels the order that owns it. */
    expireHold: (storeId, id) => db.withStore(storeId, async (c) => {
      const { rows: [h] } = await c.query("SELECT i.order_id FROM booking_holds h JOIN order_items i ON i.store_id = h.store_id AND i.id = h.order_item_id WHERE h.id = $1 AND h.status = 'held' AND h.expires_at <= now()", [id]);
      const order = h && await lockOrder(c, 'id', h.order_id, { skip: true });
      return order ? cancelUnpaid(c, order, 'booking hold expired') : false;
    }),

    // ------------------------------------------------------------ merchant
    admin: {
      list: (storeId, query, opts) => scoped(storeId, opts, async (c, o) => {
        const { page, pageSize, offset } = paging(query, { size: 20 });
        const where = ['true'], args = [];
        const arg = (x) => { args.push(x); return `$${args.length}`; };
        if (query.status) where.push(`o.status = ANY(${arg(String(query.status).split(','))})`);
        if (query.customerId) where.push(`o.customer_id::text = ${arg(String(query.customerId))}`);
        if (query.q) { const s = arg(`%${String(query.q).slice(0, 80).replace(/[\\%_]/g, '\\$&')}%`); where.push(`(o.number LIKE ${s} OR o.contact->>'name' ILIKE ${s} OR o.contact->>'phone' LIKE ${s})`); }
        for (const [k, op] of [['from', '>='], ['to', '<']]) if (query[k] && !Number.isNaN(Date.parse(query[k]))) where.push(`o.created_at ${op} ${arg(new Date(query[k]))}`);
        const total = (await c.query(`SELECT count(*) AS n FROM orders o WHERE ${where.join(' AND ')}`, args)).rows[0].n;
        const { rows } = await c.query(`SELECT o.* FROM orders o WHERE ${where.join(' AND ')} ORDER BY o.created_at DESC, o.number DESC LIMIT ${pageSize} OFFSET ${offset}`, args);
        return { items: await hydrate(c, rows, o, { admin: true }), page, pageSize, total };
      }),
      get: (storeId, number, opts) => scoped(storeId, opts, async (c, o) => {
        const [x] = await hydrate(c, (await c.query('SELECT * FROM orders WHERE number = $1', [number])).rows, o, { admin: true });
        if (!x) throw notFound('Order not found.');
        return x;
      }),
      update: (storeId, number, body, actor, opts) => scoped(storeId, opts, async (c, o) => {
        const b = check({ status: v.opt(v.str({ max: 20 })), trackingNumber: v.opt(v.nullable(v.str({ max: 100 }))), trackingUrl: v.opt(v.nullable(v.url())), note: v.opt(v.str({ max: 500 }), '') }, body);
        const order = await lockOrder(c, 'number', number);
        if (!order) throw notFound('Order not found.');
        const change = b.status && b.status !== order.status;
        if (change && !TRANSITIONS[order.status].includes(b.status)) throw conflict('ILLEGAL_STATUS', `An order cannot move from ${order.status} to ${b.status}.`, { allowed: TRANSITIONS[order.status] });
        if (b.trackingNumber !== undefined || b.trackingUrl !== undefined) await c.query('UPDATE orders SET tracking_number = $2, tracking_url = $3 WHERE id = $1', [order.id, b.trackingNumber === undefined ? order.tracking_number : b.trackingNumber, b.trackingUrl === undefined ? order.tracking_url : b.trackingUrl]);
        if (change && b.status === 'cancelled') await cancelUnpaid(c, order, b.note);
        else if (change) { await c.query('UPDATE orders SET status = $2 WHERE id = $1', [order.id, b.status]); await addEvent(c, storeId, order.id, b.status, b.note); }
        else if (b.note) await addEvent(c, storeId, order.id, order.status, b.note);
        await audit(c, actor, 'order.update', 'order', number, { status: order.status, trackingNumber: order.tracking_number }, { status: b.status ?? order.status, trackingNumber: b.trackingNumber ?? order.tracking_number, note: b.note });
        return (await hydrate(c, (await c.query('SELECT * FROM orders WHERE id = $1', [order.id])).rows, o, { admin: true }))[0];
      }, { userId: actor.id }),
      async refund(storeId, number, body, actor, key, opts) {
        const b = check({ amount: v.opt(v.nullable(v.int({ min: 1 }))), destination: v.opt(v.oneOf(['original', 'wallet']), 'original'), restock: v.opt(v.bool(), true), reason: v.opt(v.str({ max: 500 }), '') }, body || {});
        let queued = [];
        const out = await scoped(storeId, opts, (c, o) => {
          const run = async () => {
            const order = await lockOrder(c, 'number', number);
            if (!order) throw notFound('Order not found.');
            if (order.payment_status !== 'paid') throw conflict('NOT_REFUNDABLE', 'Only a paid order can be refunded.');
            const { rows: [pay] } = await c.query("SELECT * FROM payments WHERE order_id = $1 AND status = 'paid' ORDER BY updated_at LIMIT 1 FOR UPDATE", [order.id]);
            const { rows: done } = await c.query("SELECT payment_id, amount FROM refunds WHERE order_id = $1 AND status <> 'failed'", [order.id]);
            const sum = (list) => list.reduce((n, r) => n + r.amount, 0);
            const gatewayLeft = pay ? pay.amount - pay.refunded_amount : 0;
            const walletLeft = order.wallet_applied - sum(done.filter((r) => !r.payment_id));
            const left = gatewayLeft + walletLeft;
            const amount = b.amount ?? left;
            if (amount > left) throw unprocessable('REFUND_TOO_LARGE', 'The amount is larger than what can still be refunded.', { refundable: money(left, order.currency) });
            if (b.destination === 'wallet' && order.currency !== o.base && gatewayLeft) throw unprocessable('WALLET_CURRENCY', `Only ${o.base} orders can be refunded to the wallet.`);
            const viaGateway = Math.min(amount, gatewayLeft), viaWallet = amount - viaGateway;
            const insert = async (value, destination, paymentId) => (await c.query('INSERT INTO refunds (store_id, order_id, payment_id, amount, currency, destination, reason, status, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id',
              [storeId, order.id, paymentId, value, order.currency, destination, b.reason, destination === 'wallet' ? 'succeeded' : 'pending', actor.id])).rows[0].id;
            if (viaGateway) {
              await c.query("UPDATE payments SET refunded_amount = refunded_amount + $2, status = CASE WHEN refunded_amount + $2 = amount THEN 'refunded' ELSE status END, updated_at = now() WHERE id = $1", [pay.id, viaGateway]);
              const id = await insert(viaGateway, b.destination, pay.id);
              if (b.destination === 'wallet') await addEntry(c, storeId, order.customer_id, 'wallet', viaGateway, 'refund', { orderId: order.id, dedupe: `refund:${id}` }); else queued.push(id);
            }
            if (viaWallet) { const id = await insert(viaWallet, 'wallet', null); await addEntry(c, storeId, order.customer_id, 'wallet', viaWallet, 'refund', { orderId: order.id, dedupe: `refund:${id}` }); }
            if (amount === left) {
              await c.query("UPDATE orders SET status = 'refunded', payment_status = 'refunded' WHERE id = $1", [order.id]);
              await reverseFulfilment(c, order, { restock: b.restock && ['paid', 'processing'].includes(order.status) });
              await addEvent(c, storeId, order.id, 'refunded', b.reason);
            } else await addEvent(c, storeId, order.id, order.status, `partial refund ${amount} ${order.currency}`);
            await audit(c, actor, 'order.refund', 'order', number, { status: order.status }, { amount, currency: order.currency, destination: b.destination, reason: b.reason });
            return { status: 200, body: { number } };
          };
          return once(c, storeId, `refund:${number}`, key, body, run);
        }, { userId: actor.id });
        for (const id of queued) await payments.processRefund(storeId, id).catch((e) => log.error('refund attempt failed', { reason: e.message }));
        return this.get(storeId, out.body.number, opts);
      },
    },
  };

  async function assignNumber(c, orderId) {
    const number = await nextNumber(c);
    await c.query('UPDATE orders SET number = $2 WHERE id = $1', [orderId, number]);
    return number;
  }
}
