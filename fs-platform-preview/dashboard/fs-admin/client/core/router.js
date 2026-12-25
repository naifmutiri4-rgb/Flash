// History router with an async leave guard (unsaved changes).
export function compile(pattern) {
  const keys = [];
  const re = pattern.split('/').map((s) => (s.startsWith(':') ? (keys.push(s.slice(1)), '([^/]+)') : s)).join('/');
  return { re: new RegExp(`^${re}/?$`), keys };
}
export function match(routes, path) {
  for (const r of routes) {
    r.compiled ||= compile(r.path);
    const m = r.compiled.re.exec(path);
    if (m) return { route: r, params: Object.fromEntries(r.compiled.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}
export function createRouter({ routes, onRoute }) {
  let guard = null;
  let current = demoLocation.pathname + demoLocation.search;
  const run = () => {
    guard = null;
    current = demoLocation.pathname + demoLocation.search;
    const m = match(routes, demoLocation.pathname);
    onRoute(m?.route || null, m?.params || {}, Object.fromEntries(new URLSearchParams(demoLocation.search)));
  };
  const allowed = async () => !guard?.dirty() || guard.confirm();
  async function go(path, { replace = false } = {}) {
    if (!(await allowed())) return false;
    demoHistory[replace ? 'replaceState' : 'pushState'](null, '', path);
    run();
    return true;
  }
  addEventListener('demo:popstate', async () => {
    if (!guard?.dirty()) return run();
    const target = demoLocation.pathname + demoLocation.search;
    demoHistory.pushState(null, '', current);
    if (await guard.confirm()) { demoHistory.replaceState(null, '', target); run(); }
  });
  addEventListener('beforeunload', (e) => { if (guard?.dirty()) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="/"]');
    if (!a || a.target || a.hasAttribute('download') || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });
  return {
    go, start: run, refresh: run,
    setGuard(g) { guard = g; },
    dirty: () => Boolean(guard?.dirty()),
    /** Update the query without re-rendering the screen (filters, tabs). */
    setQuery(q) {
      const s = String(new URLSearchParams(Object.entries(q).filter(([, v]) => v !== '' && v != null)));
      current = demoLocation.pathname + (s ? `?${s}` : '');
      demoHistory.replaceState(null, '', current);
    }
  };
}
