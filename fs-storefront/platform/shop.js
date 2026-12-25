// The whole storefront of a built-in theme with sample products, for the theme chooser of the platform page: /themes/<id>.
// Read only: no store, session, database or script. Everything a page loads stays under the same prefix, so the root host itself serves nothing new.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { hashFiles, readThemeDir } from '../../fs-guards/theme-package.js';
import { defaults, validateSections, validateSettings } from '../../fs-custom/schema/engine.js';
import { serveAsset, themeSchema } from '../assets.js';
import { handleStorefront } from '../index.js';
import { ROOT } from '../lib/files.js';
import { createPreviewServices } from '../preview/fixtures.js';

const PATH = /^\/themes\/([a-z][a-z0-9-]{1,40})(\/.*)?$/;
/** Pages worth looking at; every other address of the store leads back to its home. */
const PAGES = /^(?:\/en)?(?:\/|\/products|\/(?:p|c)\/[a-z0-9-]{1,80})?$/;
const CSP = "default-src 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const KEEP = 300;
const isProd = () => process.env.FS_ENV === 'production';

const packs = new Map();
async function pack(id) {
  if (isProd() && packs.has(id)) return packs.get(id);
  const dir = path.join(ROOT, 'fs-themes', id);
  if (!await fs.access(path.join(dir, 'manifest.json')).then(() => true, () => false)) return null;
  const files = readThemeDir(dir), manifest = JSON.parse(files.get('manifest.json').toString('utf8'));
  const one = { id, files, manifest, hash: hashFiles(files) };
  const active = () => ({ publicationId: `pub-${id}`, storeId: 'preview', themeId: id, version: manifest.version, hash: one.hash, settings: one.settings, sections: one.sections });
  one.services = createPreviewServices({
    getFiles: async (theme) => (theme === id ? one : null), getSettingsFor: async (pub) => (pub === `pub-${id}` ? active() : null), getActive: async () => active(),
  }, id);
  // Nobody wrote the sample reviews, and this page is public, so none of them carries a name.
  const { listReviews } = one.services.catalog;
  one.services.catalog.listReviews = async (...args) => {
    const r = await listReviews(...args), sample = args.at(-1)?.locale === 'en' ? 'Sample review' : 'رأي تجريبي';
    return { ...r, items: r.items.map((x) => ({ ...x, author: sample, name: sample, verified: false })) };
  };
  const schema = await themeSchema(one.services, id, manifest.version);
  one.settings = validateSettings(schema, defaults(schema)).values;
  one.sections = validateSections(schema, schema.sections?.default ?? []).sections;
  packs.set(id, one);
  return one;
}

const shop = (one) => ({
  id: 'preview', slug: 'preview', name: one.manifest.name.ar, description: { ar: 'منتجات تجريبية توضّح شكل الثيم.', en: 'Sample products that show the theme.' }, locales: ['ar', 'en'], defaultLocale: 'ar',
  currencies: [{ code: 'SAR', rate: 1 }], baseCurrency: 'SAR', seo: { noindex: true }, contact: {}, status: 'active',
});
const under = (text, base) => String(text).replace(/((?:href|src|action|poster)="|srcset="|,\s*|url\(["']?)\/(?!\/)/g, (_, lead) => `${lead}${base}/`);

const pages = new Map();
/** The answer for a path under /themes/, or null when it is not one of ours. */
export async function handleThemeShop(pathname, headers = {}) {
  const [, id, rest = ''] = PATH.exec(pathname) ?? [];
  const one = id ? await pack(id) : null;
  if (!one) return null;
  const base = `/themes/${id}`;
  if (rest.startsWith('/assets/')) {
    const file = await serveAsset(rest, { services: one.services, store: shop(one), host: 'store', headers: {} });
    if (!file || !/css/.test(file.headers['content-type'] ?? '')) return file;
    const { etag, 'content-length': size, ...kept } = file.headers;
    return { ...file, headers: kept, body: under(file.body, base) };
  }
  if (!PAGES.test(rest) || (rest.length > 1 && rest.endsWith('/'))) return { status: 302, headers: { location: rest.startsWith('/en/') ? `${base}/en` : base }, body: '' };
  const key = `${one.hash}${rest || '/'}`;
  let body = isProd() ? pages.get(key) : null;
  if (!body) {
    const r = await handleStorefront({ url: rest || '/', method: 'GET', headers: { host: headers.host ?? '' } }, { services: one.services, store: shop(one), session: { customer: null, csrf: '', currency: 'SAR' } });
    if (r.status !== 200) return { status: 302, headers: { location: base }, body: '' };
    body = under(String(r.body).replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<noscript\b[\s\S]*?<\/noscript>/g, '').replace(/<link rel="(?:modulepreload|canonical|alternate|manifest)"[^>]*>/g, '').replace(/<link rel="preload" as="fetch"[^>]*>/g, ''), base);
    if (pages.size >= KEEP) pages.clear();
    pages.set(key, body);
  }
  return { status: 200, body, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'content-security-policy': CSP, 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer' } };
}
