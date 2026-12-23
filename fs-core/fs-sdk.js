// FS storefront SDK: events, API client, cart queue. No DOM dependency; every browser global is optional.
const NAME = /^fs:[a-z0-9-]+(:[a-z0-9-]+)*$/;

export function createEvents({ onUnhandled = (e) => console.error('[fs]', e) } = {}) {
  const listeners = new Map();
  const fired = new Map();

  const check = (name) => { if (!NAME.test(name)) throw new TypeError(`Event names must start with "fs:" (got "${name}")`); };
  function normalise(predicate, cb) {
    if (cb === undefined) return { predicate: null, cb: predicate };
    return { predicate: predicate ?? null, cb };
  }

  function fail(error, event) {
    if (event === 'fs:error') onUnhandled(error); // never loop
    else emit('fs:error', { error, source: 'listener', event });
  }
  function run(entry, detail, name) {
    try {
      if (entry.predicate && !entry.predicate(detail)) return;
      if (entry.once) listeners.get(name)?.delete(entry);
      const result = entry.cb(detail, name);
      if (typeof result?.then === 'function') result.then(null, (error) => fail(error, name));
    } catch (error) { fail(error, name); }
  }
  function add(name, predicate, cb, once) {
    check(name);
    const entry = { ...normalise(predicate, cb), once };
    if (typeof entry.cb !== 'function') throw new TypeError('Listener must be a function');
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(entry);
    return () => { listeners.get(name)?.delete(entry); };
  }

  const on = (name, predicate, cb) => add(name, predicate, cb, false);
  const once = (name, predicate, cb) => add(name, predicate, cb, true);
  function off(name, cb) {
    check(name);
    if (cb === undefined) listeners.delete(name);
    else for (const entry of listeners.get(name) ?? []) if (entry.cb === cb) listeners.get(name).delete(entry);
  }
  /** Runs once: now if the event already fired (and matches), otherwise on the next match. Without cb returns a Promise. */
  function onlyWhen(name, predicate, cb) {
    check(name);
    const given = arguments.length < 3 ? normalise(predicate, undefined) : { predicate: predicate ?? null, cb };
    if (typeof given.cb !== 'function') {
      return new Promise((resolve) => { onlyWhen(name, given.predicate, resolve); });
    }
    let matched = false;
    if (fired.has(name)) {
      try { matched = !given.predicate || Boolean(given.predicate(fired.get(name))); } catch (error) { fail(error, name); }
    }
    if (matched) { run({ cb: given.cb }, fired.get(name), name); return () => {}; }
    return once(name, given.predicate, given.cb);
  }
  function emit(name, detail) {
    check(name);
    fired.set(name, detail);
    const entries = [...(listeners.get(name) ?? [])];
    if (name === 'fs:error' && !entries.length) onUnhandled(detail?.error ?? detail);
    for (const entry of entries) run(entry, detail, name);
    return detail;
  }
  return { on, once, off, onlyWhen, emit };
}

/** Version of the consent sentence shown beside the newsletter form. A new wording needs a new version here and in fs-server/services/newsletter.js. */
export const NEWSLETTER_CONSENT_VERSION = '2026-12';

export class FsApiError extends Error {
  constructor(code, message, { status = 0, fields = null, retryAfter = null } = {}) {
    super(message || code);
    this.name = 'FsApiError';
    this.code = code;
    this.status = status;
    this.fields = fields;
    this.retryAfter = retryAfter;
  }
}

/**
 * API paths stay on the store's own origin: relative only, one leading slash, no scheme, host, backslash,
 * control character or dot segment. Otherwise the CSRF token could be sent elsewhere.
 */
export function apiPath(path) {
  const value = String(path ?? '');
  let decoded = value;
  try { decoded = decodeURIComponent(value.split('?')[0]); } catch { /* malformed escapes are checked as written */ }
  if (!value || /^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//') || /[\\\u0000-\u0020\u007f#]/.test(value) || /(^|[\\/])\.\.?([\\/]|$)/.test(decoded)) {
    throw new FsApiError('INVALID_PATH', 'API paths must be relative to the store');
  }
  return value.startsWith('/') ? value : `/${value}`;
}

/** apiBase is a same-origin path, or an absolute URL of this very origin. */
export function apiRoot(base, origin = globalThis.location?.origin) {
  const value = String(base ?? '').replace(/\/+$/, '');
  if (/^\/(?![\\/])[^\\]*$/.test(value)) return value;
  if (origin && /^https?:/i.test(value)) { const url = new URL(value); if (url.origin === origin) return url.pathname.replace(/\/+$/, ''); }
  throw new FsApiError('INVALID_API_BASE', 'apiBase must be a path on the store origin');
}

export function randomKey() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Stable text for a payload, independent of key order. */
export function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).filter((k) => value[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

// 53-bit non-cryptographic digest: only detects a changed payload, so contact details are not kept in storage.
function digest(text) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** One key per attempt: the same scope + payload keeps its key (reload included); a changed payload gets a new one. */
export function createIdempotency(storage) {
  const memory = new Map();
  const read = (scope) => {
    if (memory.has(scope)) return memory.get(scope);
    try { return JSON.parse(storage?.getItem(`fs:idem:${scope}`) ?? 'null'); } catch { return null; }
  };
  return {
    keyFor(scope, payload) {
      const print = digest(stableStringify(payload ?? null));
      const saved = read(scope);
      if (saved?.print === print && saved.key) { memory.set(scope, saved); return saved.key; }
      const next = { print, key: randomKey() };
      memory.set(scope, next);
      try { storage?.setItem(`fs:idem:${scope}`, JSON.stringify(next)); } catch { /* storage full or blocked */ }
      return next.key;
    },
    clear(scope) {
      memory.delete(scope);
      try { storage?.removeItem(`fs:idem:${scope}`); } catch { /* blocked */ }
    },
  };
}

function sessionStore() {
  try { return globalThis.sessionStorage ?? null; } catch { return null; }
}

export function createFs(config = {}, { fetch: fetchImpl, storage = sessionStore(), timeout = 20000 } = {}) {
  const settings = { apiBase: '/api/v1', csrf: null, preview: false, ...config };
  settings.apiBase = apiRoot(settings.apiBase);
  const event = createEvents();
  const idempotency = createIdempotency(storage);
  const send = fetchImpl ?? ((...args) => globalThis.fetch(...args));
  let sessionRequest = null;

  function refreshSession() {
    sessionRequest ??= request('GET', '/session').then((session) => {
      settings.csrf = session.csrf ?? settings.csrf;
      return session;
    }).finally(() => { sessionRequest = null; });
    return sessionRequest;
  }

  async function request(method, path, { body, idempotencyKey, signal, query, retried = false } = {}) {
    const target = apiRoot(settings.apiBase) + apiPath(path);
    const mutation = method !== 'GET';
    if (mutation && settings.preview) throw new FsApiError('PREVIEW_DISABLED', 'Changes are disabled in preview');
    if (mutation && !settings.csrf) await refreshSession();
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (mutation && settings.csrf) headers['X-FS-CSRF'] = settings.csrf;
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
    if (settings.locale) headers['Accept-Language'] = settings.locale;
    const search = query ? `?${new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== ''))}` : '';

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeout);
    const abort = () => controller.abort();
    if (signal?.aborted) abort(); else signal?.addEventListener('abort', abort, { once: true });
    let response;
    let data = null;
    try {
      response = await send(target + search, {
        method, headers, credentials: 'same-origin', redirect: 'error', signal: controller.signal, body: body === undefined ? undefined : JSON.stringify(body),
      });
      const text = response.status === 204 ? '' : await response.text();
      if (text) { try { data = JSON.parse(text); } catch { if (response.ok) throw new FsApiError('BAD_RESPONSE', 'Unexpected response', { status: response.status }); } }
    } catch (error) {
      if (error instanceof FsApiError) throw error;
      if (timedOut) throw new FsApiError('TIMEOUT', 'The request timed out');
      if (signal?.aborted) throw new FsApiError('ABORTED', 'The request was cancelled');
      throw new FsApiError('NETWORK', 'Network error');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
    if (response.ok) return data;
    const problem = data?.error ?? {};
    // An expired CSRF token was rejected before any work was done, so one retry is safe.
    if (response.status === 403 && /CSRF/i.test(problem.code ?? '') && !retried) {
      await refreshSession();
      return request(method, path, { body, idempotencyKey, signal, query, retried: true });
    }
    throw new FsApiError(problem.code ?? `HTTP_${response.status}`, problem.message, {
      status: response.status, fields: problem.fields ?? null, retryAfter: Number(response.headers?.get?.('Retry-After')) || null,
    });
  }

  /** `idempotent: scope` reuses the attempt's key until the call succeeds; `idempotencyKey` passes your own. */
  async function mutate(method, path, body, { idempotent, fingerprint, ...options } = {}) {
    const key = idempotent ? idempotency.keyFor(idempotent, { path, body, fingerprint }) : options.idempotencyKey;
    const result = await request(method, path, { ...options, body, idempotencyKey: key });
    if (idempotent) idempotency.clear(idempotent);
    return result;
  }
  const api = {
    get: (path, options) => request('GET', path, options),
    post: (path, body, options) => mutate('POST', path, body, options),
    patch: (path, body, options) => mutate('PATCH', path, body, options),
    delete: (path, options) => mutate('DELETE', path, undefined, options),
  };

  /* ---- cart: mutations run one at a time, so a late reply can never replace a newer cart ---- */
  const cartState = { current: null };
  const pending = new Map(); // item id -> { quantity, promise, started }
  let chain = Promise.resolve();
  let active = 0;

  function accept(cart, extra) {
    if (cart && Array.isArray(cart.items)) {
      cartState.current = cart;
      event.emit('fs:cart:updated', { cart, ...extra });
    }
    return cart;
  }
  function enqueue(action, task, detail = {}) {
    active += 1;
    const result = chain.then(task).then((cart) => accept(cart, { action }), (error) => {
      event.emit('fs:cart:failed', { error, action, ...detail });
      throw error;
    }).finally(() => { active -= 1; });
    chain = result.catch(() => {});
    return result;
  }
  const itemPath = (id) => `/cart/items/${encodeURIComponent(id)}`;

  const cart = {
    get current() { return cartState.current; },
    get busy() { return active > 0; },
    set(value) { cartState.current = value; },
    refresh: () => enqueue('refresh', () => api.get('/cart')),
    add(line) {
      return enqueue('add', () => api.post('/cart/items', line), { productId: line.productId }).then((value) => {
        event.emit('fs:cart:item-added', { cart: value, productId: line.productId, variantId: line.variantId ?? null, quantity: line.quantity });
        return value;
      });
    },
    /** Rapid edits of one line collapse into the last value; everyone waiting gets the same result. */
    setQuantity(itemId, quantity) {
      const waiting = pending.get(itemId);
      if (waiting) { waiting.quantity = quantity; return waiting.promise; }
      const entry = { quantity };
      pending.set(itemId, entry);
      entry.promise = enqueue('quantity', () => {
        pending.delete(itemId); // from here on a new edit needs a new request
        return api.patch(itemPath(itemId), { quantity: entry.quantity });
      }, { itemId });
      return entry.promise;
    },
    remove: (itemId) => enqueue('remove', () => api.delete(itemPath(itemId)), { itemId }),
    applyCoupon: (code) => enqueue('coupon', () => api.post('/cart/coupon', { code })),
    removeCoupon: () => enqueue('coupon-remove', () => api.delete('/cart/coupon')),
    setCurrency: (currency) => enqueue('currency', () => api.post('/cart/currency', { currency })),
    setShipping: ({ methodId, country, city }) => enqueue('shipping', () => api.post('/cart/shipping', { methodId, country, city })),
    settled: () => chain,
  };

  const auth = {
    session: refreshSession,
    requestOtp: (phone) => api.post('/auth/otp/request', { phone }),
    async verifyOtp(challengeId, code) {
      const result = await api.post('/auth/otp/verify', { challengeId, code });
      const session = await refreshSession(); // the session and its CSRF token rotate at sign-in
      const customer = session.customer ?? result?.customer ?? null;
      event.emit('fs:auth:logged-in', { customer });
      return customer;
    },
    async logout() {
      await api.post('/auth/logout', {});
      settings.csrf = null;
      event.emit('fs:auth:logged-out', {});
    },
    updateAccount: (values) => api.patch('/account', values),
  };

  const orders = {
    /** The key covers the cart too: the same form over a different cart is a different order. */
    async create(payload) {
      const current = cartState.current;
      const fingerprint = current && { id: current.id, totals: current.totals, items: current.items?.map((i) => [i.id, i.quantity]) };
      const order = await api.post('/orders', payload, { idempotent: 'order', fingerprint });
      event.emit('fs:order:created', { order });
      return order;
    },
    get: (number) => api.get(`/orders/${encodeURIComponent(number)}`),
    list: (query) => api.get('/orders', { query }),
    /** Tells the merchant about a bank transfer. The order stays unpaid until they confirm it. */
    submitTransfer: (number, { reference, senderName }) => api.post(`/orders/${encodeURIComponent(number)}/transfer`, { reference, senderName }),
  };
  const payments = {
    /** Methods for the current cart and destination, each with its fee and the total the server would charge. */
    methods: ({ country, city } = {}, options) => api.get('/checkout/payment-methods', { ...options, query: { country, city } }),
    create: (orderNumber) => api.post('/payments', { orderNumber }, { idempotent: `payment:${orderNumber}` }),
    get: (id) => api.get(`/payments/${encodeURIComponent(id)}`),
  };
  const subscriptions = {
    list: () => api.get('/subscriptions'),
    renew: (id) => api.post(`/subscriptions/${encodeURIComponent(id)}/renew`, {}, { idempotent: `renew:${id}` }),
    cancel: (id) => api.post(`/subscriptions/${encodeURIComponent(id)}/cancel`, {}),
  };
  const addresses = {
    list: () => api.get('/addresses'),
    create: (value) => api.post('/addresses', value),
    update: (id, value) => api.patch(`/addresses/${encodeURIComponent(id)}`, value),
    remove: (id) => api.delete(`/addresses/${encodeURIComponent(id)}`),
  };
  const wishlist = {
    list: () => api.get('/wishlist'),
    add: async (productId) => { const r = await api.post('/wishlist', { productId }); event.emit('fs:wishlist:updated', { productId, saved: true }); return r; },
    remove: async (productId) => { const r = await api.delete(`/wishlist/${encodeURIComponent(productId)}`); event.emit('fs:wishlist:updated', { productId, saved: false }); return r; },
  };
  /** Resolves the same way whether or not the address was already on the list. */
  const newsletter = {
    subscribe: ({ email, consentVersion = NEWSLETTER_CONSENT_VERSION }) => api.post('/newsletter', { email, consentVersion }),
  };
  /** values: { name, email?, phone?, topic?, message, subject_ref }. An email or a phone is needed; subject_ref is the hidden field that stays empty. */
  const messages = {
    send: (values) => api.post('/messages', values),
  };
  const catalog = {
    products: (query, options) => api.get('/products', { query, ...options }),
    product: (slug) => api.get(`/products/${encodeURIComponent(slug)}`),
    categories: () => api.get('/categories'),
  };
  return { config: settings, event, api, cart, auth, orders, payments, subscriptions, addresses, wishlist, catalog, newsletter, messages, idempotency };
}
