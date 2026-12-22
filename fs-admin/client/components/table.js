import { h, debounce } from '../core/dom.js';
import { t, fmtNumber } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { app } from '../core/app.js';
import { button, asyncView, emptyState } from '../core/ui.js';

/** columns: [{id,label,render(row),num?,primary?,actions?}]. Rows become stacked cards on phones through data-label. */
export function dataTable({ caption, columns, rows }) {
  return h('div', { class: 'fs-admin-table' }, h('table', { class: 'fs-admin-table__table' }, h('caption', { class: 'fs-admin-app__sr' }, caption),
    h('thead', null, h('tr', null, columns.map((c) => h('th', { scope: 'col', class: ['fs-admin-table__head', c.num && 'fs-admin-table__cell--num'] }, c.actions ? h('span', { class: 'fs-admin-app__sr' }, t('table.actions')) : c.label)))),
    h('tbody', null, rows.map((r) => h('tr', { class: 'fs-admin-table__row' }, columns.map((c) => h(c.primary ? 'th' : 'td', { scope: c.primary ? 'row' : null, 'data-label': c.primary || c.actions ? null : c.label, class: ['fs-admin-table__cell', c.num && 'fs-admin-table__cell--num', c.primary && 'fs-admin-table__cell--primary', c.actions && 'fs-admin-table__cell--actions'] }, c.render(r))))))));
}

export function pagination({ page, pageSize, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / (pageSize || 20)));
  if (pages < 2) return h('p', { class: 'fs-admin-pagination__info' }, t('page.total', { n: fmtNumber(total) }));
  return h('nav', { class: 'fs-admin-pagination', 'aria-label': t('page.label') },
    button(t('page.prev'), { disabled: page <= 1, onClick: () => { onPage(page - 1); } }), h('span', { class: 'fs-admin-pagination__info' }, t('page.of', { page: fmtNumber(page), pages: fmtNumber(pages), n: fmtNumber(total) })),
    button(t('page.next'), { disabled: page >= pages, onClick: () => { onPage(page + 1); } }));
}

/** Accepts {items,total,...} or a bare array. */
export const asList = (r) => (Array.isArray(r) ? { items: r, page: 1, pageSize: r.length || 1, total: r.length } : { page: 1, pageSize: 20, total: r?.items?.length || 0, ...r, items: r?.items || [] });

/**
 * Filterable, paged list whose state lives in the URL.
 * filters: [{id,label,options:[{value,label}]}]. Returns an element with reload().
 */
export function listing({ query = {}, search, filters = [], fetchPage, columns, caption, empty, rows: renderRows, kind = 'table' }) {
  const state = { q: query.q || '', page: Number(query.page) || 1, ...Object.fromEntries(filters.map((f) => [f.id, query[f.id] || ''])) };
  const active = () => state.q || filters.some((f) => state[f.id]);
  const apply = (change) => { Object.assign(state, { page: 1 }, change); app.router.setQuery({ ...query, ...state, page: state.page > 1 ? state.page : '' }); view.reload(); };
  const view = asyncView({ kind, label: caption, load: async (signal) => asList(await fetchPage({ ...state }, signal)),
    empty: (d) => (d.items.length ? null : active() ? emptyState(t('state.noMatch'), t('state.noMatchText'), button(t('filter.clear'), { onClick: () => { clear(); } })) : empty()),
    render: (d) => [renderRows ? renderRows(d.items) : dataTable({ caption, columns, rows: d.items }), pagination({ ...d, onPage: (page) => { apply({ page }); el.scrollIntoView({ block: 'start' }); } })] });
  const typed = debounce((q) => apply({ q }), 300);
  const box = search && h('input', { type: 'search', class: 'fs-admin-field__input', value: state.q, 'aria-label': search, placeholder: search, on: { input: () => typed(box.value.trim()) } });
  const selects = filters.map((f) => h('label', { class: 'fs-admin-filters__item' }, h('span', { class: 'fs-admin-filters__label' }, f.label), h('select', { class: 'fs-admin-field__input', value: state[f.id], on: { change: (e) => apply({ [f.id]: e.target.value }) } }, h('option', { value: '' }, t('filter.all')), f.options.map((o) => h('option', { value: o.value }, o.label)))));
  const clear = () => { if (box) box.value = ''; for (const l of selects) l.querySelector('select').value = ''; apply({ q: '', ...Object.fromEntries(filters.map((f) => [f.id, ''])) }); };
  const el = h('div', { class: 'fs-admin-main__list' }, (box || selects.length > 0) && h('div', { class: 'fs-admin-filters', role: 'search' }, box && h('div', { class: 'fs-admin-filters__search' }, icon('search'), box), selects), view);
  el.reload = view.reload;
  return el;
}
