// Display helpers only: Money = { amount: integer minor units, currency: ISO 4217 }. No arithmetic on totals here.

/** Currencies whose minor unit is not 1/100 (ISO 4217). Single source for the platform: import it, do not copy it. */
export const CURRENCY_EXPONENTS = Object.freeze({
  BIF: 0, CLP: 0, DJF: 0, GNF: 0, ISK: 0, JPY: 0, KMF: 0, KRW: 0, PYG: 0, RWF: 0, UGX: 0, VND: 0, VUV: 0, XAF: 0, XOF: 0, XPF: 0,
  BHD: 3, IQD: 3, JOD: 3, KWD: 3, LYD: 3, OMR: 3, TND: 3,
});

export function exponentOf(currency) {
  const code = String(currency).toUpperCase();
  return Object.hasOwn(CURRENCY_EXPONENTS, code) ? CURRENCY_EXPONENTS[code] : 2;
}

/** Exact decimal string, without floating point. */
export function toDecimalString({ amount, currency }) {
  if (!Number.isSafeInteger(amount)) throw new TypeError('Money.amount must be an integer in minor units');
  const exp = exponentOf(currency);
  const digits = String(Math.abs(amount)).padStart(exp + 1, '0');
  const cut = digits.length - exp;
  return (amount < 0 ? '-' : '') + digits.slice(0, cut) + (exp ? `.${digits.slice(cut)}` : '');
}

// Digits, or groups of three joined by one kind of separator ("," or "\u066c"); then an optional decimal part after "." or "\u066b".
const MAJOR = /^(-?)(\d+|[1-9]\d{0,2}(?:,\d{3})+|[1-9]\d{0,2}(?:\u066c\d{3})+)(?:[.\u066b](\d+))?$/;

/**
 * "1,234.5" + SAR => 123450. Accepts Arabic-Indic digits and separators.
 * Returns null for anything ambiguous ("1,2" could mean 1.2 or 12) or more precise than the currency.
 */
export function parseMajor(text, currency) {
  const exp = exponentOf(currency);
  const value = String(text ?? '').trim()
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x6f0));
  const [, sign, whole, fraction = ''] = MAJOR.exec(value) ?? [];
  if (whole === undefined || fraction.length > exp) return null;
  const amount = Number(sign + whole.replace(/[,\u066c]/g, '') + fraction.padEnd(exp, '0'));
  return Number.isSafeInteger(amount) ? amount : null;
}

export const isZero = (money) => !money || money.amount === 0;

const cache = new Map();
export function formatMoney(money, locale = 'en') {
  if (!money || !Number.isSafeInteger(money.amount)) return '';
  const key = `${locale}|${money.currency}`;
  let formatter = cache.get(key);
  if (!formatter) {
    const exp = exponentOf(money.currency);
    formatter = new Intl.NumberFormat(latinLocale(locale), {
      style: 'currency', currency: money.currency, minimumFractionDigits: exp, maximumFractionDigits: exp,
    });
    cache.set(key, formatter);
  }
  return formatter.format(toDecimalString(money));
}

/** Locale tag that always yields Latin digits. */
export function latinLocale(locale) {
  return new Intl.Locale(locale, { numberingSystem: 'latn' }).toString();
}

export function formatDate(iso, locale = 'en', options = { dateStyle: 'medium' }) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(latinLocale(locale), { calendar: 'gregory', ...options }).format(date);
}
