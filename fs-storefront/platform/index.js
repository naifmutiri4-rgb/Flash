// The platform's own public page at the root domain. Complete without a script; no session, no database.
// client/page.js adds motion on capable desktops only. Pictures: tools/make-screens.mjs (dashboard) and tools/photos (still lifes).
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
      // The theme's trade picture; otherwise the package's own layout drawing, labelled as such.
      const photo = `fs-storefront/platform/media/photos/${id}.webp`;
      const kind = await fs.access(path.join(root, photo)).then(() => 'photo', () => 'drawing');
      return { id, name: m.name, description: m.description ?? {}, kind, image: `/assets/${kind === 'photo' ? photo : `fs-themes/${id}/${preview}`}` };
    } catch { return null; }
  }));
  return found.filter(Boolean);
}
const themes = cached(() => installedThemes());

/** Same cookie as the dashboard (fs-admin/client/scheme.js); no cookie follows the device. */
const pickScheme = (headers = {}) => /(?:^|;\s*)fs_admin_scheme=(light|dark)(?:;|$)/.exec(headers.cookie || '')?.[1] ?? null;

const MEDIA = '/assets/fs-storefront/platform/media';
/** Photographs beside the dashboard in the opening, outer to inner, for the start and end side. */
const SIDES = [['dukhoon', 'mono', 'tayya', 'oasis'], ['sofra', 'fihris', 'ramz', 'aurora']];

/** A dashboard screen in the visitor's language. client/page.js rewrites the same media query when the scheme changes. */
function screen({ name, alt, lang, scheme, first = false }) {
  const media = scheme ? (scheme === 'dark' ? 'all' : 'not all') : '(prefers-color-scheme: dark)';
  return html`<picture><source srcset="${MEDIA}/screens/${name}-${lang}-dark.webp" media="${media}" data-dark><img src="${MEDIA}/screens/${name}-${lang}-light.webp" alt="${alt}" width="1440" height="900" decoding="async" ${raw(first ? 'fetchpriority="high"' : 'loading="lazy"')}></picture>`;
}

const schemeForm = ({ t, lang, scheme }) => html`<form data-part="scheme" action="/scheme" method="get">
      <input type="hidden" name="back" value="${HOME[lang]}">
      <select name="to" aria-label="${t.scheme.label}" autocomplete="off" data-fs-scheme-select>${SCHEMES.map((s) => html`<option value="${s}"${s === (scheme ?? 'system') ? raw(' selected') : ''}>${t.scheme[s]}</option>`)}</select>
      <noscript><button>${t.scheme.apply}</button></noscript>
    </form>`;

/** Line icons drawn for this page, on a 24 grid. */
const PATHS = {
  dukhoon: 'M9 8h6v3l2 2v7a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-7l2-2zM10 8V4h4v4M7 15h10', tayya: 'M9 3l3 2 3-2 5 4-2.5 3L16 9v12H8V9l-1.500 1L4 7z',
  sofra: 'M4 11h16a8 8 0 0 1-16 0zM8 21h8M9 4v3M12 3v4M15 4v3', ramz: 'M3 6h18v12H3zM3 10h18M7 15h4', fihris: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z',
  oasis: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4', mono: 'M9 3h6l-1 4c3 2 4 4 4 7 0 4-2 7-3 7H9c-1 0-3-3-3-7 0-3 1-5 4-7z', aurora: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  sell: 'M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2', design: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', pay: 'M3 6h18v12H3zM3 10h18M7 15h4', team: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 1 3 3 3 5.500',
  check: 'M5 12.500l4.500 4.500L19 7.500', cart: 'M4 5h2l2 11h10l2-8H7M10 20h.01M17 20h.01', menu: 'M4 7h16M4 12h16M4 17h16',
};
const icon = (name) => raw(`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`);

function layout({ t, lang, scheme, bg, title, head = '', main, adminUrl, home = false }) {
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
${['alexandria', 'ibm-plex-sans-arabic'].map((f, i) => html`<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fs-assets/custom/fonts/${f}-${lang === 'ar' ? 'arabic' : 'latin'}-${i ? 400 : 700}.woff2">
`)}
<link rel="stylesheet" href="/assets/fs-admin/styles/tokens.css">
<link rel="stylesheet" href="/assets/fs-admin/styles/scale.css">
<link rel="stylesheet" href="/assets/fs-storefront/platform/page.css">
<script type="module" src="/assets/fs-admin/client/scheme.js"></script>
<script type="module" src="/assets/fs-storefront/platform/client/page.js"></script>
</head>
<body>
<a data-part="skip" href="#main">${t.skip}</a>
<header data-part="top"><div>
  <a data-part="wordmark" href="${HOME[lang]}"><img src="/assets/fs-admin/styles/icon.svg" alt="" width="32" height="32"><span translate="no">${t.name}</span></a>
  ${home ? html`<nav aria-label="${t.nav.label}">${['sectors', 'works', 'before'].map((id) => html`<a href="#${id}">${t.nav[id]}</a>`)}</nav>` : ''}
  <div data-part="tools">
    <a data-part="language" href="${HOME[other]}" lang="${other}" dir="${other === 'ar' ? 'rtl' : 'ltr'}" hreflang="${other}">${t.language.other}</a>
    <a data-part="login" href="${adminUrl}/login">${t.nav.login}</a>
  </div>
</div></header>
<main id="main" tabindex="-1">${main}</main>
</body>
</html>
`}`;
}

function homePage({ t, lang, list, adminUrl, scheme }) {
  const byId = new Map(list.map((x) => [x.id, x]));
  const photo = (id) => (byId.get(id)?.kind === 'photo' ? html`<img src="${byId.get(id).image}" alt="" width="800" height="1000" loading="lazy" decoding="async">` : '');
  const beside = (ids) => html`<div>${ids.map(photo)}</div>`;
  const login = `${adminUrl}/login`;
  const trades = Object.entries(t.sectors.list).filter(([id]) => byId.has(id));
  const points = (items) => html`<ul role="list">${items.map((i) => html`<li>${icon('check')}<span>${i}</span></li>`)}</ul>`;
  // A sketch of a shop on a phone and of parts of the dashboard, in the page's own markup, so they stay sharp and follow language and scheme.
  const phone = html`<div data-part="phone" aria-hidden="true"><div>${icon('menu')}<b>${t.shop.name}</b>${icon('cart')}</div><ul role="list">${t.shop.items.map(([id, name, price]) => html`<li>${photo(id)}<span>${name}</span><b>${price} ${t.shop.currency}</b><i>${t.shop.add}</i></li>`)}</ul></div>`;
  const sketch = (g) => html`<div data-part="sketch" data-kind="${g.id}" aria-hidden="true">
      ${g.id === 'design' ? html`<div data-part="swatches">${[1, 2, 3, 4, 5].map((n) => html`<i data-tone="${n}"></i>`)}</div>` : ''}
      <ul role="list">${g.rows.map(([name, state, tone, id]) => html`<li>${id ? photo(id) : ''}<span>${name}</span><b data-tone="${tone}">${state}</b></li>`)}</ul>
      ${g.id === 'design' ? html`<div data-part="thumbs">${['tayya', 'oasis', 'fihris'].map(photo)}</div>` : ''}
    </div>`;
  return html`
<section data-part="hero">
  <div data-part="offer">
    <h1>${t.hero.heading}</h1>
    <p>${t.hero.text}</p>
    <div><a data-part="action" href="${login}">${t.hero.action}</a><a data-part="more" href="#sectors">${t.hero.more}</a></div>
    <small>${t.hero.note}</small>
  </div>
  <div data-part="stage">
    ${beside(SIDES[0])}
    <div data-part="pairing"><div data-part="window">${screen({ name: 'home', alt: t.hero.picture, lang, scheme, first: true })}</div>${phone}</div>
    ${beside(SIDES[1])}
  </div>
</section>
${trades.length ? html`<section data-part="sectors" aria-labelledby="sectors">
  <header><h2 id="sectors">${t.sectors.heading}</h2><p>${t.sectors.text}</p></header>
  <div data-part="trades" role="radiogroup" aria-labelledby="sectors">${trades.map(([id, [name]], i) => html`<label><input type="radio" name="trade" value="${id}"${i ? '' : raw(' checked')}>${icon(id)}<span>${name}</span></label>`)}</div>
  ${trades.map(([id, [name, items]]) => html`<article data-trade="${id}" id="theme-${id}">
    <img src="${byId.get(id).image}" alt="${byId.get(id).kind === 'photo' ? t.sectors.alt.replace('{name}', () => name) : t.sectors.drawing}" width="800" height="1000" loading="lazy" decoding="async">
    <div><small>${name}</small><h3>${t.sectors.theme.replace('{name}', () => byId.get(id).name[lang])}</h3><p>${byId.get(id).description[lang] ?? ''}</p>${points(items)}</div>
  </article>`)}
</section>` : ''}
<section data-part="works" aria-labelledby="works">
  <h2 id="works">${t.works.heading}</h2>
  ${t.works.groups.map((g) => html`<article>${sketch(g)}<div data-part="text"><small>${icon(g.id)}${g.tag}</small><h3>${g.title}</h3><p>${g.text}</p>${points(g.items)}</div></article>`)}
</section>
<section data-part="before" aria-labelledby="before">
  <header><h2 id="before">${t.before.heading}</h2><p>${t.before.text}</p></header>
  <dl>${t.before.items.map((i) => html`<div><dt>${i.title}</dt><dd>${i.text}</dd></div>`)}</dl>
</section>
<section data-part="close"><div><h2>${t.close.heading}</h2><p>${t.close.text}</p><a data-part="action" href="${login}">${t.close.action}</a></div></section>
<footer data-part="end"><div>
  <div><b translate="no">${t.name}</b><p>${t.footer.shopper}</p></div>
  <nav aria-label="${t.footer.page}">${['sectors', 'works', 'before'].map((id) => html`<a href="#${id}">${t.nav[id]}</a>`)}</nav>
  ${schemeForm({ t, lang, scheme })}
</div></footer>`;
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
  const common = { t, lang, bg, adminUrl, scheme: pickScheme(req.headers) };
  if (pathname !== HOME[lang]) {
    const main = html`<section data-part="hero"><h1>${t.notFound.title}</h1><div data-part="offer"><p>${t.notFound.text}</p><a data-part="action" href="${HOME[lang]}">${t.notFound.action}</a></div></section>`;
    return finish(page(404, lang, layout({ ...common, title: `${t.notFound.title} | ${t.name}`, head: html`<meta name="robots" content="noindex">`, main })));
  }
  return finish(page(200, lang, layout({ ...common, title: t.title, head: meta({ t, lang, origin }), home: true, main: homePage({ t, lang, list: await themes(), adminUrl, scheme: common.scheme }) })));
}
