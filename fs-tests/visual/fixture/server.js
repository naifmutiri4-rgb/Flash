// Serves one core component or page per address, with fixed data and the neutral fixture theme; <theme>.localhost serves the storefront with that theme. No database, no clock.
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** FS_VISUAL_ROOT may point at a copy of the repository. */
const ROOT = path.resolve(process.env.FS_VISUAL_ROOT || path.join(HERE, '../../..'));
const load = (file) => import(pathToFileURL(path.join(ROOT, file)));

const core = await load('fs-core/index.js');
const { pageLoading } = await load('fs-core/client/loading.js');
const { notificationItem } = await load('fs-core/shared/notification.js');
const { pagination } = await load('fs-core/shared/ui.js');
const { html, raw } = await load('fs-core/shared/html.js');
const { createI18n } = await load('fs-core/shared/i18n.js');
const { formatDate, formatMoney } = await load('fs-core/shared/money.js');
const { cssFiles } = await load('fs-core/css.js');
const { LAYER_DECL } = await load('fs-storefront/lib/css.js');
const { SCREENS } = await import('./screens.js');
const { createThemes } = await import('./themes.js');
const themes = await createThemes(ROOT);

async function stylesheet() {
  const parts = [LAYER_DECL, 'body{margin:0}'];
  for (const { layer, file } of cssFiles) parts.push(`@layer ${layer}{${await fs.readFile(path.join(ROOT, file), 'utf8')}}`);
  parts.push(`@layer fs-theme{${await fs.readFile(path.join(HERE, 'theme.css'), 'utf8')}}`);
  return parts.join('\n');
}
function context(locale, dictionary, customer) {
  const { t, has, dir } = createI18n({ locale, dictionaries: [dictionary] });
  return {
    t, has, dir, locale, currency: 'SAR', customer, csrf: 'x', preview: false, components: {}, slots: {}, theme: { id: 'fixture', version: '1.0.0', settings: {} },
    formatMoney: (m) => formatMoney(m, locale), formatDate: (iso, options) => formatDate(iso, locale, { timeZone: 'Asia/Riyadh', ...options }),
    url: (p) => (locale === 'en' ? `/en${p === '/' ? '' : p}` : p),
    store: { name: locale === 'ar' ? 'متجر النموذج' : 'Sample Store', timezone: 'Asia/Riyadh', country: 'SA', logo: null },
  };
}
async function page(name, locale) {
  const screen = SCREENS[name];
  if (!screen || !['ar', 'en'].includes(locale)) return null;
  const dictionary = JSON.parse(await fs.readFile(path.join(ROOT, `fs-core/shared/i18n/${locale}.json`), 'utf8'));
  const customer = { id: 'c1', name: locale === 'ar' ? 'سارة أحمد' : 'Sara Ahmed', phone: '+966501234567', email: 'sara@example.com' };
  const ctx = context(locale, dictionary, screen.guest ? null : customer);
  const app = screen.render({ core: { ...core, pageLoading, notificationItem, pagination }, ctx, html, customer, ar: locale === 'ar' });
  const doc = html`<html lang="${locale}" dir="${ctx.dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/style.css"></head><body data-fs-theme="fixture">${raw(app.toString())}</body></html>`;
  return `<!doctype html>${doc}`;
}

const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const send = (status, type, body) => { res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }); res.end(body); };
  try {
    const theme = /^([a-z0-9-]+)\.localhost(?::\d+)?$/.exec(req.headers.host ?? '')?.[1];
    if (theme) {
      const r = await themes(theme, req.url, req.headers);
      if (!r) return send(404, 'text/plain', 'not found');
      res.writeHead(r.status, { ...r.headers, 'cache-control': 'no-store' });
      return res.end(r.body);
    }
    if (url.pathname === '/healthz') return send(200, 'text/plain', 'ok');
    if (url.pathname === '/style.css') return send(200, 'text/css', await stylesheet());
    const font = /^\/fonts\/([a-z0-9-]+\.woff2)$/.exec(url.pathname);
    if (font) { res.writeHead(200, { 'content-type': TYPES['.woff2'] }); return res.end(await fs.readFile(path.join(ROOT, 'fs-assets/custom/fonts', font[1]))); }
    const m = /^\/screen\/(ar|en)\/([a-z0-9-]+)$/.exec(url.pathname);
    const body = m && await page(m[2], m[1]);
    return body ? send(200, 'text/html', body) : send(404, 'text/plain', 'not found');
  } catch (error) { console.error(error); return send(500, 'text/plain', String(error?.stack)); }
});
server.listen(Number(process.env.FS_PORT || 4108), '127.0.0.1');
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => { server.close(() => process.exit(0)); server.closeAllConnections(); });
