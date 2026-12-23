import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { check, paging, partial, SLUG, UUID, v } from '../lib/validate.js';
import { ApiError, conflict, invalid, notFound } from '../lib/errors.js';
import { normalizeSearch, pick } from '../lib/i18n.js';
import { cleanHtml } from '../lib/sanitize.js';
import { canonicalJson, sha256hex } from '../lib/crypto.js';
import { lockCodes } from './fulfilment.js';
import { loadGuards } from '../lib/guards.js';
import { refreshRating } from './engagement.js';
import { CODES_SQL } from './catalog.js';

const MAX_PRICE = 1e12;
const slug = v.str({ min: 1, max: 100, re: SLUG, lower: true });
const id = v.str({ min: 1, max: 64, re: /^[A-Za-z0-9_-]+$/ });
const price = v.int({ min: 0, max: MAX_PRICE });
const planShape = { interval: v.oneOf(['week', 'month', 'year']), intervalCount: v.opt(v.int({ min: 1, max: 60 }), 1), features: v.opt(v.arr(v.loc({ max: 200 }), { max: 20 }), []), platform: v.opt(v.nullable(v.str({ max: 60 }))) };
const seoShape = v.record({ maxLen: 500 });
const stock = v.int({ min: 0, max: 1e7 });
const productShape = {
  slug: v.opt(v.nullable(slug)), type: v.oneOf(['physical', 'digital', 'service', 'booking', 'subscription']),
  title: v.loc({ max: 200, required: true }), description: v.opt(v.loc({ max: 20000, html: cleanHtml }), {}),
  price, compareAt: v.opt(v.nullable(price), null),
  images: v.opt(v.arr(v.obj({ url: v.url({ localOnly: true }), alt: v.opt(v.nullable(v.loc({ max: 300 })), {}), width: v.opt(v.nullable(v.int({ min: 1, max: 20000 })), null), height: v.opt(v.nullable(v.int({ min: 1, max: 20000 })), null) }), { max: 20 }), []),
  categoryIds: v.opt(v.arr(v.uuid(), { max: 20 }), []),
  options: v.opt(v.arr(v.obj({ id, name: v.loc({ max: 60, required: true }), values: v.arr(v.obj({ id, label: v.loc({ max: 60, required: true }), swatch: v.opt(v.nullable(v.str({ max: 7, re: /^#[0-9a-fA-F]{6}$/ }))) }), { max: 50 }) }), { max: 5 }), []),
  variants: v.opt(v.arr(v.obj({ id: v.opt(v.nullable(v.uuid())), optionValueIds: v.opt(v.arr(id, { max: 5 }), []), price: v.opt(v.nullable(price), null), stock: v.opt(v.nullable(stock), null), sku: v.opt(v.nullable(v.str({ max: 64 })), ''),
    interval: v.opt(v.nullable(v.oneOf(['week', 'month', 'year'])), null), intervalCount: v.opt(v.nullable(v.int({ min: 1, max: 60 })), null), active: v.opt(v.bool(), true) }), { max: 200 }), []),
  stock: v.opt(v.nullable(stock), null), sku: v.opt(v.nullable(v.str({ max: 64 })), ''),
  plan: v.opt(v.nullable(v.obj(planShape)), null),
  digital: v.opt(v.nullable(v.obj({ kind: v.oneOf(['code', 'link']), url: v.opt(v.nullable(v.url({ max: 1000 }))),
    // Several values sold as one unit (user name, password, server). `renewal`: subscriptions keep them, or get new ones each time.
    fields: v.opt(v.arr(v.obj({ id, label: v.loc({ max: 80, required: true }), secret: v.opt(v.bool(), false) }), { max: 10 })), renewal: v.opt(v.oneOf(['extend', 'new'])) })), null),
  stockPolicy: v.opt(v.oneOf(['deny', 'manual']), 'deny'), deliveryEstimate: v.opt(v.nullable(v.loc({ max: 200 })), {}),
  fields: v.opt(v.arr(v.obj({ id, label: v.loc({ max: 120, required: true }), type: v.oneOf(['text', 'textarea', 'email', 'tel', 'number', 'select', 'date']), required: v.opt(v.bool(), false), options: v.opt(v.arr(v.obj({ value: id, label: v.loc({ max: 80 }) }), { max: 50 })) }), { max: 15 }), []),
  featured: v.opt(v.bool(), false), badge: v.opt(v.nullable(v.loc({ max: 40 })), null), status: v.opt(v.oneOf(['active', 'draft', 'archived']), 'active'), sort: v.opt(v.int({ min: -1e6, max: 1e6 }), 0), seo: v.opt(seoShape, {}),
};
const categoryShape = { slug: v.opt(v.nullable(slug)), title: v.loc({ max: 120, required: true }), description: v.opt(v.loc({ max: 1000 }), {}), image: v.opt(v.nullable(v.url({ localOnly: true })), null), parentId: v.opt(v.nullable(v.uuid()), null), sort: v.opt(v.int({ min: -1e6, max: 1e6 }), 0), hidden: v.opt(v.bool(), false) };
const couponShape = { code: v.str({ min: 2, max: 40, re: /^[A-Za-z0-9_-]+$/ }), type: v.oneOf(['percent', 'fixed', 'free_shipping']), value: v.opt(v.int({ min: 0, max: MAX_PRICE }), 0), maxDiscount: v.opt(v.nullable(price), null), minSubtotal: v.opt(price, 0),
  usageLimit: v.opt(v.nullable(v.int({ min: 0, max: 1e9 })), null), perCustomerLimit: v.opt(v.nullable(v.int({ min: 0, max: 1e6 })), null), startsAt: v.opt(v.nullable(v.date()), null), endsAt: v.opt(v.nullable(v.date()), null), active: v.opt(v.bool(), true) };
const shippingShape = { name: v.loc({ max: 120, required: true }), description: v.opt(v.loc({ max: 300 }), {}), price, freeOver: v.opt(v.nullable(price), null), countries: v.opt(v.arr(v.str({ min: 2, max: 2, re: /^[A-Z]{2}$/ }), { max: 250 }), []),
  cities: v.opt(v.arr(v.str({ min: 1, max: 100 }), { max: 500 }), []), minDays: v.opt(v.nullable(v.int({ min: 0, max: 365 })), null), maxDays: v.opt(v.nullable(v.int({ min: 0, max: 365 })), null), active: v.opt(v.bool(), true), sort: v.opt(v.int({ min: -1e6, max: 1e6 }), 0) };
const pageShape = { slug: v.opt(v.nullable(slug)), title: v.loc({ max: 200, required: true }), body: v.opt(v.loc({ max: 100000, html: cleanHtml }), {}), published: v.opt(v.bool(), true), seo: v.opt(seoShape, {}) };
const slotShape = { productId: v.uuid(), startsAt: v.date(), endsAt: v.date(), capacity: v.opt(v.int({ min: 0, max: 100000 }), 1) };

const slugify = (title) => (normalizeSearch(title.en || Object.values(title)[0] || '').replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item');
export async function freeSlug(c, table, wanted, title) {
  if (wanted) return wanted;
  const base = slugify(title);
  for (let i = 0; i < 50; i++) { const s = i ? `${base}-${i + 1}` : base; if (!(await c.query(`SELECT 1 FROM ${table} WHERE slug = $1`, [s])).rowCount) return s; }
  return `${base}-${crypto.randomBytes(4).toString('hex')}`;
}
const like = (s) => `%${String(s).slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`;

/** Plain CRUD over one table. Column names come from the static maps below, never from the request. */
export function crud({ db, audit, table, entity, shape, cols, out, order, prepare = async (c, b) => b, search }) {
  const write = (b) => Object.entries(cols).filter(([k]) => b[k] !== undefined).map(([k, col]) => [col, b[k]]);
  const one = async (c, rid, lock = '') => { const { rows: [r] } = await c.query(`SELECT * FROM ${table} WHERE id = $1 ${lock}`, [rid]); if (!r) throw notFound(); return r; };
  return {
    list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
      const { page, pageSize, offset } = paging(query, { size: 50, max: 200 });
      const args = [], where = [];
      if (search && query.q) { args.push(like(query.q)); where.push(`${search} ILIKE $${args.length}`); }
      if (cols.productId && query.productId) { args.push(String(query.productId)); where.push(`product_id::text = $${args.length}`); }
      // Slots only: ISO bounds; `from` keeps slots that have not ended yet.
      if (cols.startsAt && cols.capacity) for (const [k, op] of [['from', '>'], ['to', '<']]) if (query[k]) {
        const at = new Date(query[k]); if (Number.isNaN(at.getTime())) throw invalid({ [k]: 'must be a date' });
        args.push(at); where.push(`${k === 'from' ? 'ends_at' : 'starts_at'} ${op} $${args.length}`);
      }
      const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const total = (await c.query(`SELECT count(*) AS n FROM ${table} ${w}`, args)).rows[0].n;
      return { items: (await c.query(`SELECT * FROM ${table} ${w} ORDER BY ${order} LIMIT ${pageSize} OFFSET ${offset}`, args)).rows.map(out), page, pageSize, total };
    }),
    get: (storeId, rid) => db.withStore(storeId, async (c) => out(await one(c, rid))),
    create: (storeId, body, actor) => db.withStore(storeId, async (c) => {
      const w = write(await prepare(c, check(shape, body), null));
      const { rows: [r] } = await c.query(`INSERT INTO ${table} (store_id, ${w.map(([k]) => k).join(', ')}) VALUES ($1, ${w.map((_, i) => `$${i + 2}`).join(', ')}) RETURNING *`, [storeId, ...w.map(([, x]) => x)]);
      await audit(c, actor, `${entity}.create`, entity, r.id, null, out(r));
      return out(r);
    }, { userId: actor?.id }),
    update: (storeId, rid, body, actor) => db.withStore(storeId, async (c) => {
      const cur = await one(c, rid, 'FOR UPDATE');
      const w = write(await prepare(c, check(partial(shape), body), cur));
      if (!w.length) return out(cur);
      const { rows: [r] } = await c.query(`UPDATE ${table} SET ${w.map(([k], i) => `${k} = $${i + 2}`).join(', ')} WHERE id = $1 RETURNING *`, [rid, ...w.map(([, x]) => x)]);
      await audit(c, actor, `${entity}.update`, entity, rid, out(cur), out(r));
      return out(r);
    }, { userId: actor?.id }),
    remove: (storeId, rid, actor) => db.withStore(storeId, async (c) => {
      const cur = await one(c, rid, 'FOR UPDATE');
      try { await c.query(`DELETE FROM ${table} WHERE id = $1`, [rid]); } catch (e) { if (e.code === '23503') throw conflict('IN_USE', 'This record is used by existing orders. Disable it instead.'); throw e; }
      await audit(c, actor, `${entity}.delete`, entity, rid, out(cur), null);
    }, { userId: actor?.id }),
  };
}

/** One deliverable as stored text. Errors name the entry and the field, never the value. */
function encodeCode(x, defs, i) {
  if (!defs.length) { if (typeof x !== 'string') throw invalid({ codes: `entry ${i + 1}: must be text` }); return [x, 'text']; }
  if (typeof x === 'string') throw invalid({ codes: `entry ${i + 1}: send an object with ${defs.map((f) => f.id).join(', ')}` });
  const value = {};
  for (const f of defs) {
    const s = typeof x[f.id] === 'string' ? x[f.id].trim() : '';
    if (!s || s.length > 500) throw invalid({ codes: `entry ${i + 1}: ${f.id} is ${s ? 'too long' : 'required'}` });
    value[f.id] = s;
  }
  if (Object.keys(x).some((k) => !Object.hasOwn(value, k))) throw invalid({ codes: `entry ${i + 1}: unknown field` });
  return [canonicalJson(value), 'fields'];
}

export function createAdminCatalog({ db, audit, config, vault, orders }) {
  const categories = crud({ db, audit, table: 'categories', entity: 'category', shape: categoryShape, order: 'sort, created_at', search: 'title::text',
    cols: { slug: 'slug', title: 'title', description: 'description', image: 'image', parentId: 'parent_id', sort: 'sort', hidden: 'hidden' },
    out: (r) => ({ id: r.id, slug: r.slug, title: r.title, description: r.description, image: r.image, parentId: r.parent_id, sort: r.sort, hidden: r.hidden }),
    prepare: async (c, b, cur) => {
      if (!cur || b.slug === null) b.slug = await freeSlug(c, 'categories', b.slug, b.title ?? cur.title);
      if (b.parentId) {
        const { rows: [p] } = await c.query('SELECT parent_id FROM categories WHERE id = $1', [b.parentId]);
        if (!p || p.parent_id || b.parentId === cur?.id) throw invalid({ parentId: 'choose a top-level category' });
        if (cur && (await c.query('SELECT 1 FROM categories WHERE parent_id = $1', [cur.id])).rowCount) throw invalid({ parentId: 'a category with children cannot be nested' });
      }
      return b;
    } });
  const coupons = crud({ db, audit, table: 'coupons', entity: 'coupon', shape: couponShape, order: 'created_at DESC', search: 'code',
    cols: { code: 'code', type: 'type', value: 'value', maxDiscount: 'max_discount', minSubtotal: 'min_subtotal', usageLimit: 'usage_limit', perCustomerLimit: 'per_customer_limit', startsAt: 'starts_at', endsAt: 'ends_at', active: 'active' },
    out: (r) => ({ id: r.id, code: r.code, type: r.type, value: r.value, maxDiscount: r.max_discount, minSubtotal: r.min_subtotal, usageLimit: r.usage_limit, perCustomerLimit: r.per_customer_limit, usedCount: r.used_count, startsAt: r.starts_at, endsAt: r.ends_at, active: r.active }),
    prepare: async (c, b, cur) => {
      if (b.code) b.code = b.code.toUpperCase();
      const type = b.type ?? cur?.type, value = b.value ?? cur?.value ?? 0;
      if (type === 'percent' && (value < 1 || value > 10000)) throw invalid({ value: 'percentage in basis points, 1 to 10000 (10% = 1000)' });
      if (type === 'fixed' && value < 1) throw invalid({ value: 'required' });
      const a = b.startsAt === undefined ? cur?.starts_at : b.startsAt, z = b.endsAt === undefined ? cur?.ends_at : b.endsAt;
      if (a && z && new Date(z) <= new Date(a)) throw invalid({ endsAt: 'must be after the start' });
      return b;
    } });
  const shippingMethods = crud({ db, audit, table: 'shipping_methods', entity: 'shipping_method', shape: shippingShape, order: 'sort, created_at',
    cols: { name: 'name', description: 'description', price: 'price', freeOver: 'free_over', countries: 'countries', cities: 'cities', minDays: 'min_days', maxDays: 'max_days', active: 'active', sort: 'sort' },
    out: (r) => ({ id: r.id, name: r.name, description: r.description, price: r.price, freeOver: r.free_over, countries: r.countries, cities: r.cities, minDays: r.min_days, maxDays: r.max_days, active: r.active, sort: r.sort }) });
  const pages = crud({ db, audit, table: 'pages', entity: 'page', shape: pageShape, order: 'created_at', search: 'title::text',
    cols: { slug: 'slug', title: 'title', body: 'body', published: 'published', seo: 'seo', updatedAt: 'updated_at' },
    out: (r) => ({ id: r.id, slug: r.slug, title: r.title, body: r.body, published: r.published, seo: r.seo, updatedAt: r.updated_at }),
    prepare: async (c, b, cur) => { if (!cur || b.slug === null) b.slug = await freeSlug(c, 'pages', b.slug, b.title ?? cur.title); b.updatedAt = new Date(); return b; } });
  const bookingSlots = crud({ db, audit, table: 'booking_slots', entity: 'booking_slot', shape: slotShape, order: 'starts_at',
    cols: { productId: 'product_id', startsAt: 'starts_at', endsAt: 'ends_at', capacity: 'capacity' },
    out: (r) => ({ id: r.id, productId: r.product_id, startsAt: r.starts_at, endsAt: r.ends_at, capacity: r.capacity, booked: r.booked, remaining: r.capacity - r.booked }),
    prepare: async (c, b, cur) => {
      if (b.productId && !(await c.query("SELECT 1 FROM products WHERE id = $1 AND type = 'booking'", [b.productId])).rowCount) throw invalid({ productId: 'must be a booking product' });
      if (new Date(b.endsAt ?? cur.ends_at) <= new Date(b.startsAt ?? cur.starts_at)) throw invalid({ endsAt: 'must be after the start' });
      if (cur && b.capacity !== undefined && b.capacity < cur.booked) throw invalid({ capacity: `at least ${cur.booked} seats are booked` });
      return b;
    } });

  // ---------------------------------------------------------------- products
  async function readProducts(c, where, args, tail = '') {
    const { rows } = await c.query(`SELECT * FROM products WHERE deleted_at IS NULL AND ${where} ${tail}`, args);
    const ids = rows.map((r) => r.id);
    const all = async (sql) => (await c.query(sql, [ids])).rows;
    const imgs = await all('SELECT * FROM product_images WHERE product_id = ANY($1) ORDER BY sort'), cats = await all('SELECT * FROM product_categories WHERE product_id = ANY($1)');
    const vars = await all(`SELECT v.*, LEAST(v.stock, ${CODES_SQL}) AS available FROM product_variants v JOIN products p ON p.store_id = v.store_id AND p.id = v.product_id WHERE v.product_id = ANY($1) AND v.removed_at IS NULL ORDER BY v.sort, v.id`);
    return rows.map((p) => {
      const mine = vars.filter((x) => x.product_id === p.id), dflt = mine.find((x) => x.is_default), extra = mine.filter((x) => !x.is_default), on = extra.filter((x) => x.active);
      const available = extra.length ? (on.some((x) => x.available === null) ? null : on.reduce((n, x) => n + x.available, 0)) : dflt?.available ?? null;
      return { id: p.id, slug: p.slug, type: p.type, title: p.title, description: p.description, price: p.price, compareAt: p.compare_at,
        images: imgs.filter((x) => x.product_id === p.id).map((x) => ({ url: x.url, alt: x.alt, width: x.width, height: x.height })), categoryIds: cats.filter((x) => x.product_id === p.id).map((x) => x.category_id),
        options: p.options, variants: extra.map((x) => ({ id: x.id, optionValueIds: x.option_value_ids, price: x.price, stock: x.stock, available: x.available, sku: x.sku, interval: x.plan_interval, intervalCount: x.plan_interval_count, active: x.active })),
        stock: dflt?.stock ?? null, available, sku: dflt?.sku ?? '', plan: p.plan, digital: p.digital, stockPolicy: p.stock_policy, deliveryEstimate: p.delivery_estimate, fields: p.fields, featured: p.featured, badge: p.badge, status: p.status, sort: p.sort, seo: p.seo,
        rating: { average: Number(p.rating_average), count: p.rating_count }, salesCount: p.sales_count, createdAt: p.created_at, updatedAt: p.updated_at };
    });
  }
  const readOne = async (c, rid) => { const [p] = await readProducts(c, 'id = $1', [rid]); if (!p) throw notFound('Product not found.'); return p; };

  function crossCheck(p) {
    const e = {};
    if (p.type === 'subscription' && !p.plan) e.plan = 'a subscription needs a plan';
    if (p.digital && !(p.type === 'digital' || (p.type === 'subscription' && p.digital.kind === 'code'))) e.digital = 'only for digital products, or codes for subscriptions';
    if (p.digital?.kind !== 'code' && p.stockPolicy === 'manual') e.stockPolicy = 'only for products that deliver codes';
    if (p.digital?.kind !== 'code' && p.digital?.fields?.length) e['digital.fields'] = 'only for codes';
    if (p.digital?.renewal && p.type !== 'subscription') e['digital.renewal'] = 'only for subscriptions';
    const ids = (p.digital?.fields ?? []).map((f) => f.id);
    if (new Set(ids).size !== ids.length) e['digital.fields'] = 'field ids must be unique';
    if (p.digital?.kind === 'link' && !p.digital.url) e['digital.url'] = 'required';
    const values = p.options.map((o) => new Set(o.values.map((x) => x.id)));
    const flat = p.options.flatMap((o) => o.values.map((x) => x.id));
    if (new Set(flat).size !== flat.length) e.options = 'option value ids must be unique';
    if (p.options.length && !p.variants.length) e.variants = 'add at least one variant for these options';
    const seen = new Set();
    p.variants.forEach((x, i) => {
      if (x.optionValueIds.length !== p.options.length || !values.every((set) => x.optionValueIds.some((y) => set.has(y)))) e[`variants.${i}`] = 'choose one value from every option';
      const k = [...x.optionValueIds].sort().join('|'); if (seen.has(k)) e[`variants.${i}`] = 'duplicate combination'; seen.add(k);
      if (x.intervalCount && !x.interval) e[`variants.${i}`] = 'interval is required with intervalCount';
    });
    if (Object.keys(e).length) throw invalid(e);
  }
  async function saveParts(c, storeId, pid, p, given) {
    if (given.images) {
      await c.query('DELETE FROM product_images WHERE product_id = $1', [pid]);
      for (const [i, x] of p.images.entries()) await c.query('INSERT INTO product_images (store_id, product_id, url, alt, width, height, sort) VALUES ($1,$2,$3,$4,$5,$6,$7)', [storeId, pid, x.url, x.alt || {}, x.width, x.height, i]);
    }
    if (given.categoryIds) {
      await c.query('DELETE FROM product_categories WHERE product_id = $1', [pid]);
      for (const k of new Set(p.categoryIds)) await c.query('INSERT INTO product_categories VALUES ($1,$2,$3)', [storeId, pid, k]);
    }
    await c.query('INSERT INTO product_variants (store_id, product_id, is_default) VALUES ($1,$2,true) ON CONFLICT DO NOTHING', [storeId, pid]);
    if (given.stock) await c.query('UPDATE product_variants SET stock = $2 WHERE product_id = $1 AND is_default', [pid, p.stock]);
    if (given.sku) await c.query('UPDATE product_variants SET sku = $2 WHERE product_id = $1 AND is_default', [pid, p.sku || '']);
    if (given.variants) {
      const keep = [];
      for (const [i, x] of p.variants.entries()) {
        // Matched by id, else by the same option combination, so carts and orders keep pointing at the same variant.
        const { rows: [cur] } = await c.query('SELECT id FROM product_variants WHERE product_id = $1 AND NOT is_default AND (id = $2 OR ($2::uuid IS NULL AND option_value_ids @> $3 AND option_value_ids <@ $3)) ORDER BY removed_at NULLS FIRST LIMIT 1', [pid, x.id ?? null, x.optionValueIds]);
        if (x.id && !cur) throw invalid({ [`variants.${i}.id`]: 'unknown variant' });
        const args = [x.optionValueIds, x.sku || '', x.price, x.stock, x.interval, x.interval ? x.intervalCount ?? 1 : null, x.active, i];
        const { rows: [r] } = cur ? await c.query('UPDATE product_variants SET option_value_ids=$2, sku=$3, price=$4, stock=$5, plan_interval=$6, plan_interval_count=$7, active=$8, sort=$9, removed_at=NULL WHERE id=$1 RETURNING id', [cur.id, ...args])
          : await c.query('INSERT INTO product_variants (store_id, product_id, option_value_ids, sku, price, stock, plan_interval, plan_interval_count, active, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id', [storeId, pid, ...args]);
        keep.push(r.id);
      }
      await c.query('UPDATE product_variants SET active = false, removed_at = now() WHERE product_id = $1 AND NOT is_default AND removed_at IS NULL AND NOT (id = ANY($2))', [pid, keep]);
    }
  }
  const searchText = (p) => normalizeSearch([...Object.values(p.title), ...Object.values(p.description || {}).map((x) => x.slice(0, 2000)), p.slug, p.sku, p.plan?.platform].filter(Boolean).join(' '));
  const PCOLS = { slug: 'slug', type: 'type', title: 'title', description: 'description', price: 'price', compareAt: 'compare_at', options: 'options', plan: 'plan', digital: 'digital', stockPolicy: 'stock_policy', deliveryEstimate: 'delivery_estimate', fields: 'fields', featured: 'featured', badge: 'badge', status: 'status', sort: 'sort', seo: 'seo', searchText: 'search_text' };
  const J = (k, x) => (['options', 'fields'].includes(k) ? JSON.stringify(x) : x);

  const products = {
    list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
      const { page, pageSize, offset } = paging(query, { size: 20 });
      const where = ['true'], args = []; const arg = (x) => { args.push(x); return `$${args.length}`; };
      if (query.q) where.push(`search_text LIKE ${arg(like(normalizeSearch(query.q)))}`);
      if (query.type) where.push(`type = ${arg(String(query.type))}`);
      if (query.status) where.push(`status = ${arg(String(query.status))}`);
      if (query.category && UUID.test(query.category)) where.push(`EXISTS (SELECT 1 FROM product_categories k WHERE k.store_id = products.store_id AND k.product_id = products.id AND k.category_id = ${arg(query.category)})`);
      const w = where.join(' AND ');
      const total = (await c.query(`SELECT count(*) AS n FROM products WHERE deleted_at IS NULL AND ${w}`, args)).rows[0].n;
      return { items: await readProducts(c, w, args, `ORDER BY created_at DESC, id LIMIT ${pageSize} OFFSET ${offset}`), page, pageSize, total };
    }),
    get: (storeId, pid) => db.withStore(storeId, (c) => readOne(c, pid)),
    create: (storeId, body, actor) => db.withStore(storeId, async (c) => {
      const p = check(productShape, body); p.deliveryEstimate ??= {}; crossCheck(p);
      p.slug = await freeSlug(c, 'products', p.slug, p.title); p.searchText = searchText(p);
      const w = Object.entries(PCOLS).filter(([k]) => p[k] !== undefined);
      const { rows: [r] } = await c.query(`INSERT INTO products (store_id, ${w.map(([, col]) => col).join(', ')}) VALUES ($1, ${w.map((_, i) => `$${i + 2}`).join(', ')}) RETURNING id`, [storeId, ...w.map(([k]) => J(k, p[k]))]);
      await saveParts(c, storeId, r.id, p, { images: true, categoryIds: true, variants: true, stock: true, sku: true });
      const out = await readOne(c, r.id);
      await audit(c, actor, 'product.create', 'product', r.id, null, { title: out.title, price: out.price, type: out.type });
      return out;
    }, { userId: actor?.id }),
    update: (storeId, pid, body, actor) => db.withStore(storeId, async (c) => {
      if (!(await c.query('SELECT 1 FROM products WHERE id = $1 AND deleted_at IS NULL FOR UPDATE', [pid])).rowCount) throw notFound('Product not found.');
      const before = await readOne(c, pid);
      const patch = check(partial(productShape), body);
      if (patch.deliveryEstimate === null) patch.deliveryEstimate = {};
      if (patch.type && patch.type !== before.type) throw invalid({ type: 'cannot change after creation' });
      const p = { ...before, ...patch }; crossCheck(p);
      if (patch.slug === null) patch.slug = p.slug = await freeSlug(c, 'products', null, p.title);
      patch.searchText = searchText(p);
      const w = Object.entries(PCOLS).filter(([k]) => patch[k] !== undefined);
      await c.query(`UPDATE products SET ${w.map(([, col], i) => `${col} = $${i + 2}`).join(', ')}, updated_at = now() WHERE id = $1`, [pid, ...w.map(([k]) => J(k, patch[k]))]);
      await saveParts(c, storeId, pid, p, Object.fromEntries(['images', 'categoryIds', 'variants', 'stock', 'sku'].map((k) => [k, patch[k] !== undefined])));
      const after = await readOne(c, pid);
      const view = (x) => ({ price: x.price, compareAt: x.compareAt, status: x.status, stock: x.stock, variants: x.variants.map((y) => ({ id: y.id, price: y.price, stock: y.stock })) });
      await audit(c, actor, before.price !== after.price ? 'product.price' : 'product.update', 'product', pid, view(before), view(after));
      return after;
    }, { userId: actor?.id }),
    /** Soft delete: past orders and subscriptions keep their link, the slug becomes free again. */
    remove: (storeId, pid, actor) => db.withStore(storeId, async (c) => {
      const p = await readOne(c, pid);
      await c.query("UPDATE products SET deleted_at = now(), status = 'archived', slug = slug || '-' || left($1::text, 8) WHERE id = $1::uuid", [pid]);
      await audit(c, actor, 'product.delete', 'product', pid, { title: p.title, slug: p.slug, price: p.price }, null);
    }, { userId: actor?.id }),
    inventory: (storeId, pid) => db.withStore(storeId, (c) => readInventory(c, pid)),
    async updateInventory(storeId, pid, body, actor) {
      const out = await this.saveInventory(storeId, pid, body, actor);
      // In its own transactions, order by order, after the codes are safely stored.
      return { ...out, fulfilledOrders: out.addedCodes ? await orders.fulfilProduct(storeId, pid) : 0 };
    },
    saveInventory: (storeId, pid, body, actor) => db.withStore(storeId, async (c) => {
      const b = check({ variants: v.opt(v.arr(v.obj({ id: v.uuid(), stock: v.nullable(stock) }), { max: 200 }), []), stock: v.opt(v.nullable(stock)), codes: v.opt(v.arr((x) => (typeof x === 'string' ? v.str({ min: 1, max: 500 })(x) : v.record({ maxKeys: 10, maxLen: 500 })(x)), { max: 5000 }), []), variantId: v.opt(v.nullable(v.uuid()), null) }, body);
      const before = await readInventory(c, pid);
      await lockCodes(c, pid);
      for (const x of b.variants) if (!(await c.query('UPDATE product_variants SET stock = $3 WHERE id = $1 AND product_id = $2', [x.id, pid, x.stock])).rowCount) throw invalid({ variants: 'unknown variant' });
      if (b.stock !== undefined) await c.query('UPDATE product_variants SET stock = $2 WHERE product_id = $1 AND is_default', [pid, b.stock]);
      let added = 0;
      if (b.codes.length) {
        const { rows: [p] } = await c.query("SELECT digital->>'kind' AS kind, digital->'fields' AS fields FROM products WHERE id = $1", [pid]);
        if (p.kind !== 'code') throw invalid({ codes: 'this product does not deliver codes' });
        for (const [code, format] of new Map(b.codes.map((x, i) => encodeCode(x, p.fields ?? [], i)))) added += (await c.query('INSERT INTO digital_codes (store_id, product_id, variant_id, code_enc, fingerprint, format, created_at) VALUES ($1,$2,$3,$4,$5,$6, clock_timestamp()) ON CONFLICT DO NOTHING',
          [storeId, pid, b.variantId, vault.encrypt(code, `code:${storeId}:${pid}`), vault.hmac('code', `${storeId}:${code}`).toString('hex'), format])).rowCount;
      }
      const after = await readInventory(c, pid);
      await audit(c, actor, 'product.inventory', 'product', pid, before, { ...after, added });
      return { ...after, addedCodes: added, skippedCodes: b.codes.length - added };
    }, { userId: actor?.id }),
  };
  async function readInventory(c, pid) {
    const p = await readOne(c, pid);
    const { rows } = await c.query('SELECT id, is_default, option_value_ids, sku, stock, active FROM product_variants WHERE product_id = $1 AND removed_at IS NULL ORDER BY is_default DESC, sort', [pid]);
    const list = rows.some((r) => !r.is_default) ? rows.filter((r) => !r.is_default) : rows;
    const { rows: counts } = await c.query('SELECT status, count(*) AS n FROM digital_codes WHERE product_id = $1 GROUP BY status', [pid]);
    return { productId: pid, stock: p.stock, variants: list.map((r) => ({ id: r.id, optionValueIds: r.option_value_ids, sku: r.sku, stock: r.stock, active: r.active, label: p.options.flatMap((o) => o.values.filter((x) => r.option_value_ids.includes(x.id)).map((x) => pick(x.label, 'ar', 'en'))).join('، ') })),
      codes: { available: 0, reserved: 0, delivered: 0, revoked: 0, ...Object.fromEntries(counts.map((r) => [r.status, r.n])) } };
  }

  // ---------------------------------------------------------------- reviews, customers, stats, uploads
  const reviews = {
    list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
      const { page, pageSize, offset } = paging(query, { size: 20 }); const st = query.status ? String(query.status) : null;
      const total = (await c.query('SELECT count(*) AS n FROM reviews WHERE $1::text IS NULL OR status = $1', [st])).rows[0].n;
      const { rows } = await c.query(`SELECT r.*, p.title, p.slug FROM reviews r JOIN products p ON p.store_id = r.store_id AND p.id = r.product_id WHERE $1::text IS NULL OR r.status = $1 ORDER BY r.created_at DESC LIMIT ${pageSize} OFFSET ${offset}`, [st]);
      return { items: rows.map((r) => ({ id: r.id, productId: r.product_id, productTitle: r.title, productSlug: r.slug, author: r.author, rating: r.rating, body: r.body, status: r.status, verified: r.verified, createdAt: r.created_at })), page, pageSize, total };
    }),
    update: (storeId, rid, body, actor) => db.withStore(storeId, async (c) => {
      const { status } = check({ status: v.oneOf(['pending', 'approved', 'rejected']) }, body);
      const { rows: [r] } = await c.query('UPDATE reviews SET status = $2 WHERE id = $1 RETURNING product_id', [rid, status]);
      if (!r) throw notFound('Review not found.');
      await refreshRating(c, r.product_id);
      await audit(c, actor, 'review.moderate', 'review', rid, null, { status });
      return { id: rid, status };
    }, { userId: actor?.id }),
  };
  const CUST = `SELECT k.*, coalesce(w.balance, 0) AS balance, coalesce(w.points, 0) AS points, o.orders, o.spent, o.last_order FROM customers k
    LEFT JOIN wallets w ON w.store_id = k.store_id AND w.customer_id = k.id
    LEFT JOIN LATERAL (SELECT count(*) FILTER (WHERE payment_status = 'paid') AS orders, coalesce(sum(base_total) FILTER (WHERE payment_status = 'paid'), 0)::bigint AS spent, max(created_at) AS last_order FROM orders x WHERE x.store_id = k.store_id AND x.customer_id = k.id) o ON true`;
  const custOut = (r) => ({ id: r.id, name: r.name, phone: r.phone, email: r.email, createdAt: r.created_at, lastLoginAt: r.last_login_at, ordersCount: r.orders, totalSpent: r.spent, lastOrderAt: r.last_order, walletBalance: r.balance, points: r.points });
  const customers = {
    list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
      const { page, pageSize, offset } = paging(query, { size: 20 }); const q = query.q ? like(query.q) : null;
      const w = '($1::text IS NULL OR k.name ILIKE $1 OR k.phone LIKE $1 OR k.email ILIKE $1)';
      const total = (await c.query(`SELECT count(*) AS n FROM customers k WHERE ${w}`, [q])).rows[0].n;
      return { items: (await c.query(`${CUST} WHERE ${w} ORDER BY k.created_at DESC LIMIT ${pageSize} OFFSET ${offset}`, [q])).rows.map(custOut), page, pageSize, total };
    }),
    get: (storeId, cid) => db.withStore(storeId, async (c) => { const { rows: [r] } = await c.query(`${CUST} WHERE k.id = $1`, [cid]); if (!r) throw notFound('Customer not found.'); return custOut(r); }),
  };
  const stats = (storeId, query = {}) => db.withStore(storeId, async (c) => {
    const range = [7, 30, 90].includes(Number(query.range)) ? Number(query.range) : 30;
    const { rows: [cur] } = await c.query('SELECT base_currency FROM store_settings');
    const m = (n) => ({ amount: Number(n), currency: cur.base_currency });
    const since = "date_trunc('day', now()) - make_interval(days => $1)", a = [range - 1];
    const { rows: [t] } = await c.query(`SELECT count(*) AS orders, coalesce(sum(base_total), 0)::bigint AS sales, count(DISTINCT customer_id) AS buyers FROM orders WHERE payment_status = 'paid' AND paid_at >= ${since}`, a);
    const { rows: [k] } = await c.query(`SELECT count(*) AS n FROM customers WHERE created_at >= ${since}`, a);
    const { rows: [p] } = await c.query("SELECT count(*) FILTER (WHERE status = 'pending_payment') AS pending, count(*) FILTER (WHERE status = 'paid' AND payment_status = 'paid') AS to_process, count(*) FILTER (WHERE payment_method IN ('bank_transfer','cod') AND payment_status IN ('pending','failed') AND status NOT IN ('cancelled','refunded')) AS to_confirm, (SELECT count(DISTINCT i.order_id) FROM order_items i JOIN orders o ON o.store_id = i.store_id AND o.id = i.order_id WHERE i.codes_awaiting > 0 AND o.payment_status = 'paid') AS awaiting_stock FROM orders");
    const { rows: series } = await c.query(`SELECT to_char(d, 'YYYY-MM-DD') AS date, coalesce(sum(o.base_total), 0)::bigint AS sales, count(o.id) AS orders
      FROM generate_series(${since}, date_trunc('day', now()), interval '1 day') d LEFT JOIN orders o ON o.payment_status = 'paid' AND o.paid_at >= d AND o.paid_at < d + interval '1 day' GROUP BY d ORDER BY d`, a);
    const { rows: top } = await c.query(`SELECT i.product_id AS id, (array_agg(i.title))[1] AS title, sum(i.quantity)::int AS quantity, coalesce(sum(round(i.line_total * o.base_total::numeric / NULLIF(o.total, 0))), 0)::bigint AS sales
      FROM order_items i JOIN orders o ON o.store_id = i.store_id AND o.id = i.order_id WHERE o.payment_status = 'paid' AND o.paid_at >= ${since} GROUP BY i.product_id ORDER BY quantity DESC, sales DESC LIMIT 5`, a);
    return { range, currency: cur.base_currency, sales: m(t.sales), orders: t.orders, customers: k.n, buyers: t.buyers, averageOrder: m(t.orders ? Math.round(t.sales / t.orders) : 0), pendingOrders: p.pending, ordersToProcess: p.to_process, ordersAwaitingStock: p.awaiting_stock, paymentsToConfirm: p.to_confirm,
      series: series.map((s) => ({ date: s.date, sales: s.sales, orders: s.orders })), topProducts: top.map((x) => ({ id: x.id, title: x.title, quantity: x.quantity, sales: m(x.sales) })) };
  });
  const upOut = (u) => ({ id: u.id, url: `/uploads/${u.store_id}/${u.file}`, name: u.original_name, mime: u.mime, bytes: u.bytes, width: u.width, height: u.height, createdAt: u.created_at });
  const uploads = {
    async create(storeId, buf, name, actor) {
      const { checkUpload } = await loadGuards();
      const r = checkUpload(buf, name || undefined);
      if (!r.ok) throw new ApiError(422, 'UPLOAD_REJECTED', r.errors[0]?.message || 'This file was not accepted.', { fields: { file: r.errors.map((e) => e.message).join(' ') } });
      const file = `${crypto.randomBytes(16).toString('hex')}.${r.ext}`, dir = path.join(config.uploadDir, storeId);
      return db.withStore(storeId, async (c) => {
        const { rows: [u] } = await c.query('INSERT INTO uploads (store_id, file, original_name, mime, bytes, width, height, sha256, uploaded_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *', [storeId, file, String(name || file).slice(0, 200), r.mime, buf.length, r.width && Math.round(r.width), r.height && Math.round(r.height), sha256hex(buf), actor?.id || null]);
        await fs.mkdir(dir, { recursive: true, mode: 0o750 });
        await fs.writeFile(path.join(dir, file), buf, { flag: 'wx', mode: 0o640 });
        return upOut(u);
      }, { userId: actor?.id });
    },
    list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
      const { page, pageSize, offset } = paging(query, { size: 50 });
      return { items: (await c.query(`SELECT * FROM uploads ORDER BY created_at DESC LIMIT ${pageSize} OFFSET ${offset}`)).rows.map(upOut), page, pageSize, total: (await c.query('SELECT count(*) AS n FROM uploads')).rows[0].n };
    }),
  };
  return { products, categories, coupons, shippingMethods, pages, bookingSlots, reviews, customers, stats, uploads };
}
