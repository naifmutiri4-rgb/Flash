/**
 * Theme settings engine: one validator for CI, admin and server. Pure and isomorphic.
 * Merchant values are untrusted. Nothing reaches CSS as free text: every value is rebuilt
 * from a parsed hex colour, a finite number, or an entry of an allowlist.
 */
import { normalizeHex } from './contrast.js';
import { FONTS } from './fonts.js';
import { sectionSchemas, SLOTS } from './sections.js';

export { FONTS, SLOTS };

export const FIELD_TYPES = Object.freeze([
  'text', 'textarea', 'richtext', 'number', 'range', 'switch', 'select', 'color', 'font',
  'image', 'url', 'product', 'products', 'category', 'categories', 'items',
]);
const LOCALISED = new Set(['text', 'textarea', 'richtext']);
const DEFAULT_MAX = { text: 200, textarea: 1000, richtext: 10000 };
const UNITS = new Set(['', 'px', 'rem', 'em', '%', 'ms', 'ch']);
const CSS_VAR = /^--fs-custom-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FIELD_ID = /^[a-z][a-z0-9_]{0,63}$/;
const THEME_ID = /^[a-z][a-z0-9-]{2,31}$/;
const REF_ID = /^[A-Za-z0-9_-]{1,64}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_SECTIONS = 60;
const own = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Schema-authored CSS value: no terminators, escapes, strings, comments or loading functions. */
export function isSafeCssValue(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 200
    && /^[a-zA-Z0-9 .,%()#/+*-]+$/.test(value) && !value.includes('/*') && !value.includes('*/')
    && !/(?:url|image|image-set|src|expression|attr|element|paint)\s*\(/i.test(value);
}

/** Relative, http(s), mailto and tel only. */
export function isSafeUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  if (/[\u0000-\u0020\u007f-\u009f\u2028\u2029\\"'<>`]/.test(value)) return false;
  if (value.startsWith('//')) return false;
  if (/^[/#?]/.test(value)) return true;
  if (/^https?:\/\/[^/]/i.test(value) || /^mailto:[^:]+@[^:]+$/i.test(value) || /^tel:\+?[0-9-]+$/i.test(value)) return true;
  return !/^[^/?#]*:/.test(value) && /^[A-Za-z0-9_-]/.test(value);
}
const isSafeImageUrl = (v) => isSafeUrl(v) && (/^https:\/\//i.test(v) || /^\/[^/]/.test(v));

/* ------------------------------------------------------------------ schema */

export class SchemaError extends Error {
  constructor(errors) {
    super(`Invalid theme schema: ${errors.map((e) => `${e.path}: ${e.message}`).join('; ')}`);
    this.name = 'SchemaError';
    this.code = 'SCHEMA_INVALID';
    this.errors = errors;
  }
}

const isLabel = (l) => isPlain(l) && typeof l.ar === 'string' && l.ar !== '' && typeof l.en === 'string' && l.en !== '';

function checkFields(fields, path, errors, { nested = false } = {}) {
  if (!Array.isArray(fields)) { errors.push({ path, code: 'FIELDS', message: 'fields must be an array' }); return; }
  const ids = new Set();
  fields.forEach((f, i) => {
    const at = `${path}[${i}]`;
    const bad = (code, message) => errors.push({ path: `${at}${f?.id ? `(${f.id})` : ''}`, code, message });
    if (!isPlain(f)) { bad('FIELD', 'field must be an object'); return; }
    if (!FIELD_ID.test(f.id ?? '') || FORBIDDEN_KEYS.has(f.id)) bad('FIELD_ID', 'id must match ^[a-z][a-z0-9_]*$');
    else if (ids.has(f.id)) bad('FIELD_DUPLICATE', 'duplicate id');
    ids.add(f.id);
    if (!FIELD_TYPES.includes(f.type)) { bad('FIELD_TYPE', `unknown field type "${f.type}"`); return; }
    if (!isLabel(f.label)) bad('FIELD_LABEL', 'label needs non-empty ar and en');
    if (own(f, 'cssVar') && (nested || !CSS_VAR.test(f.cssVar))) bad('CSS_VAR', 'cssVar must be a --fs-custom-* name on a theme-level field');
    if (own(f, 'unit') && !UNITS.has(f.unit)) bad('UNIT', `unknown unit "${f.unit}"`);
    if (f.type === 'range' && !(Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max)) bad('RANGE', 'range needs min and max');
    if (f.type === 'select') {
      if (!Array.isArray(f.options) || f.options.length === 0) bad('OPTIONS', 'select needs options');
      else for (const o of f.options) {
        if (!isPlain(o) || typeof o.value !== 'string' || !isLabel(o.label)) { bad('OPTIONS', 'each option needs value and label'); continue; }
        if (own(o, 'css') && !isSafeCssValue(o.css)) bad('OPTION_CSS', `unsafe css in option "${o.value}"`);
        if (own(f, 'cssVar') && !own(o, 'css')) bad('OPTION_CSS', `option "${o.value}" needs css because the field has cssVar`);
        for (const [name, css] of Object.entries(o.cssVars ?? {})) {
          if (nested || !CSS_VAR.test(name) || !isSafeCssValue(css)) bad('OPTION_CSS', `unsafe cssVars in option "${o.value}"`);
        }
      }
    }
    if (own(f, 'cssVar') && !['color', 'font', 'number', 'range', 'select'].includes(f.type)) bad('CSS_VAR', `type ${f.type} cannot produce CSS`);
    if (f.type === 'items') {
      if (nested) bad('ITEMS_NESTED', 'items cannot be nested');
      else checkFields(f.fields, `${at}.fields`, errors, { nested: true });
      for (const k of ['min', 'max']) if (own(f, k) && !(Number.isInteger(f[k]) && f[k] >= 0)) bad('ITEMS_BOUNDS', `${k} must be a non-negative integer`);
    }
    for (const c of f.conditions ?? []) {
      if (!isPlain(c) || !['=', '!='].includes(c.op) || !own(c, 'value')) bad('CONDITION', 'condition needs field, op (= or !=) and value');
    }
  });
  fields.forEach((f, i) => {
    for (const c of f?.conditions ?? []) {
      if (isPlain(c) && !ids.has(c.field) && !(path.startsWith('groups'))) {
        errors.push({ path: `${path}[${i}](${f.id})`, code: 'CONDITION_FIELD', message: `condition refers to unknown field "${c.field}"` });
      }
    }
  });
}

/** Structural check of a (merged) schema. Unknown field types are errors. */
export function validateSchema(schema) {
  const errors = [];
  if (!isPlain(schema)) return { ok: false, errors: [{ path: '', code: 'SCHEMA', message: 'schema must be an object' }] };
  const groups = Array.isArray(schema.groups) ? schema.groups : [];
  if (!Array.isArray(schema.groups)) errors.push({ path: 'groups', code: 'GROUPS', message: 'groups must be an array' });
  const all = new Map();
  groups.forEach((g, i) => {
    if (!isPlain(g) || !/^[a-z][a-z0-9_-]*$/.test(g.id ?? '') || !isLabel(g.label)) errors.push({ path: `groups[${i}]`, code: 'GROUP', message: 'group needs id and label {ar,en}' });
    checkFields(g?.fields, `groups[${i}].fields`, errors);
    for (const f of Array.isArray(g?.fields) ? g.fields : []) {
      if (!isPlain(f)) continue;
      if (all.has(f.id)) errors.push({ path: `groups[${i}].fields(${f.id})`, code: 'FIELD_DUPLICATE', message: 'id is used in another group' });
      all.set(f.id, f);
    }
  });
  for (const [id, f] of all) {
    for (const c of f.conditions ?? []) if (!all.has(c?.field)) errors.push({ path: id, code: 'CONDITION_FIELD', message: `condition refers to unknown field "${c?.field}"` });
  }
  (schema.contrastPairs ?? []).forEach((p, i) => {
    if (all.get(p?.fg)?.type !== 'color' || all.get(p?.bg)?.type !== 'color' || !(p.min >= 1 && p.min <= 21)) {
      errors.push({ path: `contrastPairs[${i}]`, code: 'CONTRAST_PAIR', message: 'fg and bg must be colour fields and min a ratio' });
    }
  });
  for (const type of schema.sections?.allowed ?? []) {
    if (!own(sectionSchemas, type)) errors.push({ path: 'sections.allowed', code: 'SECTION_TYPE', message: `unknown section "${type}"` });
  }
  return { ok: errors.length === 0, errors };
}

/** Merges a theme's schema over the shared base (by group id and field id). Throws SchemaError. */
export function mergeSchema(base, theme = {}) {
  const out = structuredClone(base);
  const over = structuredClone(theme ?? {});
  out.groups ??= [];
  for (const group of over.groups ?? []) {
    let target = out.groups.find((g) => g.id === group.id);
    if (!target) { target = { ...group, fields: [] }; out.groups.push(target); }
    else if (group.label) target.label = group.label;
    for (const field of group.fields ?? []) {
      // A theme may refine a base field wherever it lives, but never redirect its type or CSS variable.
      const holder = out.groups.find((g) => g.fields.some((f) => f.id === field.id));
      if (!holder) { target.fields.push(field); continue; }
      const current = holder.fields.find((f) => f.id === field.id);
      const { type, cssVar } = current;
      if (own(field, 'type') && field.type !== type) {
        throw new SchemaError([{ path: field.id, code: 'FIELD_TYPE_CHANGED', message: `type cannot change from ${type} to ${field.type}` }]);
      }
      Object.assign(current, field, { type }, cssVar ? { cssVar } : {});
    }
  }
  const pairs = new Map((out.contrastPairs ?? []).map((p) => [`${p.fg}/${p.bg}`, p]));
  for (const p of over.contrastPairs ?? []) {
    const key = `${p.fg}/${p.bg}`;
    // Themes can raise a minimum, not lower it.
    pairs.set(key, { ...p, min: Math.max(p.min ?? 4.5, pairs.get(key)?.min ?? 0) });
  }
  out.contrastPairs = [...pairs.values()];
  if (over.sections) out.sections = { ...out.sections, ...over.sections };
  if (over.$version) out.$version = over.$version;
  const check = validateSchema(out);
  if (!check.ok) throw new SchemaError(check.errors);
  return out;
}

const allFields = (schema) => (schema.groups ?? []).flatMap((g) => g.fields ?? []);

function emptyValue(field) {
  switch (field.type) {
    case 'text': case 'textarea': case 'richtext': return field.localized === false ? '' : { ar: '', en: '' };
    case 'number': case 'range': return field.min ?? 0;
    case 'switch': return false;
    case 'select': return field.options[0].value;
    case 'color': return '#000000';
    case 'font': return 'ibm-plex-sans-arabic';
    case 'products': case 'categories': case 'items': return [];
    case 'url': return '';
    default: return null; // image, product, category
  }
}
const fieldDefault = (f) => (own(f, 'default') ? structuredClone(f.default) : emptyValue(f));

/** Default value of every field: accepts a theme schema or a section schema / field list. */
export function defaults(schema) {
  const fields = Array.isArray(schema) ? schema : schema.fields ?? allFields(schema);
  return Object.fromEntries(fields.map((f) => [f.id, fieldDefault(f)]));
}

/** True when all of the field's `conditions` match. */
export function isVisible(field, values = {}) {
  return (field.conditions ?? []).every(({ field: id, op, value }) => {
    const equal = (own(values, id) ? values[id] : undefined) === value;
    return op === '!=' ? !equal : equal;
  });
}

/* ------------------------------------------------------------------ values */

const MESSAGES = {
  REQUIRED: { ar: 'هذا الحقل مطلوب', en: 'This field is required' },
  TYPE: { ar: 'نوع القيمة غير صحيح', en: 'Wrong value type' },
  TOO_LONG: { ar: 'النص أطول من المسموح', en: 'Text is too long' },
  OUT_OF_RANGE: { ar: 'القيمة خارج النطاق المسموح', en: 'Value is out of range' },
  OPTION: { ar: 'اختر قيمة من القائمة', en: 'Choose one of the listed values' },
  COLOR: { ar: 'اكتب لونًا بصيغة ‎#rrggbb', en: 'Use a #rrggbb colour' },
  FONT: { ar: 'هذا الخط غير متاح', en: 'This font is not available' },
  URL: { ar: 'الرابط غير صالح', en: 'The link is not valid' },
  IMAGE: { ar: 'الصورة غير صالحة', en: 'The image is not valid' },
  REF: { ar: 'العنصر المختار غير صالح', en: 'The selected item is not valid' },
  TOO_FEW: { ar: 'عدد العناصر أقل من المطلوب', en: 'Too few items' },
  TOO_MANY: { ar: 'عدد العناصر أكثر من المسموح', en: 'Too many items' },
  UNKNOWN: { ar: 'إعداد غير معروف وتم تجاهله', en: 'Unknown setting, ignored' },
  SECTION_TYPE: { ar: 'نوع القسم غير معروف', en: 'Unknown section type' },
  SECTION_ID: { ar: 'معرّف القسم غير صالح أو مكرر', en: 'Section id is invalid or repeated' },
  SECTION_SLOT: { ar: 'هذا القسم لا يعمل في هذا الموضع', en: 'This section cannot be placed here' },
  SECTION_DISABLED: { ar: 'القسم محفوظ لكنه معطّل لأن الثيم الحالي لا يدعمه', en: 'Section kept but disabled: the current theme does not support it' },
};
/** Localised text for an error or warning produced here. */
export const describeError = (error, locale = 'en') => MESSAGES[error.code]?.[locale] ?? MESSAGES[error.code]?.en ?? error.code;
const problem = (field, code) => ({ field, code, message: MESSAGES[code].en });

const isEmpty = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0)
  || (isPlain(v) && 'ar' in v && 'en' in v && !String(v.ar).trim() && !String(v.en).trim());
// Control characters except tab / newline have no place in content.
const cleanText = (s) => s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');

const INVALID = Symbol('invalid');
/** Returns a clean value, or INVALID after recording an error. */
function coerce(field, value, path, errors) {
  const fail = (code, at = path) => { errors.push(problem(at, code)); return INVALID; };
  const text = (s, at) => {
    if (typeof s !== 'string') return fail('TYPE', at);
    const clean = cleanText(s);
    return clean.length > (field.maxLength ?? DEFAULT_MAX[field.type]) ? fail('TOO_LONG', at) : clean;
  };
  if (LOCALISED.has(field.type)) {
    if (field.localized === false) return text(value, path);
    if (typeof value === 'string') { const s = text(value, path); return s === INVALID ? INVALID : { ar: s, en: s }; }
    if (!isPlain(value)) return fail('TYPE');
    const ar = text(value.ar ?? '', `${path}.ar`);
    const en = text(value.en ?? '', `${path}.en`);
    return ar === INVALID || en === INVALID ? INVALID : { ar, en };
  }
  switch (field.type) {
    case 'number': case 'range':
      if (typeof value !== 'number' || !Number.isFinite(value)) return fail('TYPE');
      return value < (field.min ?? -1e6) || value > (field.max ?? 1e6) ? fail('OUT_OF_RANGE') : value;
    case 'switch': return typeof value === 'boolean' ? value : fail('TYPE');
    case 'select': return field.options.some((o) => o.value === value) ? value : fail('OPTION');
    case 'color': return normalizeHex(value) ?? fail('COLOR');
    case 'font': return typeof value === 'string' && own(FONTS, value) ? value : fail('FONT');
    case 'url': return value === '' || isSafeUrl(value) ? value : fail('URL');
    case 'image': {
      if (value === null || value === '') return null;
      const img = typeof value === 'string' ? { url: value } : value;
      if (!isPlain(img) || !isSafeImageUrl(img.url)) return fail('IMAGE');
      const size = (n) => (Number.isInteger(n) && n > 0 && n <= 10000 ? n : null);
      const alt = isPlain(img.alt) ? img.alt : { ar: img.alt ?? '', en: img.alt ?? '' };
      const altText = (s) => cleanText(typeof s === 'string' ? s : '').slice(0, 300);
      return { url: img.url, alt: { ar: altText(alt.ar), en: altText(alt.en) }, width: size(img.width), height: size(img.height) };
    }
    case 'product': case 'category':
      if (value === null || value === '') return null;
      return typeof value === 'string' && REF_ID.test(value) ? value : fail('REF');
    case 'products': case 'categories':
      if (!Array.isArray(value)) return fail('TYPE');
      if (value.length > (field.max ?? 50)) return fail('TOO_MANY');
      return value.every((v) => typeof v === 'string' && REF_ID.test(v)) ? [...new Set(value)] : fail('REF');
    case 'items': {
      if (!Array.isArray(value)) return fail('TYPE');
      if (value.length > (field.max ?? 24)) return fail('TOO_MANY');
      if (value.length < (field.min ?? 0)) errors.push(problem(path, 'TOO_FEW'));
      return value.map((row, i) => {
        if (!isPlain(row)) { fail('TYPE', `${path}[${i}]`); return defaults(field.fields); }
        return validateFields(field.fields, row, `${path}[${i}].`, errors, []);
      });
    }
    default: return fail('TYPE');
  }
}

function validateFields(fields, input, prefix, errors, warnings) {
  const values = {};
  const pending = [];
  for (const field of fields) {
    const path = `${prefix}${field.id}`;
    if (!own(input, field.id) || input[field.id] === undefined) { values[field.id] = fieldDefault(field); continue; }
    const found = [];
    const clean = coerce(field, input[field.id], path, found);
    values[field.id] = clean === INVALID ? fieldDefault(field) : clean;
    pending.push({ field, found });
  }
  // Conditions need the complete value set, so visibility is decided last.
  for (const { field, found } of pending) if (isVisible(field, values)) errors.push(...found);
  for (const field of fields) {
    if (field.required && isVisible(field, values) && isEmpty(values[field.id])) errors.push(problem(`${prefix}${field.id}`, 'REQUIRED'));
  }
  const known = new Set(fields.map((f) => f.id));
  for (const key of Object.keys(input)) if (!known.has(key)) warnings.push(problem(`${prefix}${key.slice(0, 64)}`, 'UNKNOWN'));
  return values;
}

/**
 * `values` is always complete and safe (invalid entries fall back to their default), so it can be
 * rendered even when `ok` is false. Unknown keys are dropped with a warning.
 */
export function validateSettings(schema, input) {
  const errors = [];
  const warnings = [];
  if (input != null && !isPlain(input)) errors.push(problem('', 'TYPE'));
  const values = validateFields(allFields(schema), isPlain(input) ? input : {}, '', errors, warnings);
  return { ok: errors.length === 0, values, errors, warnings };
}

/**
 * Sections the theme does not allow are KEPT with `disabled: true` plus a warning, so switching
 * themes never loses merchant content. Types unknown to the platform are errors.
 */
export function validateSections(schema, input) {
  const errors = [];
  const warnings = [];
  const sections = [];
  if (!Array.isArray(input)) return { ok: false, sections, errors: [problem('sections', 'TYPE')], warnings };
  if (input.length > MAX_SECTIONS) errors.push(problem('sections', 'TOO_MANY'));
  const allowed = schema?.sections?.allowed;
  const ids = new Set();
  input.slice(0, MAX_SECTIONS).forEach((s, i) => {
    const at = `sections[${i}]`;
    if (!isPlain(s)) { errors.push(problem(at, 'TYPE')); return; }
    if (typeof s.type !== 'string' || !own(sectionSchemas, s.type)) { errors.push(problem(`${at}.type`, 'SECTION_TYPE')); return; }
    const def = sectionSchemas[s.type];
    let id = s.id;
    if (id === undefined) { let n = i + 1; do { id = `${s.type}-${n}`; n += 1; } while (ids.has(id) || input.some((x) => x?.id === id)); }
    if (typeof id !== 'string' || !REF_ID.test(id) || ids.has(id)) { errors.push(problem(`${at}.id`, 'SECTION_ID')); return; }
    ids.add(id);
    const slot = s.slot ?? def.slots[0];
    if (!def.slots.includes(slot)) { errors.push(problem(`${at}.slot`, 'SECTION_SLOT')); return; }
    const settings = isPlain(s.settings) ? s.settings : {};
    if (s.settings !== undefined && !isPlain(s.settings)) errors.push(problem(`${at}.settings`, 'TYPE'));
    const out = { id, type: s.type, slot, hidden: s.hidden === true, settings: validateFields(def.fields, settings, `${at}.settings.`, errors, warnings) };
    if (typeof s.name === 'string' && s.name.trim()) out.name = cleanText(s.name).slice(0, 80);
    if (Array.isArray(allowed) && !allowed.includes(s.type)) {
      out.disabled = true;
      warnings.push(problem(at, 'SECTION_DISABLED'));
    }
    sections.push(out);
  });
  return { ok: errors.length === 0, sections, errors, warnings };
}

/* --------------------------------------------------------------------- css */

function cssFor(field, value) {
  switch (field.type) {
    case 'color': return normalizeHex(value);
    case 'font': return typeof value === 'string' && own(FONTS, value) ? FONTS[value].stack : null;
    case 'number': case 'range': {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < (field.min ?? -1e6) || value > (field.max ?? 1e6)) return null;
      const unit = field.unit ?? '';
      return UNITS.has(unit) ? `${Number(value.toFixed(4))}${unit}` : null;
    }
    case 'select': {
      const option = field.options?.find((o) => o.value === value);
      return option && isSafeCssValue(option.css) ? option.css : null;
    }
    default: return null;
  }
}

/** `[data-fs-theme="<id>"] { --fs-custom-*: … }`. Invalid values fall back to the default, then are omitted. */
export function settingsToCss(schema, values, themeId) {
  if (typeof themeId !== 'string' || !THEME_ID.test(themeId)) throw new TypeError('Invalid theme id');
  const input = isPlain(values) ? values : {};
  const lines = new Map();
  for (const field of allFields(schema)) {
    const given = own(input, field.id) ? input[field.id] : undefined;
    if (own(field, 'cssVar') && CSS_VAR.test(field.cssVar)) {
      const css = cssFor(field, given) ?? cssFor(field, field.default);
      if (css !== null) lines.set(field.cssVar, css);
    }
    if (field.type === 'select') {
      const option = field.options?.find((o) => o.value === given) ?? field.options?.find((o) => o.value === field.default);
      for (const [name, css] of Object.entries(option?.cssVars ?? {})) if (CSS_VAR.test(name) && isSafeCssValue(css)) lines.set(name, css);
    }
  }
  return `[data-fs-theme="${themeId}"] {\n${[...lines].map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;
}
