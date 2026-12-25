import { h } from '../core/dom.js';
import { t, loc, fmtNumber } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, linkButton, badge, emptyState } from '../core/ui.js';
import { formatMoney } from '../core/money.js';
import { getLang } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { can } from '../core/permissions.js';
import { formModal } from '../components/form.js';
import { listing } from '../components/table.js';
import { rowActions, deleteRow } from './catalog.js';
import { TYPES } from './product-model.js';

export function productsScreen(params, query) {
  const href = (r) => storeUrl(`products/${seg(r.id)}`);
  const add = (ic) => linkButton(t('product.add'), storeUrl('products/new'), { kind: 'primary', icon: ic });
  const stock = (r) => { const n = r.available; return r.type === 'booking' ? '—' : n === 0 ? badge('out_of_stock') : n == null ? t('product.stockUntracked') : fmtNumber(n); };
  // Stock kept by codes or by options is changed on the product's own page.
  const ownStock = (r) => r.type !== 'booking' && !r.variants?.length && r.digital?.kind !== 'code';
  const quick = (r) => formModal({ title: t('product.quickTitle', { name: loc(r.title) }), size: 'sm', submitLabel: t('action.save'), savedText: t('product.quickDone', { name: loc(r.title) }), undo: () => app.api.patch(sp(`products/${seg(r.id)}`), { price: r.price, ...(ownStock(r) && { stock: r.stock ?? null }) }).then(() => list.reload({ quiet: true })), onDone: () => list.reload({ quiet: true }), values: { price: r.price, stock: r.stock ?? null },
    fields: [{ id: 'price', type: 'money', currency: app.currency, label: t('product.price'), required: true }, ...(ownStock(r) ? [{ id: 'stock', type: 'number', integer: true, min: 0, max: 1000000, label: t('product.stock'), hint: t('product.quickStock') }] : [])],
    onSubmit: (v) => app.api.patch(sp(`products/${seg(r.id)}`), { price: v.price, ...(ownStock(r) ? { stock: v.stock } : {}) }) });
  const list = listing({ query, search: t('product.search'), caption: t('nav.products'),
    filters: [{ id: 'type', label: t('product.type'), options: TYPES.map((v) => ({ value: v, label: t(`type.${v}`) })) }, { id: 'status', label: t('field.status'), options: ['active', 'draft', 'archived'].map((v) => ({ value: v, label: t(`status.${v}`) })) }],
    fetchPage: (s, signal) => app.api.get(sp('products'), { q: s.q, type: s.type, status: s.status, page: s.page }, { signal }),
    empty: () => emptyState(t('product.empty'), t('product.emptyText'), add('plus'), 'products'),
    columns: [
      { id: 'title', label: t('product.title'), primary: true, render: (r, i) => { const src = r.images?.[0]?.url; return h('span', { class: 'fs-admin-products__cell' }, src ? h('img', { class: 'fs-admin-products__thumb', src, alt: '', loading: i < 5 ? null : 'lazy', width: 44, height: 44 }) : h('span', { class: 'fs-admin-products__thumb', 'aria-hidden': 'true' }), h('a', { class: 'fs-admin-products__link', href: href(r) }, h('span', { class: 'fs-admin-products__name' }, loc(r.title) || r.slug), h('span', { class: 'fs-admin-products__type' }, t(`type.${r.type}`)))); } },
      { id: 'price', label: t('product.price'), num: true, plain: true, render: (r) => h('button', { type: 'button', class: 'fs-admin-products__quick', 'aria-label': t('product.quickOf', { name: loc(r.title), price: formatMoney(r.price, app.currency, getLang()) }), on: { click: () => quick(r) } }, formatMoney(r.price, app.currency, getLang()), icon('edit')) },
      { id: 'stock', label: t('product.stock'), num: true, inline: true, render: stock }, { id: 'status', label: t('field.status'), plain: true, render: (r) => (r.status === 'active' ? h('span', { class: 'fs-admin-main__muted fs-admin-products__active' }, t('status.active')) : badge(r.status)) },
      { id: 'act', actions: true, render: (r) => rowActions({ name: loc(r.title), onEdit: () => app.router.go(href(r)), onDelete: () => deleteRow({ path: sp(`products/${seg(r.id)}`), name: loc(r.title), reload: list.reload }) }) }] });
  return h('div', { class: 'fs-admin-products' }, page({ title: t('nav.products'), actions: [can(app.store, 'categories') && linkButton(t('nav.categories'), storeUrl('categories'), { icon: 'categories' }), add('plus')] }, list));
}
