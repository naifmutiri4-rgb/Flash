import { h, replace } from '../core/dom.js';
import { t, fmtDay } from '../core/i18n.js';

/** Round axis steps: 1, 2, 2.5, 5 × 10ⁿ. `whole` keeps counts free of fractional ticks. */
export function niceScale(max, ticks = 4, whole = false) {
  if (!(max > 0)) return { max: ticks, step: 1 };
  const rough = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(rough));
  let step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough * 0.999999);
  if (whole) step = Math.max(1, Math.ceil(step));
  return { step, max: step * Math.ceil(max / step - 1e-9) };
}

/**
 * One series over days: 2px line, light area, crosshair + tooltip, arrow keys, and a table with the same numbers.
 * points: [{date, value}]; format(value) for text, axis(value) for tick labels.
 */
export function lineChart({ title, points, format, axis = format, whole = false }) {
  const H = 240; const M = { t: 16, r: 12, b: 28, l: 64 };
  const tip = h('div', { class: 'fs-admin-chart__tip', hidden: true, 'aria-hidden': 'true' });
  const plot = h('div', { class: 'fs-admin-chart__plot', tabindex: '0', role: 'img', dir: 'ltr' });
  const live = h('span', { class: 'fs-admin-app__sr', role: 'status' });
  const total = points.reduce((a, p) => a + p.value, 0);
  const peak = points.reduce((a, p) => (p.value > a.value ? p : a), points[0]);
  plot.setAttribute('aria-label', t('chart.summary', { title, from: fmtDay(points[0].date), to: fmtDay(points.at(-1).date), total: format(total), peak: format(peak.value), day: fmtDay(peak.date) }));
  let at = null; let geo = null; let first = true;
  function draw() {
    const W = plot.clientWidth;
    if (!W) return;
    const y = niceScale(Math.max(...points.map((p) => p.value)), 4, whole);
    const X = (i) => M.l + (points.length < 2 ? (W - M.l - M.r) / 2 : (i * (W - M.l - M.r)) / (points.length - 1));
    const Y = (v) => H - M.b - (v / y.max) * (H - M.t - M.b);
    const path = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.value).toFixed(1)}`).join('');
    const every = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor((W - M.l) / 90))));
    const ticks = Array.from({ length: points.some((p) => p.value > 0) ? Math.round(y.max / y.step) + 1 : 1 }, (_, i) => i * y.step);
    const cross = h('line', { class: 'fs-admin-chart__cross', y1: M.t, y2: H - M.b, visibility: 'hidden' });
    const dot = h('circle', { class: 'fs-admin-chart__dot', r: 5, visibility: 'hidden' });
    replace(plot, h('svg', { class: ['fs-admin-chart__svg', first && 'fs-admin-chart__svg--first'], width: W, height: H, viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' },
      ticks.map((v) => h('g', null, h('line', { class: 'fs-admin-chart__grid', x1: M.l, x2: W - M.r, y1: Y(v), y2: Y(v) }), h('text', { class: 'fs-admin-chart__label', x: M.l - 8, y: Y(v) + 4, 'text-anchor': 'end' }, axis(v)))),
      points.map((p, i) => (points.length - 1 - i) % every === 0 && h('text', { class: 'fs-admin-chart__label', x: X(i), y: H - 8, 'text-anchor': i === 0 ? 'start' : X(i) > W - 40 ? 'end' : 'middle' }, fmtDay(p.date))),
      h('path', { class: 'fs-admin-chart__area', d: `${path}L${X(points.length - 1)} ${H - M.b}L${X(0)} ${H - M.b}Z` }), h('path', { class: 'fs-admin-chart__line', d: path }), h('circle', { class: 'fs-admin-chart__dot', r: 4, cx: X(points.length - 1), cy: Y(points.at(-1).value) }), cross, dot), tip);
    geo = { X, Y, W, cross, dot }; first = false;
    if (at !== null) show(at);
  }
  function show(i, speak = false) {
    if (!geo) return;
    at = Math.max(0, Math.min(points.length - 1, i));
    const p = points[at]; const x = geo.X(at);
    for (const n of [geo.cross, geo.dot]) n.setAttribute('visibility', 'visible');
    geo.cross.setAttribute('x1', x); geo.cross.setAttribute('x2', x); geo.dot.setAttribute('cx', x); geo.dot.setAttribute('cy', geo.Y(p.value));
    replace(tip, h('strong', null, format(p.value)), h('span', null, fmtDay(p.date)));
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    tip.style.left = `${Math.max(half, Math.min(geo.W - half, x))}px`;
    tip.style.top = `${Math.max(0, geo.Y(p.value) - tip.offsetHeight - 12)}px`;
    if (speak) live.textContent = `${fmtDay(p.date)}: ${format(p.value)}`;
  }
  const hide = () => { at = null; tip.hidden = true; if (geo) for (const n of [geo.cross, geo.dot]) n.setAttribute('visibility', 'hidden'); };
  for (const type of ['pointermove', 'pointerdown']) plot.addEventListener(type, (e) => { if (geo) show(Math.round(((e.clientX - plot.getBoundingClientRect().left - M.l) / (geo.W - M.l - M.r)) * (points.length - 1))); });
  plot.addEventListener('pointerleave', hide); plot.addEventListener('blur', hide);
  plot.addEventListener('keydown', (e) => {
    const n = { ArrowRight: (at ?? -1) + 1, ArrowLeft: (at ?? points.length) - 1, Home: 0, End: points.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault(); show(n, true);
  });
  new ResizeObserver(draw).observe(plot);
  return h('figure', { class: 'fs-admin-chart' }, plot, live, h('details', { class: 'fs-admin-chart__data', on: { toggle: (e) => { e.currentTarget.lastChild.hidden = !e.currentTarget.open; } } }, h('summary', null, t('chart.table')),
    h('div', { class: 'fs-admin-chart__scroll', hidden: true, tabindex: '0', role: 'region', 'aria-label': title }, h('table', null, h('caption', { class: 'fs-admin-app__sr' }, title), h('thead', null, h('tr', null, h('th', { scope: 'col' }, t('chart.day')), h('th', { scope: 'col' }, title))), h('tbody', null, points.map((p) => h('tr', null, h('th', { scope: 'row' }, fmtDay(p.date)), h('td', null, format(p.value)))))))));
}
