// Tiny declarative validator. Unknown keys are ignored; bad ones are reported together per field.
import { invalid, badRequest } from './errors.js';
const FAIL = (m) => ({ error: m });
const OK = (value) => ({ value });
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const SLUG = /^[a-z0-9\u0600-\u06ff]+(?:-[a-z0-9\u0600-\u06ff]+)*$/;
export const v = {
  str: ({ max = 200, min = 0, re, trim = true, lower } = {}) => (x) => {
    if (typeof x !== 'string') return FAIL('must be text');
    let s = trim ? x.trim() : x; if (lower) s = s.toLowerCase();
    if (/\u0000/.test(s)) return FAIL('invalid characters');
    if (s.length < min) return FAIL(min === 1 ? 'required' : `at least ${min} characters`);
    if (s.length > max) return FAIL(`at most ${max} characters`);
    return re && s !== '' && !re.test(s) ? FAIL('invalid format') : OK(s);
  },
  int: ({ min = -2147483648, max = Number.MAX_SAFE_INTEGER } = {}) => (x) => (Number.isSafeInteger(x) && x >= min && x <= max ? OK(x) : FAIL(`must be a whole number from ${min} to ${max}`)),
  bool: () => (x) => (typeof x === 'boolean' ? OK(x) : FAIL('must be true or false')),
  uuid: () => (x) => (typeof x === 'string' && UUID.test(x) ? OK(x.toLowerCase()) : FAIL('invalid id')),
  oneOf: (list) => (x) => (list.includes(x) ? OK(x) : FAIL(`must be one of ${list.join(', ')}`)),
  date: () => (x) => { const d = new Date(x); return typeof x === 'string' && !Number.isNaN(+d) ? OK(d.toISOString()) : FAIL('invalid date'); },
  nullable: (f) => (x) => (x === null || x === '' ? OK(null) : f(x)),
  arr: (f, { max = 100 } = {}) => (x) => {
    if (!Array.isArray(x)) return FAIL('must be a list');
    if (x.length > max) return FAIL(`at most ${max} entries`);
    const out = [];
    for (let i = 0; i < x.length; i++) { const r = f(x[i]); if (r.error) return FAIL(typeof r.error === 'string' ? `entry ${i + 1}: ${r.error}` : `entry ${i + 1}: ${JSON.stringify(r.error)}`); out.push(r.value); }
    return OK(out);
  },
  obj: (shape) => (x) => {
    if (x === null || typeof x !== 'object' || Array.isArray(x)) return FAIL('must be an object');
    const r = run(shape, x); return r.errors ? FAIL(r.errors) : OK(r.value);
  },
  /** {ar:"..",en:".."}; a bare string is accepted and stored under the given default key. */
  loc: ({ max = 300, required = false, html = null } = {}) => (x) => {
    if (typeof x === 'string') x = { ar: x, en: x };
    if (x === null || typeof x !== 'object' || Array.isArray(x)) return FAIL('must be localised text');
    const out = {};
    for (const [k, t] of Object.entries(x)) {
      if (!/^[a-z]{2}$/.test(k)) return FAIL('invalid locale key');
      if (t === null || t === undefined) continue;
      if (typeof t !== 'string') return FAIL(`${k}: must be text`);
      if (t.length > max) return FAIL(`${k}: at most ${max} characters`);
      out[k] = html ? html(t) : t.trim();
    }
    return required && !Object.values(out).some(Boolean) ? FAIL('required') : OK(out);
  },
  opt: (f, dflt) => Object.assign((x) => f(x), { optional: true, dflt }),
  record: ({ maxKeys = 40, maxLen = 1000 } = {}) => (x) => {
    if (x === null || typeof x !== 'object' || Array.isArray(x)) return FAIL('must be an object');
    if (Object.keys(x).length > maxKeys || JSON.stringify(x).length > maxKeys * maxLen) return FAIL('too large');
    return OK(x);
  },
  /** Site-relative path or http(s) URL. Never javascript:, data: or protocol-relative. */
  url: ({ localOnly = false, max = 500 } = {}) => (x) => {
    if (typeof x !== 'string' || x.length > max) return FAIL('invalid URL');
    const s = x.trim();
    if (/^\/(?![/\\])[^\s\\]*$/.test(s)) return OK(s);
    if (localOnly) return FAIL('must be an uploaded file path');
    try { const u = new URL(s); return ['http:', 'https:'].includes(u.protocol) && !u.username ? OK(u.toString()) : FAIL('invalid URL'); } catch { return FAIL('invalid URL'); }
  },
};
function run(shape, body) {
  const value = {}, errors = {};
  for (const [k, f] of Object.entries(shape)) {
    if (body[k] === undefined) { if (!f.optional) errors[k] = 'required'; else if (f.dflt !== undefined) value[k] = f.dflt; continue; }
    const r = f(body[k]);
    if (r.error) errors[k] = r.error; else value[k] = r.value;
  }
  return Object.keys(errors).length ? { errors } : { value };
}
export function check(shape, body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) throw badRequest('INVALID_BODY', 'A JSON object is expected.');
  const r = run(shape, body);
  if (r.errors) throw invalid(r.errors);
  return r.value;
}
/** Same shape, every field optional and no defaults: for PATCH. */
export const partial = (shape) => Object.fromEntries(Object.entries(shape).map(([k, f]) => [k, Object.assign((x) => f(x), { optional: true })]));

const AMOUNT_KEYS = /^(base|unit|line|sub|grand|total|order|cart|item|shipping|discount|tax|coupon|wallet|currency)?_?(price|total|totals|subtotal|discount|tax|vat|amount|amounts|cost|fee|fees|rate|compareat)$/i;
/** Contract section 9: any client supplied monetary value is refused, at any depth. Merchant-defined `fields` are free text and skipped. */
export function rejectClientAmounts(body, depth = 0) {
  if (body === null || typeof body !== 'object' || depth > 8) return;
  for (const [k, x] of Object.entries(body)) {
    if (!Array.isArray(body) && AMOUNT_KEYS.test(k)) throw badRequest('CLIENT_AMOUNT_REJECTED', `"${k}" is calculated by the server and must not be sent.`);
    if (k !== 'fields') rejectClientAmounts(x, depth + 1);
  }
}
export function paging(q, { size = 20, max = 100 } = {}) {
  const page = Math.min(Math.max(parseInt(q?.page, 10) || 1, 1), 10000);
  const pageSize = Math.min(Math.max(parseInt(q?.pageSize ?? q?.limit, 10) || size, 1), max);
  return { page, pageSize, offset: (page - 1) * pageSize };
}
