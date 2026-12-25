// Pure option/variant logic for the product editor.
export const MAX_VARIANTS = 100;
export const newValueId = (used, prefix) => { let n = 1; while (used.has(`${prefix}${n}`)) n += 1; used.add(`${prefix}${n}`); return `${prefix}${n}`; };

/** Every combination of option values, in option order. No options (or an empty one) => []. */
export function combinations(options) {
  const lists = options.map((o) => o.values.map((v) => v.id));
  if (!lists.length || lists.some((l) => !l.length)) return [];
  return lists.reduce((acc, ids) => acc.flatMap((a) => ids.map((id) => [...a, id])), [[]]);
}
const keyOf = (ids) => [...ids].sort().join('|');
/** Rebuilds the variant list after options change, keeping price, stock and SKU of combinations that still exist. */
export function syncVariants(options, variants) {
  const old = new Map(variants.map((v) => [keyOf(v.optionValueIds), v]));
  return combinations(options).map((ids) => ({ sku: '', price: null, stock: null, active: true, ...old.get(keyOf(ids)), optionValueIds: ids }));
}
export function countVariants(options) { return options.length ? options.reduce((n, o) => n * o.values.length, 1) : 0; }

/** Weekly opening hours -> slots. All inputs are local times; output is ISO. */
export function generateSlots({ from, to, days, start, end, minutes, capacity }) {
  const out = [];
  const [sh, sm] = start.split(':').map(Number); const [eh, em] = end.split(':').map(Number);
  const [fy, fm, fd] = from.split('-').map(Number); const [ty, tm, td] = to.split('-').map(Number);
  const last = new Date(ty, tm - 1, td);
  if (!(minutes > 0)) return out;
  for (let d = new Date(fy, fm - 1, fd); d <= last && out.length < 500; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    if (!days.includes(String(d.getDay()))) continue;
    for (let m = sh * 60 + sm; m + minutes <= eh * 60 + em && out.length < 500; m += minutes) {
      const at = (x) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, x).toISOString();
      out.push({ startsAt: at(m), endsAt: at(m + minutes), capacity });
    }
  }
  return out;
}

/* ---- codes ---- */
const SEPARATORS = ['\t', '|', ';', ','];
/**
 * Pasted lines -> what the API takes. Without `defs` each line is one code. With `defs` a line holds one value per field, in order.
 * A separator counts only when it splits every line into exactly the right number of values, so an odd line is reported, never guessed at.
 * => { codes, lines (source line of each code), bad (line numbers) }
 */
export function parseCodes(text, defs = []) {
  const rows = String(text).split(/\r?\n/).map((s, i) => ({ s, n: i + 1 })).filter((r) => r.s.trim());
  const lines = rows.map((r) => r.n);
  if (!defs.length) return { codes: rows.map((r) => r.s.trim()), lines, bad: [] };
  const object = (parts) => Object.fromEntries(defs.map((f, i) => [f.id, parts[i]]));
  if (defs.length === 1) return { codes: rows.map((r) => object([r.s.trim()])), lines, bad: [] };
  let best = null;
  for (const sep of SEPARATORS) {
    const split = rows.map((r) => r.s.split(sep).map((x) => x.trim()));
    const bad = rows.filter((r, i) => split[i].length !== defs.length || split[i].some((x) => !x)).map((r) => r.n);
    if (!best || bad.length < best.bad.length) best = { split, bad };
    if (!bad.length) break;
  }
  return best.bad.length ? { codes: [], lines, bad: best.bad } : { codes: best.split.map(object), lines, bad: [] };
}

/* ---- server shape <-> form values ---- */
/** How each type can be delivered. A subscription cannot hand out a link: it would outlive the subscription. */
export const DELIVERY = { digital: ['code', 'link', 'manual'], subscription: ['none', 'code'] };
export const TYPES = ['physical', 'digital', 'service', 'booking', 'subscription'];
/** What a new product can start as. `card` is a digital product that opens ready for codes; the server knows it as `digital`. */
export const NEW_TYPES = ['physical', 'card', 'digital', 'service', 'booking', 'subscription'];
/** An account code: three values in the order people paste them. Ids are what the stored codes are read by. */
export const ACCOUNT = [{ id: 'username', label: { ar: 'اسم المستخدم', en: 'User name' }, secret: false }, { id: 'password', label: { ar: 'كلمة المرور', en: 'Password' }, secret: true }, { id: 'server', label: { ar: 'السيرفر', en: 'Server' }, secret: false }];
export const FORMATS = ['code', 'account', 'custom'];
const formatOf = (fields) => (!fields.length ? 'code' : fields.map((f) => f.id).join() === ACCOUNT.map((f) => f.id).join() ? 'account' : 'custom');
/** The values of one code as the form has them now. Labels a merchant renamed are kept. */
export const codeFields = (d = {}) => (d.format === 'code' ? [] : d.format === 'account' && formatOf(d.fields || []) !== 'account' ? ACCOUNT : d.fields || []);
const blank = (x) => !x || !Object.values(x).some((s) => String(s || '').trim());

function deliveryKind(p) {
  const list = DELIVERY[p.type] || ['manual'];
  return list.includes(p.digital?.kind) ? p.digital.kind : list.includes('none') ? 'none' : 'manual';
}
/** null = no automatic delivery. PATCH replaces the whole object, so everything that should stay is sent. */
function digitalBody(v) {
  const fields = codeFields(v.digital);
  const used = new Set(fields.map((f) => f.id).filter(Boolean));
  if (v.digital.kind === 'link' && v.type === 'digital') return { kind: 'link', url: v.digital.url };
  if (v.digital.kind !== 'code' || !DELIVERY[v.type]) return null;
  return { kind: 'code', fields: fields.map((f) => ({ id: f.id || newValueId(used, 'value'), label: f.label, secret: f.secret === true })), ...(v.type === 'subscription' ? { renewal: v.digital.renewal } : {}) };
}

/** Admin product -> what the form edits. */
export function toForm(p = {}) {
  const options = p.options || [];
  // The API returns switched-off variants with their values; a combination it does not have was never on sale.
  const variants = p.id && options.length ? syncVariants(options, p.variants || []).map((v) => (v.id ? v : { ...v, active: false })) : p.variants || [];
  return {
    type: p.type || 'physical', title: p.title || {}, slug: p.slug || '', description: p.description || {}, price: p.price ?? null, compareAt: p.compareAt ?? null,
    sku: p.sku || '', stock: p.stock ?? null,
    images: p.images || [], options, variants,
    plan: { interval: p.plan?.interval || 'month', intervalCount: p.plan?.intervalCount ?? 1, platform: p.plan?.platform || '', features: (p.plan?.features || []).map((text) => ({ text })) },
    digital: { kind: p.type === 'card' ? 'code' : deliveryKind(p), url: p.digital?.url || '', format: p.digital?.format || (p.type === 'card' && !p.digital?.fields?.length ? 'account' : formatOf(p.digital?.fields || [])), fields: p.digital?.fields || [], renewal: p.digital?.renewal || 'extend' },
    stockPolicy: p.stockPolicy || 'deny', deliveryEstimate: p.deliveryEstimate || {},
    fields: p.fields || [], categoryIds: p.categoryIds || [], featured: p.featured === true, badge: p.badge || {}, status: p.status || 'active', seo: p.seo || {}
  };
}

/** Form values -> request body. Sections that do not belong to the type are sent as null so nothing stale survives. */
export function toBody(v, { isNew }) {
  const used = new Set(v.fields.map((f) => f.id).filter(Boolean));
  const digital = digitalBody(v.type === 'card' ? { ...v, type: 'digital', digital: { ...v.digital, kind: 'code' } } : v);
  return {
    ...(isNew ? { type: v.type === 'card' ? 'digital' : v.type } : {}), title: v.title, ...(v.slug ? { slug: v.slug } : {}), description: v.description, price: v.price, compareAt: v.compareAt,
    ...(v.options.length ? {} : { sku: v.sku || '', stock: v.type === 'booking' ? null : v.stock }),
    images: v.images.map(({ url, alt, width, height }) => ({ url, alt: alt || {}, width: width ?? null, height: height ?? null })),
    options: v.options,
    variants: v.options.length ? v.variants : [],
    plan: v.type === 'subscription' ? { interval: v.plan.interval, intervalCount: v.plan.intervalCount, features: v.plan.features.map((f) => f.text).filter((x) => !blank(x)), ...(v.plan.platform ? { platform: v.plan.platform } : {}) } : null,
    digital, stockPolicy: digital?.kind === 'code' ? v.stockPolicy : 'deny', deliveryEstimate: digital?.kind === 'code' ? v.deliveryEstimate || {} : {},
    fields: v.fields.map((f) => ({ ...f, id: f.id || newValueId(used, 'field') })),
    categoryIds: v.categoryIds, featured: v.featured, badge: blank(v.badge) ? null : v.badge, status: v.status, seo: v.seo || {}
  };
}
