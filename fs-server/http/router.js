/** Minimal router: '/a/:id' patterns, compiled once. Unknown methods on a known path answer 405. */
export function createRouter(routes) {
  const table = routes.map((r) => {
    const names = [];
    const re = new RegExp(`^${r.path.replace(/:([A-Za-z]+)/g, (_, n) => { names.push(n); return '([^/]+)'; })}$`);
    return { ...r, re, names };
  });
  return function match(method, pathname) {
    const allow = [];
    for (const r of table) {
      const m = r.re.exec(pathname);
      if (!m) continue;
      if (r.method !== method) { allow.push(r.method); continue; }
      const params = {};
      try { r.names.forEach((n, i) => { params[n] = decodeURIComponent(m[i + 1]); }); } catch { return { status: 404 }; }
      if (Object.values(params).some((x) => /[\u0000-\u001f\u007f]/.test(x))) return { status: 404 };   // no id or slug has control characters
      return { route: r, params };
    }
    return allow.length ? { status: 405, allow } : { status: 404 };
  };
}
