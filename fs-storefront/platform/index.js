// The platform's own public page at the root domain. Complete without a script; no session, no database.
// client/page.js adds motion on capable desktops only; see README.md for the pictures and how to make them again.
// Registered fs-* classes belong to stores and the dashboard, so this page is styled through elements and data-part.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { html, raw } from '../../fs-core/shared/html.js';
import { serveAsset } from '../assets.js';
import { IMAGE_EXT, ROOT, cleanPath, resolveInside } from '../lib/files.js';

const LOCALES = ['ar', 'en'];
const SCHEMES = ['system', 'light', 'dark'];
const HOME = { ar: '/', en: '/en' };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";
const isProd = () => process.env.FS_ENV === 'production';

/** Read once in production; in development every request sees the current files. */
const cached = (load) => { let value; return () => (isProd() ? (value ??= load().catch((e) => { value = null; throw e; })) : load()); };
const texts = Object.fromEntries(LOCALES.map((l) => [l, cached(async () => JSON.parse(await fs.readFile(new URL(`./i18n/${l}.json`, import.meta.url), 'utf8')))]));
const background = cached(async () => {
  const css = await fs.readFile(path.join(ROOT, 'fs-admin/styles/tokens.css'), 'utf8');
  const [light, dark] = [...css.matchAll(/--fs-admin-bg:\s*(#[0-9a-f]{6})/gi)].map((m) => m[1]);
  return { light, dark };
});

/** Built-in themes that have a usable preview; a half-written package is left out instead of breaking the page. */
export async function installedThemes(root = ROOT) {
  const dir = path.join(root, 'fs-themes');
  const entries = (await fs.readdir(dir, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  const found = await Promise.all(entries.map(async (id) => {
    try {
      const m = JSON.parse(await fs.readFile(path.join(dir, id, 'manifest.json'), 'utf8'));
      const preview = String(m.preview ?? '');
      if (m.id !== id || !m.name?.ar || !m.name?.en || !IMAGE_EXT.includes(path.extname(preview).toLowerCase())) return null;
      if (!await resolveInside(path.join(dir, id), preview)) return null;
      // A picture of the demo store if there is one; otherwise the package's own layout drawing, labelled as such.
      const shot = `fs-storefront/platform/shots/${id}.webp`;
      const taken = await fs.access(path.join(root, shot)).then(() => true, () => false);
      // The same theme open in the dashboard's design studio, for the scroll showcase.
      const studio = `fs-storefront/platform/media/studio/${id}-`;
      const filmed = await fs.access(path.join(root, `${studio}ar-light.webp`)).then(() => true, () => false);
      return { id, name: m.name, description: m.description ?? {}, taken, studio: filmed ? `/assets/${studio}` : null, image: `/assets/${taken ? shot : `fs-themes/${id}/${preview}`}` };
    } catch { return null; }
  }));
  return found.filter(Boolean);
}
const themes = cached(() => installedThemes());

/** Same cookie as the dashboard (fs-admin/client/scheme.js); no cookie follows the device. */
const pickScheme = (headers = {}) => /(?:^|;\s*)fs_admin_scheme=(light|dark)(?:;|$)/.exec(headers.cookie || '')?.[1] ?? null;

const MEDIA = '/assets/fs-storefront/platform/media';
/** The order of the shops in media/street-*.webp, left to right in both languages. */
const STREET = ['oasis', 'mono', 'ramz', 'aurora', 'tayya', 'fihris', 'sofra', 'dukhoon'];

/** Day or night, wide street or compact block. client/page.js rewrites the same media queries when the scheme changes. */
function street({ t, scheme }) {
  const media = (s, wide) => (scheme && scheme !== s ? 'not all' : [!scheme && `(prefers-color-scheme: ${s})`, wide && '(min-width: 48rem)'].filter(Boolean).join(' and ') || 'all');
  const source = (s, wide) => html`<source srcset="${MEDIA}/${wide ? 'street' : 'block'}-${s}.webp" media="${media(s, wide)}" width="${wide ? 1840 : 860}" height="${wide ? 320 : 700}" data-scheme="${s}"${wide ? raw(' data-wide') : ''}>`;
  return html`<picture>${source('dark', true)}${source('dark', false)}${source('light', true)}<img src="${MEDIA}/block-light.webp" alt="${t.hero.picture}" width="860" height="700" fetchpriority="high" decoding="async"></picture>`;
}

function layout({ t, lang, scheme, bg, title, head = '', main }) {
  const other = lang === 'ar' ? 'en' : 'ar';
  const media = (s) => (scheme ? (scheme === s ? 'all' : 'not all') : `(prefers-color-scheme: ${s})`);
  return `<!doctype html>\n${html`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"${scheme ? raw(` data-fs-scheme="${scheme}"`) : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
${head}
<meta name="theme-color" content="${bg.light}" media="${media('light')}">
<meta name="theme-color" content="${bg.dark}" media="${media('dark')}">
<link rel="icon" href="/assets/fs-admin/styles/icon.svg" type="image/svg+xml">
${[700, 400].map((w) => html`<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fs-assets/custom/fonts/ibm-plex-sans-arabic-${lang === 'ar' ? 'arabic' : 'latin'}-${w}.woff2">
`)}
<link rel="stylesheet" href="/assets/fs-admin/styles/tokens.css">
<link rel="stylesheet" href="/assets/fs-storefront/platform/page.css">
<script type="module" src="/assets/fs-admin/client/scheme.js"></script>
<script type="module" src="/assets/fs-storefront/platform/client/page.js"></script>
</head>
<body>
<a data-part="skip" href="#main">${t.skip}</a>
<header data-part="top">
  <a data-part="wordmark" href="${HOME[lang]}"><img src="/assets/fs-admin/styles/icon.svg" alt="" width="32" height="32"><span translate="no">${t.name}</span></a>
  <div data-part="tools">
    <form data-part="scheme" action="/scheme" method="get">
      <input type="hidden" name="back" value="${HOME[lang]}">
      <select name="to" aria-label="${t.scheme.label}" autocomplete="off" data-fs-scheme-select>${SCHEMES.map((s) => html`<option value="${s}"${s === (scheme ?? 'system') ? raw(' selected') : ''}>${t.scheme[s]}</option>`)}</select>
      <noscript><button>${t.scheme.apply}</button></noscript>
    </form>
    <a data-part="language" href="${HOME[other]}" lang="${other}" dir="${other === 'ar' ? 'rtl' : 'ltr'}" hreflang="${other}">${t.language.other}</a>
  </div>
</header>
<main id="main" tabindex="-1">${main}</main>
</body>
</html>
`}`;
}

function homePage({ t, lang, list, adminUrl, scheme }) {
  const picture = (theme, i) => html`<li id="theme-${theme.id}"${theme.studio ? html` data-studio="${theme.studio}${lang}-" data-alt="${t.themes.studioAlt.replace('{name}', () => theme.name[lang])}"` : ''}><figure>
      <img src="${theme.image}" alt="${t.themes[theme.taken ? 'alt' : 'drawingAlt'].replace('{name}', () => theme.name[lang])}" width="1120" height="700" loading="lazy" decoding="async">
      <figcaption><b>${theme.name[lang]}</b>${theme.taken ? '' : html`<small>${t.themes.drawing}</small>`}${theme.description[lang] ? html`<span>${theme.description[lang]}</span>` : ''}</figcaption>
    </figure></li>`;
  const byId = new Map(list.map((x) => [x.id, x]));
  return html`
<section data-part="hero">
  <h1>${t.hero.heading}</h1>
  <div data-part="offer">
    <p>${t.hero.text}</p>
    <a data-part="action" href="${adminUrl}/login">${t.hero.action}</a>
    <small>${t.hero.note}</small>
  </div>
  <div data-part="street">
    ${street({ t, scheme })}
    <nav aria-label="${t.themes.heading}">${STREET.map((id) => (byId.has(id) ? html`<a href="#theme-${id}">${byId.get(id).name[lang]}</a>` : html`<span></span>`))}</nav>
  </div>
</section>
${list.length ? html`<section data-part="themes" aria-labelledby="themes">
  <header><h2 id="themes">${t.themes.heading}</h2><p>${t.themes.text}${list.some((x) => x.taken) ? ` ${t.themes.shots}` : ''}</p></header>
  <div data-part="reel"><div data-part="view"><ul role="list" tabindex="0" aria-labelledby="themes">${list.map(picture)}</ul></div></div>
</section>` : ''}
<section data-part="works" aria-labelledby="works">
  <h2 id="works">${t.works.heading}</h2>
  <div>${t.works.groups.map((g) => html`<section><h3>${g.title}</h3><ul role="list">${g.items.map((i) => html`<li>${i}</li>`)}</ul></section>`)}</div>
</section>
<section data-part="missing" aria-labelledby="missing">
  <h2 id="missing">${t.missing.heading}</h2>
  <dl>${t.missing.items.map((i) => html`<div><dt>${i.title}</dt><dd>${i.text}</dd></div>`)}</dl>
</section>
<footer data-part="end"><p>${t.footer.shopper}</p></footer>`;
}

const meta = ({ t, lang, origin }) => {
  const url = origin + HOME[lang];
  return html`<meta name="description" content="${t.description}">
<link rel="canonical" href="${url}">
${LOCALES.map((l) => html`<link rel="alternate" hreflang="${l}" href="${origin + HOME[l]}">
`)}<link rel="alternate" hreflang="x-default" href="${origin}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.description}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_SA' : 'en_US'}">`;
};

const page = (status, lang, body) => ({
  status, body,
  headers: { 'content-type': 'text/html; charset=utf-8', 'content-language': lang, 'cache-control': 'private, no-cache', vary: 'Cookie', 'content-security-policy': CSP, 'referrer-policy': 'strict-origin-when-cross-origin' },
});
const plain = (status, type, body, headers = {}) => ({ status, headers: { 'content-type': `${type}; charset=utf-8`, ...headers }, body });

/** Every path of the root host. origin and adminUrl come from the server's configuration, never from the request. */
export async function handlePlatform(req, { origin, adminUrl }) {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') return plain(405, 'text/plain', 'Method Not Allowed', { allow: 'GET, HEAD' });
  const finish = (r) => (method === 'HEAD' ? { ...r, body: '' } : r);
  const at = req.url.indexOf('?');
  const pathname = cleanPath(at < 0 ? req.url : req.url.slice(0, at)) ?? '';
  const query = new URLSearchParams(at < 0 ? '' : req.url.slice(at + 1));

  if (/^www\./i.test(req.headers?.host ?? '')) return finish(plain(301, 'text/plain', '', { location: origin + (pathname === HOME.en ? HOME.en : HOME.ar) }));
  if (pathname.startsWith('/assets/')) return finish(await serveAsset(pathname, { host: 'platform', headers: req.headers }) ?? plain(404, 'text/plain', 'Not Found'));
  if (pathname === '/robots.txt') return finish(plain(200, 'text/plain', `User-agent: *\nAllow: /\nDisallow: /scheme\n\nSitemap: ${origin}/sitemap.xml\n`));
  if (pathname === '/sitemap.xml') {
    const links = LOCALES.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${origin}${HOME[l]}"/>`).join('');
    return finish(plain(200, 'application/xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${LOCALES.map((l) => `<url><loc>${origin}${HOME[l]}</loc>${links}</url>`).join('')}</urlset>\n`));
  }
  if (pathname === '/scheme') { // the same choice for a browser without scripts
    const to = query.get('to');
    const own = to === 'light' || to === 'dark';
    return finish(plain(303, 'text/plain', '', { location: query.get('back') === HOME.en ? HOME.en : HOME.ar, 'cache-control': 'no-store',
      ...(SCHEMES.includes(to) && { 'set-cookie': `fs_admin_scheme=${own ? to : ''}; Path=/; Max-Age=${own ? 31536000 : 0}; SameSite=Lax${origin.startsWith('https:') ? '; Secure' : ''}` }) }));
  }
  if (pathname === '/en/') return finish(plain(301, 'text/plain', '', { location: HOME.en }));

  const lang = /^\/en(\/|$)/.test(pathname) ? 'en' : 'ar';
  const [t, bg] = await Promise.all([texts[lang](), background()]);
  const common = { t, lang, bg, scheme: pickScheme(req.headers) };
  if (pathname !== HOME[lang]) {
    const main = html`<section data-part="hero"><h1>${t.notFound.title}</h1><div data-part="offer"><p>${t.notFound.text}</p><a data-part="action" href="${HOME[lang]}">${t.notFound.action}</a></div></section>`;
    return finish(page(404, lang, layout({ ...common, title: `${t.notFound.title} | ${t.name}`, head: html`<meta name="robots" content="noindex">`, main })));
  }
  return finish(page(200, lang, layout({ ...common, title: t.title, head: meta({ t, lang, origin }), main: homePage({ t, lang, list: await themes(), adminUrl, scheme: common.scheme }) })));
}
