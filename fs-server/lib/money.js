// Integer minor-unit arithmetic. All rounding is half-up on non-negative integers, done once per documented step:
//  1. currency conversion: per unit price (then multiplied by quantity), per fixed coupon, per shipping price
//  2. percentage discount: once on the order subtotal
//  3. tax: once on (subtotal - discount + shipping)
import { exponentOf } from '../../fs-core/shared/money.js';
/** One table for server and browser: a difference here would be a hundredfold price error. */
export const exponent = exponentOf;
export const money = (amount, currency) => ({ amount, currency });
export function safeInt(big) {
  const n = Number(big);
  if (!Number.isSafeInteger(n)) throw new RangeError('amount out of range');
  return n;
}
/** Half-up division of non-negative integers. */
export const divRound = (num, den) => (BigInt(num) * 2n + BigInt(den)) / (BigInt(den) * 2n);
const RATE = 100000000n;
export const parseRate = (rate) => {
  const m = /^(\d{1,12})(?:\.(\d+))?$/.exec(String(rate));
  if (!m) throw new RangeError('invalid rate');
  return BigInt(m[1]) * RATE + BigInt((m[2] || '').padEnd(8, '0').slice(0, 8));
};
/** rate = target major units per 1 base major unit. */
export function convert(amount, from, to, rate) {
  if (from === to) return amount;
  const d = exponent(to) - exponent(from);
  const num = BigInt(amount) * parseRate(rate) * (d > 0 ? 10n ** BigInt(d) : 1n);
  return safeInt(divRound(num, RATE * (d < 0 ? 10n ** BigInt(-d) : 1n)));
}
/** Inverse conversion (target -> base), used for reporting totals only. */
export function toBase(amount, base, currency, rate) {
  if (base === currency) return amount;
  const d = exponent(base) - exponent(currency);
  const num = BigInt(amount) * RATE * (d > 0 ? 10n ** BigInt(d) : 1n);
  return safeInt(divRound(num, parseRate(rate) * (d < 0 ? 10n ** BigInt(-d) : 1n)));
}
export const percentOf = (amount, bps) => safeInt(divRound(BigInt(amount) * BigInt(bps), 10000));
/** Tax contained in a tax-inclusive amount, or tax to add on top of an exclusive one. */
export const taxOf = (amount, bps, included) => (included ? safeInt(divRound(BigInt(amount) * BigInt(bps), 10000 + bps)) : percentOf(amount, bps));
