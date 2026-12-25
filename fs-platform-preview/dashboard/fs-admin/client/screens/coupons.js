import { h } from '../core/dom.js';
import { t, ltr, fmtNumber, fmtDate } from '../core/i18n.js';
import { app, sp, seg } from '../core/app.js';
import { page, button, emptyState, badge } from '../core/ui.js';
import { toPercent } from '../core/money.js';
import { formModal } from '../components/form.js';
import { listing } from '../components/table.js';
import { rowActions, deleteRow } from './catalog.js';
import { money } from './dashboard.js';

/** Form values <-> API body. Percent is stored as basis points, fixed as minor units. */
export function couponBody(v) {
  return { code: v.code.trim().toUpperCase(), type: v.type, value: v.type === 'percent' ? v.percent : v.type === 'fixed' ? v.fixed : 0, maxDiscount: v.type === 'percent' ? v.maxDiscount : null, minSubtotal: v.minSubtotal ?? 0,
    usageLimit: v.usageLimit, perCustomerLimit: v.perCustomerLimit, startsAt: v.startsAt, endsAt: v.endsAt, active: v.active };
}
export function couponState(c, now = Date.now()) {
  if (!c.active) return 'inactive';
  if (c.endsAt && new Date(c.endsAt) < now) return 'expired';
  if (c.startsAt && new Date(c.startsAt) > now) return 'scheduled';
  return c.usageLimit != null && c.usedCount >= c.usageLimit ? 'used_up' : 'active';
}
export function couponsScreen(params, query) {
  const cur = app.currency;
  const edit = (c) => formModal({
    title: c ? t('coupons.edit') : t('coupons.add'), size: 'lg', onDone: () => list.reload(),
    values: { type: 'percent', active: true, ...c, percent: c?.type === 'percent' ? c.value : null, fixed: c?.type === 'fixed' ? c.value : null, minSubtotal: c?.minSubtotal || null },
    groups: [{ fields: [
      { id: 'code', type: 'code', label: t('coupons.code'), hint: t('coupons.codeHint'), required: true, maxLength: 40, width: 'half' },
      { id: 'type', type: 'select', label: t('coupons.type'), width: 'half', options: ['percent', 'fixed', 'free_shipping'].map((v) => ({ value: v, label: t(`coupons.type.${v}`) })) },
      { id: 'percent', type: 'percent', label: t('coupons.percent'), required: true, width: 'half', when: (v) => v.type === 'percent' }, { id: 'fixed', type: 'money', currency: cur, label: t('coupons.fixed'), required: true, width: 'half', when: (v) => v.type === 'fixed' },
      { id: 'maxDiscount', type: 'money', currency: cur, label: t('coupons.max'), hint: t('field.optional'), width: 'half', when: (v) => v.type === 'percent' }, { id: 'minSubtotal', type: 'money', currency: cur, label: t('coupons.min'), hint: t('field.optional'), width: 'half' }] },
    { title: t('coupons.limits'), fields: [{ id: 'usageLimit', type: 'number', integer: true, min: 1, label: t('coupons.usage'), hint: t('coupons.noLimit'), width: 'half' }, { id: 'perCustomerLimit', type: 'number', integer: true, min: 1, label: t('coupons.perCustomer'), hint: t('coupons.noLimit'), width: 'half' },
      { id: 'startsAt', type: 'datetime', label: t('coupons.starts'), hint: t('field.optional'), width: 'half' }, { id: 'endsAt', type: 'datetime', label: t('coupons.ends'), hint: t('field.optional'), width: 'half' }, { id: 'active', type: 'switch', label: t('coupons.active') }] }],
    onSubmit: (v, f) => {
      if (v.startsAt && v.endsAt && v.endsAt <= v.startsAt) { f.field('endsAt').setError(t('coupons.order')); f.field('endsAt').focus(); return false; }
      if (v.type === 'percent' && (v.percent < 1 || v.percent > 10000)) { f.field('percent').setError(t('field.percentInvalid', { digits: 2 })); f.field('percent').focus(); return false; }
      return c ? app.api.patch(sp(`coupons/${seg(c.id)}`), couponBody(v)) : app.api.post(sp('coupons'), couponBody(v));
    }
  });
  const list = listing({ query, caption: t('nav.coupons'), fetchPage: (s, signal) => app.api.get(sp('coupons'), { page: s.page }, { signal }),
    empty: () => emptyState(t('coupons.empty'), t('coupons.emptyText'), button(t('coupons.add'), { kind: 'primary', icon: 'plus', onClick: () => { edit(null); } }), 'coupons'),
    columns: [{ id: 'code', label: t('coupons.code'), primary: true, render: (r) => h('button', { type: 'button', class: 'fs-admin-table__link fs-admin-coupons__code', dir: 'ltr', on: { click: () => edit(r) } }, r.code) },
      { id: 'value', label: t('coupons.value'), render: (r) => (r.type === 'percent' ? ltr(`${toPercent(r.value)}%`) : r.type === 'fixed' ? money(r.value) : t('coupons.type.free_shipping')) },
      { id: 'used', label: t('coupons.used'), num: true, render: (r) => ltr(r.usageLimit != null ? `${fmtNumber(r.usedCount)} / ${fmtNumber(r.usageLimit)}` : fmtNumber(r.usedCount)) },
      { id: 'ends', label: t('coupons.ends'), render: (r) => fmtDate(r.endsAt) }, { id: 'status', label: t('field.status'), render: (r) => badge(couponState(r)) },
      { id: 'act', actions: true, render: (r) => rowActions({ name: r.code, onEdit: () => edit(r), onDelete: () => deleteRow({ path: sp(`coupons/${seg(r.id)}`), name: r.code, reload: list.reload }) }) }] });
  return page({ title: t('nav.coupons'), actions: button(t('coupons.add'), { kind: 'primary', icon: 'plus', onClick: () => { edit(null); } }) }, h('div', { class: 'fs-admin-coupons' }, list));
}
