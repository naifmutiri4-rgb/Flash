import { h, replace } from '../core/dom.js';
import { t, fmtNumber, loc, getLang } from '../core/i18n.js';
import { app, sp, storeUrl, seg } from '../core/app.js';
import { page, panel, asyncView, linkButton, emptyState, alertBox } from '../core/ui.js';
import { formatMoney } from '../core/money.js';
import { lineChart } from '../components/chart.js';
import { dataTable } from '../components/table.js';

/** Amounts arrive as Money or as a bare base-currency integer. */
const amountOf = (v) => (v && typeof v === 'object' ? v.amount : v ?? 0);
export const money = (v, currency) => (v == null ? '—' : typeof v === 'object' ? formatMoney(v.amount, v.currency, getLang()) : formatMoney(v, currency || app.currency, getLang()));

export function dashboardScreen(params, query) {
  let range = ['7', '30', '90'].includes(query.range) ? query.range : '30';
  let metric = 'sales';
  const choice = (name, options, get, set) => h('fieldset', { class: 'fs-admin-toolbar__segment' }, h('legend', { class: 'fs-admin-app__sr' }, t(`dash.${name}`)), options.map(([v, label]) => h('label', { class: 'fs-admin-toolbar__option' }, h('input', { type: 'radio', name, value: v, checked: get() === v, on: { change: () => set(v) } }), h('span', null, label))));
  const view = asyncView({ kind: 'tiles', load: (signal) => app.api.get(sp('stats'), { range }, { signal }), render: draw });
  function draw(d) {
    const kpis = [['sales', money(d.sales)], ['orders', fmtNumber(d.orders)], ['customers', fmtNumber(d.customers)], ['averageOrder', money(d.averageOrder)]];
    const holder = h('div');
    const drawChart = () => {
      const isMoney = metric === 'sales';
      const points = (d.series || []).map((p) => ({ date: p.date, value: amountOf(p[metric]) }));
      replace(holder, points.length ? lineChart({ title: t(`dash.${metric}`), points, whole: !isMoney, format: (v) => (isMoney ? money(v) : fmtNumber(v)), axis: (v) => (isMoney ? formatMoney(Math.round(v), app.currency, getLang(), { compact: true }) : fmtNumber(v)) }) : emptyState(t('dash.noData')));
    };
    drawChart();
    const todo = [['ordersAwaitingStock', 'awaiting_stock'], ['paymentsToConfirm', 'awaiting_confirmation']].filter(([k]) => d[k] > 0);
    return [
      todo.map(([k, v]) => alertBox('warning', h('a', { href: storeUrl(`orders?todo=${v}`) }, t(`dash.${k}`, { n: fmtNumber(d[k]) })))),
      h('dl', { class: 'fs-admin-stats__kpis' }, kpis.map(([k, v]) => h('div', { class: 'fs-admin-kpi' }, h('dt', { class: 'fs-admin-kpi__label' }, t(`dash.${k}`)), h('dd', { class: 'fs-admin-kpi__value' }, v)))),
      h('section', { class: 'fs-admin-main__panel' }, h('div', { class: 'fs-admin-toolbar' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('dash.trend')), choice('metric', [['sales', t('dash.sales')], ['orders', t('dash.orders')]], () => metric, (v) => { metric = v; drawChart(); })), holder),
      panel(t('dash.top'), d.topProducts?.length ? dataTable({ caption: t('dash.top'), rows: d.topProducts, columns: [
        { id: 'title', label: t('product.title'), primary: true, render: (r) => (r.id || r.productId ? h('a', { href: storeUrl(`products/${seg(r.id || r.productId)}`) }, loc(r.title)) : loc(r.title)) },
        { id: 'quantity', label: t('dash.quantity'), num: true, render: (r) => fmtNumber(r.quantity ?? r.count) }, { id: 'sales', label: t('dash.sales'), num: true, render: (r) => money(r.sales ?? r.total) }] })
        : emptyState(t('dash.noSales'), t('dash.noSalesText'), linkButton(t('product.add'), storeUrl('products/new'))))
    ];
  }
  return page({ title: t('nav.dashboard'), actions: choice('range', [['7', t('dash.daysFew', { n: 7 })], ['30', t('dash.days', { n: 30 })], ['90', t('dash.days', { n: 90 })]], () => range, (v) => { range = v; app.router.setQuery({ range }); view.reload({ quiet: true }); }) },
    h('div', { class: 'fs-admin-stats' }, view));
}
