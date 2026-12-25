// Major-unit text <-> integer minor units, by string arithmetic only (no floats touch an amount).
import { exponentOf } from '../../../fs-core/shared/money.js';

/** One exponent table for the whole platform. */
export const exponent = exponentOf;

export const latin = (s) => s.replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[\u06f0-\u06f9]/g, (d) => d.charCodeAt(0) - 0x6f0);

/** Shared decimal parser. Returns an integer scaled by 10^exp, or null. */
export function parseScaled(input, exp) {
  let s = latin(String(input ?? '')).replace(/[\s\u00a0\u200e\u200f\u066c]/g, '').replace(/\u066b/g, '.');
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); // thousands separators only when well formed
  const m = /^(\d+)(?:\.(\d*))?$/.exec(s) || /^()\.(\d+)$/.exec(s);
  if (!m) return null;
  const frac = (m[2] || '').replace(/0+$/, '');
  if (frac.length > exp) return null; // more precision than the currency has: refuse, never round silently
  const n = Number((m[1] || '0') + frac.padEnd(exp, '0'));
  return Number.isSafeInteger(n) ? n : null;
}
export function scaledToText(n, exp) {
  if (n == null || !Number.isSafeInteger(n)) return '';
  const digits = String(Math.abs(n)).padStart(exp + 1, '0');
  const whole = digits.slice(0, digits.length - exp);
  return (n < 0 ? '-' : '') + (exp ? `${whole}.${digits.slice(-exp)}` : whole);
}
/** '129.5','SAR' -> 12950; invalid -> null */
export const parseMajor = (input, currency) => parseScaled(input, exponent(currency));
export const toMajor = (amount, currency) => scaledToText(amount, exponent(currency));
/** Percent text <-> basis points. '15' -> 1500 */
export const parsePercent = (input) => parseScaled(String(input ?? '').replace(/[%\u066a]/g, ''), 2);
export const toPercent = (bps) => scaledToText(bps, 2).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m));

/** Display only. Intl accepts a decimal string, so large amounts stay exact. */
export function formatMoney(amount, currency, lang = 'en', opts = {}) {
  if (amount == null) return '—';
  const exp = exponent(currency);
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en', { style: 'currency', currency, minimumFractionDigits: opts.compact ? 0 : exp, maximumFractionDigits: opts.compact ? 1 : exp, ...(opts.compact ? { notation: 'compact' } : {}) })
    .format(scaledToText(amount, exp));
}
