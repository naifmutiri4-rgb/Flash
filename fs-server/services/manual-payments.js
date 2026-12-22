// Payment methods without a gateway: nothing here can mark an order paid by itself, a merchant confirms every payment (orders.admin.confirmPayment).
import { convert, money } from '../lib/money.js';
import { pick } from '../lib/i18n.js';
import { check, v } from '../lib/validate.js';
import { invalid } from '../lib/errors.js';
import { covers } from './cart.js';

const hours = (max) => v.int({ min: 1, max });
const line = (max) => v.opt(v.str({ max }), '');
const SHAPES = {
  bank_transfer: { accounts: v.opt(v.arr(v.obj({ bankName: v.str({ min: 1, max: 120 }), accountName: v.str({ min: 1, max: 160 }), iban: v.opt(v.str({ max: 42 }), ''), accountNumber: line(40), swift: line(11) }), { max: 5 }), []),
    instructions: v.opt(v.loc({ max: 1000 }), {}), expiryHours: v.opt(hours(336), 48) },
  cod: { fee: v.opt(v.int({ min: 0, max: 1e9 }), 0), countries: v.opt(v.arr(v.str({ min: 2, max: 2, re: /^[A-Z]{2}$/ }), { max: 250 }), []), cities: v.opt(v.arr(v.str({ min: 1, max: 100 }), { max: 500 }), []),
    instructions: v.opt(v.loc({ max: 1000 }), {}), expiryHours: v.opt(hours(2160), 336) },
};
export const MANUAL = {
  bank_transfer: { id: 'bank_transfer', label: { ar: 'تحويل بنكي', en: 'Bank transfer' } },
  cod: { id: 'cod', label: { ar: 'الدفع عند الاستلام', en: 'Cash on delivery' } },
};
export const isManual = (id) => Object.hasOwn(MANUAL, id ?? '');

/** ISO 13616 check digits: a mistyped IBAN would send a customer's money elsewhere. */
export function validIban(s) {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  let r = 0;
  for (const ch of s.slice(4) + s.slice(0, 4)) r = Number(`${r}${parseInt(ch, 36)}`) % 97;
  return r === 1;
}
export function cleanConfig(id, input) {
  const c = check(SHAPES[id], input ?? {});
  for (const [i, a] of (c.accounts ?? []).entries()) {
    a.iban = a.iban.replace(/\s+/g, '').toUpperCase();
    if (a.iban && !validIban(a.iban)) throw invalid({ [`accounts.${i}.iban`]: 'this IBAN is not valid' });
    if (!a.iban && !a.accountNumber) throw invalid({ [`accounts.${i}.iban`]: 'enter an IBAN or an account number' });
  }
  return c;
}
export const configured = (id, cfg) => id !== 'bank_transfer' || cfg.accounts.length > 0;

export async function readManual(c) {
  const { rows } = await c.query("SELECT * FROM payment_settings WHERE provider IN ('bank_transfer','cod')");
  return Object.values(MANUAL).map((m) => { const r = rows.find((x) => x.provider === m.id); return { ...m, enabled: Boolean(r?.enabled), config: cleanConfig(m.id, r?.public_config) }; });
}
/** Why a method cannot be used for this order; null when it can. `ctx` = { physicalOnly, destination }. */
export function refusal(m, ctx) {
  if (m.id !== 'cod' || !ctx) return null;
  if (!ctx.physicalOnly) return 'physical_only';
  return covers(m.config, ctx.destination ?? {}) ? null : 'not_in_area';
}
/** What the storefront may know before an order exists. Bank details are not part of it. */
export function publicMethod(m, o) {
  const fee = m.config.fee ? convert(m.config.fee, o.base, o.currency, o.rate) : 0;
  return { id: m.id, label: m.label, kind: 'manual', ...(fee ? { fee: money(fee, o.currency) } : {}) };
}
/** Shown to the owner of an unpaid order only. */
export function instructionsFor(m, order, o) {
  if (!m) return null;
  return { ...(m.id === 'bank_transfer' ? { accounts: m.config.accounts, reference: order.number } : {}), text: pick(m.config.instructions, o.locale, o.fallback) || null,
    amount: money(order.total - order.wallet_applied, order.currency), expiresAt: order.expires_at };
}
