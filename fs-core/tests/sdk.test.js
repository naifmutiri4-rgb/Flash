import test from 'node:test';
import assert from 'node:assert/strict';
import { NEWSLETTER_CONSENT_VERSION, apiPath, apiRoot, createEvents, createFs, createIdempotency } from '../fs-sdk.js';
import { loadTheme, satisfies } from '../fs-theme-loader.js';

const tick = () => new Promise((resolve) => { setTimeout(resolve, 0); });
function memory() { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; }
function server(handler, config = {}, options = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    const call = { url, method: init.method, headers: init.headers, body: init.body && JSON.parse(init.body), redirect: init.redirect };
    calls.push(call);
    const { status = 200, body = {} } = await handler(call, init) ?? {};
    return { ok: status < 400, status, headers: new Headers(), text: async () => JSON.stringify(body) };
  };
  return { calls, fs: createFs({ csrf: 't1', ...config }, { fetch, storage: memory(), ...options }) };
}
const cartOf = (quantity, id = 'i1') => ({ id: 'c', items: [{ id, quantity }], totals: { total: { amount: quantity, currency: 'SAR' } }, itemCount: quantity });

test('on / off / once with predicates', () => {
  const e = createEvents();
  const seen = [];
  const cb = (d) => seen.push(['on', d.n]);
  e.on('fs:cart:updated', cb);
  e.on('fs:cart:updated', (d) => d.n > 1, (d) => seen.push(['big', d.n]));
  e.once('fs:cart:updated', (d) => d.n === 2, (d) => seen.push(['once', d.n]));
  for (const n of [1, 2, 2]) e.emit('fs:cart:updated', { n });
  e.off('fs:cart:updated', cb);
  e.emit('fs:cart:updated', { n: 0 });
  assert.deepEqual(seen, [['on', 1], ['on', 2], ['big', 2], ['once', 2], ['on', 2], ['big', 2]]);
  assert.throws(() => e.on('cart', () => {}), TypeError);
  assert.throws(() => e.emit('FS:x'), TypeError);
});
test('onlyWhen: promise, already fired, predicate, single run', async () => {
  const e = createEvents();
  const early = e.onlyWhen('fs:app:initiated');
  e.emit('fs:app:initiated', { ok: 1 });
  assert.deepEqual(await early, { ok: 1 });
  assert.deepEqual(await e.onlyWhen('fs:app:initiated'), { ok: 1 });
  let runs = 0;
  e.onlyWhen('fs:app:initiated', () => { runs += 1; });
  e.emit('fs:app:initiated', {});
  assert.equal(runs, 1);
  const got = [];
  e.onlyWhen('fs:payment:status', (d) => d.status === 'paid', (d) => got.push(d.status));
  for (const status of ['pending', 'paid', 'paid']) e.emit('fs:payment:status', { status });
  assert.deepEqual(got, ['paid']);
});
test('listener errors (sync, async, predicate) are isolated and reach fs:error without looping', async () => {
  const unhandled = [];
  const e = createEvents({ onUnhandled: (x) => unhandled.push(x.message) });
  const errors = [];
  let ran = 0;
  e.on('fs:cart:updated', () => { throw new Error('sync'); });
  e.on('fs:cart:updated', async () => { throw new Error('async'); });
  e.on('fs:cart:updated', () => { throw new Error('pred'); }, () => {});
  e.on('fs:cart:updated', () => { ran += 1; });
  e.on('fs:error', (x) => errors.push(x.error.message));
  e.on('fs:error', () => { throw new Error('in handler'); });
  e.emit('fs:cart:updated', {});
  await tick();
  assert.equal(ran, 1);
  assert.deepEqual(errors.sort(), ['async', 'pred', 'sync']);
  assert.deepEqual(unhandled, ['in handler', 'in handler', 'in handler']);
});

test('CSRF header on mutations only; expired token is refreshed once', async () => {
  let n = 0;
  const { fs, calls } = server((c) => {
    if (c.url.endsWith('/session')) return { body: { csrf: 't2', customer: null } };
    if (c.method === 'POST' && n++ === 0) return { status: 403, body: { error: { code: 'CSRF_INVALID', message: 'x' } } };
    return { body: { ok: true } };
  });
  await fs.api.get('/products', { query: { q: 'a b', page: 2, type: '' } });
  assert.equal(calls[0].url, '/api/v1/products?q=a+b&page=2');
  assert.equal(calls[0].headers['X-FS-CSRF'], undefined);
  await fs.api.post('/x', { a: 1 });
  assert.deepEqual(calls.slice(1).map((c) => [c.method, c.headers['X-FS-CSRF']]), [['POST', 't1'], ['GET', undefined], ['POST', 't2']]);
});
test('a missing leading slash is added; absolute, protocol-relative and escaping paths never reach fetch', async () => {
  const { fs, calls } = server(() => ({ body: { ok: true } }));
  await fs.api.post('cart/items', { a: 1 });
  assert.equal(calls[0].url, '/api/v1/cart/items');
  assert.equal(calls[0].redirect, 'error');
  const bad = ['https://evil.test/x', 'HTTP://evil.test', '//evil.test/x', '/\\evil.test', '\\\\evil.test', 'javascript:x', 'evil.test:80/x', '\thttps://evil.test', 'ht\ntps://evil.test', '/../../x', '/a/%2e%2e/b', '/..%2fx', '', null, undefined, '/x#y'];
  for (const path of bad) {
    for (const method of ['get', 'delete']) await assert.rejects(fs.api[method](path), { code: 'INVALID_PATH' }, String(path));
    await assert.rejects(fs.api.post(path, {}), { code: 'INVALID_PATH' }, String(path));
  }
  assert.equal(calls.length, 1);
  assert.equal(apiPath('a?u=https://x.test/../y'), '/a?u=https://x.test/../y');
});
test('apiBase must stay on the store origin, even when changed later', async () => {
  assert.equal(apiRoot('/api/v1/', 'https://s.test'), '/api/v1');
  assert.equal(apiRoot('https://s.test/api/v1', 'https://s.test'), '/api/v1');
  for (const base of ['https://evil.test/api', '//evil.test', '/\\evil.test', 'api/v1', 'https://s.test.evil.test/']) assert.throws(() => apiRoot(base, 'https://s.test'), { code: 'INVALID_API_BASE' }, base);
  assert.throws(() => createFs({ apiBase: 'https://evil.test' }), { code: 'INVALID_API_BASE' });
  const { fs, calls } = server(() => ({}));
  fs.config.apiBase = 'https://evil.test';
  await assert.rejects(fs.api.post('/x', {}), { code: 'INVALID_API_BASE' });
  assert.equal(calls.length, 0);
});
test('errors carry code, status and fields; preview blocks mutations before the network', async () => {
  const { fs } = server(() => ({ status: 422, body: { error: { code: 'VALIDATION', message: 'm', fields: { phone: 'bad' } } } }));
  await assert.rejects(fs.api.post('/x', {}), (e) => e.code === 'VALIDATION' && e.status === 422 && e.fields.phone === 'bad');
  const preview = server(() => ({}), { preview: true });
  await assert.rejects(preview.fs.cart.add({ productId: 'p', quantity: 1 }), { code: 'PREVIEW_DISABLED' });
  assert.equal(preview.calls.length, 0);
});
test('network failure and timeout are told apart', async () => {
  const { fs } = server(() => { throw new TypeError('failed'); });
  await assert.rejects(fs.api.get('/x'), { code: 'NETWORK' });
  const slow = server((c, init) => new Promise((_, reject) => { init.signal.addEventListener('abort', () => reject(new Error('aborted'))); }), {}, { timeout: 10 });
  await assert.rejects(slow.fs.api.get('/x'), { code: 'TIMEOUT' });
});

test('idempotency key: same attempt keeps it, changed payload or success replaces it, reload survives', () => {
  const storage = memory();
  const a = createIdempotency(storage);
  const k1 = a.keyFor('order', { x: 1, y: { b: 1, a: 2 } });
  assert.equal(a.keyFor('order', { y: { a: 2, b: 1 }, x: 1 }), k1);
  assert.equal(createIdempotency(storage).keyFor('order', { x: 1, y: { a: 2, b: 1 } }), k1);
  const k2 = a.keyFor('order', { x: 2 });
  assert.notEqual(k2, k1);
  a.clear('order');
  assert.notEqual(a.keyFor('order', { x: 2 }), k2);
});
test('order: retry after a lost reply reuses the key; a different cart gets a new one', async () => {
  let fail = true;
  const { fs, calls } = server(() => { if (fail) throw new TypeError('lost'); return { body: { number: 'A1' } }; });
  const created = [];
  fs.event.on('fs:order:created', (d) => created.push(d.order.number));
  const payload = { contact: { name: 'n' }, paymentMethod: 'card' };
  fs.cart.set(cartOf(1));
  await assert.rejects(fs.orders.create(payload));
  await assert.rejects(fs.orders.create({ ...payload }));
  fs.cart.set(cartOf(2));
  await assert.rejects(fs.orders.create(payload));
  fail = false;
  await fs.orders.create(payload);
  await fs.orders.create(payload);
  const keys = calls.map((c) => c.headers['Idempotency-Key']);
  assert.ok(keys.every(Boolean));
  assert.equal(keys[0], keys[1]);
  assert.notEqual(keys[1], keys[2]);
  assert.equal(keys[2], keys[3]);
  assert.notEqual(keys[3], keys[4]);
  assert.deepEqual(created, ['A1', 'A1']);
  assert.ok(calls.every((c) => !/amount|total|price/i.test(JSON.stringify(c.body))));
});

test('cart: rapid quantity edits coalesce, run serially and publish the server cart', async () => {
  let running = 0;
  let peak = 0;
  const { fs, calls } = server(async (c) => { running += 1; peak = Math.max(peak, running); await tick(); running -= 1; return { body: cartOf(c.body?.quantity ?? 0) }; });
  const updates = [];
  fs.event.on('fs:cart:updated', (d) => updates.push(d.cart.items[0].quantity));
  const first = fs.cart.setQuantity('i1', 2);
  await tick(); // the first request is now in flight
  const rest = [3, 4, 5].map((q) => fs.cart.setQuantity('i1', q));
  const other = fs.cart.setQuantity('i2', 9);
  assert.equal((await first).items[0].quantity, 2);
  assert.deepEqual((await Promise.all(rest)).map((c) => c.items[0].quantity), [5, 5, 5]);
  await other;
  assert.deepEqual(calls.map((c) => [c.url.split('/').pop(), c.body.quantity]), [['i1', 2], ['i1', 5], ['i2', 9]]);
  assert.equal(peak, 1);
  assert.deepEqual(updates, [2, 5, 9]);
  assert.equal(fs.cart.busy, false);
});
test('cart: a failed change reports fs:cart:failed and does not block the queue', async () => {
  const { fs } = server((c) => (c.body.quantity === 9 ? { status: 409, body: { error: { code: 'OUT_OF_STOCK', message: 'no' } } } : { body: cartOf(c.body.quantity) }));
  const failed = [];
  fs.event.on('fs:cart:failed', (d) => failed.push([d.action, d.error.code]));
  const a = fs.cart.setQuantity('i1', 9);
  const b = fs.cart.setQuantity('i2', 1);
  await assert.rejects(a, { code: 'OUT_OF_STOCK' });
  assert.equal((await b).itemCount, 1);
  assert.deepEqual(failed, [['quantity', 'OUT_OF_STOCK']]);
});
test('add emits updated then item-added', async () => {
  const { fs } = server(() => ({ body: cartOf(1) }));
  const seen = [];
  for (const n of ['fs:cart:updated', 'fs:cart:item-added']) fs.event.on(n, () => seen.push(n));
  await fs.cart.add({ productId: 'p1', quantity: 1 });
  assert.deepEqual(seen, ['fs:cart:updated', 'fs:cart:item-added']);
});

test('theme loader checks the contract range', () => {
  for (const [v, r, ok] of [['1.0.0', '^1.0.0', true], ['1.4.2', '^1.0.0', true], ['1.0.0', '^1.1.0', false], ['2.0.0', '^1.0.0', false], ['1.0.5', '~1.0.0', true], ['1.1.0', '~1.0.0', false], ['1.0.0', '1.0.0', true], ['0.2.0', '^0.1.0', false], ['1.0.0', '*', false], ['1.0.0', undefined, false]]) assert.equal(satisfies(v, r), ok, `${v} ${r}`);
  const { fs } = server(() => ({}));
  const root = { attributes: { 'data-fs-theme': 'aurora' }, getAttribute(n) { return this.attributes[n]; }, setAttribute(n, v) { this.attributes[n] = v; }, removeAttribute(n) { delete this.attributes[n]; } };
  const errors = [];
  fs.event.on('fs:error', (e) => errors.push(e.source));
  assert.equal(loadTheme({ fs, root, data: { theme: { id: 'aurora', version: '1.0.0', contract: '^1.0.0' } } }).compatible, true);
  assert.equal(root.attributes['data-fs-theme'], 'aurora');
  assert.equal(loadTheme({ fs, root, data: { theme: { id: 'aurora', version: '9.0.0', contract: '^9.0.0' } } }).compatible, false);
  assert.equal(root.attributes['data-fs-theme'], undefined);
  assert.deepEqual(errors, ['theme']);
});
test('newsletter: sends the address with the consent version, and passes field errors on', async () => {
  const { fs, calls } = server((c) => (c.body.email === 'x' ? { status: 400, body: { error: { code: 'VALIDATION', message: 'no', fields: { email: 'bad' } } } } : { body: { ok: true } }));
  assert.deepEqual(await fs.newsletter.subscribe({ email: 'a@b.co' }), { ok: true });
  assert.deepEqual([calls[0].method, calls[0].url, calls[0].body], ['POST', '/api/v1/newsletter', { email: 'a@b.co', consentVersion: NEWSLETTER_CONSENT_VERSION }]);
  assert.equal(calls[0].headers['X-FS-CSRF'], 't1');
  await assert.rejects(fs.newsletter.subscribe({ email: 'x' }), (e) => e.code === 'VALIDATION' && e.fields.email === 'bad');
});
test('messages: sends the contact form as it is', async () => {
  const { fs, calls } = server(() => ({ body: { ok: true } }));
  const values = { name: 'N', email: 'a@b.co', message: 'Hi', subject_ref: '' };
  assert.deepEqual(await fs.messages.send(values), { ok: true });
  assert.deepEqual([calls[0].method, calls[0].url, calls[0].body], ['POST', '/api/v1/messages', values]);
});
