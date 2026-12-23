import { h } from '../core/dom.js';
import { joined, t, loc, ltr, getLang } from '../core/i18n.js';
import { app, sp, seg } from '../core/app.js';
import { page, button, emptyState, badge } from '../core/ui.js';
import { formModal } from '../components/form.js';
import { listing } from '../components/table.js';
import { rowActions, deleteRow } from './catalog.js';
import { money } from './dashboard.js';

/** "sa, AE" -> {codes:['SA','AE'], bad:[]} */
export function parseCountries(text) {
  const all = [...new Set(text.toUpperCase().split(/[\s,،]+/).filter(Boolean))];
  return { codes: all.filter((c) => /^[A-Z]{2}$/.test(c)), bad: all.filter((c) => !/^[A-Z]{2}$/.test(c)) };
}
export function shippingScreen(params, query) {
  const cur = app.currency;
  const country = (c) => { try { return new Intl.DisplayNames([getLang()], { type: 'region' }).of(c); } catch { return c; } };
  const edit = (m) => formModal({
    title: m ? t('shipping.edit') : t('shipping.add'), size: 'lg', onDone: () => list.reload(), values: { active: true, sort: 0, ...m, countries: (m?.countries || ['SA']).join(', ') },
    fields: [{ id: 'name', type: 'text', localized: true, label: t('shipping.name'), required: true, maxLength: 120 }, { id: 'description', type: 'text', localized: true, label: t('field.description'), maxLength: 300 },
      { id: 'price', type: 'money', currency: cur, label: t('shipping.price'), required: true, width: 'half' }, { id: 'freeOver', type: 'money', currency: cur, label: t('shipping.freeOver'), hint: t('field.optional'), width: 'half' },
      { id: 'countries', type: 'code', label: t('shipping.countries'), hint: t('shipping.countriesHint') }, { id: 'cities', type: 'lines', label: t('shipping.cities'), hint: t('shipping.citiesHint') },
      { id: 'minDays', type: 'number', integer: true, min: 0, max: 365, label: t('shipping.minDays'), width: 'half' }, { id: 'maxDays', type: 'number', integer: true, min: 0, max: 365, label: t('shipping.maxDays'), width: 'half' },
      { id: 'sort', type: 'number', integer: true, min: 0, max: 10000, label: t('field.sort'), hint: t('field.sortHint'), width: 'half' }, { id: 'active', type: 'switch', label: t('shipping.active') }],
    onSubmit: (v, f) => {
      const { codes, bad } = parseCountries(v.countries || '');
      if (bad.length) { f.field('countries').setError(t('shipping.badCountry', { list: bad.join(', ') })); f.field('countries').focus(); return false; }
      if (v.minDays != null && v.maxDays != null && v.maxDays < v.minDays) { f.field('maxDays').setError(t('shipping.daysOrder')); f.field('maxDays').focus(); return false; }
      const body = { name: v.name, description: v.description || {}, price: v.price, freeOver: v.freeOver, countries: codes, cities: v.cities, minDays: v.minDays, maxDays: v.maxDays, sort: v.sort ?? 0, active: v.active };
      return m ? app.api.patch(sp(`shipping-methods/${seg(m.id)}`), body) : app.api.post(sp('shipping-methods'), body);
    }
  });
  const list = listing({ query, caption: t('nav.shipping'), fetchPage: (s, signal) => app.api.get(sp('shipping-methods'), { page: s.page }, { signal }),
    empty: () => emptyState(t('shipping.empty'), t('shipping.emptyText'), button(t('shipping.add'), { kind: 'primary', icon: 'plus', onClick: () => { edit(null); } }), 'shipping'),
    columns: [{ id: 'name', label: t('shipping.name'), primary: true, render: (r) => h('button', { type: 'button', class: 'fs-admin-table__link', on: { click: () => edit(r) } }, loc(r.name)) },
      { id: 'where', label: t('shipping.where'), render: (r) => (r.countries?.length ? joined(r.countries.map(country)) : t('shipping.everywhere')) }, { id: 'days', label: t('shipping.days'), render: (r) => (r.minDays == null && r.maxDays == null ? '—' : ltr([...new Set([r.minDays, r.maxDays].filter((x) => x != null))].join('–'))) },
      { id: 'price', label: t('shipping.price'), num: true, render: (r) => money(r.price) }, { id: 'free', label: t('shipping.freeOver'), num: true, render: (r) => money(r.freeOver) }, { id: 'status', label: t('field.status'), render: (r) => badge(r.active === false ? 'inactive' : 'active') },
      { id: 'act', actions: true, render: (r) => rowActions({ name: loc(r.name), onEdit: () => edit(r), onDelete: () => deleteRow({ path: sp(`shipping-methods/${seg(r.id)}`), name: loc(r.name), reload: list.reload }) }) }] });
  return page({ title: t('nav.shipping'), lead: t('shipping.lead'), actions: button(t('shipping.add'), { kind: 'primary', icon: 'plus', onClick: () => { edit(null); } }) }, h('div', { class: 'fs-admin-shipping' }, list));
}
