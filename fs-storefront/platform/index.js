// The platform's own public page at the root domain. Complete without a script; no session, no database.
// The look is the owner's design library (fs-docs/design-library): each section names the piece it is. Motion is CSS only. Pictures: tools/make-screens.mjs (dashboard) and tools/photos (still lifes).
// Registered fs-* classes belong to stores and the dashboard, so this page is styled through elements and data-part.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { html, raw } from '../../fs-core/shared/html.js';
import { FONTS } from '../../fs-custom/schema/fonts.js';
import { PALETTES } from '../../fs-custom/schema/palettes.js';
import { sectionTypes } from '../../fs-custom/schema/sections.js';
import { serveAsset } from '../assets.js';
import { IMAGE_EXT, ROOT, cleanPath, resolveInside } from '../lib/files.js';
import { handleThemeShop } from './shop.js';

const LOCALES = ['ar', 'en'];
const SCHEMES = ['system', 'light', 'dark'];
const HOME = { ar: '/', en: '/en' };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; frame-src 'self'; base-uri 'none'; frame-ancestors 'none'";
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
/** A dashboard screen in the visitor's language. client/page.js rewrites the same media query when the scheme changes. */
function screen({ name, alt, lang, scheme, lazy = true }) {
  const media = scheme ? (scheme === 'dark' ? 'all' : 'not all') : '(prefers-color-scheme: dark)';
  return html`<picture><source srcset="${MEDIA}/screens/${name}-${lang}-dark.webp" media="${media}" data-dark><img src="${MEDIA}/screens/${name}-${lang}-light.webp" alt="${alt}" width="1200" height="750" decoding="async"${lazy ? raw(' loading="lazy"') : ''}></picture>`;
}

const schemeForm = ({ t, lang, scheme }) => html`<form data-part="scheme" action="/scheme" method="get">
      <input type="hidden" name="back" value="${HOME[lang]}">
      <select name="to" aria-label="${t.scheme.label}" autocomplete="off" data-fs-scheme-select>${SCHEMES.map((s) => html`<option value="${s}"${s === (scheme ?? 'system') ? raw(' selected') : ''}>${t.scheme[s]}</option>`)}</select>
      <noscript><button>${t.scheme.apply}</button></noscript>
    </form>`;

/** Line icons on a 24 grid. The trades were drawn for this page; the rest are the library's. */
const PATHS = {
  dukhoon: 'M9 8h6v3l2 2v7a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-7l2-2zM10 8V4h4v4M7 15h10', tayya: 'M9 3l3 2 3-2 5 4-2.500 3L16 9v12H8V9l-1.500 1L4 7z',
  sofra: 'M4 11h16a8 8 0 0 1-16 0zM8 21h8M9 4v3M12 3v4M15 4v3', ramz: 'M3 6h18v12H3zM3 10h18M7 15h4', fihris: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z',
  oasis: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4', mono: 'M9 3h6l-1 4c3 2 4 4 4 7 0 4-2 7-3 7H9c-1 0-3-3-3-7 0-3 1-5 4-7z', aurora: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  pulse: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', lapis: 'M7 8a5 5 0 0 1 10 0v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM10 4V3h4v1M9.500 14h5v4h-5z', metal: 'M7 12a5 5 0 1 0 10 0 5 5 0 0 0-10 0M9 7l.700-4h4.600L15 7M9 17l.700 4h4.600L15 17M12 10v2l1.500 1',
  ink: 'M12 6c-2-1.500-5-2-8-1.500V19c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500c-3-.5-6 0-8 1.500zM12 6v14.500', souq: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5', cloud: 'M12 20s-8-4.500-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.500 12 20 12 20z',
  login: 'M10 4h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8M4 12h11M11 8l4 4-4 4',
  stores: 'M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0A2.700 2.700 0 0 0 20 9M10 20v-5h4v5', language: 'M4 6h9M8.500 4v2M11 6c-.5 4-3 7-7 8.500M6 9c1 2.500 3 4.500 5.500 5.500M12 20l4-9 4 9M13.300 17h5.400',
  brand: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z',
  check: 'M20 6 9 17l-5-5', arrow: 'M5 12h14M13 6l6 6-6 6', plus: 'M12 5v14M5 12h14', menu: 'M4 7h16M4 12h16M4 17h16', design: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
};
/** Sizes and stroke widths are those of the library. */
const icon = (name, size = 20, stroke = 2) => raw(`<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`);
const mark = raw('<img src="/assets/fs-admin/styles/icon.svg" alt="" width="22" height="22">');
const lateMark = raw(String(mark).replace("<img ", '<img loading="lazy" '));
/** The sections of the page, in reading order. */
const SECTIONS = ['works', 'themes', 'steps', 'questions'];
const links = (t) => SECTIONS.map((id) => html`<li><a href="#${id}">${t.nav[id]}</a></li>`);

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
${[lang === 'ar' ? 'alyamama-arabic' : null, 'geist-latin'].filter(Boolean).map((f) => html`<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fs-assets/custom/fonts/${f}-wght-normal.woff2">
`)}
<link rel="stylesheet" href="/assets/fs-admin/styles/tokens.css">
<link rel="stylesheet" href="/assets/fs-storefront/platform/page.css">
<script type="module" src="/assets/fs-admin/client/scheme.js"></script>
<script type="module" src="/assets/fs-storefront/platform/client/page.js"></script>
</head>
<body>
<a data-part="skip" href="#main">${t.skip}</a>
<header data-part="top">
  <nav data-part="top-bar" aria-label="${t.nav.label}">
    <a data-part="top-logo" href="${HOME[lang]}">${mark}<b translate="no">${t.name}</b></a>
    ${home ? html`<ul data-part="top-links"><li><a href="${HOME[lang]}" aria-current="page">${t.nav.home}</a></li>${links(t)}</ul>` : ''}
    <div data-part="top-end">
      <a data-part="language" href="${HOME[other]}" lang="${other}" dir="${other === 'ar' ? 'rtl' : 'ltr'}" hreflang="${other}">${t.language.other}</a>
      <a data-part="top-go" href="${adminUrl}/login">${t.nav.login}</a>
      ${home ? html`<details data-part="top-menu"><summary aria-label="${t.nav.menu}">${icon('menu')}</summary><ul><li><a href="${HOME[lang]}" aria-current="page">${t.nav.home}</a></li>${links(t)}<li><a href="${adminUrl}/login">${t.nav.login}</a></li></ul></details>` : ''}
    </div>
  </nav>
</header>
<main id="main" tabindex="-1">${main}</main>
${home ? footer({ t, lang, scheme }) : ''}
</body>
</html>
`}`;
}

function homePage({ t, lang, list, adminUrl, scheme }) {
  const byId = new Map(list.map((x) => [x.id, x]));
  const login = `${adminUrl}/login`;
  // Trades in the order of the texts; a theme that has no text yet follows under its own name, so none is left out.
  const trades = [...Object.entries(t.sectors.list).filter(([id]) => byId.has(id)), ...[...byId].filter(([id]) => !t.sectors.list[id]).map(([id, x]) => [id, [x.name[lang], []]])];
  const half = Math.ceil(trades.length / 2);
  // Every number on the page is counted here, so it stays true when a theme, a palette or a section is added.
  const n = t.stats;
  const palettes = Object.values(PALETTES);
  const fonts = Object.keys(FONTS).length;
  const bar = (count) => Math.round((count / Math.max(sectionTypes.length, fonts)) * 100);
  const proof = (r) => (Array.isArray(r.proof) ? html`<span data-part="reasons-seg">${r.proof.map((p) => html`<span${p === (lang === 'ar' ? r.proof[0] : r.proof[1]) ? raw(' data-is="on"') : ''} lang="${/[a-z]/i.test(p) ? 'en' : 'ar'}">${p}</span>`)}</span>` : html`<i data-part="reasons-dot"></i><bdi>${r.proof}</bdi>`);
  return html`
<section data-part="hero">
  <div data-part="hero-copy">
    <p data-part="hero-kicker">${t.hero.badge}</p>
    <h1>${t.hero.heading}</h1>
    <p data-part="hero-lead">${t.hero.text}</p>
    <div data-part="hero-acts"><a data-part="hero-buy" href="${login}">${icon('login', 18)}${t.hero.action}</a><a data-part="hero-more" href="#themes">${t.hero.more}</a></div>
    <ul data-part="hero-trust" role="list">${t.hero.trust.map((s, i) => html`<li>${icon(i ? 'language' : 'brand', 18, 1.8)}${s}</li>`)}</ul>
  </div>
  <div data-part="hero-stage">
    <div data-part="hero-window"><div aria-hidden="true"><i></i><i></i><i></i></div>${screen({ name: 'home', alt: t.hero.picture, lang, scheme, lazy: false })}</div>
    <div data-part="hero-card"><p data-part="hero-name">${t.hero.card[0]}</p><p data-part="hero-price"><b>${trades.length}</b><span>${t.hero.card[1]}</span></p><p data-part="hero-stock"><i></i>${t.hero.card[2]}</p></div>
  </div>
</section>
${trades.length ? html`<section data-part="names" aria-labelledby="names-title">
  <p data-part="names-kicker">${t.marquee.kicker}</p>
  <h2 id="names-title">${t.marquee.heading}</h2>
  ${[trades.slice(0, half), trades.slice(half)].filter((r) => r.length).map((r, i) => html`<div data-part="names-row${i ? ' names-row-back' : ''}">${['', ' aria-hidden="true"'].map((again) => html`<ul data-part="names-track" role="list"${raw(again)}>${r.map(([id, [trade]]) => html`<li><i>${icon(PATHS[id] ? id : 'pulse', 17, 1.9)}</i><b>${byId.get(id).name[lang]}</b><span>${trade}</span></li>`)}</ul>`)}</div>`)}
</section>` : ''}
<section data-part="stats" aria-labelledby="stats-title">
  <div data-part="stats-head"><p data-part="stats-kicker">${n.kicker}</p><h2 id="stats-title">${n.heading}</h2><p data-part="stats-lead">${n.text}</p><a data-part="stats-more" href="#themes">${n.action}${icon('arrow', 16, 2.2)}</a></div>
  <div data-part="stats-grid">
    <article data-part="stats-card stats-card-lit"><p data-part="stats-num">${trades.length}</p><p data-part="stats-label">${n.themes}</p><p data-part="stats-days" aria-hidden="true">${trades.map(() => html`<i></i>`)}</p></article>
    <article data-part="stats-card"><div data-part="stats-ringrow"><div><p data-part="stats-num">${n.languages[0]}</p><p data-part="stats-label">${n.languages[1]}</p></div><span data-part="stats-ring" aria-hidden="true"></span></div></article>
    <article data-part="stats-card"><p data-part="stats-num">${palettes.length}</p><p data-part="stats-label">${n.palettes}</p><p data-part="stats-dots" aria-hidden="true">${palettes.map((p) => html`<svg viewBox="0 0 20 20" width="20" height="20"><path fill="${p.settings.color_primary}" d="M0 0h20v20H0z"/></svg>`)}</p></article>
    <article data-part="stats-card"><p data-part="stats-num">${sectionTypes.length}</p><p data-part="stats-label">${n.sections}</p><div data-part="stats-bars">${[sectionTypes.length, fonts].map((count, i) => html`<p><span>${n.bars[i]}</span><svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><rect x="${lang === 'ar' ? 100 - bar(count) : 0}" width="${bar(count)}" height="8"/></svg><b>${count}</b></p>`)}</div></article>
  </div>
</section>
<section data-part="reasons" id="works" aria-labelledby="reasons-title">
  <p data-part="reasons-kicker">${t.reasons.kicker}</p>
  <h2 id="reasons-title">${t.reasons.heading}</h2>
  <div data-part="reasons-grid">${t.reasons.items.map((r) => html`<article data-part="reasons-card"><span data-part="reasons-icon">${icon(r.id, 22, 1.9)}</span><h3>${r.title}</h3><p>${r.text}</p><div data-part="reasons-proof" aria-hidden="true">${proof(r)}</div></article>`)}</div>
</section>
${trades.length ? html`<section data-part="trades" id="themes" aria-labelledby="themes-title">
  <div data-part="trades-top"><p data-part="trades-kicker">${t.sectors.kicker}</p><h2 id="themes-title">${t.sectors.heading}</h2><p>${t.sectors.text}</p></div>
  <div data-part="trades-rail" role="radiogroup" aria-labelledby="themes-title">${trades.map(([id, [name]], i) => html`<label><input type="radio" name="trade" value="${id}"${i ? '' : raw(' checked')}>${icon(PATHS[id] ? id : 'pulse', 18, 1.9)}<span>${name}</span></label>`)}</div>
  ${trades.map(([id, [name, items]]) => html`<article data-trade="${id}" id="theme-${id}">
    <img src="${byId.get(id).image}" alt="${byId.get(id).kind === 'photo' ? t.sectors.alt.replace('{name}', () => name) : t.sectors.drawing}" width="800" height="1000" loading="lazy" decoding="async">
    <div><small>${name}</small><h3>${t.sectors.theme.replace('{name}', () => byId.get(id).name[lang])}</h3><p>${byId.get(id).description[lang] ?? ''}</p>${items.length ? html`<ul role="list">${items.map((x) => html`<li>${icon('check', 20, 3)}${x}</li>`)}</ul>` : ''}</div>
    <figure data-part="trades-shop"><figcaption><span>${t.sectors.whole}</span><a href="/themes/${id}${lang === 'en' ? '/en' : ''}" target="_blank" rel="noopener">${t.sectors.open}</a></figcaption><iframe src="/themes/${id}${lang === 'en' ? '/en' : ''}" title="${t.sectors.frame.replace('{name}', () => byId.get(id).name[lang])}" loading="lazy" sandbox="allow-same-origin"></iframe></figure>
  </article>`)}
</section>` : ''}
<section data-part="steps" id="steps" aria-labelledby="steps-title">
  <p data-part="steps-kicker">${t.steps.kicker}</p>
  <h2 id="steps-title">${t.steps.heading}</h2>
  <ol data-part="steps-list" role="list">${t.steps.items.map((s, i) => html`<li${raw(['data-is="done"', 'data-is="now"'][i] ? ` ${['data-is="done"', 'data-is="now"'][i]}` : '')}><span data-part="steps-dot" aria-hidden="true">${i ? i + 1 : icon('check', 18, 3)}</span><div data-part="steps-card"><span data-part="steps-time">${s.tag}</span><h3>${s.title}</h3><p>${s.text}</p></div></li>`)}</ol>
  <a data-part="steps-go" href="#themes">${t.steps.action}</a>
</section>
<section data-part="questions" id="questions" aria-labelledby="questions-title">
  <div data-part="questions-intro">
    <p data-part="questions-kicker">${t.questions.kicker}</p>
    <h2 id="questions-title">${t.questions.heading}</h2>
    <p data-part="questions-lead">${t.questions.text}</p>
    <div data-part="questions-help"><span data-part="questions-avatar" aria-hidden="true">FS</span><p><b>${t.questions.help[0]}</b> ${t.questions.help[1]}</p><a data-part="questions-chat" href="${login}">${t.questions.action}</a></div>
  </div>
  <div data-part="questions-list">${t.questions.items.map((q, i) => html`<details data-part="questions-item"${i ? '' : raw(' open')}><summary>${q.title}<span data-part="questions-plus" aria-hidden="true">${icon('plus', 14, 2.4)}</span></summary><p data-part="questions-a">${q.text}</p></details>`)}</div>
</section>
<section data-part="close" aria-labelledby="close-title"><div data-part="close-panel">
  <div data-part="close-copy">
    <h2 id="close-title">${t.close.heading}</h2>
    <p>${t.close.text}</p>
    <div data-part="close-acts"><a data-part="close-go" href="${login}">${t.close.action}</a><a data-part="close-talk" href="#themes">${t.close.more}</a></div>
    <ul data-part="close-promises" role="list">${t.close.promises.map((x) => html`<li>${icon('check', 15, 2.6)}${x}</li>`)}</ul>
  </div>
  <div data-part="close-stack" aria-hidden="true">${t.close.notes.map(([title, text, at], i) => html`<div data-part="close-note${i ? ' close-note-back' : ''}">${i ? html`<span data-part="close-chart">${icon('design', 16, 2.2)}</span>` : html`<i data-part="close-ok"></i>`}<p><b>${title}</b><span>${text}</span></p><small>${at}</small></div>`)}</div>
</div></section>`;
}

const footer = ({ t, lang, scheme }) => html`<footer data-part="end">
  <div data-part="end-bar">
    <p data-part="end-brand">${lateMark}<b translate="no">${t.name}</b></p>
    <nav aria-label="${t.footer.page}"><ul data-part="end-links">${links(t)}</ul></nav>
    ${schemeForm({ t, lang, scheme })}
  </div>
  <p data-part="end-shopper">${t.footer.shopper}</p>
</footer>`;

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
  if (pathname.startsWith('/themes/')) {
    const shop = await handleThemeShop(pathname, req.headers);
    if (shop) return finish(shop);
  }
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
    const main = html`<section data-part="hero lost"><h1>${t.notFound.title}</h1><p data-part="hero-lead">${t.notFound.text}</p><p data-part="lost-back"><a data-part="steps-go" href="${HOME[lang]}">${t.notFound.action}</a></p></section>`;
    return finish(page(404, lang, layout({ ...common, title: `${t.notFound.title} | ${t.name}`, head: html`<meta name="robots" content="noindex">`, main })));
  }
  return finish(page(200, lang, layout({ ...common, title: t.title, head: meta({ t, lang, origin }), home: true, main: homePage({ t, lang, list: await themes(), adminUrl, scheme: common.scheme }) })));
}
