// Storefront entry points used by fs-server (contract section 6).
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import * as core from '../fs-core/index.js';
import { html, raw } from '../fs-core/shared/html.js';
import * as custom from '../fs-custom/index.js';
import { lazyOn } from '../fs-custom/loading/option.js';
import { codeUrl, getBuild, serveAsset, storeCssUrl, themeCssUrl, themeSchema } from './assets.js';
import { DICTIONARIES, createContext } from './client/context.js';
import { localePath, safeRedirect, splitLocale } from './client/urls.js';
import { document } from './lib/document.js';
import { ROOT } from './lib/files.js';
import { fontFiles } from './lib/fonts.js';
import { errorPage, matchRoute, notFoundPage, policyList } from './lib/pages.js';
import { storeScheme } from './lib/scheme.js';
import { breadcrumbLd, robotsTxt, sitemapXml } from './lib/seo.js';
import { renderSlots } from './lib/slots.js';
import { storeView } from './lib/store-view.js';
import { createFixtures, createPreviewServices } from './preview/fixtures.js';

export { serveAsset };

const components = { ...core, ...custom };
const CONTRACT = '1.0.0';
const GLOBAL_SLOTS = ['header.start', 'header.end', 'footer.before'];
const isProd = () => process.env.FS_ENV === 'production';

const reply = (status, headers, body = '') => ({ status, headers, body });
/** Every redirect stays on this origin: a leading run of slashes would otherwise be read as another host. */
const redirect = (location, status = 302) => reply(status, { location: `/${String(location).replace(/^[/\\]+/, '')}`, 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' });

const dictionaries = new Map();
async function dictionary(locale) {
  if (dictionaries.has(locale) && isProd()) return dictionaries.get(locale);
  const parts = await Promise.all(DICTIONARIES(locale).map((f) => fs.readFile(path.join(ROOT, f), 'utf8').then(JSON.parse, (e) => { if (e.code === 'ENOENT') return {}; throw e; })));
  dictionaries.set(locale, parts);
  return parts;
}
/** Stores may enable a locale the platform has no UI text for; English then stands in for the interface. */
const UI_LOCALES = ['ar', 'en'];
const uiLocale = (locale) => (UI_LOCALES.includes(locale) ? locale : 'en');

/** Services return database types (Date); components expect what the API sends. One JSON pass makes both paths identical. */
function wire(services) {
  const wrapped = { ...services };
  for (const name of ['catalog', 'cart', 'orders', 'subscriptions', 'engagement', 'payments', 'blog']) {
    const target = services[name];
    if (!target) continue;
    wrapped[name] = new Proxy(target, { get(t, key) {
      const fn = t[key];
      if (typeof fn !== 'function') return fn;
      return async (...args) => { const out = await fn.apply(t, args); return out == null ? out : JSON.parse(JSON.stringify(out)); };
    } });
  }
  return wrapped;
}

/** One address per store in canonical, og:url, hreflang, JSON-LD, sitemap and robots: its verified domain when it has one, whichever host was asked. */
function originOf(req, store) {
  const port = process.env.FS_PUBLIC_PORT ? `:${process.env.FS_PUBLIC_PORT}` : '';
  const host = store.primaryDomain ? store.primaryDomain + port : req.headers?.host ?? 'localhost';
  return `${process.env.FS_PUBLIC_SCHEME || (isProd() ? 'https' : 'http')}://${host}`;
}

const logger = (services) => (error, info) => {
  if (services?.log?.error) services.log.error('storefront', { message: error?.message, stack: error?.stack, ...info });
  else if (process.env.FS_ENV !== 'test') console.error('[storefront]', info ?? '', error);
};

function navigation({ ctx, view, categories, hasPlans, hasBlog, route, params, infoLinks }) {
  const { t, url } = ctx;
  const cat = (c) => ({ label: c.title ?? c.name, url: url(`/c/${encodeURIComponent(c.slug)}`), active: route?.name === 'category' && params?.slug === c.slug });
  const top = categories.filter((c) => !c.parentId);
  const plansLink = hasPlans ? [{ label: t('page.nav.plans'), url: url('/plans'), active: route?.name === 'plans' }] : [];
  const blogLink = hasBlog ? [{ label: t('page.nav.blog'), url: url('/blog'), active: ['blog', 'article'].includes(route?.name) }] : [];
  const links = [{ label: t('page.nav.products'), url: url('/products'), active: route?.name === 'products' }, ...top.slice(0, 4).map(cat), ...plansLink, ...blogLink];
  const columns = [
    { title: t('page.nav.shop'), links: [{ label: t('page.nav.all'), url: url('/products') }, ...top.slice(0, 5).map(cat).map(({ active, ...l }) => l), ...[...plansLink, ...blogLink].map(({ active, ...l }) => l)] },
    { title: t('page.nav.account'), links: [{ label: t('page.nav.account'), url: url('/account') }, { label: t('page.nav.orders'), url: url('/orders') }, { label: t('page.nav.wishlist'), url: url('/wishlist') }] },
    ...(infoLinks.length ? [{ title: t('page.nav.info'), links: infoLinks }] : []),
  ];
  return { links, columns, social: view.social };
}

/** Published information pages, however the service exposes them; the footer simply omits what it cannot get. */
async function informationLinks(services, store, opts, ctx) {
  const list = typeof services.catalog.listPages === 'function' ? await services.catalog.listPages(store.id, opts) : [];
  const pages = (list.items ?? list).slice(0, 8);
  const own = new Set(pages.map((p) => p.slug));
  return [...pages, ...policyList(store, ctx).filter((p) => !own.has(p.slug))].map((p) => ({ label: p.title, url: ctx.url(`/pages/${encodeURIComponent(p.slug)}`) }));
}

/** GET forms drop the query string of their action, so the preview token has to travel as a field. */
const keepToken = (markup, token) => markup.replace(/<form\b[^>]*\bmethod="get"[^>]*>/g, (tag) => `${tag}<input type="hidden" name="fs_preview" value="${encodeURIComponent(token)}">`);

function basicContext(store, locale, extra = {}) {
  const view = storeView(store, locale);
  return dictionary(uiLocale(locale)).then((dict) => createContext({
    locale, currency: view.baseCurrency, store: view, theme: null, dictionaries: dict, components, ...extra,
  }));
}

export async function handleStorefront(req, { services: live, store, session = {}, previewToken = null }) {
  const onError = logger(live);
  const base = new URL(req.url.startsWith('/') ? `http://fs.invalid/${req.url.replace(/^\/+/, '')}` : 'http://fs.invalid/');
  const query = base.searchParams;
  const head = req.method === 'HEAD';
  let { pathname } = base;
  const origin = originOf(req, store);
  const finish = (r) => (head ? { ...r, body: '' } : r);

  if (!['GET', 'HEAD', undefined].includes(req.method)) {
    // A form posted without JavaScript: show the page again; it carries a <noscript> explanation.
    return req.method === 'POST' && matchRoute(splitLocale(pathname, store).path) ? redirect(pathname + base.search, 303)
      : reply(405, { allow: 'GET, HEAD', 'content-type': 'text/plain; charset=utf-8' }, 'Method Not Allowed');
  }

  const token = previewToken ?? query.get('fs_preview');
  const indexable = !storeView(store, store.defaultLocale).seo.noindex;
  if (pathname === '/robots.txt') return finish(reply(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' }, robotsTxt(store, origin, { indexable })));
  if (pathname === '/sitemap.xml') return finish(await sitemap(wire(live), store, origin));

  // One address per page: no trailing slash, no prefix for the default locale.
  if (pathname.length > 1 && pathname.endsWith('/')) return redirect((pathname.replace(/\/+$/, '') || '/') + base.search, 301);
  const { locale, path: route_, prefixed } = splitLocale(pathname, store);
  if (prefixed && locale === store.defaultLocale) return redirect(route_ + base.search, 301);
  pathname = route_;

  let theme;
  let services = wire(live);
  let customer = session?.customer ?? null;
  const view = storeView(store, locale);
  const wantedCurrency = token ? query.get('currency') ?? session?.currency : session?.currency;
  const currency = view.currencies.includes(wantedCurrency) ? wantedCurrency : view.baseCurrency;
  if (token) {
    try { theme = await live.themes.getPreview(token); } catch (e) { if (!(e.status < 500 || e.statusCode < 500)) onError(e, { part: 'preview' }); }
    if (!theme || (theme.storeId != null && String(theme.storeId) !== String(store.id))) {
      const ctx = await basicContext(store, locale);
      const r = notFoundPage(ctx);
      return finish(await bare(ctx, { ...r, status: 404, title: ctx.t('page.preview.expired'), main: core.container({ size: 'narrow', children: core.error({ title: ctx.t('page.preview.expired'), message: ctx.t('page.preview.expired_text'), retry: false }, ctx) }, ctx) }));
    }
    // From here on every read goes to fixtures. The tenant's services are out of reach for page code.
    services = createPreviewServices(null, theme.themeId);
    customer = createFixtures({ locale: uiLocale(locale), currency }).customer;
  }

  try {
    const [dict, fallback, build] = await Promise.all([dictionary(uiLocale(locale)), dictionary('en'), getBuild()]);
    theme ??= await live.themes.getActive(store.id);
    // Settings are normally complete; the schema is read only when the background is missing.
    let look = storeScheme(theme?.settings);
    if (theme && !look) look = await themeSchema(live, theme.themeId, theme.version).then((s) => storeScheme(theme.settings, s)).catch((e) => { onError(e, { part: 'theme-color' }); return null; });
    const ctx = createContext({
      locale, currency, store: view, theme: theme && { id: theme.themeId, version: theme.version, settings: theme.settings ?? {} }, dictionaries: dict, fallback,
      customer, csrf: token ? '' : session?.csrf ?? '', preview: Boolean(token), previewToken: token, components, onError,
    });
    const matched = matchRoute(pathname);
    if (matched?.route.login && !customer) {
      return redirect(`${ctx.url('/login')}?redirect=${encodeURIComponent(safeRedirect(ctx.url(pathname) + base.search, ctx.url('/account')))}`);
    }

    const opts = { locale, currency };
    const soft = (promise, fallbackValue, part) => Promise.resolve(promise).catch((e) => { onError(e, { part }); return fallbackValue; });
    const shopper = token ? { customer, currency, locale } : session;
    const [categories, cart, wishlist, plans, infoLinks, hasBlog, code] = await Promise.all([
      soft(services.catalog.listCategories(store.id, opts).then((r) => r.items ?? r), [], 'categories'),
      soft(services.cart.get(store.id, shopper, opts), null, 'cart'),
      customer ? soft(services.engagement.wishlist(store.id, customer.id, opts).then((r) => r.items ?? r), null, 'wishlist') : [],
      soft(services.catalog.listProducts(store.id, { type: 'subscription', pageSize: 1 }, opts), { total: 0 }, 'plans'),
      soft(informationLinks(services, store, opts, ctx), [], 'pages'),
      soft(services.blog?.any(store.id), false, 'blog'),
      // Read from the store itself, also in a preview: the owner has to see the page as it will be.
      soft(live.code?.active(store.id), null, 'code'),
    ]);
    const env = {
      ctx, services, store, view, session: shopper, opts, query, params: matched?.params ?? {}, origin, categories, cart, wishlist, onError, storeId: store.id,
      wishlistIds: new Set((wishlist ?? []).map((p) => String(p.id))),
    };
    // Section blocks are the merchant's own content; data they need is loaded per section and isolated per section.
    ctx.slots = await renderSlots([...GLOBAL_SLOTS, ...(matched?.route.slots ?? [])], theme?.sections, env);

    let page = null;
    try {
      page = matched ? await matched.route.load(env) : null;
    } catch (error) {
      const code = error?.status ?? error?.statusCode;
      if (code !== 404) {
        const ref = randomUUID().slice(0, 8);
        onError(error, { route: matched.route.name, ref });
        page = errorPage(ctx, ref);
      }
    }
    if (page?.redirect) return redirect(page.redirect);
    page ??= notFoundPage(ctx);
    return finish(render({ env, page, theme, look, build, matched, plans, infoLinks, hasBlog, code, token, pathname, base, indexable }));
  } catch (error) {
    const ref = randomUUID().slice(0, 8);
    onError(error, { ref });
    const ctx = await basicContext(store, locale);
    return finish(await bare(ctx, errorPage(ctx, ref)));
  }
}

/** Pages on which the store's own script runs. Anything not listed runs without it. */
const CODE_PAGES = new Set(['home', 'products', 'category', 'product', 'plans', 'offers', 'blog', 'article', 'page', 'search', 'wishlist']);


/** The sections a shopper meets first on the home page, by shape only: the browser draws their outline while that page is on its way. */
const homeOutline = (sections) => (sections ?? []).filter((s) => s.slot === 'home.main' && !s.hidden && !s.disabled).slice(0, 3)
  .map(({ type, settings: s = {} }) => ({ type, layout: s?.layout, columns: s?.columns, image: Boolean(s?.image?.url) }));

function render({ env, page, theme, look, build, matched, plans, infoLinks, hasBlog, code, token, pathname, base, indexable }) {
  const { ctx, view, categories, cart, origin, store } = env;
  const status = page.status ?? 200;
  const name = page.name ?? matched.route.name;
  const nav = navigation({ ctx, view, categories, hasPlans: plans.total > 0, hasBlog, route: matched?.route, params: matched?.params, infoLinks });
  const search = new URLSearchParams(base.search);
  search.delete('fs_preview');
  const qs = search.toString();
  const locales = view.locales.map((code) => {
    const target = localePath(pathname, code, store) + (qs ? `?${qs}` : '');
    return { code, label: ctx.has(`page.locale.${code}`) ? ctx.t(`page.locale.${code}`) : code.toUpperCase(), url: token ? `${target}${qs ? '&' : '?'}fs_preview=${encodeURIComponent(token)}` : target, active: code === ctx.locale };
  });
  const cartCount = cart?.itemCount ?? 0;
  const current = page.current;
  let app = core.app({
    page: name,
    header: core.header({ links: nav.links, cartCount, locales, currencies: view.currencies }, ctx),
    mobileNav: html`${core.mobileNav({ links: nav.links, locales, currencies: view.currencies }, ctx)}${core.mobileNav({ variant: 'tabbar', current, cartCount }, ctx)}`,
    main: page.main,
    footer: core.footer({ columns: nav.columns, social: nav.social, description: view.description, contact: view.contact, taxNumber: view.taxNumber }, ctx),
  }, ctx);
  if (token) app = raw(keepToken(app.toString(), token));

  const noindex = Boolean(page.noindex || token || !indexable || status !== 200);
  const canonical = page.canonical ? origin + localePath(page.canonical, ctx.locale, store) : undefined;
  const hreflang = page.canonical && view.locales.length > 1
    ? [...view.locales.map((l) => ({ locale: l, href: origin + localePath(page.canonical, l, store) })), { locale: 'x-default', href: origin + localePath(page.canonical, store.defaultLocale, store) }] : [];
  const body = document({
    ctx, build, origin, app, dictionaries: DICTIONARIES(uiLocale(ctx.locale)).map((f) => `${build.scriptBase}/${f}`),
    head: {
      title: page.fullTitle ?? `${page.title} | ${view.name}`, ogTitle: page.title, description: page.description ?? (view.seo.description || view.description || undefined),
      canonical, alternates: hreflang, noindex, image: page.image ?? view.seo.image ?? view.logo, type: page.type, amount: page.amount,
      jsonLd: [...(page.jsonLd ?? []), page.crumbs?.length > 1 && breadcrumbLd(page.crumbs, origin)],
      themeColor: look?.background, colorScheme: look?.scheme, favicon: view.favicon,
    },
    fonts: fontFiles(theme?.settings, ctx.locale),
    cssUrls: [build.bundle.url, ...(theme ? [themeCssUrl(theme), storeCssUrl(theme)] : []), ...(code?.css ? [codeUrl('css', code.css)] : [])],
    // Never where someone types a password, a code or an address, or pays: a mistake there costs an account or a sale.
    scripts: code?.js && CODE_PAGES.has(name) ? [codeUrl('js', code.js)] : [],
    data: {
      config: { apiBase: '/api/v1', csrf: ctx.csrf, locale: ctx.locale, currency: ctx.currency, preview: ctx.preview, storeId: String(store.id), assetBase: build.scriptBase },
      theme: ctx.theme && { ...ctx.theme, contract: theme.contract ?? `^${CONTRACT}` },
      store: view, customer: ctx.customer && { id: ctx.customer.id, name: ctx.customer.name, phone: ctx.customer.phone, email: ctx.customer.email },
      cart, wishlistIds: [...env.wishlistIds], route: { name, params: matched?.params ?? {}, status }, uiLocale: uiLocale(ctx.locale), previewToken: token ?? undefined, ...page.data,
      outline: lazyOn(ctx) ? homeOutline(theme?.sections) : undefined,
    },
  });
  return reply(status, {
    'content-type': 'text/html; charset=utf-8', 'content-language': ctx.locale, vary: 'cookie',
    'cache-control': matched?.route.private || matched?.route.login || token ? 'private, no-store' : 'private, no-cache',
    ...(noindex && { 'x-robots-tag': 'noindex, nofollow' }), ...(token && { 'referrer-policy': 'no-referrer' }),
  }, body);
}

/** A page that needs nothing from the database: used when loading failed or the preview token is no longer valid. */
async function bare(ctx, page) {
  const build = await getBuild();
  const app = core.app({ page: page.name ?? 'error', main: page.main, header: core.header({}, ctx), mobileNav: core.mobileNav({}, ctx) }, ctx);
  const body = document({
    ctx, build, app, origin: 'http://localhost', cssUrls: [build.bundle.url], head: { title: `${page.title} | ${ctx.store.name}`, noindex: true },
    data: { config: { apiBase: '/api/v1', csrf: '', locale: ctx.locale, currency: ctx.currency, preview: ctx.preview, storeId: String(ctx.store.id), assetBase: build.scriptBase }, theme: null, store: ctx.store, customer: null, cart: null, wishlistIds: [], route: { name: 'error', params: {}, status: page.status }, uiLocale: uiLocale(ctx.locale) },
  });
  return reply(page.status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' }, body);
}

async function sitemap(services, store, origin) {
  const opts = { locale: store.defaultLocale, currency: storeView(store, store.defaultLocale).baseCurrency };
  const entries = [{ path: '/' }, { path: '/products' }];
  const categories = await services.catalog.listCategories(store.id, opts);
  for (const c of categories.items ?? categories) entries.push({ path: `/c/${c.slug}`, lastmod: c.updatedAt });
  let hasPlans = false;
  for (let page = 1, seen = 0; page <= 500; page += 1) {
    const res = await services.catalog.listProducts(store.id, { page, pageSize: 100, sort: 'latest' }, opts);
    for (const p of res.items) { entries.push({ path: `/p/${p.slug}`, lastmod: p.updatedAt }); hasPlans ||= p.type === 'subscription'; }
    seen += res.items.length;
    if (!res.items.length || seen >= res.total) break;
  }
  if (hasPlans) entries.push({ path: '/plans' });
  if (typeof services.catalog.listPages === 'function') {
    const pages = await services.catalog.listPages(store.id, opts);
    for (const p of pages.items ?? pages) entries.push({ path: `/pages/${p.slug}`, lastmod: p.updatedAt });
  }
  const posts = await services.blog?.addresses(store.id) ?? [];
  if (posts.length) entries.push({ path: '/blog' }, ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.updatedAt })));
  const ctx = await basicContext(store, store.defaultLocale);
  for (const p of policyList(store, ctx)) if (!entries.some((e) => e.path === `/pages/${p.slug}`)) entries.push({ path: `/pages/${p.slug}` });
  return reply(200, { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' }, sitemapXml(entries, store, origin));
}

/** Sandbox gateway page for Agent-05. payment = {id, orderNumber, amount: Money, status}; ctx = {store, locale, csrf}. */
export async function renderSandboxPay(payment, { store, locale = store.defaultLocale, csrf = '' }) {
  const ctx = await basicContext(store, locale, { csrf });
  const pending = payment.status === 'pending';
  const button = (result, label, variant) => html`<button type="submit" name="result" value="${result}" class="fs-app__btn fs-app__btn--${variant} fs-app__btn--block">${label}</button>`;
  const main = core.container({ size: 'narrow', children: core.layout({
    title: ctx.t('page.sandbox.title'), subtitle: ctx.t('page.sandbox.text'),
    main: html`<div class="fs-app__card fs-payment"><div class="fs-payment__due"><p>${ctx.t('page.sandbox.order')} <bdi dir="ltr">#${payment.orderNumber}</bdi></p><p class="fs-payment__amount"><bdi>${ctx.formatMoney(payment.amount)}</bdi></p></div>
${pending ? html`<form method="post" action="/sandbox-pay/${payment.id}?locale=${ctx.locale}"><input type="hidden" name="csrf" value="${csrf}">${button('paid', ctx.t('page.sandbox.pay'), 'primary')}</form>
<form method="post" action="/sandbox-pay/${payment.id}?locale=${ctx.locale}"><input type="hidden" name="csrf" value="${csrf}">${button('failed', ctx.t('page.sandbox.fail'), 'secondary')}</form>`
    : core.notification({ message: ctx.t('page.sandbox.done'), type: 'info' }, ctx)}
<p><a class="fs-app__btn fs-app__btn--ghost fs-app__btn--block" href="${ctx.url(`/order/${encodeURIComponent(payment.orderNumber)}`)}">${ctx.t('page.sandbox.back')}</a></p></div>`,
  }, ctx) }, ctx);
  return bare(ctx, { status: 200, name: 'sandbox-pay', title: ctx.t('page.sandbox.title'), main });
}
