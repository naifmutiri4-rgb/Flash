import { app, sp } from '../core/app.js';
import { loc } from '../core/i18n.js';

const cover = (p) => (Array.isArray(p.images) ? p.images[0]?.url : p.image?.url || p.image) || null;
const row = (kind) => (x) => ({ id: x.id, title: loc(kind === 'products' ? x.title ?? x.name : x.name ?? x.title) || x.slug, image: cover(x) });
const references = {
  async list(kind, q, signal) {
    const r = await app.api.get(sp(kind), { q, pageSize: 50 }, { signal });
    const rows = (r.items || r).map(row(kind));
    // Categories are few and the endpoint need not search; filtering here is harmless when it does.
    return q && kind === 'categories' ? rows.filter((x) => x.title.toLowerCase().includes(q.toLowerCase())) : rows;
  },
  async names(kind, ids) {
    if (kind === 'categories') return new Map((await references.list(kind, '')).map((x) => [x.id, x.title]));
    const found = await Promise.all(ids.map((id) => app.api.get(sp(`products/${encodeURIComponent(id)}`)).then(row(kind)).catch(() => null)));
    return new Map(found.filter(Boolean).map((x) => [x.id, x.title]));
  }
};
/** What fields need from the outside world. */
export const fieldEnv = (over = {}) => ({ locales: app.locales, defaultLocale: app.defaultLocale || app.locales[0], currency: app.currency, upload: (file) => app.api.upload(sp('uploads'), file), references, ...over });
