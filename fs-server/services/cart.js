import { convert, money, percentOf, taxOf } from '../lib/money.js';
import { pick } from '../lib/i18n.js';
import { check, v } from '../lib/validate.js';
import { badRequest, conflict, invalid, notFound, unprocessable } from '../lib/errors.js';
import { canonicalJson, sha256hex } from '../lib/crypto.js';
import { displayOpts, readStore } from './store.js';
import { CODES_SQL, deliveryOf, STOCK_SQL } from './catalog.js';

const MAX_LINES = 50, MAX_QTY = 99;

export async function findCart(c, session, { lock = false } = {}) {
  if (!session) return null;
  const by = session.customerId ? 'customer_id = $1' : 'session_id = $1 AND customer_id IS NULL';
  return (await c.query(`SELECT * FROM carts WHERE status = 'active' AND ${by}${lock ? ' FOR UPDATE' : ''}`, [session.customerId || session.id])).rows[0] || null;
}
async function ensureCart(c, storeId, session) {
  const found = await findCart(c, session, { lock: true });
  if (found) return found;
  await c.query('INSERT INTO carts (store_id, session_id, customer_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [storeId, session.customerId ? null : session.id, session.customerId || null]);
  return findCart(c, session, { lock: true });
}

/** The one place an order total is computed. `fee` is the payment method's own charge, taxed like the rest. */
export function totalsOf(store, { subtotal, discount, shipping, fee = 0 }) {
  const taxable = subtotal - discount + shipping + fee;
  const tax = taxOf(taxable, store.tax.rateBps, store.tax.included);
  return { subtotal, discount, shipping, fee, tax, total: store.tax.included ? taxable : taxable + tax };
}

/** Price, validate and total a cart from database state only. Used for display and, under locks, for order creation. */
export async function priceCart(c, store, cart, o, { customerId = null, destination = null, shippingMethodId } = {}) {
  const l = (x) => pick(x, o.locale, o.fallback);
  const conv = (n) => convert(n, o.base, o.currency, o.rate);
  const { rows } = cart ? await c.query(`SELECT i.*, p.slug, p.title, p.type, p.price AS product_price, p.options, p.plan, p.digital, p.stock_policy, p.delivery_estimate, p.status AS product_status, p.deleted_at, p.fields AS field_defs,
      v.price AS variant_price, v.option_value_ids, v.active, v.sku, v.plan_interval, v.plan_interval_count, ${STOCK_SQL} AS available, ${CODES_SQL} AS codes,
      s.starts_at, s.ends_at, s.capacity, s.booked, img.url, img.alt, img.width, img.height
    FROM cart_items i JOIN product_variants v ON v.store_id = i.store_id AND v.id = i.variant_id JOIN products p ON p.store_id = i.store_id AND p.id = i.product_id
    LEFT JOIN booking_slots s ON s.store_id = i.store_id AND s.id = i.booking_slot_id
    LEFT JOIN LATERAL (SELECT * FROM product_images pi WHERE pi.store_id = i.store_id AND pi.product_id = i.product_id ORDER BY sort, id LIMIT 1) img ON true
    WHERE i.cart_id = $1 ORDER BY i.created_at, i.id`, [cart.id]) : { rows: [] };

  const lines = rows.map((r) => {
    const unit = conv(r.variant_price ?? r.product_price);
    const live = r.product_status === 'active' && !r.deleted_at && r.active;
    const cap = r.type === 'booking' ? (r.starts_at && new Date(r.starts_at) > new Date() ? r.capacity - r.booked : 0) : r.type === 'subscription' ? 1 : MAX_QTY;
    const max = live ? Math.max(0, Math.min(MAX_QTY, cap, r.available ?? MAX_QTY)) : 0;
    const optionsLabelFor = (loc) => r.options.flatMap((op) => op.values.filter((val) => r.option_value_ids.includes(val.id)).map((val) => pick(val.label, loc, o.fallback))).join(loc === 'ar' ? '، ' : ', ');
    const title = l(r.title);
    return {
      row: r, unit, max, ok: r.quantity <= max,
      optionsLabel: Object.fromEntries(store.locales.map((loc) => [loc, optionsLabelFor(loc)])),
      plan: r.plan ? { ...r.plan, interval: r.plan_interval ?? r.plan.interval, intervalCount: r.plan_interval ? r.plan_interval_count ?? 1 : r.plan.intervalCount } : null,
      view: {
        id: r.id, productId: r.product_id, variantId: r.variant_id, slug: r.slug, title, type: r.type,
        image: r.url ? { url: r.url, alt: l(r.alt) || title, width: r.width, height: r.height } : null,
        optionsLabel: optionsLabelFor(o.locale), unitPrice: money(unit, o.currency), quantity: r.quantity, maxQuantity: max, lineTotal: money(unit * r.quantity, o.currency),
        available: r.quantity <= max, delivery: max ? deliveryOf(r, r.codes, r.quantity, o) : null, ...(r.starts_at ? { booking: { startsAt: r.starts_at, endsAt: r.ends_at } } : {}),
      },
    };
  });
  const usable = lines.filter((x) => x.ok);
  const subtotal = usable.reduce((n, x) => n + x.unit * x.row.quantity, 0);
  const requiresShipping = usable.some((x) => x.row.type === 'physical');

  let coupon = null, couponIssue = null, discount = 0, freeShipping = false;
  if (cart?.coupon_id) {
    const { rows: [k] } = await c.query('SELECT * FROM coupons WHERE id = $1', [cart.coupon_id]);
    couponIssue = await couponProblem(c, k, { subtotal, conv, customerId });
    if (!couponIssue) {
      if (k.type === 'percent') { discount = percentOf(subtotal, k.value); if (k.max_discount !== null) discount = Math.min(discount, conv(k.max_discount)); }
      if (k.type === 'fixed') discount = Math.min(subtotal, conv(k.value));
      freeShipping = k.type === 'free_shipping';
    }
    const value = k.type === 'percent' ? `${k.value / 100}%` : null;
    coupon = { id: k.id, code: k.code, type: k.type, value: k.value,
      view: { code: k.code, type: k.type, ...(k.type === 'percent' ? { percent: k.value / 100 } : k.type === 'fixed' ? { amount: money(conv(k.value), o.currency) } : {}),
        label: value ? (o.locale === 'ar' ? `خصم ${value}` : `${value} off`) : k.type === 'fixed' ? (o.locale === 'ar' ? 'خصم ثابت' : 'Fixed discount') : (o.locale === 'ar' ? 'شحن مجاني' : 'Free shipping') } };
  }

  const dest = destination || (requiresShipping ? await destinationOf(c, store, cart, customerId) : {});
  const methodId = shippingMethodId === undefined ? cart?.shipping_method_id : shippingMethodId;
  let shippingMethod = null, shipping = 0;
  if (requiresShipping && methodId) {
    const { rows: [m] } = await c.query('SELECT * FROM shipping_methods WHERE id = $1 AND active', [methodId]);
    if (m && covers(m, dest)) { shippingMethod = methodOut(m, o, { net: subtotal - discount, freeShipping }); shipping = shippingMethod.price.amount; }
  }
  const { tax, total } = totalsOf(store, { subtotal, discount, shipping });
  const amt = (n) => money(n, o.currency);
  return {
    lines, coupon, couponIssue, shippingMethod, requiresShipping, destination: dest, physicalOnly: usable.length > 0 && usable.every((x) => x.row.type === 'physical'), amounts: { subtotal, discount, shipping, tax, total },
    view: {
      id: cart?.id ?? null, currency: o.currency, items: lines.map((x) => x.view), coupon: coupon && !couponIssue ? coupon.view : null, ...(couponIssue ? { couponIssue: { code: coupon.code, reason: couponIssue } } : {}),
      requiresShipping, shippingMethod, shippingCountry: cart?.country ?? null, shippingCity: cart?.city ?? null,
      totals: { subtotal: amt(subtotal), discount: amt(discount), shipping: amt(shipping), tax: amt(tax), total: amt(total) }, taxIncluded: store.tax.included, taxRateBps: store.tax.rateBps,
      itemCount: usable.reduce((n, x) => n + x.row.quantity, 0),
    },
  };
}

export async function couponProblem(c, k, { subtotal, conv, customerId }) {
  const now = new Date();
  if (!k || !k.active) return 'COUPON_INVALID';
  if (k.starts_at && new Date(k.starts_at) > now) return 'COUPON_NOT_STARTED';
  if (k.ends_at && new Date(k.ends_at) <= now) return 'COUPON_EXPIRED';
  if (k.usage_limit !== null && k.used_count >= k.usage_limit) return 'COUPON_USED_UP';
  if (subtotal < conv(k.min_subtotal)) return 'COUPON_MIN_SUBTOTAL';
  if (k.per_customer_limit !== null && customerId) {
    const n = (await c.query("SELECT count(*) AS n FROM coupon_redemptions WHERE coupon_id = $1 AND customer_id = $2 AND status = 'used'", [k.id, customerId])).rows[0].n;
    if (n >= k.per_customer_limit) return 'COUPON_CUSTOMER_LIMIT';
  }
  return null;
}
const fold = (s) => String(s || '').trim().toLowerCase();
export function covers(m, { country, city } = {}) {
  if (m.countries.length && country && !m.countries.some((x) => fold(x) === fold(country))) return false;
  return !(m.cities.length && city && !m.cities.some((x) => fold(x) === fold(city)));
}
/** Delivery time in words. One bound, or two equal ones, reads as a single number; Arabic follows its number forms (1, 2, 3-10, 11+). */
export function deliveryEstimate(min, max, locale) {
  let a = min ?? max, b = max ?? min;
  if (a === null || a === undefined) return null;
  if (a > b) [a, b] = [b, a];
  const ar = locale === 'ar', noun = (n) => (n % 100 >= 3 && n % 100 <= 10 ? 'أيام' : 'يوم');
  if (b === 0) return ar ? 'في اليوم نفسه' : 'Same day';
  if (a === b || a === 0) return ar ? (b === 1 ? 'خلال يوم عمل واحد' : b === 2 ? 'خلال يومي عمل' : `خلال ${b} ${noun(b)} عمل`) : `${a === b ? '' : 'Up to '}${b} working day${b === 1 ? '' : 's'}`;
  if (ar && b === 2) return 'خلال يوم أو يومي عمل';
  return ar ? `من ${a} إلى ${b} ${noun(b)} عمل` : `${a} to ${b} working days`;
}
/** Where the cart is going when nobody said so: what the cart already knows, the customer's default address, then the store's own country. */
async function destinationOf(c, store, cart, customerId) {
  if (cart?.country) return { country: cart.country, city: cart.city };
  const { rows: [a] } = customerId ? await c.query('SELECT country, city FROM addresses WHERE customer_id = $1 AND is_default', [customerId]) : { rows: [] };
  return a ?? { country: store.country, city: null };
}
export function methodOut(m, o, { net = 0, freeShipping = false } = {}) {
  const conv = (n) => convert(n, o.base, o.currency, o.rate);
  const free = freeShipping || (m.free_over !== null && net >= conv(m.free_over));
  return { id: m.id, name: pick(m.name, o.locale, o.fallback), description: pick(m.description, o.locale, o.fallback) || null, estimate: deliveryEstimate(m.min_days, m.max_days, o.locale),
    price: money(free ? 0 : conv(m.price), o.currency), freeOver: m.free_over === null ? null : money(conv(m.free_over), o.currency) };
}

/** Answers to merchant-defined product fields: known ids only, plain text, length capped. */
function cleanFields(defs, input = {}) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) throw invalid({ fields: 'must be an object' });
  const out = {}, errors = {};
  for (const f of defs) {
    const raw = input[f.id]; const s = raw === undefined || raw === null ? '' : String(raw).trim();
    if (!s) { if (f.required) errors[`fields.${f.id}`] = 'required'; continue; }
    if (s.length > (f.type === 'textarea' ? 2000 : 300)) errors[`fields.${f.id}`] = 'too long';
    else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) errors[`fields.${f.id}`] = 'invalid email';
    else if (f.type === 'select' && !(f.options || []).some((x) => x.value === s)) errors[`fields.${f.id}`] = 'invalid option';
    else out[f.id] = s;
  }
  if (Object.keys(errors).length) throw invalid(errors);
  return out;
}

export function createCartService({ db, payments }) {
  const mutate = (storeId, session, opts, fn) => db.withStore(storeId, async (c) => {
    const store = await readStore(c, storeId);
    const cart = await ensureCart(c, storeId, session);
    await fn(c, cart, store);
    await c.query('UPDATE carts SET updated_at = now() WHERE id = $1', [cart.id]);
    return (await priceCart(c, store, await findCart(c, session), displayOpts(store, opts), { customerId: session.customerId })).view;
  });
  return {
    get: (storeId, session, opts) => db.withStore(storeId, async (c) => {
      const store = await readStore(c, storeId);
      return (await priceCart(c, store, await findCart(c, session), displayOpts(store, opts), { customerId: session?.customerId })).view;
    }),

    addItem(storeId, session, body, opts) {
      const b = check({ productId: v.uuid(), variantId: v.opt(v.nullable(v.uuid())), quantity: v.opt(v.int({ min: 1, max: MAX_QTY }), 1), bookingSlotId: v.opt(v.nullable(v.uuid())), fields: v.opt(v.record({ maxLen: 2500 }), {}) }, body);
      return mutate(storeId, session, opts, async (c, cart) => {
        const { rows: [p] } = await c.query("SELECT * FROM products WHERE id = $1 AND status = 'active' AND deleted_at IS NULL", [b.productId]);
        if (!p) throw notFound('Product not found.');
        const { rows: vs } = await c.query(`SELECT v.*, ${STOCK_SQL} AS available FROM product_variants v JOIN products p ON p.store_id = v.store_id AND p.id = v.product_id WHERE v.product_id = $1 AND v.active`, [p.id]);
        const choices = vs.filter((x) => !x.is_default);
        const variant = b.variantId ? vs.find((x) => x.id === b.variantId && (!x.is_default || !choices.length)) : choices.length ? null : vs[0];
        if (!variant) throw badRequest('VARIANT_REQUIRED', 'Choose the product options first.', { variantId: 'required' });
        let slot = null;
        if (p.type === 'booking') {
          if (!b.bookingSlotId) throw badRequest('SLOT_REQUIRED', 'Choose a time first.', { bookingSlotId: 'required' });
          slot = (await c.query('SELECT * FROM booking_slots WHERE id = $1 AND product_id = $2 AND starts_at > now()', [b.bookingSlotId, p.id])).rows[0];
          if (!slot) throw notFound('This time is no longer available.');
        }
        const fields = cleanFields(p.fields, b.fields);
        const key = sha256hex(canonicalJson([variant.id, slot?.id ?? null, fields]));
        const { rows: [prev] } = await c.query('SELECT id, quantity FROM cart_items WHERE cart_id = $1 AND line_key = $2', [cart.id, key]);
        const wanted = (prev?.quantity || 0) + b.quantity;
        const max = Math.min(MAX_QTY, p.type === 'subscription' ? 1 : MAX_QTY, slot ? slot.capacity - slot.booked : MAX_QTY, variant.available ?? MAX_QTY);
        if (max <= 0) throw conflict('OUT_OF_STOCK', 'This item is out of stock.', { maxQuantity: 0 });
        if (wanted > max) { if (p.type === 'subscription' && prev) return; throw conflict('QUANTITY_UNAVAILABLE', `Only ${max} available.`, { maxQuantity: max }); }
        if (prev) await c.query('UPDATE cart_items SET quantity = $2 WHERE id = $1', [prev.id, wanted]);
        else {
          if ((await c.query('SELECT count(*) AS n FROM cart_items WHERE cart_id = $1', [cart.id])).rows[0].n >= MAX_LINES) throw unprocessable('CART_FULL', `A cart holds at most ${MAX_LINES} different items.`);
          await c.query('INSERT INTO cart_items (store_id, cart_id, product_id, variant_id, booking_slot_id, quantity, fields, line_key) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [storeId, cart.id, p.id, variant.id, slot?.id ?? null, wanted, fields, key]);
        }
      });
    },
    updateItem(storeId, session, itemId, body, opts) {
      const { quantity } = check({ quantity: v.int({ min: 0, max: MAX_QTY }) }, body);
      return mutate(storeId, session, opts, async (c, cart, store) => {
        const priced = await priceCart(c, store, cart, displayOpts(store, opts));
        const line = priced.lines.find((x) => x.row.id === itemId);
        if (!line) throw notFound('Item not found.');
        if (quantity === 0) return c.query('DELETE FROM cart_items WHERE id = $1 AND cart_id = $2', [itemId, cart.id]);
        if (quantity > line.max) throw conflict('QUANTITY_UNAVAILABLE', `Only ${line.max} available.`, { maxQuantity: line.max });
        return c.query('UPDATE cart_items SET quantity = $3 WHERE id = $1 AND cart_id = $2', [itemId, cart.id, quantity]);
      });
    },
    removeItem: (storeId, session, itemId, opts) => mutate(storeId, session, opts, async (c, cart) => {
      if (!(await c.query('DELETE FROM cart_items WHERE id = $1 AND cart_id = $2', [itemId, cart.id])).rowCount) throw notFound('Item not found.');
    }),
    applyCoupon(storeId, session, body, opts) {
      const { code } = check({ code: v.str({ min: 1, max: 40 }) }, body);
      return mutate(storeId, session, opts, async (c, cart, store) => {
        const { rows: [k] } = await c.query('SELECT * FROM coupons WHERE code = $1', [code.toUpperCase()]);
        const o = displayOpts(store, opts);
        const { amounts } = await priceCart(c, store, { ...cart, coupon_id: null }, o);
        const problem = await couponProblem(c, k, { subtotal: amounts.subtotal, conv: (n) => convert(n, o.base, o.currency, o.rate), customerId: session.customerId });
        if (problem) throw unprocessable(problem, 'This coupon cannot be used with this cart.');
        await c.query('UPDATE carts SET coupon_id = $2 WHERE id = $1', [cart.id, k.id]);
      });
    },
    removeCoupon: (storeId, session, opts) => mutate(storeId, session, opts, (c, cart) => c.query('UPDATE carts SET coupon_id = NULL WHERE id = $1', [cart.id])),
    async setCurrency(storeId, session, body, opts) {
      const { currency } = check({ currency: v.str({ min: 3, max: 3 }) }, body);
      return db.withStore(storeId, async (c) => {
        const store = await readStore(c, storeId);
        const code = currency.toUpperCase();
        if (!store.currencies.some((x) => x.code === code)) throw invalid({ currency: 'not offered by this store' });
        await c.query('UPDATE sessions SET currency = $2 WHERE id = $1', [session.id, code]);
        session.currency = code;
        return (await priceCart(c, store, await findCart(c, session), displayOpts(store, { ...opts, currency: code }), { customerId: session.customerId })).view;
      });
    },
    setShipping(storeId, session, body, opts) {
      const b = check({ methodId: v.nullable(v.uuid()), country: v.opt(v.str({ max: 2 }), ''), city: v.opt(v.str({ max: 100 }), '') }, body);
      return mutate(storeId, session, opts, async (c, cart) => {
        if (b.methodId) {
          const { rows: [m] } = await c.query('SELECT * FROM shipping_methods WHERE id = $1 AND active', [b.methodId]);
          if (!m) throw notFound('Shipping method not found.');
          if (!covers(m, b)) throw unprocessable('SHIPPING_UNAVAILABLE', 'This shipping method does not serve the chosen address.');
        }
        await c.query('UPDATE carts SET shipping_method_id = $2, country = $3, city = $4 WHERE id = $1', [cart.id, b.methodId, b.country.toUpperCase() || null, b.city || null]);
      });
    },
    /** Methods for this cart and destination, each with its fee and the total the server would charge. `available: false` carries a reason. */
    paymentMethods: (storeId, session, opts = {}) => db.withStore(storeId, async (c) => {
      const store = await readStore(c, storeId); const o = displayOpts(store, opts);
      const p = await priceCart(c, store, await findCart(c, session), o, { customerId: session?.customerId, destination: opts?.country ? { country: opts.country, city: opts.city } : null });
      return (await payments.methodsFor(c, store, { o, all: true, physicalOnly: p.physicalOnly, destination: p.destination }))
        .map((m) => ({ ...m, total: money(totalsOf(store, { ...p.amounts, fee: m.fee?.amount ?? 0 }).total, o.currency) }));
    }),
    shippingMethods: (storeId, session, opts = {}) => db.withStore(storeId, async (c) => {
      const store = await readStore(c, storeId); const o = displayOpts(store, opts);
      const cart = await findCart(c, session);
      const p = await priceCart(c, store, cart, o, { customerId: session?.customerId });
      const dest = opts?.country ? { country: opts.country, city: opts.city } : { ...await destinationOf(c, store, cart, session?.customerId), ...(opts?.city ? { city: opts.city } : {}) };
      const { rows } = await c.query('SELECT * FROM shipping_methods WHERE active ORDER BY sort, price');
      return rows.filter((m) => covers(m, dest)).map((m) => methodOut(m, o, { net: p.amounts.subtotal - p.amounts.discount, freeShipping: p.coupon?.type === 'free_shipping' && !p.couponIssue }));
    }),
  };
}

/** After login: move guest lines into the customer's cart, capping at availability; keep the guest coupon when the customer has none. */
export async function mergeGuestCart(c, storeId, sessionId, customerId) {
  const guest = await findCart(c, { id: sessionId }, { lock: true });
  if (!guest) return;
  const mine = await ensureCart(c, storeId, { customerId });
  const { rows } = await c.query(`SELECT i.*, p.type, ${STOCK_SQL} AS available, s.capacity - s.booked AS seats FROM cart_items i JOIN product_variants v ON v.store_id = i.store_id AND v.id = i.variant_id
    JOIN products p ON p.store_id = i.store_id AND p.id = i.product_id LEFT JOIN booking_slots s ON s.store_id = i.store_id AND s.id = i.booking_slot_id WHERE i.cart_id = $1`, [guest.id]);
  for (const r of rows) {
    const cap = Math.min(MAX_QTY, r.type === 'subscription' ? 1 : MAX_QTY, r.available ?? MAX_QTY, r.seats ?? MAX_QTY);
    if (cap <= 0) continue;
    await c.query(`INSERT INTO cart_items (store_id, cart_id, product_id, variant_id, booking_slot_id, quantity, fields, line_key) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      ON CONFLICT (store_id, cart_id, line_key) DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, $9)`, [storeId, mine.id, r.product_id, r.variant_id, r.booking_slot_id, Math.min(r.quantity, cap), r.fields, r.line_key, cap]);
  }
  await c.query('UPDATE carts SET coupon_id = coalesce(coupon_id, $2), shipping_method_id = coalesce(shipping_method_id, $3), country = coalesce(country, $4), city = coalesce(city, $5) WHERE id = $1', [mine.id, guest.coupon_id, guest.shipping_method_id, guest.country, guest.city]);
  await c.query("UPDATE carts SET status = 'merged' WHERE id = $1", [guest.id]);
}
