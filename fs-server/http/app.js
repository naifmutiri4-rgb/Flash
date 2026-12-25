import http from 'node:http';
import { createRouter } from './router.js';
import { clientIp, cookieName, json, parseCookies, readBody, readJson, send, sessionCookie } from './util.js';
import { createFormPages } from './forms.js';
import { API_CSP, baseHeaders, checkOrigin, pageCsp } from './security.js';
import { storefrontRoutes } from '../api/storefront.js';
import { adminRoutes } from '../api/admin.js';
import { allowed, permissionsOf } from '../services/rbac.js';
import { ApiError, badRequest, forbidden, fromDb, notFound, unauthorized } from '../lib/errors.js';
import { rejectClientAmounts, UUID } from '../lib/validate.js';
import { requestScope } from '../db/pool.js';
import { adminHost as adminHostOf, originFor } from '../config.js';
import { DEVICE_AGE } from '../services/auth.js';
import { ipKey } from '../services/ratelimit.js';
import { signWebhook } from '../providers/payments/sandbox.js';

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|headless-?check/i;
const SESSION_AGE = 30 * 86400;
const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);
const LOOPBACK = /^(::1|127\.|::ffff:127\.)/;

/** ui = { handleStorefront, renderSandboxPay, serveAsset, handleAdminPage }; members may be null in development while a package is missing. */
export function createApp({ services, config, log, ui }) {
  const shopRoute = createRouter(storefrontRoutes), adminRoute = createRouter(adminRoutes);
  const secure = baseHeaders(config);
  let selfPort = config.port;

  const text = (status, body) => ({ status, headers: { 'content-type': 'text/plain; charset=utf-8', 'content-security-policy': API_CSP, 'cache-control': 'no-store' }, body });
  const failure = (e, info) => {
    const known = e instanceof ApiError ? e : fromDb(e);
    if (known) { if (known.status >= 500) log.error('request failed', { ...info, code: known.code, reason: known.message }); return known; }
    const ref = crypto.randomUUID().slice(0, 8);
    log.error('unhandled error', { ...info, ref, reason: e?.message, db: e?.code, stack: e?.stack });
    return new ApiError(500, 'INTERNAL', `Something went wrong. Reference ${ref}.`);
  };
  const apiError = (e, info) => {
    const x = failure(e, info), { fields, refundable, maxQuantity, allowed: next, revision } = x;
    const error = { code: x.code, message: x.message, ...Object.fromEntries(Object.entries({ fields, refundable, maxQuantity, allowed: next, revision }).filter(([, v]) => v !== undefined)) };
    return json({ error }, x.status, { ...(x.retryAfter ? { 'retry-after': String(x.retryAfter) } : {}), ...(x.close ? { connection: 'close' } : {}) });
  };

  // ------------------------------------------------------------------ storefront
  async function loadShopSession(req, res, store, { ensure, ip }) {
    const token = parseCookies(req.headers.cookie)[cookieName(config, 'fs_sid')];
    const found = token ? await services.auth.loadSession(store.id, token) : null;
    if (found || !ensure) return found;
    try { await services.limit([['guest', `${store.id}|${ipKey(ip)}`, 600, 3600]]); } catch { return null; }
    const g = await services.auth.createGuest(store.id);
    res.setHeader('set-cookie', sessionCookie(config, 'fs_sid', g.token, SESSION_AGE));
    return g.session;
  }
  /** ?locale=, X-FS-Locale, a bare Accept-Language (the SDK sends the page locale there; browsers send a list), the locale prefix of the calling page, the session, then the store default. */
  function localeOf(req, url, store, session) {
    const ok = (l) => (store.locales.includes(l) ? l : null);
    let ref = null; try { ref = /^\/([a-z]{2})(\/|$)/.exec(new URL(req.headers.referer).pathname)?.[1]; } catch { /* no referer */ }
    return ok(url.searchParams.get('locale')) || ok(req.headers['x-fs-locale']) || ok(String(req.headers['accept-language'] || '').trim().toLowerCase()) || ok(ref) || ok(session?.locale) || store.defaultLocale;
  }

  async function shopApi(req, res, url, store, ip) {
    const { route, params, status, allow } = shopRoute(req.method === 'HEAD' ? 'GET' : req.method, url.pathname.slice('/api/v1'.length));
    if (!route) throw status === 405 ? new ApiError(405, 'METHOD_NOT_ALLOWED', `Use ${allow.join(', ')}.`) : notFound('Unknown endpoint.');
    let token = url.searchParams.get('fs_preview') || req.headers['x-fs-preview'];
    if (!token) try { token = new URL(req.headers.referer).searchParams.get('fs_preview'); } catch { /* no referer */ }
    const mutation = !SAFE.has(req.method);
    if (token && mutation) throw forbidden('PREVIEW_READONLY', 'Changes are disabled in preview.');
    const preview = token ? services.themes.verifyPreviewToken(token) : null;
    if (token && (preview?.s !== store.id || route.live)) throw notFound('Not available in preview.');

    if (mutation) checkOrigin(req, config);
    const session = preview ? null : await loadShopSession(req, res, store, { ensure: route.ensure, ip });
    if (mutation && !services.auth.checkCsrf(session, req.headers['x-fs-csrf'])) throw forbidden('CSRF_INVALID', 'The security token is missing or has expired. Reload the page.');
    if (route.login && !preview && !session?.customerId) throw unauthorized();
    const body = mutation ? await readJson(req) : undefined;
    if (mutation) rejectClientAmounts(body);
    const opts = { locale: localeOf(req, url, store, session), currency: preview ? undefined : session?.currency || undefined };
    if (preview) opts.currency = store.baseCurrency;
    const out = await route.run({ live: services, services: preview ? await services.preview() : services, store, session, params, body, ip, opts, query: Object.fromEntries(url.searchParams), key: req.headers['idempotency-key'],
      device: parseCookies(req.headers.cookie)[cookieName(config, 'fs_dev')],
      setSession: (t, device) => res.setHeader('set-cookie', [sessionCookie(config, 'fs_sid', t, SESSION_AGE), ...(device ? [sessionCookie(config, 'fs_dev', device, DEVICE_AGE)] : [])]) });
    if (route.status === 204) return { status: 204, headers: { 'cache-control': 'no-store' } };
    if (route.once) return json(out.body, out.status, out.replayed ? { 'idempotency-replayed': 'true' } : {});
    return json(out, route.status || 200);
  }

  async function sandboxPay(req, res, url, store, ip) {
    const id = /^\/sandbox-pay\/([0-9a-f-]{36})$/.exec(url.pathname)?.[1];
    if (!id || !UUID.test(id) || config.production) return text(404, 'Not found');
    const session = await loadShopSession(req, res, store, { ensure: false, ip });
    if (!session?.customerId) return { status: 303, headers: { location: '/login', 'cache-control': 'no-store' } };
    const payment = await services.payments.get(store.id, session.customerId, id);
    if (payment.provider !== 'sandbox') return text(404, 'Not found');
    const page = { 'cache-control': 'no-store', 'content-security-policy': pageCsp(config) };
    if (SAFE.has(req.method)) {
      if (!ui.renderSandboxPay) return text(503, 'fs-storefront is not available yet');
      const r = await ui.renderSandboxPay(payment, { store, locale: localeOf(req, url, store, session), csrf: session.csrf, services });
      return { ...r, headers: { ...lower(r.headers), ...page } };
    }
    if (req.method !== 'POST') return text(405, 'Method not allowed');
    checkOrigin(req, config);
    const form = new URLSearchParams((await readBody(req, 4096)).toString('utf8'));
    if (!services.auth.checkCsrf(session, form.get('csrf'))) throw forbidden('CSRF_INVALID', 'The security token is missing or has expired.');
    const result = form.get('result');
    if (!['paid', 'failed'].includes(result)) throw badRequest('INVALID_RESULT', 'result must be paid or failed.');
    const { raw, orderNumber } = await services.payments.sandboxEvent(store.id, session.customerId, id, result);
    // A real HTTP round trip through the public webhook endpoint, with a real signature: there is no shortcut into the order.
    const r = await fetch(`http://127.0.0.1:${selfPort}/webhooks/payments/sandbox`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-fs-signature': signWebhook(raw, services.payments.sandboxSecret(store.id)) }, body: raw, signal: AbortSignal.timeout(10000) });
    if (!r.ok) log.error('sandbox webhook refused', { status: r.status });
    const locale = localeOf(req, url, store, session);
    return { status: 303, headers: { location: `${locale === store.defaultLocale ? '' : `/${locale}`}/order/${encodeURIComponent(orderNumber)}`, 'cache-control': 'no-store' } };
  }

  const formPage = createFormPages({ services, config, loadSession: loadShopSession });

  async function storeHost(req, res, url, hit, ip) {
    const isApi = url.pathname.startsWith('/api/');
    if (hit.status !== 'active') return isApi ? json({ error: { code: 'STORE_SUSPENDED', message: 'This store is not available.' } }, 503) : text(503, 'This store is not available.');
    return requestScope.run({ storeId: hit.id }, async () => {
      if (/^\/(assets|uploads)\//.test(url.pathname)) return assets(req, url, await services.store.get(hit.id), 'store');
      const store = await services.store.get(hit.id);
      if (url.pathname.startsWith('/api/v1/')) return shopApi(req, res, url, store, ip);
      if (isApi) throw notFound('Unknown endpoint.');
      if (url.pathname.startsWith('/sandbox-pay/')) return sandboxPay(req, res, url, store, ip);
      const wantsPage = SAFE.has(req.method) && /text\/html/.test(req.headers.accept || '') && !BOT.test(req.headers['user-agent'] || '');
      const form = await formPage(req, res, url, store, { ip, ensure: wantsPage });
      if (form) return form;
      if (!ui.handleStorefront) return text(503, 'fs-storefront is not available yet');
      const token = url.searchParams.get('fs_preview');
      const preview = Boolean(token && services.themes.verifyPreviewToken(token)?.s === store.id);
      const session = token ? null : await loadShopSession(req, res, store, { ensure: wantsPage, ip });
      store.paymentMethods = await services.payments.methods(store.id);
      store.primaryDomain = await services.store.primaryDomain(store.id);
      const r = await ui.handleStorefront(req, { services, store, session: session ?? {}, previewToken: token });
      return { ...r, headers: { ...lower(r.headers), 'content-security-policy': pageCsp(config, { preview }) } };
    });
  }

  // ------------------------------------------------------------------ admin
  /** `permissions` is what the server will allow; the dashboard may hide the rest, but nothing depends on it doing so. */
  const sessionView = (a) => ({ csrf: a.csrf, platformMode: config.platformMode, user: a.user, platformPermissions: permissionsOf(a.user.platformRole),
    stores: a.stores.map((s) => ({ ...s, permissions: permissionsOf(s.role, a.user.platformRole) })) });
  async function adminApi(req, res, url, ip) {
    const path = url.pathname.slice('/api/admin/v1'.length), mutation = !SAFE.has(req.method);
    const cookie = parseCookies(req.headers.cookie)[cookieName(config, 'fs_admin')];
    if (mutation) checkOrigin(req, config);
    if (req.method === 'POST' && path === '/auth/login') {
      // There is no session to bind a token to yet: the strict Origin check and the JSON content type cover login CSRF.
      const r = await services.auth.adminLogin(await readJson(req, 4096), { ip, device: parseCookies(req.headers.cookie)[cookieName(config, 'fs_admin_dev')] });
      const old = await services.auth.loadAdmin(cookie); if (old) await services.auth.adminLogout(old);
      res.setHeader('set-cookie', [sessionCookie(config, 'fs_admin', r.token, r.maxAge), sessionCookie(config, 'fs_admin_dev', r.device, DEVICE_AGE)]);
      return json(sessionView(await services.auth.loadAdmin(r.token)));
    }
    if (req.method === 'POST' && (path === '/auth/invite' || path === '/auth/accept-invite')) {
      const body = await readJson(req, 4096), who = await services.auth.loadAdmin(cookie);
      if (path === '/auth/invite') return json(await services.auth.viewInvite(body, { ip, signedIn: who?.user.id }));
      // A first password needs no session. Joining with an existing account uses the session, so then the CSRF token counts too.
      const trusted = services.auth.checkCsrf(who, req.headers['x-fs-csrf']);
      try { return json(await services.auth.acceptInvite(body, { ip, signedIn: trusted ? who.user.id : null })); }
      catch (e) { if (e.code === 'INVITE_SIGN_IN' && who) throw forbidden('CSRF_INVALID', 'The security token is missing or has expired. Reload the page.'); throw e; }
    }
    const admin = await services.auth.loadAdmin(cookie);
    if (!admin) throw unauthorized();
    if (mutation && !services.auth.checkCsrf(admin, req.headers['x-fs-csrf'])) throw forbidden('CSRF_INVALID', 'The security token is missing or has expired. Reload the page.');
    if (req.method === 'GET' && path === '/session') return json(sessionView(admin));
    if (req.method === 'POST' && path === '/auth/logout') { await services.auth.adminLogout(admin); res.setHeader('set-cookie', sessionCookie(config, 'fs_admin', '', 0)); return { status: 204, headers: {} }; }

    if (req.method === 'POST' && path === '/auth/confirm') return json(await services.auth.confirmPassword(admin, await readJson(req, 4096)));
    if (req.method === 'POST' && path === '/auth/password') return json(await services.auth.changePassword(admin, await readJson(req, 4096)));

    const { route, params, status, allow } = adminRoute(req.method === 'HEAD' ? 'GET' : req.method, path);
    if (!route) throw status === 405 ? new ApiError(405, 'METHOD_NOT_ALLOWED', `Use ${allow.join(', ')}.`) : notFound('Unknown endpoint.');
    for (const k of ['storeId', 'targetId', 'id']) if (params[k] !== undefined && !UUID.test(params[k])) throw notFound();
    let role = admin.user.platformRole || 'user', memberRole = null;
    if (params.storeId) {
      const membership = admin.stores.find((s) => s.id === params.storeId);
      memberRole = membership?.role ?? null;
      role = membership?.role && allowed(route.can, membership.role) ? membership.role : admin.user.platformRole || membership?.role;
      if (!role) throw notFound('Store not found.');   // outsiders cannot tell an existing store from a missing one
      if (membership?.status === 'suspended' && mutation) throw forbidden('STORE_SUSPENDED', 'This store is suspended.');
    }
    if (!allowed(route.can, role)) throw forbidden();
    if (route.member && memberRole !== route.member) throw forbidden();   // a platform role alone does not open somebody else's store
    if (route.confirm && !await services.auth.recentlyConfirmed(admin)) throw forbidden('PASSWORD_REQUIRED', 'Confirm your password first: POST auth/confirm {password}.');
    const raw = route.raw ? await readBody(req, route.raw) : undefined;
    const body = mutation && !route.raw ? await readJson(req, route.bodyLimit) : undefined;
    const actor = { id: admin.user.id, email: admin.user.email, name: admin.user.name || admin.user.email, platformRole: admin.user.platformRole, ip };
    const locale = url.searchParams.get('locale') || String(req.headers['accept-language'] || '').slice(0, 2);
    const out = await requestScope.run({ storeId: params.storeId, userId: admin.user.id }, () => route.run({ sv: services, sid: params.storeId, admin, actor, role, params, body, raw, query: Object.fromEntries(url.searchParams), headers: req.headers, key: req.headers['idempotency-key'], opts: { locale } }));
    return route.status === 204 ? { status: 204, headers: { 'cache-control': 'no-store' } } : json(out, route.status || 200);
  }
  async function adminHostHandler(req, res, url, ip) {
    if (url.pathname.startsWith('/api/admin/v1/')) return adminApi(req, res, url, ip);
    if (url.pathname.startsWith('/api/')) throw notFound('Unknown endpoint.');
    if (/^\/(assets|uploads)\//.test(url.pathname)) {
      const needsUser = url.pathname.startsWith('/uploads/') || url.pathname.startsWith('/assets/theme/');
      const admin = needsUser ? await services.auth.loadAdmin(parseCookies(req.headers.cookie)[cookieName(config, 'fs_admin')]) : null;
      if (!needsUser) return assets(req, url, null, 'admin');
      if (!admin) return text(404, 'Not found');
      if (url.pathname.startsWith('/uploads/')) return admin.user.platformRole === 'platform_owner' || admin.stores.some((s) => s.id === url.pathname.split('/')[2]) ? assets(req, url, null, 'admin') : text(404, 'Not found');
      // Theme thumbnails: public packages first, then packages private to one of the user's stores.
      for (const storeId of [undefined, ...admin.stores.map((s) => s.id)]) {
        const r = await requestScope.run({ storeId, userId: admin.user.id }, () => assets(req, url, null, 'admin'));
        if (r.status !== 404) return r;
      }
      return text(404, 'Not found');
    }
    if (!ui.handleAdminPage) return text(503, 'fs-admin is not available yet');
    const r = await ui.handleAdminPage(req, { services, session: null });
    const headers = lower(r.headers);
    return { ...r, headers: { 'content-security-policy': pageCsp(config), 'x-robots-tag': 'noindex, nofollow', ...headers } };
  }

  async function assets(req, url, store, host) {
    if (!SAFE.has(req.method)) return text(405, 'Method not allowed');
    if (!ui.serveAsset) return text(503, 'fs-storefront is not available yet');
    const r = await ui.serveAsset(url.pathname, { services, store, host, headers: req.headers });
    if (!r) return text(404, 'Not found');
    const headers = lower(r.headers);
    // Uploaded images are opened as documents too: nothing in them may run.
    return { ...r, headers: { 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", ...headers } };
  }
  const lower = (h) => Object.fromEntries(Object.entries(h || {}).map(([k, x]) => [k.toLowerCase(), x]));

  // ------------------------------------------------------------------ entry
  async function handle(req, res) {
    const ip = clientIp(req, config);
    const hostHeader = String(req.headers.host || '').toLowerCase();
    if (!/^[a-z0-9.-]+(:\d{1,5})?$/.test(hostHeader)) return text(400, 'Bad host');
    const host = hostHeader.replace(/:\d+$/, '').replace(/\.$/, '');
    // Keep the raw path: percent-decoding is left to the handlers, so traversal checks see what the client sent.
    const q = req.url.indexOf('?'), rawPath = q < 0 ? req.url : req.url.slice(0, q);
    if (!rawPath.startsWith('/') || rawPath.length > 2048) return text(400, 'Bad path');
    const url = { pathname: rawPath, searchParams: new URLSearchParams(q < 0 ? '' : req.url.slice(q + 1)) };
    if (req.method === 'OPTIONS') return text(405, 'Method not allowed');   // no CORS: every client is same-origin

    if (rawPath === '/healthz') {
      try { await services.db.call('SELECT 1'); return json({ ok: true }); } catch { return json({ ok: false }, 503); }
    }
    if (rawPath === '/internal/tls-check') {
      if (!LOOPBACK.test(req.socket.remoteAddress || '') || req.headers['x-forwarded-for']) return text(404, 'Not found');
      return (await services.store.tlsAllowed(url.searchParams.get('domain'))) ? text(200, 'ok') : text(404, 'unknown domain');
    }
    const hook = /^\/webhooks\/payments\/([a-z0-9_-]{1,40})$/.exec(rawPath);
    if (hook) {
      if (req.method !== 'POST') return text(405, 'Method not allowed');
      const raw = await readBody(req, 64 * 1024);
      return json(await services.payments.handleWebhook(hook[1], raw.toString('utf8'), req.headers));
    }
    if (host === `admin.${config.rootDomain}`) return adminHostHandler(req, res, url, ip);
    if (host === config.rootDomain || host === `www.${config.rootDomain}` || LOOPBACK.test(host)) {
      if (ui.handlePlatform) {
        const at = config.production ? config : { ...config, publicPort: String(selfPort) };
        const r = await ui.handlePlatform(req, { services, origin: originFor(at, config.rootDomain), adminUrl: originFor(at, adminHostOf(config)) });
        return { ...r, headers: lower(r.headers) };
      }
      return config.production ? text(404, 'Not found') : text(200, `FS platform (${config.env})\nAdmin: ${config.publicScheme}://admin.${config.rootDomain}:${selfPort}\nStores: ${config.publicScheme}://<slug>.${config.rootDomain}:${selfPort}\n`);
    }
    const hit = await services.store.resolveHost(host);
    if (!hit) return text(404, 'Store not found');
    return storeHost(req, res, url, hit, ip);
  }

  const server = http.createServer({ maxHeaderSize: 16384, requestTimeout: 30000, headersTimeout: 10000, keepAliveTimeout: 5000 }, async (req, res) => {
    const started = process.hrtime.bigint(), path = String(req.url).split('?')[0].slice(0, 300);
    for (const [k, x] of Object.entries(secure)) res.setHeader(k, x);
    let out;
    try { out = await handle(req, res); } catch (e) { out = path.startsWith('/api/') || path.startsWith('/webhooks/') || path.startsWith('/sandbox-pay/') ? apiError(e, { method: req.method, path }) : (() => { const x = failure(e, { method: req.method, path }); return text(x.status, x.message); })(); }
    try {
      if (/^application\/json/.test(out.headers?.['content-type'] || '')) out.headers['content-security-policy'] ??= API_CSP;
      await send(req, res, out);
    } catch (e) { log.error('response failed', { path, reason: e.message }); res.destroy(); }
    if (out.headers?.connection === 'close') req.destroy();
    log.info('http', { method: req.method, host: req.headers.host, path, status: out.status, ms: Number((process.hrtime.bigint() - started) / 1000000n) });
  });
  server.on('clientError', (e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); });
  server.on('listening', () => { selfPort = server.address().port; });
  return server;
}
