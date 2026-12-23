// One loader per route: fetch data, compose fs-core / fs-custom components, describe the head.
// Loaders return { title, description?, main: SafeHtml, crumbs?, jsonLd?, noindex?, canonical?, image?, status?, current? }
// or { redirect } / null (not found).
import * as core from '../../fs-core/index.js';
import { html, raw } from '../../fs-core/shared/html.js';
import { parseMajor, toDecimalString } from '../../fs-core/shared/money.js';
import { slot } from '../../fs-core/shared/slot.js';
import { empty } from '../../fs-core/shared/ui.js';
import { postArticle, postClose, postList } from '../../fs-custom/blog/post-card.js';
import * as custom from '../../fs-custom/index.js';
import { SORTS, TYPES } from '../../fs-custom/extensions/filters.js';
import { safeRedirect } from '../client/urls.js';
import { localised } from './store-view.js';
import { articleLd, itemListLd, organizationLd, plainText, productLd, websiteLd } from './seo.js';

const PAGE_SIZE = 24;
const items = (r) => (Array.isArray(r) ? r : r?.items ?? []);
const categoryName = (c) => c.title ?? c.name;

/** Shown only when scripting is off; every mutation goes through the JSON API. */
const noscript = (ctx) => html`<noscript>${core.notification({ message: ctx.t('page.nojs'), type: 'warning' }, ctx)}</noscript>`;
const wrap = (children, ctx, size) => core.container({ children, size }, ctx);
/** Same product list markup as merchant sections, so a theme styles both at once. */
const productGrid = (products, env, { level = 2, eager = 4, soon = eager, open = false } = {}) => html`<ul class="fs-section__grid fs-section__grid--cols-4">${products.map((product, i) => html`<li class="fs-section__item">${
  custom.productCard({ product, level, open, eager: i < eager || (i < soon && 'soon'), wished: env.wishlistIds.has(String(product.id)) }, env.ctx)}</li>`)}</ul>`;
const stack = (...parts) => html`<div class="fs-layout">${parts.filter((p) => String(p ?? '')).map((p) => html`<div class="fs-layout__main">${p}</div>`)}</div>`;

function pager({ page, pageSize, total }, hrefFor, ctx) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages < 2) return '';
  const step = (n, rel, label) => html`<a class="fs-app__btn fs-app__btn--secondary" rel="${rel}" href="${hrefFor(n)}">${label}</a>`;
  return html`<nav class="fs-order-history__pages" aria-label="${ctx.t('page.pages.label')}">${page > 1 ? step(page - 1, 'prev', ctx.t('page.pages.prev')) : ''}
<span>${ctx.t('page.pages.status', { page, total: pages })}</span>${page < pages ? step(page + 1, 'next', ctx.t('page.pages.next')) : ''}</nav>`;
}

/** Query string -> validated listing filters. Prices are typed in major units and converted without floats. */
export function readFilters(query, currency) {
  const values = {};
  const q = (query.get('q') ?? '').normalize('NFC').replace(/[\0-\x1f\x7f]/g, ' ').trim().slice(0, 100);
  if (q) values.q = q;
  const category = query.get('category');
  if (category && /^[\p{L}\p{N}_-]{1,120}$/u.test(category)) values.category = category;
  if (TYPES.includes(query.get('type'))) values.type = query.get('type');
  if (SORTS.includes(query.get('sort'))) values.sort = query.get('sort');
  const service = { ...values };
  for (const key of ['minPrice', 'maxPrice']) {
    const minor = parseMajor(query.get(key), currency);
    if (minor !== null && minor >= 0) { values[key] = toDecimalString({ amount: minor, currency }); service[key] = minor; }
  }
  const page = Number(query.get('page'));
  service.page = Number.isInteger(page) && page > 0 && page <= 10000 ? page : 1;
  service.pageSize = PAGE_SIZE;
  return { values, service };
}

const listingHref = (path, values, ctx) => (page) => {
  const q = new URLSearchParams(Object.entries(values));
  if (page > 1) q.set('page', String(page)); else q.delete('page');
  const s = q.toString();
  return ctx.url(path + (s ? `?${s}` : ''));
};

/** Why the list is empty, and the way out of it. Only a store without products gets no action. */
function emptyListing(ctx, { path, values, filtered, inCategory }) {
  const { q } = values;
  const search = (props) => ({ iconName: 'search', ...props });
  const browse = { label: ctx.t('page.nav.all'), url: ctx.url('/products') };
  if (filtered) {
    return search({
      title: q ? ctx.t('page.search.none_filtered', { q }) : ctx.t('page.products.empty.title'), text: ctx.t(q ? 'page.search.none_filtered_text' : 'page.products.empty.text'),
      action: { label: ctx.t('page.products.clear'), url: listingHref(path, q ? { q } : {}, ctx)(1) },
    });
  }
  if (q) return search({ title: ctx.t('page.search.none', { q }), text: ctx.t('page.search.none_text'), action: browse });
  return inCategory ? { title: ctx.t('page.category.empty'), action: browse } : { title: ctx.t('page.products.empty_store') };
}

async function listing(env, { path, title, subtitle, lockedCategory, crumbs, description, before = '' }) {
  const { ctx, services, store, opts, query } = env;
  const { values, service } = readFilters(query, ctx.currency);
  if (lockedCategory) service.category = lockedCategory.slug;
  const res = await services.catalog.listProducts(store.id, { ...service, priceRange: true }, opts);
  const pages = Math.max(1, Math.ceil(res.total / res.pageSize));
  if (service.page > pages) return null;
  const filtered = Object.keys(values).some((k) => k !== 'sort' && k !== 'q');
  const empties = res.items.length ? null : emptyListing(ctx, { path, values, filtered, inCategory: Boolean(lockedCategory) });
  const main = stack(before, custom.filters({ values, categories: env.categories, action: ctx.url(path), total: res.total, priceRange: res.priceRange, lockCategory: Boolean(lockedCategory) }, ctx),
    res.items.length ? productGrid(res.items, env, { open: true }) : empty(empties, ctx), pager(res, listingHref(path, values, ctx), ctx));
  const plain = !filtered && !values.q && !values.sort;
  return {
    title: title + (service.page > 1 ? ` (${ctx.t('page.pages.status', { page: service.page, total: pages })})` : ''), description, crumbs,
    main: wrap(core.layout({ title, subtitle, breadcrumbs: crumbs, main }, ctx), ctx),
    canonical: path + (plain && service.page > 1 ? `?page=${service.page}` : ''),
    noindex: Boolean(values.q), jsonLd: res.items.length ? [itemListLd(res.items, env.origin, ctx.url)] : [], current: 'products',
  };
}

const crumbsFor = (ctx, ...rest) => [{ label: ctx.t('page.home.title'), url: ctx.url('/') }, ...rest];

async function home(env) {
  const { ctx, store, view, services, opts, origin } = env;
  let main = slot('home.main', ctx);
  if (!main.toString()) {
    const res = await services.catalog.listProducts(store.id, { pageSize: 12, sort: 'latest' }, opts);
    main = wrap(core.layout({ title: view.name, main: res.items.length ? productGrid(res.items, env) : empty({ title: ctx.t('page.home.empty.title'), text: ctx.t('page.home.empty.text') }, ctx) }, ctx), ctx);
  } else if (!/<h1[\s>]/.test(main.toString())) main = html`<h1 class="fs-app__sr">${view.name}</h1>${main}`;
  const title = view.seo.title || view.name;
  return { title, fullTitle: title, main, current: 'home', canonical: '/', jsonLd: [organizationLd(view, origin), websiteLd(view, origin, ctx.url('/search').split('?')[0])] };
}

const products = (env) => listing(env, {
  path: '/products', title: env.ctx.t('page.products.title'), crumbs: crumbsFor(env.ctx, { label: env.ctx.t('page.products.title') }),
  description: env.ctx.t('page.products.description', { store: env.view.name }),
});

async function category(env) {
  const { ctx, params } = env;
  const found = env.categories.find((c) => c.slug === params.slug);
  if (!found) return null;
  const name = categoryName(found);
  return listing(env, {
    path: `/c/${encodeURIComponent(found.slug)}`, title: name, subtitle: plainText(found.description) || undefined, lockedCategory: found,
    before: slot('category.before-grid', ctx), crumbs: crumbsFor(ctx, { label: ctx.t('page.products.title'), url: ctx.url('/products') }, { label: name }),
    description: plainText(found.description, 160) || ctx.t('page.category.description', { category: name, store: env.view.name }),
  });
}

async function product(env) {
  const { ctx, services, store, opts, params, origin, query } = env;
  const item = await services.catalog.getProduct(store.id, params.slug, opts);
  if (!item) return null;
  const inCategory = env.categories.find((c) => (item.categoryIds ?? []).map(String).includes(String(c.id)));
  const soft = (p) => p.catch((error) => { env.onError(error, { part: 'product' }); return null; });
  const [reviewList, relatedList] = await Promise.all([
    soft(services.catalog.listReviews(store.id, { productSlug: item.slug, limit: 10 }, opts)),
    soft(services.catalog.listProducts(store.id, { ...(inCategory && { category: inCategory.slug }), pageSize: 5 }, opts)),
  ]);
  const related = items(relatedList).filter((p) => p.id !== item.id).slice(0, 4);
  const crumbs = crumbsFor(ctx, ...(inCategory ? [{ label: categoryName(inCategory), url: ctx.url(`/c/${encodeURIComponent(inCategory.slug)}`) }] : [{ label: ctx.t('page.products.title'), url: ctx.url('/products') }]), { label: item.title });
  const canonical = `/p/${encodeURIComponent(item.slug)}`;
  const body = custom.productLayout({
    product: item, variantId: query.get('variant') ?? undefined, wished: env.wishlistIds.has(String(item.id)), afterDetails: slot('product.after-details', ctx),
    reviews: custom.reviews({ items: items(reviewList), state: reviewList ? undefined : 'error', summary: item.rating, productSlug: item.slug, canReview: Boolean(ctx.customer) }, ctx),
  }, ctx);
  return {
    title: item.seo?.title || item.title, description: item.seo?.description || plainText(item.description, 160) || item.title, image: item.images?.[0], type: 'product', canonical, crumbs,
    amount: { value: toDecimalString(item.price), currency: item.price.currency },
    main: wrap(html`${noscript(ctx)}${core.layout({ breadcrumbs: crumbs, main: html`${body}${related.length ? custom.section({ id: 'fs-related', contained: true, title: ctx.t('page.related.title'), children: productGrid(related, env, { level: 3, eager: 0 }) }, ctx) : ''}` }, ctx)}`, ctx),
    jsonLd: [productLd(item, { origin, url: new URL(ctx.url(canonical), origin).href, store: env.view })], current: 'products', data: { product: { id: item.id, slug: item.slug } },
  };
}

async function plans(env) {
  const { ctx, services, store, opts, origin } = env;
  const list = items(await services.catalog.listProducts(store.id, { type: 'subscription', sort: 'price_asc', pageSize: 24 }, opts));
  const marked = list.find((p) => p.featured);
  const cards = core.grid({ items: list.map((plan) => custom.planCard({ plan, highlighted: plan === marked, highlightLabel: plan.badge, level: 2 }, ctx)) }, ctx);
  const main = list.length
    ? html`${cards}${list.length > 1 ? custom.section({ id: 'fs-compare', contained: true, title: ctx.t('page.plans.compare'), children: custom.planComparison({ plans: list.slice(0, 4) }, ctx) }, ctx) : ''}`
    : empty({ title: ctx.t('page.plans.empty'), action: { label: ctx.t('page.notfound.action'), url: ctx.url('/products') } }, ctx);
  const crumbs = crumbsFor(ctx, { label: ctx.t('page.plans.title') });
  return {
    title: ctx.t('page.plans.title'), description: ctx.t('page.plans.description', { store: env.view.name }), canonical: '/plans', crumbs,
    main: wrap(html`${noscript(ctx)}${core.layout({ title: ctx.t('page.plans.title'), subtitle: list.length ? ctx.t('page.plans.text') : undefined, breadcrumbs: crumbs, main }, ctx)}`, ctx),
    jsonLd: list.length ? [itemListLd(list, origin, ctx.url)] : [],
  };
}

async function search(env) {
  const { ctx, query } = env;
  const { q } = readFilters(query, ctx.currency).values;
  const box = custom.search({ value: q ?? '' }, ctx);
  const title = q ? ctx.t('page.search.results', { q }) : ctx.t('page.search.title');
  if (!q) {
    return { title, noindex: true, current: 'search', main: wrap(core.layout({ title, main: stack(box, env.categories.length > 1 ? custom.categoryPills({ categories: env.categories }, ctx) : '', empty({ iconName: 'search', title: ctx.t('page.search.prompt'), text: ctx.t('page.search.prompt_text') }, ctx)) }, ctx), ctx) };
  }
  const page = await listing(env, { path: '/search', title, before: box, crumbs: [] });
  return page && { ...page, noindex: true, jsonLd: [], current: 'search' };
}

async function cart(env) {
  const { ctx, services, store, opts } = env;
  if (!env.cart) throw new Error('CART_UNAVAILABLE');
  // More to look at, under the cart and outside its view, so cart updates leave it alone. The cart never waits on a failure here.
  const inCart = new Set((env.cart.items ?? []).map((item) => String(item.productId)));
  const list = await services.catalog.listProducts(store.id, { pageSize: 4 + Math.min(inCart.size, 20) }, opts).catch((error) => { env.onError(error, { part: 'cart' }); return null; });
  const more = items(list).filter((p) => !inCart.has(String(p.id))).slice(0, 4);
  return {
    title: ctx.t('page.cart.title'), noindex: true, current: 'cart',
    main: wrap(html`${noscript(ctx)}${core.cart({ cart: env.cart }, ctx)}${more.length ? custom.section({ id: 'fs-more', contained: true, title: ctx.t('page.related.title'), children: productGrid(more, env, { level: 3, eager: 0, soon: inCart.size < 3 ? 4 : 0 }) }, ctx) : ''}`, ctx),
  };
}

async function checkout(env) {
  const { ctx, services, store, session, opts } = env;
  if (!env.cart) throw new Error('CART_UNAVAILABLE');
  const id = ctx.customer?.id;
  const addresses = id ? items(await services.engagement.addresses(store.id, id, opts)) : [];
  // The address the form starts with: cash on delivery depends on it, and on what the cart holds.
  const { country = env.view.country, city } = env.cart.requiresShipping ? addresses.find((a) => a.isDefault) ?? addresses[0] ?? {} : {};
  const [shippingMethods, wallet, paymentMethods] = await Promise.all([
    env.cart.requiresShipping ? services.cart.shippingMethods(store.id, session, opts) : [],
    id ? services.engagement.wallet(store.id, id, opts).catch(() => null) : null,
    services.cart.paymentMethods(store.id, session, { ...opts, country, city }), // priced for this cart; empty shows "no payment methods"
  ]);
  return {
    title: ctx.t('page.checkout.title'), noindex: true, current: 'cart',
    main: wrap(html`${noscript(ctx)}${core.checkout({
      cart: env.cart, customer: ctx.customer, addresses, shippingMethods: items(shippingMethods), wallet, country: env.view.country, paymentMethods: items(paymentMethods),
    }, ctx)}`, ctx),
  };
}

const accountPage = (env, section, title, children, extra = {}) => ({
  title, noindex: true, current: 'account', ...extra,
  main: wrap(core.layout({ title, main: core.account({ customer: env.ctx.customer, section, children }, env.ctx) }, env.ctx), env.ctx),
});

const account = (env) => accountPage(env, 'profile', env.ctx.t('page.account.title'), undefined);

/** The address book. Its dialogs belong to core; a failed load offers a retry inside the account area instead of a 500. */
async function addressBook(env) {
  const { ctx, services, store, opts, view, onError } = env;
  const list = await services.engagement.addresses(store.id, ctx.customer.id, opts).catch((error) => { onError(error, { part: 'addresses' }); return null; });
  return accountPage(env, 'addresses', ctx.t('page.addresses.title'), core.address({ mode: 'manage', country: view.country, ...(list ? { addresses: items(list) } : { state: 'error' }) }, ctx));
}

async function orders(env) {
  const { ctx, services, store, opts, query } = env;
  const page = Math.min(10000, Math.max(1, Number.parseInt(query.get('page'), 10) || 1));
  const list = await services.orders.list(store.id, ctx.customer.id, { ...opts, page });
  return accountPage(env, 'orders', ctx.t('page.orders.title'), core.orderHistory({ orders: list }, ctx));
}

async function order(env) {
  const { ctx, services, store, opts, params } = env;
  const found = await services.orders.get(store.id, ctx.customer.id, params.number, opts);
  if (!found) return null;
  return {
    title: ctx.t('page.order.title', { number: found.number }), noindex: true, current: 'account', data: { order: { number: found.number, status: found.status } },
    main: wrap(html`${noscript(ctx)}${core.orderConfirmation({ order: found, payment: found.payment?.id ? found.payment : undefined }, ctx)}`, ctx),
  };
}

async function subscriptions(env) {
  const { ctx, services, store, opts } = env;
  const list = items(await services.subscriptions.list(store.id, ctx.customer.id, opts));
  return accountPage(env, 'subscriptions', ctx.t('page.subscriptions.title'), core.subscription({ subscriptions: list }, ctx));
}

async function wishlist(env) {
  const { ctx } = env;
  if (!env.wishlist) throw new Error('WISHLIST_UNAVAILABLE');
  return accountPage(env, 'wishlist', ctx.t('page.wishlist.title'), custom.wishlist({ items: env.wishlist }, ctx));
}

async function wallet(env) {
  const { ctx, services, store, opts } = env;
  const [w, l] = await Promise.all([services.engagement.wallet(store.id, ctx.customer.id, opts), services.engagement.loyalty(store.id, ctx.customer.id, opts)]);
  return accountPage(env, 'wallet', ctx.t('page.wallet.title'), html`${core.wallet({ ...w }, ctx)}${l && l.enabled !== false ? core.loyalty({ ...l }, ctx) : ''}`);
}

const redirectOf = (env) => safeRedirect(env.query.get('redirect'), env.ctx.url('/account'));

function login(env) {
  const { ctx } = env;
  const next = redirectOf(env);
  if (ctx.customer && !ctx.preview) return { redirect: next };
  return { title: ctx.t('page.login.title'), noindex: true, current: 'account', main: wrap(html`${noscript(ctx)}${core.auth({ step: 'login', redirect: next, country: env.view.country }, ctx)}`, ctx, 'narrow') };
}

/** Accounts are created by verifying a phone number, so a guest starts with sign-in and then completes the profile. */
function register(env) {
  const { ctx } = env;
  const next = redirectOf(env);
  const step = ctx.customer || ctx.preview ? 'register' : 'login';
  return {
    title: ctx.t('page.register.title'), noindex: true, current: 'account',
    main: wrap(html`${noscript(ctx)}${core.auth({ step, title: ctx.t('page.register.title'), redirect: step === 'login' ? `${ctx.url('/register')}` : next, name: ctx.customer?.name, email: ctx.customer?.email, country: env.view.country }, ctx)}`, ctx, 'narrow'),
  };
}

const POLICIES = ['terms', 'privacy', 'refund', 'returns', 'shipping', 'warranty'];
/** Policy texts from the store settings double as pages, so a merchant who only fills the settings still has them. */
export const policyList = (store, ctx) => POLICIES
  .map((slug) => ({ slug, title: ctx.t(`page.policy.${slug}`), body: localised(store.policies?.[slug], ctx.locale, store.defaultLocale) }))
  .filter((p) => typeof p.body === 'string' && plainText(p.body));

async function page(env) {
  const { ctx, services, store, opts, params } = env;
  const found = await services.catalog.getPage(store.id, params.slug, opts) ?? (ctx.preview ? null : policyList(store, ctx).find((p) => p.slug === params.slug));
  if (!found) return null;
  const body = found.body ?? found.html ?? found.content ?? '';
  const crumbs = crumbsFor(ctx, { label: found.title });
  return {
    title: found.seo?.title || found.title, description: found.seo?.description || plainText(body, 160), canonical: `/pages/${encodeURIComponent(found.slug ?? params.slug)}`, crumbs,
    // Page HTML is sanitised by the server when it is saved, like Product.description.
    main: wrap(core.layout({ title: found.title, breadcrumbs: crumbs, main: custom.typography({ children: raw(body) }, ctx) }, ctx), ctx, 'narrow'),
  };
}

const blogClose = (ctx) => postClose({ title: ctx.t('page.blog.shop'), label: ctx.t('page.nav.all'), to: '/products' }, ctx);

/** Articles, newest first. The page answers even when nothing is published, but then no menu, sitemap or search engine leads to it. */
async function blog(env) {
  const { ctx, services, store, opts, query, view } = env;
  const asked = Number(query.get('page')), page = Number.isInteger(asked) && asked > 0 && asked <= 10000 ? asked : 1;
  const res = await services.blog.list(store.id, { page }, opts);
  const pages = Math.max(1, Math.ceil(res.total / res.pageSize));
  if (page > pages) return null;
  const name = ctx.t('page.blog.of', { store: view.name });
  const after = res.items.length
    ? html`${pager(res, listingHref('/blog', {}, ctx), ctx)}`
    : empty({ title: ctx.t('page.blog.empty'), text: ctx.t('page.blog.empty_text'), action: { label: ctx.t('page.nav.all'), url: ctx.url('/products') } }, ctx);
  return {
    title: name + (page > 1 ? ` (${ctx.t('page.pages.status', { page, total: pages })})` : ''), fullTitle: page > 1 ? undefined : name, description: ctx.t('page.blog.description', { store: view.name }),
    canonical: page > 1 ? `/blog?page=${page}` : '/blog', noindex: !res.items.length, crumbs: crumbsFor(ctx, { label: ctx.t('page.nav.blog') }),
    main: html`${postList({ posts: res.items, title: name, level: 1, eager: 3, children: after }, ctx)}${res.items.length ? blogClose(ctx) : ''}`,
  };
}

async function article(env) {
  const { ctx, services, store, opts, params, origin, view } = env;
  const post = await services.blog.get(store.id, params.slug, opts);
  if (!post) return null;
  const more = await services.blog.list(store.id, { except: post.slug, pageSize: 3 }, opts).catch((error) => { env.onError(error, { part: 'blog' }); return null; });
  const canonical = `/blog/${encodeURIComponent(post.slug)}`, crumbs = crumbsFor(ctx, { label: ctx.t('page.nav.blog'), url: ctx.url('/blog') }, { label: post.title });
  // Article HTML is sanitised by the server when it is saved, like Product.description.
  const main = postArticle({ post, body: post.body ? custom.typography({ children: raw(post.body) }, ctx) : '' }, ctx);
  return {
    title: post.title, description: post.summary || plainText(post.body, 160) || post.title, image: post.cover ?? undefined, type: 'article', canonical, crumbs,
    main: html`${wrap(core.layout({ breadcrumbs: crumbs, main }, ctx), ctx, 'narrow')}${items(more).length ? postList({ posts: items(more), title: ctx.t('page.blog.more'), all: true }, ctx) : ''}${blogClose(ctx)}`,
    jsonLd: [articleLd(post, { origin, url: new URL(ctx.url(canonical), origin).href, store: view })],
  };
}

const slug = '([^/]{1,200})';
export const routes = [
  { name: 'home', re: /^\/$/, load: home, slots: ['home.main'] },
  { name: 'products', re: /^\/products$/, load: products, slots: [] },
  { name: 'category', re: new RegExp(`^/c/${slug}$`), keys: ['slug'], load: category, slots: ['category.before-grid'] },
  { name: 'product', re: new RegExp(`^/p/${slug}$`), keys: ['slug'], load: product, slots: ['product.after-details'] },
  { name: 'plans', re: /^\/plans$/, load: plans, slots: [] },
  { name: 'search', re: /^\/search$/, load: search, slots: [] },
  { name: 'cart', re: /^\/cart$/, load: cart, slots: ['cart.before-items', 'cart.after-summary'], private: true },
  { name: 'checkout', re: /^\/checkout$/, load: checkout, slots: ['checkout.before'], private: true },
  { name: 'order', re: new RegExp('^/order/([A-Za-z0-9-]{1,40})$'), keys: ['number'], load: order, slots: ['order-confirmation.after'], login: true },
  { name: 'orders', re: /^\/orders$/, load: orders, slots: ['account.after'], login: true },
  { name: 'account', re: /^\/account$/, load: account, slots: ['account.after'], login: true },
  { name: 'subscriptions', re: /^\/subscriptions$/, load: subscriptions, slots: ['account.after'], login: true },
  { name: 'wishlist', re: /^\/wishlist$/, load: wishlist, slots: ['account.after'], login: true },
  { name: 'addresses', re: /^\/account\/addresses$/, load: addressBook, slots: ['account.after'], login: true },
  { name: 'wallet', re: /^\/wallet$/, load: wallet, slots: ['account.after'], login: true },
  { name: 'login', re: /^\/login$/, load: login, slots: [], private: true },
  { name: 'register', re: /^\/register$/, load: register, slots: [], private: true },
  { name: 'blog', re: /^\/blog$/, load: blog, slots: [] },
  { name: 'article', re: new RegExp(`^/blog/${slug}$`), keys: ['slug'], load: article, slots: [] },
  { name: 'page', re: new RegExp(`^/pages/${slug}$`), keys: ['slug'], load: page, slots: [] },
];

export function matchRoute(path) {
  for (const route of routes) {
    const m = route.re.exec(path);
    if (!m) continue;
    try {
      return { route, params: Object.fromEntries((route.keys ?? []).map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
    } catch { return null; }
  }
  return null;
}

const message = (ctx, key, action) => wrap(empty({ iconName: 'search', heading: 1, title: ctx.t(`page.${key}.title`), text: ctx.t(`page.${key}.text`), action }, ctx), ctx, 'narrow');

export const notFoundPage = (ctx) => ({
  status: 404, name: 'not-found', title: ctx.t('page.notfound.title'), noindex: true, main: message(ctx, 'notfound', { label: ctx.t('page.notfound.action'), url: ctx.url('/products') }),
});
export const errorPage = (ctx, code) => ({
  status: 500, name: 'error', title: ctx.t('page.error.title'), noindex: true,
  main: wrap(html`<h1 class="fs-app__sr">${ctx.t('page.error.title')}</h1>${core.error({ title: ctx.t('page.error.title'), message: ctx.t('page.error.text'), code, action: { label: ctx.t('page.error.home'), url: ctx.url('/') } }, ctx)}`, ctx, 'narrow'),
});
