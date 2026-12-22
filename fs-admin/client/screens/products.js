import { h } from '../core/dom.js';
import { t, loc, fmtNumber } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, linkButton, badge, emptyState } from '../core/ui.js';
import { formatMoney } from '../core/money.js';
import { getLang } from '../core/i18n.js';
import { listing } from '../components/table.js';
import { rowActions, deleteRow } from './catalog.js';
import { TYPES } from './product-model.js';

export function productsScreen(params, query) {
  const href = (r) => storeUrl(`products/${seg(r.id)}`);
  const add = (icon) => linkButton(t('product.add'), storeUrl('products/new'), { kind: 'primary', icon });
  const stock = (r) => { const n = r.available; return r.type === 'booking' ? '—' : n === 0 ? badge('out_of_stock') : n == null ? t('product.stockUntracked') : fmtNumber(n); };
  const list = listing({ query, search: t('product.search'), caption: t('nav.products'),
    filters: [{ id: 'type', label: t('product.type'), options: TYPES.map((v) => ({ value: v, label: t(`type.${v}`) })) }, { id: 'status', label: t('field.status'), options: ['active', 'draft', 'archived'].map((v) => ({ value: v, label: t(`status.${v}`) })) }],
    fetchPage: (s, signal) => app.api.get(sp('products'), { q: s.q, type: s.type, status: s.status, page: s.page }, { signal }),
    empty: () => emptyState(t('product.empty'), t('product.emptyText'), add()),
    columns: [
      { id: 'title', label: t('product.title'), primary: true, render: (r) => { const src = r.images?.[0]?.url; return h('span', { class: 'fs-admin-products__cell' }, src ? h('img', { class: 'fs-admin-products__thumb', src, alt: '', loading: 'lazy', width: 44, height: 44 }) : h('span', { class: 'fs-admin-products__thumb', 'aria-hidden': 'true' }), h('a', { href: href(r) }, loc(r.title) || r.slug)); } },
      { id: 'type', label: t('product.type'), render: (r) => t(`type.${r.type}`) },
      { id: 'price', label: t('product.price'), num: true, render: (r) => formatMoney(r.price, app.currency, getLang()) },
      { id: 'stock', label: t('product.stock'), num: true, render: stock }, { id: 'status', label: t('field.status'), render: (r) => badge(r.status) },
      { id: 'act', actions: true, render: (r) => rowActions({ name: loc(r.title), onEdit: () => app.router.go(href(r)), onDelete: () => deleteRow({ path: sp(`products/${seg(r.id)}`), name: loc(r.title), reload: list.reload }) }) }] });
  return h('div', { class: 'fs-admin-products' }, page({ title: t('nav.products'), actions: add('plus') }, list));
}
