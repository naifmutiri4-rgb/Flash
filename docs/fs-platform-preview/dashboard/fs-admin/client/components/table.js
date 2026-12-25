import { h, debounce, replace } from '../core/dom.js';
import { t, fmtNumber } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { app } from '../core/app.js';
import { button, asyncView, emptyState } from '../core/ui.js';

/** columns: [{id,label,render(row, index),num?,primary?,actions?,plain?,end?,wide?}]. Rows stack on phones, where data-label names each value.
 * On a phone `plain` shows a value that speaks for itself without its label, `inline` puts the label beside it, `end` puts it on the first line, and `wide` leaves it out. */
export function dataTable({ caption, columns, rows, pick }) {
  if (pick) columns = [{ id: 'pick', pick: true, label: h('label', { class: 'fs-admin-table__pick' }, h('input', { type: 'checkbox', checked: rows.length > 0 && rows.every((r) => pick.set.has(pick.key(r))), on: { change: (e) => pick.all(rows, e.target.checked) } }), h('span', null, t('pick.all'))),
    render: (r) => h('label', { class: 'fs-admin-table__pick' }, h('input', { type: 'checkbox', 'aria-label': t('pick.one', { name: pick.name(r) }), checked: pick.set.has(pick.key(r)), on: { change: (e) => pick.one(r, e.target.checked) } })) }, ...columns];
  return h('div', { class: 'fs-admin-table' }, h('table', { class: 'fs-admin-table__table' }, h('caption', { class: 'fs-admin-app__sr' }, caption),
    h('thead', null, h('tr', null, columns.map((c) => h('th', { scope: 'col', class: ['fs-admin-table__head', c.num && 'fs-admin-table__cell--num'] }, c.actions ? h('span', { class: 'fs-admin-app__sr' }, t('table.actions')) : c.label)))),
    h('tbody', null, rows.map((r, at) => h('tr', { class: 'fs-admin-table__row' }, columns.map((c) => h(c.primary ? 'th' : 'td', { scope: c.primary ? 'row' : null, 'data-label': c.primary || c.actions || c.plain || c.end || c.pick ? null : c.label, class: ['fs-admin-table__cell', c.pick && 'fs-admin-table__cell--pick', c.num && 'fs-admin-table__cell--num', c.primary && 'fs-admin-table__cell--primary', c.actions && 'fs-admin-table__cell--actions', c.plain && 'fs-admin-table__cell--plain', c.inline && 'fs-admin-table__cell--inline', c.line && 'fs-admin-table__cell--line', c.end && 'fs-admin-table__cell--end', c.wide && 'fs-admin-table__cell--wide'] }, c.render(r, at))))))));
}

export function pagination({ page, pageSize, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / (pageSize || 20)));
  if (pages < 2) return h('p', { class: 'fs-admin-pagination__info' }, t('page.total', { n: fmtNumber(total) }));
  const size = pageSize || 20;
  return h('nav', { class: 'fs-admin-pagination', 'aria-label': t('page.label') }, h('span', { class: 'fs-admin-pagination__info' }, t('page.range', { from: '|0|', to: '|1|', n: '|2|' }).split('|').map((part) => (/^\d$/.test(part) ? h('strong', null, fmtNumber([(page - 1) * size + 1, Math.min(page * size, total), total][part])) : part))),
    h('div', { class: 'fs-admin-pagination__bar' }, button(t('page.prev'), { icon: 'back', iconOnly: true, kind: 'quiet', disabled: page <= 1, onClick: () => { onPage(page - 1); } }),
      h('ol', { class: 'fs-admin-pagination__numbers' }, pageNumbers(page, pages).map((n) => h('li', { class: n === page ? 'fs-admin-pagination__now' : null }, n === null ? h('span', { class: 'fs-admin-pagination__gap', 'aria-hidden': 'true' }, '…')
        : button(fmtNumber(n), { kind: 'quiet', 'aria-label': t('page.one', { n: fmtNumber(n) }), 'aria-current': n === page ? 'page' : null, onClick: () => { if (n !== page) onPage(n); } })))),
      button(t('page.next'), { icon: 'forward', iconOnly: true, kind: 'quiet', disabled: page >= pages, onClick: () => { onPage(page + 1); } })));
}
/** The first, the last and those around the open page. `null` stands for the ones left out; a gap of a single page shows that page instead. */
export function pageNumbers(page, pages) {
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return near.flatMap((n, i) => { const skipped = i ? n - near[i - 1] - 1 : 0; return skipped === 1 ? [n - 1, n] : skipped ? [null, n] : [n]; });
}

/** Accepts {items,total,...} or a bare array. */
export const asList = (r) => (Array.isArray(r) ? { items: r, page: 1, pageSize: r.length || 1, total: r.length } : { page: 1, pageSize: 20, total: r?.items?.length || 0, ...r, items: r?.items || [] });

/**
 * Filterable, paged list whose state lives in the URL.
 * `quiet(state)` may return the empty view for a filter the person did not choose, such as a screen's default.
 * filters: [{id,label,options:[{value,label}],views?,count?}]. `views` shows the choices as one row of tabs above the rest; `count(value)` resolves to the number shown beside each.
 * pick: {key(row),name(row),actions(rows, done)}. Rows get checkboxes, and `actions` fills the bar that takes the place of the filters while any is ticked.
 * Returns an element with reload().
 */
export function listing({ query = {}, search, filters = [], fetchPage, columns, caption, empty, quiet, rows: renderRows, kind = 'table', pick }) {
  const state = { q: query.q || '', page: Number(query.page) || 1, ...Object.fromEntries(filters.map((f) => [f.id, query[f.id] || ''])) };
  const counts = new Map(); const tallies = {};
  const recount = () => { for (const f of filters) if (f.count) for (const o of [{ value: '' }, ...f.options]) f.count(o.value).then((n) => { tallies[`${f.id}:${o.value}`] = n; const el = counts.get(`${f.id}:${o.value}`); if (el) el.textContent = fmtNumber(n); }).catch(() => {}); };
  let counted = false; const ticked = new Map(); let shown = [];
  const drawBar = () => { if (!pick) return; const n = ticked.size; bar.hidden = n === 0; tools.hidden = n > 0;
    replace(bar, n > 0 && [h('strong', { role: 'status' }, t('pick.rows', { n: fmtNumber(n) })), pick.actions([...ticked.values()], () => { ticked.clear(); recount(); view.reload({ quiet: true }); }), button(t('pick.clear'), { kind: 'quiet', onClick: () => { ticked.clear(); sync(); } })]); };
  const sync = () => { const boxes = [...view.querySelectorAll('.fs-admin-table__pick input')]; if (boxes.length) { const on = shown.filter((r) => ticked.has(pick.key(r))).length; boxes[0].checked = on > 0 && on === shown.length; boxes[0].indeterminate = on > 0 && on < shown.length; shown.forEach((r, i) => { boxes[i + 1].checked = ticked.has(pick.key(r)); boxes[i + 1].closest('tr').classList.toggle('fs-admin-table__row--on', boxes[i + 1].checked); }); } drawBar(); };
  const picking = pick && { set: ticked, key: pick.key, name: pick.name, one: (r, on) => { if (on) ticked.set(pick.key(r), r); else ticked.delete(pick.key(r)); sync(); }, all: (rows, on) => { for (const r of rows) if (on) ticked.set(pick.key(r), r); else ticked.delete(pick.key(r)); sync(); } };
  const active = () => state.q || filters.some((f) => state[f.id]);
  const apply = (change) => { Object.assign(state, { page: 1 }, change); app.router.setQuery({ ...query, ...state, page: state.page > 1 ? state.page : '' }); ticked.clear(); drawBar(); view.reload(); };
  const view = asyncView({ kind, label: caption, load: async (signal) => { const d = asList(await fetchPage({ ...state }, signal)); if (!counted) { counted = true; recount(); } return d; },
    empty: (d) => (d.items.length ? null : quiet?.(state, () => clear()) || (active() ? emptyState(t('state.noMatch'), t('state.noMatchText'), button(t('filter.clear'), { icon: 'close', onClick: () => { clear(); } }), 'search') : empty())),
    render: (d) => (shown = d.items, [renderRows ? renderRows(d.items) : dataTable({ caption, columns, rows: d.items, pick: picking }), pagination({ ...d, onPage: (page) => { apply({ page }); el.scrollIntoView({ block: 'start' }); } })]) });
  const typed = debounce((q) => apply({ q }), 300);
  const box = search && h('input', { type: 'search', class: 'fs-admin-field__input', value: state.q, 'aria-label': search, placeholder: search, on: { input: () => typed(box.value.trim()) } });
  const count = (k) => { const el = h('span', { class: 'fs-admin-filters__count' }, tallies[k] === undefined ? '' : fmtNumber(tallies[k])); counts.set(k, el); return el; };
  const views = filters.filter((f) => f.views).map((f) => h('fieldset', { class: 'fs-admin-toolbar__segment fs-admin-filters__views' }, h('legend', { class: 'fs-admin-app__sr' }, f.label), [{ value: '', label: t('filter.all') }, ...f.options].map((o) => h('label', { class: 'fs-admin-toolbar__option' },
    h('input', { type: 'radio', name: `view-${f.id}`, value: o.value, checked: state[f.id] === o.value, on: { change: () => apply({ [f.id]: o.value }) } }), h('span', { class: 'fs-admin-filters__view' }, o.label, f.count && count(`${f.id}:${o.value}`))))));
  const selects = filters.filter((f) => !f.views).map((f) => h('label', { class: 'fs-admin-filters__item' }, h('span', { class: 'fs-admin-filters__label' }, f.label), h('select', { class: 'fs-admin-field__input', value: state[f.id], on: { change: (e) => apply({ [f.id]: e.target.value }) } }, h('option', { value: '' }, t('filter.all')), f.options.map((o) => h('option', { value: o.value }, o.label)))));
  const clear = () => { if (box) box.value = ''; for (const l of selects) l.querySelector('select').value = ''; for (const v of views) v.querySelector('input').checked = true; apply({ q: '', ...Object.fromEntries(filters.map((f) => [f.id, ''])) }); };
  const tools = (box || selects.length > 0) && h('div', { class: 'fs-admin-filters fs-admin-filters--tools', role: 'search' }, box && h('div', { class: 'fs-admin-filters__search' }, icon('search'), box), selects);
  const bar = h('div', { class: 'fs-admin-filters fs-admin-filters--picked', hidden: true });
  const el = h('div', { class: ['fs-admin-main__list', kind === 'table' && !renderRows && 'fs-admin-main__list--card'] }, views, tools, pick && bar, view);
  el.reload = view.reload; el.first = view.first;
  return el;
}
