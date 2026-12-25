import { h, replace } from '../core/dom.js';
import { t, fmtNumber, ltr, timeEl } from '../core/i18n.js';
import { app, seg } from '../core/app.js';
import { icon } from '../core/icons.js';
import { isPlatform } from '../core/permissions.js';
import { page, asyncView, linkButton, emptyState, badge } from '../core/ui.js';
import { money } from './dashboard.js';

const RANGES = ['7', '30', '90'], SORTS = ['sales', 'growth', 'attention'];
/** What waits in one store and what its setup still lacks: [counter, where it is dealt with]. */
const WAITING = [['payments', 'orders?todo=awaiting_confirmation'], ['codes', 'orders?todo=awaiting_stock'], ['prepare', 'orders?todo=to_prepare']];
const STEPS = ['products', 'themes', 'payments', 'shipping', 'domains'];
export const missing = (f) => STEPS.filter((k) => f.setup[k] === false);
const waits = (f) => WAITING.reduce((n, [k]) => n + (f.waiting[k] || 0), 0);

/** Stores without figures always stand last. Amounts in different currencies are not compared: such stores are grouped by currency first. */
export function sortStores(items, by) {
  const f = (s) => s.figures; const sales = (a, b) => f(a).currency.localeCompare(f(b).currency) || f(b).sales.amount - f(a).sales.amount;
  const known = (s) => f(s).change.sales !== null;
  const order = { sales, growth: (a, b) => known(b) - known(a) || (known(a) ? f(b).change.sales - f(a).change.sales : 0) || sales(a, b), attention: (a, b) => waits(f(b)) - waits(f(a)) || missing(f(b)).length - missing(f(a)).length || sales(a, b) };
  return [...items.filter(f).sort(order[by] || sales), ...items.filter((s) => !f(s))];
}

function delta(n, tag = 'span') {
  if (n === null || n === undefined) return h(tag, { class: 'fs-admin-kpi__delta' }, t('perf.noBefore'));
  return h(tag, { class: ['fs-admin-kpi__delta', n > 0 && 'fs-admin-kpi__delta--up', n < 0 && 'fs-admin-kpi__delta--down'] }, n === 0 ? t('dash.same')
    : [h('span', { class: 'fs-admin-kpi__pill' }, icon(n > 0 ? 'up' : 'down'), h('span', { class: 'fs-admin-app__sr' }, t(n > 0 ? 'dash.up' : 'dash.down'), ' '), ltr(`${fmtNumber(Math.abs(n))}%`)), t('dash.versus')]);
}
/** The whole period along the foot of the card. The amounts beside it say the same in words. */
function spark(v) {
  const top = Math.max(...v); if (v.length < 2 || !(top > 0)) return null;
  const line = v.map((n, i) => `${((i / (v.length - 1)) * 200).toFixed(1)} ${(44 - (n / top) * 36).toFixed(1)}`).join('L');
  return h('svg', { class: 'fs-admin-stats__spark', viewBox: '0 0 200 48', 'aria-hidden': 'true' }, h('path', { class: 'fs-admin-stats__spark-area', d: `M0 48L${line}L200 48Z` }), h('path', { class: 'fs-admin-stats__spark-line', pathLength: 1, d: `M${line}` }));
}

function storeCard(s) {
  const f = s.figures; const url = (to = '') => `/s/${seg(s.id)}${to && `/${to}`}`;
  const name = h('h3', { class: 'fs-admin-stats__store-name' }, f ? h('a', { href: url() }, s.name) : s.name);
  const head = h('div', { class: 'fs-admin-stats__store-head' }, name, ltr(s.slug), s.status === 'suspended' && badge('suspended'));
  if (!f) return h('li', { class: 'fs-admin-stats__store fs-admin-stats__store--closed' }, head, h('p', { class: 'fs-admin-main__muted' }, t('perf.noAccess')));
  const cell = (key, value, n) => h('div', null, h('dt', null, t(key)), h('dd', null, h('strong', null, value), n !== null && n !== undefined && n !== 0 && h('span', { class: ['fs-admin-stats__move', n < 0 && 'fs-admin-stats__move--down'] }, h('span', { class: 'fs-admin-app__sr' }, t(n > 0 ? 'dash.up' : 'dash.down'), ' '), icon(n > 0 ? 'up' : 'down'), ltr(`${fmtNumber(Math.abs(n))}%`))));
  const todo = WAITING.filter(([k]) => f.waiting[k] > 0), lacks = missing(f);
  return h('li', { class: 'fs-admin-stats__store' }, head,
    h('div', { class: 'fs-admin-stats__store-lead' }, h('span', { class: 'fs-admin-main__muted' }, t('dash.sales')), h('strong', null, money(f.sales)), delta(f.change.sales), h('span', { class: 'fs-admin-main__muted' }, t('perf.before', { v: money(f.before.sales) }))),
    h('dl', { class: 'fs-admin-stats__figures' }, cell('dash.orders', fmtNumber(f.orders), f.change.orders), cell('dash.averageOrder', money(f.averageOrder), f.change.averageOrder), cell('dash.customers', fmtNumber(f.customers), f.change.customers),
      cell('perf.returning', t('perf.of', { n: fmtNumber(f.returning), all: fmtNumber(f.buyers) })), cell('perf.visits', f.visits === null ? '—' : fmtNumber(f.visits), f.change.visits), cell('perf.conversion', f.conversion === null ? '—' : ltr(`${fmtNumber(f.conversion)}%`))),
    (todo.length > 0 || lacks.length > 0) && h('ul', { class: 'fs-admin-stats__notes' }, todo.map(([k, to]) => h('li', null, h('a', { href: url(to) }, icon('clock'), t(`perf.waiting.${k}`, { n: fmtNumber(f.waiting[k]) })))), lacks.map((k) => h('li', null, h('a', { class: 'fs-admin-stats__lack', href: url(k) }, icon('plus'), t(`perf.lacks.${k}`))))),
    h('p', { class: 'fs-admin-stats__last' }, f.lastOrderAt ? [t('perf.lastOrder'), ' ', timeEl(f.lastOrderAt)] : t('perf.noOrder')), spark(f.series));
}

/** One card for each currency: riyals and dollars are never added together. */
const totals = (d) => h('section', { class: 'fs-admin-stats__today', 'aria-label': t('perf.total') }, h('dl', null, d.totals.flatMap((x) => [
  h('div', { class: 'fs-admin-stats__now fs-admin-stats__now--lead' }, h('dt', null, h('span', { class: 'fs-admin-stats__icon', 'aria-hidden': 'true' }, icon('trend')), d.totals.length > 1 ? t('perf.totalIn', { currency: x.currency }) : t('perf.total')), h('dd', null, h('strong', null, money(x.sales)), delta(x.change))),
  h('div', { class: 'fs-admin-stats__now' }, h('dt', null, h('span', { class: 'fs-admin-stats__icon', 'aria-hidden': 'true' }, icon('orders')), t('dash.orders')), h('dd', null, h('strong', null, fmtNumber(x.orders)), h('span', null, t('perf.stores', { n: fmtNumber(x.stores) }))))])));

export function performanceScreen(params, query) {
  let range = RANGES.includes(query.range) ? query.range : '30', sort = SORTS.includes(query.sort) ? query.sort : 'sales';
  const choice = (name, options, now, set) => h('fieldset', { class: 'fs-admin-toolbar__segment' }, h('legend', { class: 'fs-admin-app__sr' }, t(`perf.${name}`)), options.map(([v, label]) => h('label', { class: 'fs-admin-toolbar__option' }, h('input', { type: 'radio', name, value: v, checked: now === v, on: { change: () => set(v) } }), h('span', null, label))));
  const cards = h('ul', { class: 'fs-admin-stats__stores' }); let data;
  const show = () => { app.router.setQuery({ range, sort }); replace(cards, sortStores(data.items, sort).map(storeCard)); };
  const create = isPlatform(app.session) && linkButton(t('stores.create'), '/stores/new', { kind: 'primary', icon: 'plus' });
  const view = asyncView({ outline: true, kind: 'tiles', load: (signal) => app.api.get('performance', { range }, { signal }),
    empty: (d) => (d.items.length ? null : emptyState(t('stores.empty'), t(create ? 'stores.emptyText' : 'stores.askOwner'), null, 'store')),
    render: (d) => {
      data = d; replace(cards, sortStores(d.items, sort).map(storeCard));
      return [totals(d), h('div', { class: 'fs-admin-toolbar' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('perf.each')), h('div', { class: 'fs-admin-stats__choices' },
        choice('range', [['7', t('dash.daysFew', { n: 7 })], ['30', t('dash.days', { n: 30 })], ['90', t('dash.days', { n: 90 })]], range, (v) => { range = v; app.router.setQuery({ range, sort }); view.reload({ quiet: true }).then(() => view.querySelector('input[name=range]:checked')?.focus()); }),
        choice('sort', SORTS.map((k) => [k, t(`perf.sort.${k}`)]), sort, (v) => { sort = v; show(); }))), cards, h('p', { class: 'fs-admin-main__muted' }, t('perf.how'))];
    } });
  return page({ title: t('nav.performance'), lead: t('perf.lead'), actions: create }, h('div', { class: 'fs-admin-stats' }, view));
}
