import { PERMISSIONS, permissionsOf } from '../services/rbac.js';

const list = (items) => ({ items, page: 1, pageSize: items.length, total: items.length });
const withRole = (role) => ({ role, permissions: permissionsOf(role, 'platform_owner') });
const S = '/stores/:storeId';
/** Standard five routes. ids are validated as UUIDs by the dispatcher. */
const crudRoutes = (name, key, read, write) => [
  { method: 'GET', path: `${S}/${name}`, can: read, run: ({ sv, sid, query }) => sv.admin[key].list(sid, query) },
  { method: 'POST', path: `${S}/${name}`, can: write, status: 201, run: ({ sv, sid, body, actor }) => sv.admin[key].create(sid, body, actor) },
  { method: 'GET', path: `${S}/${name}/:id`, can: read, run: ({ sv, sid, params }) => sv.admin[key].get(sid, params.id) },
  { method: 'PATCH', path: `${S}/${name}/:id`, can: write, run: ({ sv, sid, params, body, actor }) => sv.admin[key].update(sid, params.id, body, actor) },
  { method: 'DELETE', path: `${S}/${name}/:id`, can: write, status: 204, run: ({ sv, sid, params, actor }) => sv.admin[key].remove(sid, params.id, actor) },
];
const C = `${S}/themes/copies`;

/** `confirm`: the person must have typed their password in the last minutes. `member`: only with this role in the store itself.
 * ctx = { sv, sid, admin, actor, role, params, query, body, raw, key, headers } */
export const adminRoutes = [
  { method: 'GET', path: '/stores', can: 'any', run: async ({ sv, admin, actor }) => list(admin.user.platformRole === 'platform_owner'
    ? (await sv.db.call('SELECT * FROM fs_platform_stores($1)', [actor.id])).map((s) => ({ id: s.id, slug: s.slug, name: s.name, status: s.status, createdAt: s.created_at, ...withRole(admin.stores.find((m) => m.id === s.id)?.role ?? null) })) : admin.stores.map((s) => ({ ...s, permissions: permissionsOf(s.role) }))) },
  { method: 'POST', path: '/stores', can: 'platform:stores', status: 201, run: ({ sv, body, actor }) => sv.store.create(body, actor, sv.auth.members) },
  { method: 'PATCH', path: '/stores/:targetId/status', can: 'platform:stores', run: ({ sv, params, body, actor }) => sv.store.setStatus(params.targetId, body.status, actor) },
  { method: 'GET', path: `${S}/settings`, can: 'settings:read', run: ({ sv, sid }) => sv.store.get(sid) },
  { method: 'PATCH', path: `${S}/settings`, can: 'settings:write', bodyLimit: 512 * 1024, run: ({ sv, sid, body, actor }) => sv.store.update(sid, body, actor) },

  ...crudRoutes('products', 'products', 'products:read', 'products:write'), ...crudRoutes('categories', 'categories', 'categories:read', 'categories:write'),
  ...crudRoutes('coupons', 'coupons', 'coupons:read', 'coupons:write'), ...crudRoutes('shipping-methods', 'shippingMethods', 'shipping:read', 'shipping:write'),
  ...crudRoutes('pages', 'pages', 'pages:read', 'pages:write'), ...crudRoutes('booking-slots', 'bookingSlots', 'booking:read', 'booking:write'),
  { method: 'GET', path: `${S}/products/:id/inventory`, can: 'products:read', run: ({ sv, sid, params }) => sv.admin.products.inventory(sid, params.id) },
  { method: 'PATCH', path: `${S}/products/:id/inventory`, can: 'products:write', bodyLimit: 1024 * 1024, run: ({ sv, sid, params, body, actor }) => sv.admin.products.updateInventory(sid, params.id, body, actor) },
  { method: 'POST', path: `${S}/products/:id/codes`, can: 'products:write', bodyLimit: 1024 * 1024, run: async ({ sv, sid, params, body, actor }) => {
    const r = await sv.admin.products.updateInventory(sid, params.id, { codes: body.codes, variantId: body.variantId ?? null }, actor);
    return { ...r.codes, added: r.addedCodes, skipped: r.skippedCodes, fulfilledOrders: r.fulfilledOrders };
  } },

  { method: 'GET', path: `${S}/members`, can: 'members:read', run: async ({ sv, sid }) => list(await sv.auth.members.list(sid)) },
  { method: 'POST', path: `${S}/members`, can: 'members:invite', confirm: true, status: 201, run: ({ sv, sid, body, actor }) => sv.db.withStore(sid, (c) => sv.auth.members.invite(c, sid, body, actor), { userId: actor.id }) },
  { method: 'GET', path: `${S}/invites`, can: 'members:invite', run: async ({ sv, sid, actor }) => list(await sv.auth.members.invites(sid, actor)) },
  { method: 'DELETE', path: `${S}/invites/:id`, can: 'members:invite', status: 204, run: ({ sv, sid, params, actor }) => sv.auth.members.cancelInvite(sid, params.id, actor) },
  { method: 'PATCH', path: `${S}/members/:id`, can: 'members:write', confirm: true, run: ({ sv, sid, params, body, actor }) => sv.auth.members.update(sid, params.id, body, actor) },
  { method: 'DELETE', path: `${S}/members/:id`, can: 'members:write', status: 204, run: ({ sv, sid, params, actor }) => sv.auth.members.remove(sid, params.id, actor) },
  { method: 'GET', path: `${S}/domains`, can: 'domains:read', run: async ({ sv, sid }) => list(await sv.store.domains.list(sid)) },
  { method: 'POST', path: `${S}/domains`, can: 'domains:write', status: 201, run: ({ sv, sid, body, actor }) => sv.store.domains.add(sid, body, actor) },
  { method: 'POST', path: `${S}/domains/:id/verify`, can: 'domains:write', run: ({ sv, sid, params, actor }) => sv.store.domains.verify(sid, params.id, actor) },
  { method: 'DELETE', path: `${S}/domains/:id`, can: 'domains:write', status: 204, run: ({ sv, sid, params, actor }) => sv.store.domains.remove(sid, params.id, actor) },
  { method: 'GET', path: `${S}/customers`, can: 'customers:read', run: ({ sv, sid, query }) => sv.admin.customers.list(sid, query) },
  { method: 'GET', path: `${S}/customers/:id`, can: 'customers:read', run: ({ sv, sid, params }) => sv.admin.customers.get(sid, params.id) },
  { method: 'POST', path: `${S}/customers/:id/wallet`, can: 'customers:credit', run: async ({ sv, sid, params, body, actor, key }) => (await sv.engagement.creditWallet(sid, params.id, body, actor, key)).body },
  { method: 'GET', path: `${S}/newsletter`, can: 'newsletter:read', run: ({ sv, sid, query }) => sv.newsletter.admin.list(sid, query) },
  { method: 'DELETE', path: `${S}/newsletter/:id`, can: 'newsletter:write', status: 204, run: ({ sv, sid, params, actor }) => sv.newsletter.admin.remove(sid, params.id, actor) },
  { method: 'GET', path: `${S}/messages`, can: 'messages:read', run: ({ sv, sid, query }) => sv.messages.admin.list(sid, query) },
  { method: 'PATCH', path: `${S}/messages/:id`, can: 'messages:write', run: ({ sv, sid, params, body }) => sv.messages.admin.update(sid, params.id, body) },
  { method: 'DELETE', path: `${S}/messages/:id`, can: 'messages:write', status: 204, run: ({ sv, sid, params, actor }) => sv.messages.admin.remove(sid, params.id, actor) },
  { method: 'GET', path: `${S}/code`, can: 'code:read', run: ({ sv, sid }) => sv.code.admin.get(sid) },
  { method: 'PUT', path: `${S}/code`, can: 'code:write', member: 'merchant', confirm: true, bodyLimit: 1024 * 1024, run: ({ sv, sid, body, actor }) => sv.code.admin.save(sid, body, actor) },
  { method: 'GET', path: `${S}/code/versions/:revision`, can: 'code:read', run: ({ sv, sid, params }) => sv.code.admin.version(sid, params.revision) },
  { method: 'GET', path: `${S}/articles`, can: 'blog:read', run: ({ sv, sid, query }) => sv.blog.admin.list(sid, query) },
  { method: 'POST', path: `${S}/articles`, can: 'blog:write', status: 201, bodyLimit: 1024 * 1024, run: ({ sv, sid, body, actor }) => sv.blog.admin.create(sid, body, actor) },
  { method: 'GET', path: `${S}/articles/:id`, can: 'blog:read', run: ({ sv, sid, params }) => sv.blog.admin.get(sid, params.id) },
  { method: 'PATCH', path: `${S}/articles/:id`, can: 'blog:write', bodyLimit: 1024 * 1024, run: ({ sv, sid, params, body, actor }) => sv.blog.admin.update(sid, params.id, body, actor) },
  { method: 'DELETE', path: `${S}/articles/:id`, can: 'blog:write', status: 204, run: ({ sv, sid, params, actor }) => sv.blog.admin.remove(sid, params.id, actor) },
  { method: 'GET', path: `${S}/reviews`, can: 'reviews:read', run: ({ sv, sid, query }) => sv.admin.reviews.list(sid, query) },
  { method: 'PATCH', path: `${S}/reviews/:id`, can: 'reviews:write', run: ({ sv, sid, params, body, actor }) => sv.admin.reviews.update(sid, params.id, body, actor) },

  { method: 'GET', path: `${S}/orders`, can: 'orders:read', run: ({ sv, sid, query, opts }) => sv.orders.admin.list(sid, query, opts) },
  { method: 'GET', path: `${S}/orders/:number`, can: 'orders:read', run: ({ sv, sid, params, opts }) => sv.orders.admin.get(sid, params.number, opts) },
  { method: 'PATCH', path: `${S}/orders/:number`, can: 'orders:write', run: ({ sv, sid, params, body, actor, opts }) => sv.orders.admin.update(sid, params.number, body, actor, opts) },
  { method: 'POST', path: `${S}/orders/:number/refund`, can: 'orders:refund', run: ({ sv, sid, params, body, actor, key, opts }) => sv.orders.admin.refund(sid, params.number, body, actor, key, opts) },
  { method: 'POST', path: `${S}/orders/:number/refunds/:id/retry`, can: 'orders:refund', run: ({ sv, sid, params, actor, opts }) => sv.orders.admin.retryRefund(sid, params.number, params.id, actor, opts) },
  { method: 'POST', path: `${S}/orders/:number/confirm-payment`, can: 'orders:payment', run: ({ sv, sid, params, body, actor, key, opts }) => sv.orders.admin.confirmPayment(sid, params.number, body, actor, key, opts) },
  { method: 'GET', path: `${S}/payments-settings`, can: 'payments:read', run: ({ sv, sid }) => sv.payments.settings.read(sid) },
  ...['PATCH', 'PUT'].map((method) => ({ method, path: `${S}/payments-settings`, can: 'payments:write', confirm: true, run: ({ sv, sid, body, actor }) => sv.payments.settings.update(sid, body, actor) })),
  { method: 'GET', path: `${S}/stats`, can: 'stats:read', run: ({ sv, sid, query }) => sv.admin.stats(sid, query) },
  { method: 'GET', path: `${S}/uploads`, can: 'uploads:read', run: ({ sv, sid, query }) => sv.admin.uploads.list(sid, query) },
  { method: 'POST', path: `${S}/uploads`, can: 'uploads:write', status: 201, raw: 6 * 1024 * 1024, run: ({ sv, sid, raw, headers, actor }) => {
    let name = String(headers['x-file-name'] || ''); try { name = decodeURIComponent(name); } catch { /* sent unencoded */ }
    return sv.admin.uploads.create(sid, raw, name.split(/[/\\]/).pop(), actor);
  } },
  { method: 'GET', path: `${S}/webhooks`, can: 'automation:read', run: ({ sv, sid }) => sv.automation.endpoints.list(sid) },
  { method: 'POST', path: `${S}/webhooks`, can: 'automation:write', status: 201, run: ({ sv, sid, body, actor }) => sv.automation.endpoints.create(sid, body, actor) },
  { method: 'GET', path: `${S}/webhooks/:id`, can: 'automation:read', run: ({ sv, sid, params }) => sv.automation.endpoints.get(sid, params.id) },
  { method: 'PATCH', path: `${S}/webhooks/:id`, can: 'automation:write', run: ({ sv, sid, params, body, actor }) => sv.automation.endpoints.update(sid, params.id, body, actor) },
  { method: 'DELETE', path: `${S}/webhooks/:id`, can: 'automation:write', status: 204, run: ({ sv, sid, params, actor }) => sv.automation.endpoints.remove(sid, params.id, actor) },
  { method: 'POST', path: `${S}/webhooks/:id/rotate-secret`, can: 'automation:write', run: ({ sv, sid, params, body, actor }) => sv.automation.endpoints.rotate(sid, params.id, body, actor) },
  { method: 'GET', path: `${S}/deliveries`, can: 'automation:read', run: ({ sv, sid, query }) => sv.automation.deliveries.list(sid, query) },
  { method: 'GET', path: `${S}/deliveries/:id`, can: 'automation:read', run: ({ sv, sid, params }) => sv.automation.deliveries.get(sid, params.id) },
  { method: 'POST', path: `${S}/deliveries/redrive`, can: 'automation:write', run: ({ sv, sid, body, actor }) => sv.automation.deliveries.redriveAll(sid, body, actor) },
  { method: 'POST', path: `${S}/deliveries/:id/redrive`, can: 'automation:write', run: ({ sv, sid, params, actor }) => sv.automation.deliveries.redrive(sid, params.id, actor) },
  { method: 'GET', path: `${S}/notifications`, can: 'automation:read', run: ({ sv, sid }) => sv.automation.settings.read(sid) },
  { method: 'PATCH', path: `${S}/notifications`, can: 'automation:write', run: ({ sv, sid, body, actor }) => sv.automation.settings.update(sid, body, actor) },
  { method: 'GET', path: `${S}/audit-log`, can: 'audit:read', run: ({ sv, sid, query }) => sv.audit.list(sid, query) },

  { method: 'GET', path: `${S}/themes/market`, can: 'themes:read', run: async ({ sv, sid }) => list(await sv.themes.market(sid)) },
  { method: 'GET', path: C, can: 'themes:read', run: async ({ sv, sid }) => list(await sv.themes.listCopies(sid)) },
  { method: 'POST', path: C, can: 'themes:write', status: 201, run: ({ sv, sid, body, actor }) => sv.themes.createCopy(sid, body, actor) },
  { method: 'GET', path: `${C}/:id`, can: 'themes:read', run: ({ sv, sid, params }) => sv.themes.getCopy(sid, params.id) },
  { method: 'PUT', path: `${C}/:id`, can: 'themes:write', bodyLimit: 512 * 1024, run: ({ sv, sid, params, body, actor }) => sv.themes.updateCopy(sid, params.id, body, actor) },
  { method: 'DELETE', path: `${C}/:id`, can: 'themes:write', status: 204, run: ({ sv, sid, params, actor }) => sv.themes.deleteCopy(sid, params.id, actor) },
  { method: 'GET', path: `${C}/:id/schema`, can: 'themes:read', run: ({ sv, sid, params }) => sv.themes.copySchema(sid, params.id) },
  { method: 'POST', path: `${C}/:id/preview`, can: 'themes:write', run: ({ sv, sid, params, actor }) => sv.themes.preview(sid, params.id, actor) },
  { method: 'POST', path: `${C}/:id/publish`, can: 'themes:publish', status: 201, run: ({ sv, sid, params, actor }) => sv.themes.publish(sid, params.id, actor) },
  { method: 'POST', path: `${C}/:id/schedule`, can: 'themes:publish', status: 201, run: ({ sv, sid, params, body, actor }) => sv.themes.schedule(sid, params.id, body, actor) },
  { method: 'DELETE', path: `${C}/:id/schedule`, can: 'themes:publish', status: 204, run: ({ sv, sid, params, actor }) => sv.themes.unschedule(sid, params.id, actor) },
  { method: 'GET', path: `${S}/themes/schedules`, can: 'themes:read', run: async ({ sv, sid }) => list(await sv.themes.schedules(sid)) },
  { method: 'GET', path: `${S}/themes/publications`, can: 'themes:read', run: async ({ sv, sid }) => list(await sv.themes.publications(sid)) },
  { method: 'POST', path: `${S}/themes/publications/:id/rollback`, can: 'themes:publish', run: ({ sv, sid, params, actor }) => sv.themes.rollback(sid, params.id, actor) },
  { method: 'GET', path: `${S}/themes/packages`, can: 'themes:read', run: async ({ sv, sid }) => list(await sv.themes.packages(sid)) },
  { method: 'POST', path: `${S}/themes/packages`, can: 'themes:upload', status: 201, raw: 5 * 1024 * 1024 + 1024, run: ({ sv, sid, raw, actor }) => sv.themes.upload(sid, raw, actor) },
  { method: 'GET', path: `${S}/themes/guard-log`, can: 'themes:read', run: ({ sv, sid, query, actor }) => sv.themes.guardLog(actor, query, sid) },

  { method: 'GET', path: '/theme-reviews', can: 'platform:reviews', run: ({ sv, query, actor }) => sv.themes.reviews(actor, query) },
  { method: 'POST', path: '/theme-reviews/:id/transition', can: 'any', run: ({ sv, params, body, actor, admin }) => sv.themes.transition(params.id, body, actor, admin.stores.filter((s) => ['merchant', 'designer'].includes(s.role)).map((s) => s.id)) },
  { method: 'PATCH', path: '/theme-reviews/:id', can: 'platform:reviews', run: ({ sv, params, body, actor }) => sv.themes.setGlobal(params.id, body, actor) },
  { method: 'GET', path: '/guard-log', can: 'platform:reviews', run: ({ sv, query, actor }) => sv.themes.guardLog(actor, query) },
];
for (const r of adminRoutes) if (!Object.hasOwn(PERMISSIONS, r.can ?? '')) throw new Error(`admin route ${r.method} ${r.path} has no known permission`);
