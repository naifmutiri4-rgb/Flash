import { invalid } from '../lib/errors.js';
import { pick } from '../lib/i18n.js';
import { cleanHtml } from '../lib/sanitize.js';
import { paging, SLUG, v } from '../lib/validate.js';
import { crud, freeSlug } from './admin-catalog.js';
import { displayOpts, readStore } from './store.js';

const STATUSES = ['draft', 'published'];
const shape = {
  slug: v.opt(v.nullable(v.str({ min: 1, max: 100, re: SLUG, lower: true }))), title: v.loc({ max: 200, required: true }), summary: v.opt(v.loc({ max: 300 }), {}), body: v.opt(v.loc({ max: 100000, html: cleanHtml }), {}),
  cover: v.opt(v.nullable(v.url({ localOnly: true })), null), author: v.opt(v.str({ max: 120 }), ''), status: v.opt(v.oneOf(STATUSES), 'draft'),
};
const like = (s) => `%${String(s).slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`;
const LIVE = "a.status = 'published'";
const FROM = "articles a LEFT JOIN uploads u ON u.store_id = a.store_id AND a.cover = '/uploads/' || u.store_id || '/' || u.file";
/** Whole minutes at 200 words each, never less than one. */
export const readingMinutes = (body) => Math.max(1, Math.ceil(body.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length / 200));

export function createBlogService({ db, audit }) {
  const records = crud({ db, audit, table: 'articles', entity: 'article', shape,
    cols: { slug: 'slug', title: 'title', summary: 'summary', body: 'body', cover: 'cover', author: 'author', status: 'status', publishedAt: 'published_at', updatedAt: 'updated_at' },
    out: (r) => ({ id: r.id, slug: r.slug, title: r.title, summary: r.summary, body: r.body, cover: r.cover, author: r.author, status: r.status, publishedAt: r.published_at, createdAt: r.created_at, updatedAt: r.updated_at }),
    prepare: async (c, b, cur) => {
      if (!cur || b.slug === null) b.slug = await freeSlug(c, 'articles', b.slug, b.title ?? cur.title);
      // Row level security hides the pictures of other stores here.
      if (b.cover && b.cover !== cur?.cover && !(await c.query("SELECT 1 FROM uploads WHERE '/uploads/' || store_id || '/' || file = $1", [b.cover])).rowCount) throw invalid({ cover: 'choose an uploaded picture' });
      if (b.status === 'published' && !cur?.published_at) b.publishedAt = new Date();
      b.updatedAt = new Date();
      return b;
    } });
  const card = (r, o) => {
    const l = (x) => pick(x, o.locale, o.fallback);
    return { slug: r.slug, title: l(r.title), summary: l(r.summary), cover: r.cover ? { url: r.cover, width: r.width, height: r.height } : null, author: r.author || null, minutes: readingMinutes(l(r.body)), publishedAt: r.published_at, updatedAt: r.updated_at };
  };
  const scoped = (storeId, opts, fn) => db.withStore(storeId, async (c) => fn(c, displayOpts(await readStore(c, storeId), opts)));

  return {
    // For everyone: each of these reads published articles only.
    any: (storeId) => db.withStore(storeId, async (c) => (await c.query(`SELECT 1 FROM articles a WHERE ${LIVE} LIMIT 1`)).rowCount > 0),
    /** `except` leaves one article out, for the list below that article. */
    list: (storeId, query = {}, opts) => scoped(storeId, opts, async (c, o) => {
      const { page, pageSize, offset } = paging(query, { size: 9, max: 50 });
      const args = [query.except ? String(query.except) : null], where = `${LIVE} AND ($1::text IS NULL OR a.slug <> $1)`;
      const total = (await c.query(`SELECT count(*) AS n FROM articles a WHERE ${where}`, args)).rows[0].n;
      const { rows } = await c.query(`SELECT a.*, u.width, u.height FROM ${FROM} WHERE ${where} ORDER BY a.published_at DESC, a.id LIMIT ${pageSize} OFFSET ${offset}`, args);
      return { items: rows.map((r) => card(r, o)), page, pageSize, total };
    }),
    get: async (storeId, slug, opts) => (SLUG.test(slug) ? scoped(storeId, opts, async (c, o) => {
      const { rows: [r] } = await c.query(`SELECT a.*, u.width, u.height FROM ${FROM} WHERE ${LIVE} AND a.slug = $1`, [String(slug)]);
      return r ? { ...card(r, o), body: pick(r.body, o.locale, o.fallback) } : null;
    }) : null),
    /** Addresses for the sitemap. */
    addresses: (storeId) => db.withStore(storeId, async (c) => (await c.query(`SELECT a.slug, a.updated_at FROM articles a WHERE ${LIVE} ORDER BY a.published_at DESC LIMIT 5000`)).rows.map((r) => ({ slug: r.slug, updatedAt: r.updated_at }))),
    admin: { ...records,
      /** Without the bodies, which can be long. */
      list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
        const { page, pageSize, offset } = paging(query, { size: 20 });
        const args = [query.q ? like(query.q) : null, STATUSES.includes(query.status) ? query.status : null];
        const where = "($1::text IS NULL OR title->>'ar' ILIKE $1 OR title->>'en' ILIKE $1 OR slug ILIKE $1 OR author ILIKE $1) AND ($2::text IS NULL OR status = $2)";
        const total = (await c.query(`SELECT count(*) AS n FROM articles WHERE ${where}`, args)).rows[0].n;
        const { rows } = await c.query(`SELECT id, slug, title, cover, author, status, published_at, updated_at FROM articles WHERE ${where} ORDER BY updated_at DESC, id LIMIT ${pageSize} OFFSET ${offset}`, args);
        return { items: rows.map((r) => ({ id: r.id, slug: r.slug, title: r.title, cover: r.cover, author: r.author, status: r.status, publishedAt: r.published_at, updatedAt: r.updated_at })), page, pageSize, total };
      }),
    },
  };
}
