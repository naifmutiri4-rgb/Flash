// Layout shift, largest paint and long tasks, observed from the first byte of the document.
export const watch = (page) => page.addInitScript(() => {
  window.qaVitals = { cls: 0, shifts: [], lcp: null, fcp: null, tasks: [] };
  const v = window.qaVitals; const name = (n) => (n?.nodeType === 1 ? `${n.localName}.${[...n.classList].slice(0, 2).join('.')}` : String(n?.nodeName));
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { v.cls += e.value; v.shifts.push(`${e.value.toFixed(4)} ${[...new Set((e.sources ?? []).map((s) => name(s.node)))].slice(0, 4).join(', ')}`); } }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { const el = e.element; v.lcp = { ms: Math.round(e.startTime), what: name(el), image: el?.localName === 'img' || Boolean(e.url), loading: el?.loading ?? null, priority: el?.fetchPriority ?? null }; } }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') v.fcp = Math.round(e.startTime); }).observe({ type: 'paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) v.tasks.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
});
export const read = (page) => page.evaluate(() => ({ ...window.qaVitals, tbt: window.qaVitals.tasks.filter(([at]) => at >= (window.qaVitals.fcp ?? 0)).reduce((n, [, d]) => n + Math.max(0, d - 50), 0) }));
