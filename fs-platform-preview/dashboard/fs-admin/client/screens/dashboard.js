import { h, replace, setVar } from '../core/dom.js';
import { t, fmtNumber, loc, ltr, timeEl, getLang } from '../core/i18n.js';
import { app, sp, storeUrl, seg } from '../core/app.js';
import { icon } from '../core/icons.js';
import { can } from '../core/permissions.js';
import { page, asyncView, linkButton, emptyState, badge } from '../core/ui.js';
import { formatMoney } from '../core/money.js';
import { lineChart } from '../components/chart.js';
import { asList } from '../components/table.js';

/** Amounts arrive as Money or as a bare base-currency integer. */
const amountOf = (v) => (v && typeof v === 'object' ? v.amount : v ?? 0);
export const money = (v, currency) => (v == null ? '—' : typeof v === 'object' ? formatMoney(v.amount, v.currency, getLang()) : formatMoney(v, currency || app.currency, getLang()));

/** Change against the days just before, in whole percent. Null when those days are unknown or had nothing to compare with. */
export function change(series, days, key) {
  if (!series || series.length < days * 2) return null;
  const sum = (a) => a.reduce((n, p) => n + amountOf(p[key]), 0);
  const before = sum(series.slice(-days * 2, -days));
  return before > 0 ? Math.round(((sum(series.slice(-days)) - before) / before) * 100) : null;
}

/** What waits for the merchant, the most urgent first. [counter, link, permission] */
const TASKS = [['paymentsToConfirm', 'orders?todo=awaiting_confirmation', 'orders.payment'], ['ordersAwaitingStock', 'orders?todo=awaiting_stock', 'orders'], ['ordersToProcess', 'orders?todo=to_prepare', 'orders'], ['reviewsPending', 'reviews', 'reviews']];
function tasks(d) {
  const list = TASKS.filter(([k, , area]) => d[k] > 0 && can(app.store, area));
  return h('section', { class: 'fs-admin-main__panel fs-admin-stats__todo' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('dash.todo')),
    list.length === 0 ? h('p', { class: 'fs-admin-stats__clear' }, icon('check'), t('dash.clear'))
      : h('ul', { class: 'fs-admin-stats__tasks' }, list.map(([k, to], i) => h('li', null, h('a', { class: ['fs-admin-stats__task', i === 0 && 'fs-admin-stats__task--first'], href: storeUrl(to) },
        h('span', { class: 'fs-admin-stats__count' }, fmtNumber(d[k])), h('span', { class: 'fs-admin-stats__task-text' }, h('strong', null, t(`dash.${k}`)), h('span', null, t(`dash.${k}Text`))),
        h('span', { class: 'fs-admin-stats__go' }, t(`dash.${k}Do`), icon('forward')))))));
}

/** The last seven days along the foot of a card; the chart below says the same numbers in words. */
function spark(series, key) {
  const v = series.slice(-7).map((p) => Number(amountOf(p[key]))); const top = Math.max(...v); if (v.length < 2 || !(top > 0)) return null;
  const line = v.map((n, i) => `${((i / (v.length - 1)) * 200).toFixed(1)} ${(44 - (n / top) * 36).toFixed(1)}`).join('L');
  return h('svg', { class: 'fs-admin-stats__spark', viewBox: '0 0 200 48', 'aria-hidden': 'true' }, h('path', { class: 'fs-admin-stats__spark-area', d: `M0 48L${line}L200 48Z` }), h('path', { class: 'fs-admin-stats__spark-line', pathLength: 1, d: `M${line}` }));
}
/** Today against yesterday: one card for each figure. */
function today(d) {
  const [before, now] = (d.series || []).slice(-2); if (!now) return null;
  const waiting = TASKS.reduce((n, [k, , area]) => n + (can(app.store, area) ? d[k] || 0 : 0), 0);
  const cell = (label, ic, value, note, key) => h('div', { class: ['fs-admin-stats__now', key === 'sales' && 'fs-admin-stats__now--lead'] }, h('dt', null, h('span', { class: 'fs-admin-stats__icon', 'aria-hidden': 'true' }, icon(ic)), label), h('dd', null, h('strong', null, value), h('span', null, note)), key && spark(d.series, key));
  return h('section', { class: 'fs-admin-stats__today', 'aria-label': t('dash.today') },
    h('dl', null, cell(t('dash.salesToday'), 'trend', money(amountOf(now.sales)), t('dash.yesterday', { v: money(amountOf(before?.sales)) }), 'sales'), cell(t('dash.ordersToday'), 'orders', fmtNumber(now.orders), t('dash.yesterday', { v: fmtNumber(before?.orders ?? 0) }), 'orders'), cell(t('dash.waiting'), 'clock', fmtNumber(waiting), t(waiting ? 'dash.waitingText' : 'dash.waitingNone'))));
}

/** Products about to run out, from the newest hundred. A list that fails or has nothing to say takes no room. */
const LOW = 5;
// Both panels say when they are `ready`, so the page draws them with the rest and nothing moves afterwards.
function lowStock() {
  const el = h('div', { hidden: true });
  const ready = can(app.store, 'products') && app.api.get(sp('products'), { status: 'active', pageSize: 100 }).then((r) => {
    const low = asList(r).items.filter((p) => p.available !== null && p.available <= LOW && p.type !== 'booking').sort((a, b) => a.available - b.available).slice(0, 5);
    if (!low.length) return;
    el.hidden = false;
    replace(el, h('section', { class: 'fs-admin-main__panel' }, h('div', { class: 'fs-admin-toolbar' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('dash.lowStock')), h('a', { class: 'fs-admin-stats__all', href: storeUrl('products') }, t('dash.allProducts'))),
      h('ul', { class: 'fs-admin-stats__list' }, low.map((p) => h('li', null, h('a', { class: 'fs-admin-stats__order', href: storeUrl(`products/${seg(p.id)}`) }, h('strong', null, loc(p.title)), p.available === 0 ? badge('out_of_stock') : badge('low_stock', t('dash.left', { n: fmtNumber(p.available) }))))))));
  }).catch(() => {});
  return { el, ready };
}

/** The first steps of a store that has not sold yet. Each is ticked from the store's own data. */
function setup() {
  let settle; const ready = new Promise((r) => { settle = r; });
  const el = h('div', { hidden: true });
  const total = (path, query) => app.api.get(sp(path), query).then((r) => asList(r).total);
  const steps = [['products', 'products/new', () => total('products', { pageSize: 1, status: 'active' })], ['themes', 'themes', () => app.api.get(sp('themes/copies')).then((r) => asList(r).items.some((c) => c.published))],
    ['payments', 'payments', () => app.api.get(sp('payments-settings')).then((r) => [...(r.providers || []), ...(r.manualMethods || [])].some((m) => m.active ?? m.enabled))], ['shipping', 'shipping', () => total('shipping-methods')]].filter(([area]) => can(app.store, area));
  const run = async () => {
    const done = await Promise.all(steps.map(([, , ask]) => ask().then(Boolean).catch(() => false)));
    if (done.every(Boolean)) return;
    el.hidden = false;
    replace(el, h('section', { class: 'fs-admin-main__panel' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('dash.setup')), h('p', { class: 'fs-admin-main__muted' }, t('dash.setupText', { n: fmtNumber(done.filter(Boolean).length), all: fmtNumber(steps.length) })), h('span', { class: 'fs-admin-stats__progress', 'aria-hidden': 'true' }, steps.map((x, i) => h('span', { class: i < done.filter(Boolean).length ? 'fs-admin-stats__progress-on' : null }))),
      h('ul', { class: 'fs-admin-stats__steps' }, steps.map(([k, to], i) => h('li', null, done[i] ? h('span', { class: 'fs-admin-stats__done' }, h('span', { class: 'fs-admin-stats__tick', 'aria-hidden': 'true' }, icon('check')), h('s', null, t(`dash.setup.${k}`)), h('span', { class: 'fs-admin-app__sr' }, t('dash.setupDone'))) : h('a', { class: i === done.indexOf(false) ? 'fs-admin-stats__next' : null, href: storeUrl(to) }, h('span', { class: 'fs-admin-stats__tick', 'aria-hidden': 'true' }), h('span', null, t(`dash.setup.${k}`)), icon('forward')))))));
  };
  return { el, ready, decide: (isNew) => (isNew ? run().catch(() => {}).then(settle) : settle()) };
}

/** `onKnown(isNew)` is called once it is clear whether the store has any orders. */
function latestOrders(onKnown) {
  if (!can(app.store, 'orders')) { onKnown(false); return null; }
  const view = asyncView({ outline: true, load: async (signal) => { try { const { items } = asList(await app.api.get(sp('orders'), { pageSize: 5 }, { signal })); onKnown(!items.length); return items.slice(0, 5); } catch (e) { onKnown(false); throw e; } },
    empty: (d) => (d.length ? null : h('p', { class: 'fs-admin-main__muted' }, t('orders.emptyText'))),
    render: (list) => h('ul', { class: 'fs-admin-stats__list' }, list.map((o) => h('li', null, h('a', { class: 'fs-admin-stats__order', href: storeUrl(`orders/${seg(o.number)}`) },
      h('strong', null, o.contact?.name || ltr(o.contact?.phone || `#${o.number}`)), h('span', { class: 'fs-admin-stats__amount' }, money(o.totals?.total ?? o.total, o.currency)),
      h('span', { class: 'fs-admin-main__muted' }, ltr(`#${o.number}`), ' · ', timeEl(o.createdAt)), badge(o.status))))) });
  return h('section', { class: 'fs-admin-main__panel' }, h('div', { class: 'fs-admin-toolbar' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('dash.latest')), h('a', { class: 'fs-admin-stats__all', href: storeUrl('orders') }, t('dash.allOrders'))), view);
}

function topProducts(d) {
  const top = d.topProducts || []; const most = Math.max(1, ...top.map((r) => amountOf(r.sales ?? r.total)));
  return h('section', { class: 'fs-admin-main__panel' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('dash.top')), top.length
    ? h('ol', { class: 'fs-admin-stats__list' }, top.map((r) => { const id = r.id || r.productId; const v = r.sales ?? r.total; return h('li', { class: 'fs-admin-stats__product' },
      id && can(app.store, 'products') ? h('a', { href: storeUrl(`products/${seg(id)}`) }, loc(r.title)) : h('strong', null, loc(r.title)), h('span', { class: 'fs-admin-stats__amount' }, money(v)),
      h('span', { class: 'fs-admin-stats__share' }, h('span', { class: 'fs-admin-stats__bar', 'aria-hidden': 'true' }, setVar(h('span'), 'inline-size', `${(amountOf(v) / most) * 100}%`)), h('span', { class: 'fs-admin-main__muted' }, t('dash.sold', { n: fmtNumber(r.quantity ?? r.count) })))); }))
    : [h('p', { class: 'fs-admin-main__muted' }, t('dash.noSalesText')), h('p', { class: 'fs-admin-stats__add' }, linkButton(t('product.add'), storeUrl('products/new')))]);
}

export function dashboardScreen(params, query) {
  let range = ['7', '30', '90'].includes(query.range) ? query.range : '30';
  let metric = 'sales';
  const choice = (name, options, get, set) => h('fieldset', { class: 'fs-admin-toolbar__segment' }, h('legend', { class: 'fs-admin-app__sr' }, t(`dash.${name}`)), options.map(([v, label]) => h('label', { class: 'fs-admin-toolbar__option' }, h('input', { type: 'radio', name, value: v, checked: get() === v, on: { change: () => set(v) } }), h('span', null, label))));
  const start = setup(); const latest = latestOrders(start.decide); const low = lowStock();
  const view = asyncView({ outline: true, kind: 'tiles', load: async (signal) => {
    const days = Number(range); const stats = (r) => app.api.get(sp('stats'), { range: r }, { signal });
    // The longer series and the count of reviews only add to the page, so it opens without them if they fail.
    const [d, longer, reviews] = await Promise.all([stats(range), days < 90 ? stats(days === 7 ? '30' : '90').catch(() => null) : null, can(app.store, 'reviews') ? app.api.get(sp('reviews'), { status: 'pending', pageSize: 1 }, { signal }).then((r) => asList(r).total).catch(() => 0) : 0, start.ready, low.ready]);
    return { ...d, reviewsPending: reviews, before: longer?.series };
  }, render: draw });
  function delta(d, key) {
    const n = change(d.before, Number(range), key);
    return n !== null && h('dd', { class: ['fs-admin-kpi__delta', n > 0 && 'fs-admin-kpi__delta--up', n < 0 && 'fs-admin-kpi__delta--down'] }, n === 0 ? t('dash.same') : [h('span', { class: 'fs-admin-kpi__pill' }, icon(n > 0 ? 'up' : 'down'), h('span', { class: 'fs-admin-app__sr' }, t(n > 0 ? 'dash.up' : 'dash.down'), ' '), ltr(`${fmtNumber(Math.abs(n))}%`)), t('dash.versus')]);
  }
  function draw(d) {
    const kpis = [['sales', money(d.sales)], ['orders', fmtNumber(d.orders)], ['averageOrder', money(d.averageOrder)], ['customers', fmtNumber(d.customers)]];
    const holder = h('div');
    const drawChart = () => {
      const isMoney = metric === 'sales';
      const points = (d.series || []).map((p) => ({ date: p.date, value: amountOf(p[metric]) }));
      replace(holder, points.length ? lineChart({ title: t(`dash.${metric}`), points, whole: !isMoney, format: (v) => (isMoney ? money(v) : fmtNumber(v)), axis: (v) => (isMoney ? formatMoney(Math.round(v), app.currency, getLang(), { compact: true }) : fmtNumber(v)) }) : emptyState(t('dash.noData')));
    };
    drawChart();
    return [today(d), start.el, h('div', { class: 'fs-admin-stats__columns' },
      h('div', { class: 'fs-admin-stats__main' }, tasks(d),
        h('section', { class: 'fs-admin-main__panel' },
          h('div', { class: 'fs-admin-toolbar' }, h('h2', { class: 'fs-admin-main__panel-title' }, t('dash.performance')), choice('range', [['7', t('dash.daysFew', { n: 7 })], ['30', t('dash.days', { n: 30 })], ['90', t('dash.days', { n: 90 })]], () => range, (v) => { range = v; app.router.setQuery({ range }); view.reload({ quiet: true }).then(() => view.querySelector('input[name=range]:checked')?.focus()); })),
          h('dl', { class: 'fs-admin-stats__kpis' }, kpis.map(([k, v], i) => h('div', { class: ['fs-admin-kpi', i === 0 && 'fs-admin-kpi--lead'] }, h('dt', { class: 'fs-admin-kpi__label' }, t(`dash.${k}`)), h('dd', { class: 'fs-admin-kpi__value' }, v), ['sales', 'orders'].includes(k) && delta(d, k)))),
          h('div', { class: 'fs-admin-toolbar' }, h('h3', { class: 'fs-admin-stats__sub' }, t('dash.trend')), choice('metric', [['sales', t('dash.sales')], ['orders', t('dash.orders')]], () => metric, (v) => { metric = v; drawChart(); })), holder), low.el),
      h('div', { class: 'fs-admin-stats__side' }, latest, topProducts(d)))];
  }
  const quick = [can(app.store, 'products') && linkButton(t('product.add'), storeUrl('products/new'), { icon: 'plus' }), can(app.store, 'coupons') && linkButton(t('dash.newCoupon'), storeUrl('coupons'), { icon: 'coupons' })].filter(Boolean);
  return page({ title: t('nav.dashboard'), actions: quick.length > 0 && quick }, h('div', { class: 'fs-admin-stats' }, view));
}
