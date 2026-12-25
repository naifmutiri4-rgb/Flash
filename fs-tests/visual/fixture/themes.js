// The real storefront with a built-in theme, exactly as a store gets it on its first day: default settings, default sections, the preview's sample goods. No database.
// The host name picks the theme: http://<theme>.localhost:<port>/ and the header x-fs-lazy turns on the merchant's lazy loading option.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Every page is rendered at this moment, so a year in a footer does not age the pictures. */
export const NOW = Date.UTC(2030, 0, 6, 9, 0, 0);

export async function createThemes(root) {
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } };
  const load = (file) => import(pathToFileURL(path.join(root, file)));
  const { handleStorefront } = await load('fs-storefront/index.js');
  const { serveAsset, themeSchema } = await load('fs-storefront/assets.js');
  const { createFixtures, createPreviewServices } = await load('fs-storefront/preview/fixtures.js');
  const { hashFiles, readThemeDir } = await load('fs-guards/theme-package.js');
  const engine = await load('fs-custom/schema/engine.js');

  const packs = new Map();
  const services = createPreviewServices({
    getFiles: async (id) => packs.get(id) ?? null,
    getSettingsFor: async (publication) => { const p = packs.get(publication.slice(4)); return p ? { storeId: 'visual', themeId: p.manifest.id, version: p.manifest.version, settings: p.settings } : null; },
    getActive: async () => null,
  });
  const errors = [];
  services.log = { error: (message, info) => errors.push(`${message} ${info?.error?.stack ?? info?.stack ?? JSON.stringify(info)}`) };
  async function pack(id) {
    if (!packs.has(id)) {
      const files = readThemeDir(path.join(root, 'fs-themes', id));
      const manifest = JSON.parse(files.get('manifest.json').toString('utf8'));
      const p = { files, manifest, hash: hashFiles(files) };
      packs.set(id, p);
      const schema = await themeSchema(services, id, manifest.version);
      // The same two calls as defaultsFor in fs-server/services/themes.js.
      const settings = engine.validateSettings(schema, engine.defaults(schema));
      const sections = engine.validateSections(schema, schema.sections?.default ?? []);
      if (!settings.ok || !sections.ok || !sections.sections.length) throw new Error(`${id}: ${JSON.stringify([settings.errors, sections.errors])}`);
      p.settings = settings.values;
      p.sections = sections.sections;
    }
    return packs.get(id);
  }
  const STORE = { id: 'visual', slug: 'visual', name: 'Sample Store', description: { ar: 'وصف قصير للمتجر', en: 'A short description of the store' }, locales: ['ar', 'en'], defaultLocale: 'ar', currencies: [{ code: 'SAR', rate: 1 }], baseCurrency: 'SAR', timezone: 'Asia/Riyadh', country: 'SA', tax: { rateBps: 1500, included: true, number: '300000000000003' }, contact: { email: 'hello@example.com', phone: '+966500000000' }, social: { x: 'https://x.com/a' }, policies: {}, seo: {} };

  return async function handle(id, url, headers) {
    if (!(await fs.stat(path.join(root, 'fs-themes', id, 'manifest.json')).catch(() => null))) return null;
    const p = await pack(id);
    const { pathname } = new URL(url, 'http://x');
    if (pathname.startsWith('/assets/')) return serveAsset(pathname, { services, store: STORE, host: 'store', headers: { ...headers, 'accept-encoding': '' } });
    // The two answers the checkout asks for by itself, in the language of the page that asks.
    if (pathname.startsWith('/api/v1/')) {
      const fx = createFixtures({ locale: new URL(headers.referer ?? 'http://x').pathname.startsWith('/en') ? 'en' : 'ar' });
      const items = { '/api/v1/shipping/methods': fx.shippingMethods, '/api/v1/checkout/payment-methods': fx.paymentMethods }[pathname];
      return items ? { status: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }) } : null;
    }
    const at = errors.length;
    const mine = { ...services, themes: { ...services.themes, getActive: async () => ({ publicationId: `pub-${id}`, themeId: id, version: p.manifest.version, hash: p.hash, settings: headers['x-fs-lazy'] ? { ...p.settings, lazy_loading: true } : p.settings, sections: p.sections }) } };
    const locale = pathname.startsWith('/en') ? 'en' : 'ar';
    const r = await handleStorefront({ url, method: 'GET', headers }, { services: mine, store: STORE, session: { customer: createFixtures({ locale }).customer, csrf: 'x', currency: 'SAR' } });
    // A section or page that failed to load is left out of the page quietly; here it has to be loud.
    return errors.length > at ? { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' }, body: errors.slice(at).join('\n') } : r;
  };
}
