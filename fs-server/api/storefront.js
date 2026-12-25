import { notFound } from '../lib/errors.js';
import { check, UUID, v } from '../lib/validate.js';
import { ipKey } from '../services/ratelimit.js';

const list = (items) => ({ items, page: 1, pageSize: items.length, total: items.length });
/** Placing an order holds stock before any money moves. The number of unpaid orders one customer may keep open is capped in the service as well. */
const orderLimits = (live, store, session, ip) => live.limit([['order-ip', `${store.id}|${ipKey(ip)}`, 60, 3600], ['order-customer', `${store.id}|${session.customerId}`, 20, 3600]]);
const uuid = (x) => { if (!UUID.test(x)) throw notFound(); return x; };

/** ctx = { services: live or preview services, live, store, session, opts, query, params, body, key, ip, setSession } */
export const storefrontRoutes = [
  { method: 'GET', path: '/store', run: async ({ store, live }) => ({ id: store.id, slug: store.slug, name: store.name, description: store.description, logo: store.logo, favicon: store.favicon, locales: store.locales, defaultLocale: store.defaultLocale,
    currencies: store.currencies.map((c) => c.code), baseCurrency: store.baseCurrency, country: store.country, tax: store.tax, policies: store.policies, contact: store.contact, social: store.social, seo: store.seo, sandbox: store.sandbox, paymentMethods: await live.payments.methods(store.id) }) },
  { method: 'GET', path: '/session', ensure: true, run: async ({ session, store, opts }) => ({ csrf: session?.csrf ?? '', customer: session?.customer ?? null, locale: opts.locale, currency: opts.currency ?? store.baseCurrency }) },
  { method: 'POST', path: '/auth/otp/request', run: ({ live, store, session, body, ip, opts, device }) => live.auth.requestOtp(store.id, session, body, { ip, locale: opts.locale, device }) },
  { method: 'POST', path: '/auth/otp/verify', run: async ({ live, store, session, body, ip, opts, setSession }) => {
    const r = await live.auth.verifyOtp(store.id, session, body, { ip }); setSession(r.token, r.device);
    return { customer: r.session.customer, csrf: r.session.csrf, isNew: r.isNew, cart: await live.cart.get(store.id, r.session, opts) };
  } },
  { method: 'POST', path: '/auth/logout', run: async ({ live, store, session, setSession }) => {
    await live.auth.logout(store.id, session); const g = await live.auth.createGuest(store.id); setSession(g.token);
    return { csrf: g.session.csrf, customer: null };
  } },
  { method: 'PATCH', path: '/account', login: true, run: ({ live, store, session, body }) => live.auth.updateAccount(store.id, session, body) },

  { method: 'GET', path: '/products', run: ({ services, store, query, opts }) => services.catalog.listProducts(store.id, query, opts) },
  { method: 'GET', path: '/products/:slug', run: async ({ services, store, params, opts }) => { const p = await services.catalog.getProduct(store.id, params.slug, opts); if (!p) throw notFound('Product not found.'); return p; } },
  { method: 'GET', path: '/products/:slug/reviews', run: ({ services, store, params, query, opts }) => services.catalog.listReviews(store.id, { ...query, productSlug: params.slug }, opts) },
  { method: 'POST', path: '/products/:slug/reviews', login: true, status: 201, run: ({ live, store, session, params, body }) => live.engagement.addReview(store.id, session.customerId, params.slug, body) },
  { method: 'GET', path: '/categories', run: async ({ services, store, opts }) => list(await services.catalog.listCategories(store.id, opts)) },
  { method: 'GET', path: '/reviews', run: ({ services, store, query, opts }) => services.catalog.listReviews(store.id, query, opts) },
  { method: 'GET', path: '/pages/:slug', run: async ({ services, store, params, opts }) => { const p = await services.catalog.getPage(store.id, params.slug, opts); if (!p) throw notFound('Page not found.'); return p; } },
  { method: 'GET', path: '/articles', run: ({ services, store, query, opts }) => services.blog.list(store.id, query, opts) },
  { method: 'GET', path: '/articles/:slug', run: async ({ services, store, params, opts }) => { const a = await services.blog.get(store.id, params.slug, opts); if (!a) throw notFound('Article not found.'); return a; } },

  { method: 'POST', path: '/newsletter', run: ({ live, store, body, ip, opts }) => live.newsletter.subscribe(store.id, body, { ip, locale: opts.locale }) },
  { method: 'POST', path: '/messages', run: ({ live, store, body, ip, opts }) => live.messages.send(store, body, { ip, locale: opts.locale }) },

  { method: 'GET', path: '/cart', run: ({ services, store, session, opts }) => services.cart.get(store.id, session, opts) },
  { method: 'POST', path: '/cart/items', status: 201, run: ({ live, store, session, body, opts }) => live.cart.addItem(store.id, session, body, opts) },
  { method: 'PATCH', path: '/cart/items/:id', run: ({ live, store, session, params, body, opts }) => live.cart.updateItem(store.id, session, uuid(params.id), body, opts) },
  { method: 'DELETE', path: '/cart/items/:id', run: ({ live, store, session, params, opts }) => live.cart.removeItem(store.id, session, uuid(params.id), opts) },
  { method: 'POST', path: '/cart/coupon', run: async ({ live, store, session, body, opts, ip }) => { await live.limit([['coupon', `${store.id}|${ipKey(ip)}`, 60, 600]]); return live.cart.applyCoupon(store.id, session, body, opts); } },
  { method: 'DELETE', path: '/cart/coupon', run: ({ live, store, session, opts }) => live.cart.removeCoupon(store.id, session, opts) },
  { method: 'POST', path: '/cart/currency', run: ({ live, store, session, body, opts }) => live.cart.setCurrency(store.id, session, body, opts) },
  { method: 'POST', path: '/cart/shipping', run: ({ live, store, session, body, opts }) => live.cart.setShipping(store.id, session, body, opts) },
  { method: 'GET', path: '/shipping/methods', run: async ({ services, store, session, query, opts }) => {
    const q = check({ country: v.opt(v.str({ max: 2, re: /^([A-Za-z]{2})?$/ }), ''), city: v.opt(v.str({ max: 100 }), '') }, { country: query.country, city: query.city });
    return list(await services.cart.shippingMethods(store.id, session, { ...opts, country: q.country.toUpperCase() || undefined, city: q.city || undefined }));
  } },

  { method: 'GET', path: '/checkout/payment-methods', run: async ({ services, store, session, query, opts }) => {
    const q = check({ country: v.opt(v.str({ max: 2, re: /^([A-Za-z]{2})?$/ }), ''), city: v.opt(v.str({ max: 100 }), '') }, { country: query.country, city: query.city });
    return list(await services.cart.paymentMethods(store.id, session, { ...opts, country: q.country.toUpperCase() || undefined, city: q.city || undefined }));
  } },

  { method: 'GET', path: '/addresses', login: true, run: async ({ services, store, session, opts }) => list(await services.engagement.addresses(store.id, session?.customerId, opts)) },
  { method: 'POST', path: '/addresses', login: true, status: 201, run: ({ live, store, session, body }) => live.engagement.addAddress(store.id, session.customerId, body) },
  { method: 'PATCH', path: '/addresses/:id', login: true, run: ({ live, store, session, params, body }) => live.engagement.updateAddress(store.id, session.customerId, uuid(params.id), body) },
  { method: 'DELETE', path: '/addresses/:id', login: true, status: 204, run: ({ live, store, session, params }) => live.engagement.removeAddress(store.id, session.customerId, uuid(params.id)) },

  { method: 'POST', path: '/orders', login: true, once: true, run: async ({ live, store, session, key, body, opts, ip }) => { await orderLimits(live, store, session, ip); return live.orders.create(store.id, session, key, body, opts); } },
  { method: 'GET', path: '/orders', login: true, run: ({ services, store, session, query, opts }) => services.orders.list(store.id, session?.customerId, { ...query, ...opts }) },
  { method: 'GET', path: '/orders/:number', login: true, run: async ({ services, store, session, params, opts }) => { const o = await services.orders.get(store.id, session?.customerId, params.number, opts); if (!o) throw notFound('Order not found.'); return o; } },
  { method: 'POST', path: '/orders/:number/transfer', login: true, run: async ({ live, store, session, params, body, opts, ip }) => { await live.limit([['transfer', `${store.id}|${ipKey(ip)}`, 30, 3600]]); return live.orders.submitTransfer(store.id, session.customerId, params.number, body, opts); } },
  { method: 'POST', path: '/payments', login: true, once: true, run: ({ live, store, session, key, body }) => live.payments.create(store.id, session, key, body) },
  { method: 'GET', path: '/payments/:id', login: true, live: true, run: ({ live, store, session, params }) => live.payments.get(store.id, session.customerId, uuid(params.id)) },
  { method: 'GET', path: '/subscriptions', login: true, run: async ({ services, store, session, opts }) => list(await services.subscriptions.list(store.id, session?.customerId, opts)) },
  { method: 'POST', path: '/subscriptions/:id/renew', login: true, once: true, run: async ({ live, store, session, params, key, body, opts, ip }) => { await orderLimits(live, store, session, ip); return live.subscriptions.renew(store.id, session, uuid(params.id), key, body, opts); } },
  { method: 'POST', path: '/subscriptions/:id/cancel', login: true, run: ({ live, store, session, params, opts }) => live.subscriptions.cancel(store.id, session, uuid(params.id), opts) },
  { method: 'GET', path: '/wishlist', login: true, run: async ({ services, store, session, opts }) => list(await services.engagement.wishlist(store.id, session?.customerId, opts)) },
  { method: 'POST', path: '/wishlist', login: true, status: 201, run: ({ live, store, session, body }) => live.engagement.addWish(store.id, session.customerId, body) },
  { method: 'DELETE', path: '/wishlist/:productId', login: true, status: 204, run: ({ live, store, session, params }) => live.engagement.removeWish(store.id, session.customerId, uuid(params.productId)) },
  { method: 'GET', path: '/wallet', login: true, run: ({ services, store, session, opts }) => services.engagement.wallet(store.id, session?.customerId, opts) },
  { method: 'GET', path: '/loyalty', login: true, run: ({ services, store, session, opts }) => services.engagement.loyalty(store.id, session?.customerId, opts) },
];
