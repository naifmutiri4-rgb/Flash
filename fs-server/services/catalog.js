import { convert, money, toBase } from '../lib/money.js';
import { normalizeSearch, pick } from '../lib/i18n.js';
import { paging, UUID } from '../lib/validate.js';
import { displayOpts, readStore } from './store.js';

const SORTS = {
  default: 'p.sort, p.created_at DESC', latest: 'p.created_at DESC', newest: 'p.created_at DESC',
  price_asc: 'p.price', price_desc: 'p.price DESC', rating: 'p.rating_average DESC, p.rating_count DESC', popular: 'p.sales_count DESC, p.rating_count DESC', best_selling: 'p.sales_count DESC',
  featured: 'p.featured DESC, p.sort',
};
/** Unallocated codes a variant can use; NULL when the product does not deliver codes. */
export const CODES_SQL = `CASE WHEN p.digital->>'kind' = 'code' THEN
  (SELECT count(*)::int FROM digital_codes d WHERE d.store_id = v.store_id AND d.product_id = v.product_id AND d.status = 'available' AND (d.variant_id IS NULL OR d.variant_id = v.id)) END`;
// Sellable units of a variant: tracked stock, capped by unallocated codes unless the merchant accepts orders without them.
export const STOCK_SQL = `LEAST(v.stock, CASE WHEN p.stock_policy = 'deny' THEN ${CODES_SQL} END)`;

/** What a customer may be told about a digital delivery. "instant" only when every unit is in stock right now; null when nothing is delivered digitally. */
export function deliveryOf(p, codes, quantity, o) {
  const ar = o.locale === 'ar';
  if (p.digital?.kind === 'link' || (p.digital?.kind === 'code' && codes >= quantity)) return { mode: 'instant', text: ar ? 'يصلك على صفحة الطلب فور تأكيد الدفع' : 'On your order page as soon as payment is confirmed' };
  if (p.digital?.kind !== 'code' || p.stock_policy !== 'manual') return null;
  return { mode: 'manual', text: pick(p.delivery_estimate, o.locale, o.fallback) || (ar ? 'يجهّزه المتجر بعد تأكيد الدفع، ثم يظهر على صفحة الطلب' : 'Prepared by the store after payment is confirmed, then shown on your order page') };
}

const group = (rows, key) => { const m = new Map(); for (const r of rows) { if (!m.has(r[key])) m.set(r[key], []); m.get(r[key]).push(r); } return m; };

export async function hydrateProducts(c, rows, o, { full = false } = {}) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const q = (sql) => c.query(sql, [ids]).then((r) => r.rows);
  const images = group(await q('SELECT * FROM product_images WHERE product_id = ANY($1) ORDER BY sort, id'), 'product_id');
  const variants = group(await q(`SELECT v.*, ${STOCK_SQL} AS available, ${CODES_SQL} AS codes FROM product_variants v JOIN products p ON p.store_id = v.store_id AND p.id = v.product_id WHERE v.product_id = ANY($1) AND v.active ORDER BY v.sort, v.id`), 'product_id');
  const cats = group(await q('SELECT product_id, category_id FROM product_categories WHERE product_id = ANY($1)'), 'product_id');
  const slots = group(await q(`SELECT * FROM booking_slots WHERE product_id = ANY($1) AND starts_at > now() ORDER BY starts_at LIMIT ${full ? 400 : 1000}`), 'product_id');
  const l = (x) => pick(x, o.locale, o.fallback);
  const m = (amount) => money(convert(amount, o.base, o.currency, o.rate), o.currency);
  return rows.map((p) => {
    const vs = variants.get(p.id) || [];
    const extra = vs.filter((x) => !x.is_default);
    const pool = extra.length ? extra : vs;
    const mySlots = slots.get(p.id) || [];
    const has = (x) => x.available === null || x.available > 0;
    const inStock = p.type === 'booking' ? mySlots.some((s) => s.booked < s.capacity) : pool.some(has);
    const title = l(p.title);
    const deliveries = pool.filter((x) => has(x)).map((x) => deliveryOf(p, x.codes, 1, o));
    return {
      id: p.id, slug: p.slug, type: p.type, title, description: l(p.description), price: m(p.price),
      compareAt: p.compare_at !== null && p.compare_at > p.price ? m(p.compare_at) : null,
      images: (images.get(p.id) || []).map((i) => ({ url: i.url, alt: l(i.alt) || title, width: i.width, height: i.height })),
      categoryIds: (cats.get(p.id) || []).map((x) => x.category_id),
      rating: { average: Number(p.rating_average), count: p.rating_count }, inStock,
      delivery: deliveries.find((x) => x?.mode === 'manual') ?? deliveries[0] ?? null,
      options: p.options.map((op) => ({ id: op.id, name: l(op.name), values: op.values.map((val) => ({ id: val.id, label: l(val.label), ...(val.swatch ? { swatch: val.swatch } : {}) })) })),
      variants: extra.map((x) => ({ id: x.id, optionValueIds: x.option_value_ids, price: m(x.price ?? p.price), inStock: has(x), delivery: has(x) ? deliveryOf(p, x.codes, 1, o) : null,
        ...(x.plan_interval ? { plan: { interval: x.plan_interval, intervalCount: x.plan_interval_count ?? 1 } } : {}) })),
      plan: p.plan ? { interval: p.plan.interval, intervalCount: p.plan.intervalCount, features: (p.plan.features || []).map(l), ...(p.plan.platform ? { platform: p.plan.platform } : {}) } : null,
      ...(p.type === 'booking' ? { bookingSlots: mySlots.map((s) => ({ id: s.id, startsAt: s.starts_at, endsAt: s.ends_at, remaining: s.capacity - s.booked })) } : {}),
      ...(p.fields.length ? { fields: p.fields.map((f) => ({ id: f.id, label: l(f.label), type: f.type, required: Boolean(f.required), ...(f.options ? { options: f.options.map((x) => ({ value: x.value, label: l(x.label) })) } : {}) })) } : {}),
      featured: p.featured, badge: l(p.badge) || null,
      ...(full ? { seo: { title: l(p.seo?.title) || null, description: l(p.seo?.description) || null } } : {}),
    };
  });
}

export function createCatalogService({ db }) {
  const scoped = (storeId, opts, fn) => db.withStore(storeId, async (c) => fn(c, displayOpts(await readStore(c, storeId), opts)));
  return {
    listProducts: (storeId, query = {}, opts) => scoped(storeId, opts, async (c, o) => {
      const { page, pageSize, offset } = paging(query, { size: 24 });
      const where = ["p.status = 'active'", 'p.deleted_at IS NULL'], args = [];
      const arg = (x) => { args.push(x); return `$${args.length}`; };
      if (Array.isArray(query.ids)) where.push(`p.id = ANY(${arg(query.ids.filter((x) => UUID.test(x)))})`);
      if (query.q) for (const word of normalizeSearch(String(query.q).slice(0, 100)).split(' ').slice(0, 8)) if (word) where.push(`p.search_text LIKE ${arg(`%${word.replace(/[\\%_]/g, '\\$&')}%`)}`);
      if (['physical', 'digital', 'service', 'booking', 'subscription'].includes(query.type)) where.push(`p.type = ${arg(query.type)}`);
      if (query.category) {
        const ref = String(query.category).slice(0, 200);
        where.push(`EXISTS (SELECT 1 FROM product_categories pc JOIN categories k ON k.store_id = pc.store_id AND k.id = pc.category_id
          LEFT JOIN categories kp ON kp.store_id = k.store_id AND kp.id = k.parent_id
          WHERE pc.store_id = p.store_id AND pc.product_id = p.id AND (${UUID.test(ref) ? `k.id = ${arg(ref)} OR kp.id = $${args.length}` : `k.slug = ${arg(ref)} OR kp.slug = $${args.length}`}))`);
      }
      const prices = [];
      for (const [k, op] of [['minPrice', '>='], ['maxPrice', '<=']]) {
        const n = Number(query[k]);
        if (query[k] !== undefined && query[k] !== '' && Number.isSafeInteger(n) && n >= 0) prices.push(`p.price ${op} ${arg(toBase(n, o.base, o.currency, o.rate))}`);
      }
      const sort = SORTS[String(query.sort || '').replace(/-/g, '_')];
      const order = sort || (query.featured ? SORTS.featured : SORTS.default);
      // One pass: the count of what is shown, and (when asked) the lowest and highest price before the price filter, for the slider.
      const wantsRange = Boolean(query.priceRange);
      const found = prices.join(' AND ') || 'true';
      const { rows: [sum] } = wantsRange
        ? await c.query(`SELECT count(*) FILTER (WHERE ${found}) AS n, min(p.price) AS low, max(p.price) AS high FROM products p WHERE ${where.join(' AND ')}`, args)
        : await c.query(`SELECT count(*) AS n FROM products p WHERE ${[...where, ...prices].join(' AND ')}`, args);
      const total = sum.n;
      where.push(...prices);
      const m = (amount) => money(convert(amount, o.base, o.currency, o.rate), o.currency);
      const { rows } = await c.query(`SELECT p.* FROM products p WHERE ${where.join(' AND ')} ORDER BY ${order}, p.id LIMIT ${pageSize} OFFSET ${offset}`, args);
      return { items: await hydrateProducts(c, rows, o), page, pageSize, total, ...(wantsRange ? { priceRange: sum.low === null ? null : { min: m(sum.low), max: m(sum.high) } } : {}) };
    }),
    getProduct: (storeId, slug, opts) => scoped(storeId, opts, async (c, o) => {
      const { rows } = await c.query("SELECT * FROM products WHERE slug = $1 AND status = 'active' AND deleted_at IS NULL", [String(slug)]);
      return (await hydrateProducts(c, rows, o, { full: true }))[0] || null;
    }),
    listCategories: (storeId, opts) => scoped(storeId, opts, async (c, o) => {
      const { rows } = await c.query(`SELECT k.*, (SELECT count(*) FROM product_categories pc JOIN products p ON p.store_id = pc.store_id AND p.id = pc.product_id
        WHERE pc.store_id = k.store_id AND pc.category_id = k.id AND p.status = 'active' AND p.deleted_at IS NULL) AS n FROM categories k WHERE NOT hidden ORDER BY sort, created_at`);
      return rows.map((k) => {
        const title = pick(k.title, o.locale, o.fallback);
        return { id: k.id, slug: k.slug, name: title, title, description: pick(k.description, o.locale, o.fallback), image: k.image ? { url: k.image, alt: title, width: 800, height: 800 } : null, productCount: k.n, parentId: k.parent_id };
      });
    }),
    getPage: (storeId, slug, opts) => scoped(storeId, opts, async (c, o) => {
      const { rows: [p] } = await c.query('SELECT * FROM pages WHERE slug = $1 AND published', [String(slug)]);
      const l = (x) => pick(x, o.locale, o.fallback);
      return p ? { slug: p.slug, title: l(p.title), body: l(p.body), updatedAt: p.updated_at, seo: { title: l(p.seo?.title) || null, description: l(p.seo?.description) || null } } : null;
    }),
    listPages: (storeId, opts) => scoped(storeId, opts, async (c, o) => (await c.query('SELECT slug, title, updated_at FROM pages WHERE published ORDER BY created_at')).rows
      .map((p) => ({ slug: p.slug, title: pick(p.title, o.locale, o.fallback), updatedAt: p.updated_at }))),
    listReviews: (storeId, query = {}, opts) => scoped(storeId, opts, async (c, o) => {
      const { page, pageSize, offset } = paging(query, { size: 10, max: 50 });
      const args = query.productSlug ? [String(query.productSlug)] : [];
      const where = `r.status = 'approved' AND p.status = 'active' AND p.deleted_at IS NULL${args.length ? ' AND p.slug = $1' : ''}`;
      const from = 'FROM reviews r JOIN products p ON p.store_id = r.store_id AND p.id = r.product_id';
      const total = (await c.query(`SELECT count(*) AS n ${from} WHERE ${where}`, args)).rows[0].n;
      const { rows } = await c.query(`SELECT r.*, p.slug, p.title ${from} WHERE ${where} ORDER BY r.created_at DESC, r.id LIMIT ${pageSize} OFFSET ${offset}`, args);
      return { items: rows.map((r) => ({ id: r.id, author: r.author, name: r.author, rating: r.rating, body: r.body, createdAt: r.created_at, verified: r.verified, productSlug: r.slug, productTitle: pick(r.title, o.locale, o.fallback) })), page, pageSize, total };
    }),
  };
}
