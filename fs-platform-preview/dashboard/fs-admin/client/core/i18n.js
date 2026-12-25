import { h } from './dom.js';
let dict = {};
let lang = 'ar';
export const getLang = () => lang;
export const getDir = () => (lang === 'ar' ? 'rtl' : 'ltr');
export function setDict(code, entries) { lang = code; dict = entries; }

export function t(key, vars) {
  const text = dict[key];
  if (text === undefined) { console.warn(`[fs-admin] missing text: ${key}`); return key; }
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k]))) : text;
}
export const has = (key) => dict[key] !== undefined;
/** Falls back to the raw code for server enums this build does not know. */
export const tOr = (key, fallback) => (has(key) ? t(key) : String(fallback ?? ''));

/** Reads a {ar,en} value in the UI language, falling back to whatever is filled in. */
export function loc(value) {
  if (value == null) return '';
  if (typeof value !== 'object') return String(value);
  return value[lang] || value.ar || value.en || Object.values(value).find(Boolean) || '';
}

export async function loadLang(code) {
  const res = await fetch(`${FSB}fs-admin/i18n/${code}.json`);
  if (!res.ok) throw new Error('i18n');
  setDict(code, await res.json());
  document.documentElement.lang = code;
  document.documentElement.dir = getDir();
}
export function rememberLang(code) {
  globalThis.demoCookie = `fs_admin_lang=${code}; Path=/; Max-Age=31536000; SameSite=Lax${demoLocation.protocol === 'https:' ? '; Secure' : ''}`;
}

const locale = () => (lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB');
export const fmtNumber = (n) => new Intl.NumberFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en').format(n ?? 0);
export function fmtDate(iso, withTime = true) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(+d) ? '—' : new Intl.DateTimeFormat(locale(), withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' }).format(d);
}
/** Items of a list in one line, with the comma of the page language. */
export const joined = (items) => items.join(locale().startsWith('ar') ? '، ' : ', ');
export const fmtTime = (iso) => new Intl.DateTimeFormat(locale(), { timeStyle: 'short' }).format(new Date(iso));
/** File size for people: 850 KB, 4.2 MB. */
export function fmtSize(bytes) {
  const mb = bytes >= 1e6;
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en', { style: 'unit', unit: mb ? 'megabyte' : 'kilobyte', unitDisplay: 'short', maximumFractionDigits: mb ? 1 : 0 }).format(bytes / (mb ? 1e6 : 1e3));
}
export const fmtDay = (iso) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso));
export const timeEl = (iso, withTime) => h('time', { datetime: iso || null }, fmtDate(iso, withTime));
/** Codes, slugs, emails and numbers keep their own direction inside Arabic text. */
export const ltr = (text) => h('bdi', { dir: 'ltr', translate: 'no' }, text ?? '—');
