import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import { boot, buy, order, pay, uniq } from './helpers.js';
import { createJobs } from '../jobs/index.js';
import { createLogger } from '../lib/log.js';
import { backoff } from '../lib/retry.js';
import { getProvider } from '../providers/payments/index.js';
import { emit } from '../services/events.js';
import { RETRY } from '../services/automation.js';

let t, demo, atlas, P, m, S, hook, receiver, sent = [], logs = [];
const time = { offset: 0, random: 1 }, sms = { name: 'fake', enabled: true, fail: null, async send(x) { if (this.fail) throw this.fail; sent.push(x); } };
const hits = []; let answer = () => ({ status: 200 });
before(async () => {
  receiver = http.createServer((req, res) => { const parts = []; req.on('data', (d) => parts.push(d)); req.on('end', async () => {
    const hit = { path: req.url, headers: req.headers, body: Buffer.concat(parts).toString() }; hits.push(hit); const a = await answer(hit); res.writeHead(a.status, a.headers); res.end(a.body ?? 'their-private-answer'); }); });
  await new Promise((ok) => { receiver.listen(0, '127.0.0.1', ok); });
  const log = createLogger('debug', (l) => logs.push(l));
  // The random part is fixed at its maximum, so every wait can be stated exactly.
  t = await boot({ env: { FS_WEBHOOK_ALLOW_LOOPBACK: '1' }, sms, log, clock: () => new Date(Date.now() + time.offset), random: () => time.random });
  demo = t.demo.id; atlas = t.atlas.id; P = t.demo.bySlug; S = `/stores/${demo}`; m = await t.admin().signIn('merchant@demo.test');
  hook = `http://127.0.0.1:${receiver.address().port}/hook`;
});
after(async () => { receiver.close(); await t?.close(); });
beforeEach(async () => { time.offset = 0; time.random = 1; hits.length = 0; sent.length = 0; sms.fail = null; answer = () => ({ status: 200 }); await t.q("UPDATE deliveries SET status = 'succeeded', lease_token = NULL, lease_until = NULL"); await t.q("UPDATE webhook_endpoints SET status = 'disabled'"); await t.q('UPDATE events SET routed_at = now() WHERE routed_at IS NULL'); });

const endpoint = async (events = ['*'], url = hook) => { const r = await m.post(`${S}/webhooks`, { url, events }); assert.equal(r.status, 201, r.text); return r.body; };
const fact = (type = 'theme.published', storeId = demo) => t.sv.db.withStore(storeId, (c) => emit(c, storeId, type, uniq(), { publication: { id: uniq() } }));
const run = () => t.jobs.runOnce(['event_route', 'delivery']);
const rowOf = async (w) => (await t.q('SELECT * FROM deliveries WHERE endpoint_id = $1 ORDER BY created_at DESC LIMIT 1', [w.id]))[0];
const typesSince = async (id) => (await t.q('SELECT type FROM events WHERE store_id = $1 AND occurred_at > $2 ORDER BY occurred_at', [demo, id])).map((r) => r.type);
const mark = async () => (await t.q('SELECT clock_timestamp() AS n'))[0].n;

test('events are written with the change, and vanish with it', async () => {
  const c = await t.shop().login(); let at = await mark();
  const { order: o } = await buy(t, c, P['gift-card']);
  assert.deepEqual((await typesSince(at)).filter((x) => x !== 'stock.low'), ['order.created', 'order.paid', 'order.fulfilled']);
  const count = async () => (await t.q('SELECT count(*)::int AS n FROM events'))[0].n, n = await count();
  const [row] = await t.q('SELECT * FROM orders WHERE number = $1 AND store_id = $2', [o.number, demo]);
  await assert.rejects(t.sv.db.withStore(demo, async (x) => { await x.query('UPDATE orders SET tracking_number = $2 WHERE id = $1', [row.id, 'X']); await emit(x, demo, 'order.shipped', row.id, {}); throw new Error('boom'); }), /boom/);
  assert.equal(await count(), n, 'rolled back together'); assert.equal((await t.q('SELECT tracking_number AS x FROM orders WHERE id = $1', [row.id]))[0].x, null);
  // A real order that fails half way (sold out after the row was inserted) leaves no event either.
  await t.q('UPDATE product_variants SET stock = 0 WHERE product_id = $1', [P['ceramic-mug'].id]); const d = await t.shop().login();
  await d.post('/cart/items', { productId: P['ceramic-mug'].id, quantity: 1 }); assert.ok((await order(d)).status >= 400); assert.equal(await count(), n);
  await t.sv.db.withStore(demo, async (x) => { await emit(x, demo, 'order.paid', row.id, {}); }); assert.equal(await count(), n, 'one fact, one event');
});
test('every state change reports itself', async () => {
  const c = await t.shop().login(); await t.q('UPDATE product_variants SET stock = 7 WHERE product_id = $1', [P['ceramic-mug'].id]);
  let at = await mark(); const { order: o } = await buy(t, c, P['ceramic-mug'], { quantity: 3, physical: true });
  assert.deepEqual((await typesSince(at)).sort(), ['order.created', 'order.paid', 'stock.low']);
  const [low] = await t.q("SELECT data FROM events WHERE type = 'stock.low' ORDER BY occurred_at DESC LIMIT 1"); assert.deepEqual([low.data.left, low.data.threshold, low.data.product.slug], [4, 5, 'ceramic-mug']);
  at = await mark(); for (const status of ['shipped', 'delivered', 'completed']) assert.equal((await m.patch(`${S}/orders/${o.number}`, { status })).status, 200);
  assert.deepEqual(await typesSince(at), ['order.shipped', 'order.fulfilled'], 'delivered and completed are one fulfilment');
  at = await mark(); assert.equal((await m.post(`${S}/orders/${o.number}/refund`, { reason: 'private note' }, { key: uniq() })).status, 200); assert.deepEqual(await typesSince(at), ['refund.succeeded']);
  await t.q('UPDATE product_variants SET stock = 50 WHERE product_id = $1', [P['ceramic-mug'].id]);
  at = await mark(); await c.post('/cart/items', { productId: P['ceramic-mug'].id, quantity: 1 }); const x = (await order(c)).body; await m.patch(`${S}/orders/${x.number}`, { status: 'cancelled' }); assert.deepEqual(await typesSince(at), ['order.created', 'order.cancelled']);
  const plan = Object.values(P).find((p) => p.type === 'subscription'), variantId = (await c.get(`/products/${plan.slug}`)).body.variants[0]?.id;
  at = await mark(); await buy(t, c, plan, variantId ? { variantId } : {}); assert.ok((await typesSince(at)).includes('subscription.activated'));
  const [s] = await t.q('SELECT id FROM subscriptions WHERE customer_id = $1', [c.customer.id]);
  at = await mark(); await t.q("UPDATE subscriptions SET ends_at = now() + interval '1 day' WHERE id = $1", [s.id]); await t.jobs.runOnce(['subscription']); assert.ok((await typesSince(at)).includes('subscription.expiring'));
  at = await mark(); const r = await c.post(`/subscriptions/${s.id}/renew`, {}, { key: uniq() }); await t.webhook((await pay(c, r.body.orderNumber)).id); assert.ok((await typesSince(at)).includes('subscription.renewed'));
  at = await mark(); await t.q("UPDATE subscriptions SET ends_at = now() - interval '1 day', starts_at = now() - interval '9 days' WHERE id = $1", [s.id]); await t.jobs.runOnce(['subscription']); assert.ok((await typesSince(at)).includes('subscription.expired'));
  const copy = (await m.get(`${S}/themes/copies`)).body.items[0]; at = await mark(); const pub = await m.post(`${S}/themes/copies/${copy.id}/publish`); assert.equal(pub.status, 201); await m.post(`${S}/themes/publications/${pub.body.id}/rollback`); assert.deepEqual(await typesSince(at), ['theme.published', 'theme.rolled_back']);
});
test('credentials that arrive later: started and fulfilled only then; a refund that is given up says so', async () => {
  const plan = Object.values(P).find((p) => p.type === 'subscription'); await t.q(`UPDATE products SET digital = '{"kind":"code"}', stock_policy = 'manual' WHERE id = $1`, [plan.id]); await t.q('DELETE FROM digital_codes WHERE product_id = $1', [plan.id]);
  const c = await t.shop().login(), variantId = (await c.get(`/products/${plan.slug}`)).body.variants[0]?.id; let at = await mark(); const { order: o } = await buy(t, c, plan, variantId ? { variantId } : {}); assert.deepEqual(await typesSince(at), ['order.created', 'order.paid']);
  at = await mark(); assert.equal((await m.post(`${S}/products/${plan.id}/codes`, { codes: ['LATE-CODE-1'] })).body.fulfilledOrders, 1); assert.deepEqual((await typesSince(at)).sort(), ['order.fulfilled', 'subscription.activated']);
  const sandbox = getProvider('sandbox'), real = sandbox.refund; sandbox.refund = async () => { throw new Error('gateway down'); };
  try {
    at = await mark(); assert.equal((await m.post(`${S}/orders/${o.number}/refund`, {}, { key: uniq() })).status, 200); assert.ok(!(await typesSince(at)).some((x) => x.startsWith('refund.')), 'nothing is claimed while it is pending');
    for (let i = 0; i < 8; i++) { await t.q("UPDATE refunds SET next_attempt_at = now() WHERE status = 'pending'"); await t.jobs.runOnce(['refund']); }
    assert.ok((await typesSince(at)).includes('refund.failed')); assert.equal((await t.q("SELECT count(*)::int AS n FROM job_failures WHERE kind = 'refund'"))[0].n, 0, 'refunds keep their own timing');
  } finally { sandbox.refund = real; }
});
test('a webhook is signed, carries a stable id, and holds no personal data or codes', async () => {
  const w = await endpoint(['order.created', 'order.paid']); assert.match(w.secret, /^whsec_/);
  const c = await t.shop().login(); const { order: o } = await buy(t, c, P['gift-card']); await run();
  assert.deepEqual(hits.map((h) => h.headers['x-fs-event']).sort(), ['order.created', 'order.paid']);
  const h = hits.find((x) => x.headers['x-fs-event'] === 'order.paid'), [, ts, v1] = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(h.headers['x-fs-signature']);
  const mac = (body, secret = w.secret) => crypto.createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex');
  assert.equal(v1, mac(h.body)); assert.notEqual(v1, mac(`${h.body} `)); assert.notEqual(v1, mac(h.body, 'other')); assert.ok(Math.abs(Date.now() / 1000 - ts) < 60);
  const e = JSON.parse(h.body); assert.equal(h.headers['idempotency-key'], e.id); assert.equal(e.storeId, demo); assert.equal(e.data.order.number, o.number); assert.deepEqual(e.data.order.total, o.totals.total);
  const codes = (await c.get(`/orders/${o.number}`)).body.deliverables.map((d) => d.value); assert.ok(codes.length);
  const stored = JSON.stringify(await t.q('SELECT data FROM events')), rows = JSON.stringify(await t.q('SELECT * FROM webhook_endpoints')), audit = JSON.stringify(await t.q('SELECT * FROM audit_log'));
  for (const bad of [...codes, c.phone.slice(1), 'Test Buyer', 'private note', w.secret]) for (const [name, s] of Object.entries({ stored, body: hits.map((x) => x.body).join(), rows, ...(bad === w.secret ? { audit } : {}), logs: logs.join() })) assert.ok(!s.includes(bad), `${bad} in ${name}`);
  assert.doesNotMatch(stored, /"(phone|email|name|address|code|token|secret|note|reason)"/);
  for (const p of ['/webhooks', `/webhooks/${w.id}`]) assert.ok(!(await m.get(S + p)).text.includes('whsec_'));
});
test('rotation: both secrets sign for a day, or only the new one', async () => {
  const w = await endpoint(), r = (await m.post(`${S}/webhooks/${w.id}/rotate-secret`)).body; assert.notEqual(r.secret, w.secret); assert.ok(r.previousSecretUntil);
  const signers = () => { const h = hits.at(-1), ts = /^t=(\d+)/.exec(h.headers['x-fs-signature'])[1]; return [w.secret, r.secret].map((s) => h.headers['x-fs-signature'].includes(crypto.createHmac('sha256', s).update(`${ts}.${h.body}`).digest('hex'))); };
  await fact(); await run(); assert.deepEqual(signers(), [true, true]);
  time.offset = 25 * 3600e3; await fact(); await run(); assert.deepEqual(signers(), [false, true]); time.offset = 0;
  const n = (await m.post(`${S}/webhooks/${w.id}/rotate-secret`, { expireOldNow: true })).body; await fact(); await run(); assert.deepEqual(signers(), [false, false]); assert.equal(n.previousSecretUntil, null);
});
test('retry times with a fake clock; Retry-After within its cap; permanent errors stop at once', async () => {
  const w = await endpoint(); answer = () => ({ status: 503 }); await fact(); await run(); let d = await rowOf(w);
  assert.deepEqual([d.status, d.attempts, d.last_error, d.last_status], ['retrying', 1, 'http_503', 503]);
  for (const wait of [30, 60, 120]) {
    d = await rowOf(w); assert.ok(Math.abs(d.next_attempt_at - d.updated_at - wait * 1000) < 5, `${wait}s`); const n = hits.length;
    time.offset = d.next_attempt_at - Date.now() - 2000; await run(); assert.equal(hits.length, n, 'not early'); time.offset += 2500; await run(); assert.equal(hits.length, n + 1);
  }
  assert.equal(new Set(hits.map((h) => h.headers['idempotency-key'])).size, 1, 'the id never changes');
  answer = () => ({ status: 429, headers: { 'retry-after': '900' } }); time.offset += 86400e3; await run(); d = await rowOf(w); assert.ok(Math.abs(d.next_attempt_at - d.updated_at - 900e3) < 5);
  answer = () => ({ status: 429, headers: { 'retry-after': '999999' } }); time.offset += 86400e3; await run(); d = await rowOf(w); assert.ok(Math.abs(d.next_attempt_at - d.updated_at - RETRY.retryAfterCap) < 5);
  for (const [a, reason] of [[{ status: 404 }, 'http_404'], [{ status: 302, headers: { location: 'http://169.254.169.254/' } }, 'redirect_refused']]) { answer = () => a; hits.length = 0; await t.q('UPDATE webhook_endpoints SET consecutive_failures = 0, failing_since = NULL WHERE id = $1', [w.id]); await fact(); await run(); time.offset += 86400e3; await run(); d = (await t.q('SELECT * FROM deliveries WHERE endpoint_id = $1 AND last_error = $2', [w.id, reason]))[0]; assert.equal(d?.status, 'dead', reason); }
  time.offset = 0; const calm = () => t.q('UPDATE webhook_endpoints SET consecutive_failures = 0, failing_since = NULL WHERE id = $1', [w.id]);   // otherwise it is paused by now, rightly
  for (const s of [408, 425, 500]) { await calm(); answer = () => ({ status: s }); await fact(); await run(); assert.equal((await t.q('SELECT status FROM deliveries WHERE endpoint_id = $1 AND last_error = $2 ORDER BY updated_at DESC LIMIT 1', [w.id, `http_${s}`]))[0].status, 'retrying', String(s)); }
  assert.ok(!JSON.stringify(await t.q('SELECT * FROM deliveries')).includes('their-private-answer') && !logs.join().includes('their-private-answer'));
  const waits = Array.from({ length: 500 }, () => backoff(5, { base: 1000, cap: 10000 })); assert.ok(Math.min(...waits) < 3000 && Math.max(...waits) > 7000 && Math.max(...waits) <= 10000, 'full jitter');
});
test('dead letter after the last attempt, then redrive', async () => {
  const w = await endpoint(); answer = () => ({ status: 500 }); await fact(); await run();
  for (let i = 1; i < RETRY.maxAttempts; i++) { await t.q('UPDATE webhook_endpoints SET consecutive_failures = 0, failing_since = NULL WHERE id = $1', [w.id]); time.offset += 7 * 3600e3; await run(); }
  let d = await rowOf(w); assert.deepEqual([d.status, d.attempts, hits.length], ['dead', RETRY.maxAttempts, RETRY.maxAttempts]);
  time.offset += 30 * 86400e3; await run(); assert.equal(hits.length, RETRY.maxAttempts, 'dead stays dead');
  const list = (await m.get(`${S}/deliveries?status=dead&endpointId=${w.id}`)).body; assert.equal(list.total, 1); assert.deepEqual([list.items[0].canRedrive, list.items[0].lastError, list.items[0].event.type], [true, 'http_500', 'theme.published']);
  answer = () => ({ status: 200 }); const r = await m.post(`${S}/deliveries/${d.id}/redrive`); assert.deepEqual([r.status, r.body.status, r.body.redrives, r.body.attempts], [200, 'pending', 1, 0]);
  await run(); assert.equal((await rowOf(w)).status, 'succeeded'); assert.equal(hits.at(-1).headers['idempotency-key'], hits[0].headers['idempotency-key']);
  assert.equal((await m.post(`${S}/deliveries/${d.id}/redrive`)).code, 'NOT_DEAD');
  answer = () => ({ status: 400 }); await fact(); await fact(); await run(); answer = () => ({ status: 200 }); assert.equal((await m.post(`${S}/deliveries/redrive`, { endpointId: w.id })).body.redriven, 2); await run();
  assert.equal((await m.get(`${S}/deliveries?status=succeeded&endpointId=${w.id}`)).body.total, 3);
  assert.ok((await t.q("SELECT count(*)::int AS n FROM audit_log WHERE action LIKE 'delivery.redrive%'"))[0].n >= 2);
});
test('crash recovery: the lease runs out, another worker takes over, the late one changes nothing', async () => {
  const w = await endpoint(); await fact(); let release; const gate = new Promise((ok) => { release = ok; }); let n = 0;
  answer = async () => { if (n++ === 0) { await gate; return { status: 500 }; } return { status: 200 }; };
  const first = run(); while (!n) await new Promise((ok) => { setTimeout(ok, 10); });
  assert.equal((await rowOf(w)).status, 'running'); await run(); assert.equal(n, 1, 'leased: nobody else touches it');
  time.offset = RETRY.leaseMs + 1000; await run(); let d = await rowOf(w); assert.deepEqual([n, d.status, d.attempts], [2, 'succeeded', 2]);
  release(); await first; d = await rowOf(w); assert.deepEqual([d.status, d.last_error], ['succeeded', null], 'the late answer is ignored'); assert.match(logs.join(), /lease was taken over/);
  // A delivery that takes its worker down every time ends in the dead-letter list too.
  await t.q("UPDATE deliveries SET status = 'running', attempts = $2, lease_token = gen_random_uuid(), lease_until = now() WHERE id = $1", [d.id, RETRY.maxAttempts]); await run(); d = await rowOf(w); assert.deepEqual([d.status, d.last_error, n], ['dead', 'worker_lost', 2]);
});
test('concurrent workers never claim the same row', async () => {
  const w = await endpoint(); for (let i = 0; i < 25; i++) await fact();
  await Promise.all([1, 2, 3, 4].map(() => t.jobs.runOnce(['event_route']))); assert.equal((await t.q('SELECT count(*)::int AS n FROM deliveries WHERE endpoint_id = $1', [w.id]))[0].n, 25);
  await Promise.all([1, 2, 3, 4].map(() => t.jobs.runOnce(['delivery']))); assert.equal(hits.length, 25); assert.equal(new Set(hits.map((h) => h.headers['x-fs-delivery'])).size, 25);
  const [d] = await t.q("UPDATE deliveries SET status = 'pending', next_attempt_at = now() WHERE id = (SELECT id FROM deliveries WHERE endpoint_id = $1 LIMIT 1) RETURNING id", [w.id]);
  assert.equal((await Promise.all(Array.from({ length: 8 }, () => t.sv.automation.deliver(demo, d.id)))).filter(Boolean).length, 1); assert.equal(hits.length, 26);
});
test('an endpoint that keeps failing is paused, keeps its deliveries, and resumes', async () => {
  const w = await endpoint(); answer = () => ({ status: 500 }); for (let i = 0; i < RETRY.pauseAfter + 2; i++) await fact(); await run();
  assert.equal((await m.get(`${S}/webhooks/${w.id}`)).body.status, 'active', 'many failures in one short outage are not enough');
  time.offset = 2 * 3600e3; await run(); const p = (await m.get(`${S}/webhooks/${w.id}`)).body; assert.equal(p.status, 'paused'); assert.ok(p.pausedAt); assert.equal((await t.q("SELECT count(*)::int AS n FROM audit_log WHERE action = 'webhook.auto_paused' AND entity_id = $1", [w.id]))[0].n, 1);
  const n = hits.length; time.offset += 86400e3; await fact(); await run(); assert.equal(hits.length, n, 'nothing is sent while paused');
  answer = () => ({ status: 200 }); const r = (await m.patch(`${S}/webhooks/${w.id}`, { status: 'active' })).body; assert.deepEqual([r.status, r.consecutiveFailures, r.pausedAt], ['active', 0, null]); await run();
  assert.equal((await t.q("SELECT count(*)::int AS n FROM deliveries WHERE endpoint_id = $1 AND status = 'succeeded'", [w.id]))[0].n, RETRY.pauseAfter + 3);
});
test('disable, delete, limits and validation', async () => {
  const w = await endpoint(); answer = () => ({ status: 500 }); await fact(); await run(); assert.equal((await m.patch(`${S}/webhooks/${w.id}`, { status: 'disabled' })).body.status, 'disabled');
  const d = await rowOf(w); assert.deepEqual([d.status, d.last_error], ['dead', 'endpoint_disabled']); assert.equal((await m.post(`${S}/deliveries/${d.id}/redrive`)).code, 'ENDPOINT_NOT_ACTIVE'); await fact(); await run(); assert.equal((await rowOf(w)).id, d.id, 'no new deliveries');
  assert.equal((await m.del(`${S}/webhooks/${w.id}`)).status, 204); assert.equal((await m.get(`${S}/webhooks/${w.id}`)).status, 404); assert.deepEqual((await t.q('SELECT secret_enc, previous_secret_enc FROM webhook_endpoints WHERE id = $1', [w.id]))[0], { secret_enc: null, previous_secret_enc: null });
  assert.equal((await m.get(`${S}/deliveries/${d.id}`)).body.endpoint.status, 'deleted');
  for (const b of [{}, { url: hook }, { url: hook, events: [] }, { url: hook, events: ['nope'] }, { url: 'ftp://a.example.com', events: ['*'] }, { url: 'http://example.com/', events: ['*'] }, { url: 'https://10.0.0.1/', events: ['*'] }]) assert.equal((await m.post(`${S}/webhooks`, b)).status, 400, JSON.stringify(b));
  await t.q('UPDATE webhook_endpoints SET deleted_at = now()'); const made = await Promise.all(Array.from({ length: 12 }, () => m.post(`${S}/webhooks`, { url: hook, events: ['*'] }))); assert.equal(made.filter((r) => r.status === 201).length, 10); assert.equal(made.find((r) => r.status !== 201).code, 'TOO_MANY_WEBHOOKS'); await t.q('UPDATE webhook_endpoints SET deleted_at = now()');
});
test('tenants and roles: nothing crosses a store', async () => {
  const w = await endpoint(['*']); await fact('theme.published', atlas); await run(); assert.equal(hits.length, 0, 'an atlas event never reaches a demo endpoint');
  await fact(); await run(); const d = await rowOf(w), a = await t.admin().signIn('merchant@atlas.test'), A = `/stores/${atlas}`;
  for (const p of ['webhooks', 'deliveries', 'notifications']) assert.equal((await a.get(`${S}/${p}`)).status, 404);
  assert.equal((await a.get(`${A}/webhooks/${w.id}`)).status, 404); assert.equal((await a.patch(`${A}/webhooks/${w.id}`, { status: 'disabled' })).status, 404); assert.equal((await a.del(`${A}/webhooks/${w.id}`)).status, 404); assert.equal((await a.post(`${A}/webhooks/${w.id}/rotate-secret`)).status, 404);
  assert.equal((await a.get(`${A}/deliveries/${d.id}`)).status, 404); assert.equal((await a.post(`${A}/deliveries/${d.id}/redrive`)).status, 404); assert.equal((await a.get(`${A}/deliveries?endpointId=${w.id}`)).body.total, 0);
  for (const email of ['designer@demo.test', 'support@demo.test']) { const x = await t.admin().signIn(email); for (const p of ['webhooks', 'deliveries', 'notifications']) assert.equal((await x.get(`${S}/${p}`)).status, 403, `${email} ${p}`); }
  await assert.rejects(t.as(atlas, 'INSERT INTO events (store_id, type, dedupe, data) VALUES ($1,$2,$3,$4)', [demo, 'order.paid', 'x', {}]), { code: '42501' });
  await assert.rejects(t.as(atlas, 'INSERT INTO deliveries (store_id, event_id, channel, endpoint_id, next_attempt_at) VALUES ($1,$2,$3,$4,now())', [atlas, d.event_id, 'webhook', w.id]), { code: '23503' });
  await assert.rejects(t.as(demo, "UPDATE events SET data = '{}'"), { code: '42501' }, 'events are immutable'); await assert.rejects(t.as(demo, 'DELETE FROM events'), { code: '42501' });
});
test('SMS notifications: off by default, sent to the right person, retried, no duplicates in the table', async () => {
  const c = await t.shop().login(); await buy(t, c, P['gift-card']); await run(); const own = () => sent.filter((x) => x.id); assert.equal(own().length, 0);
  assert.equal((await m.patch(`${S}/notifications`, { merchantEvents: ['order.created'] })).status, 400, 'a number is needed'); assert.equal((await m.patch(`${S}/notifications`, { customerEvents: ['theme.published'] })).status, 400);
  const s = await m.patch(`${S}/notifications`, { customerEvents: ['order.paid'], merchantEvents: ['order.created'], merchantPhone: '0500000077' }); assert.equal(s.status, 200, s.text); assert.equal(s.body.merchantPhone, '+966500000077');
  const { order: o } = await buy(t, c, P['gift-card']); await run(); assert.equal(own().length, 2); const to = Object.fromEntries(own().map((x) => [x.to, x.text])); assert.match(to['+966500000077'], new RegExp(`${o.number}$`)); assert.ok(to[`+966${c.phone.slice(1)}`].includes(o.number));
  sms.fail = new Error('gateway said: secret-from-gateway'); const p = (await (async () => { await c.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 }); return (await order(c, { physical: false })).body; })()); assert.ok(p.number); await run();
  const [d] = await t.q("SELECT * FROM deliveries WHERE channel = 'merchant_sms' ORDER BY created_at DESC LIMIT 1"); assert.deepEqual([d.status, d.last_error], ['retrying', 'sms_failed']); assert.ok(!logs.join().includes('secret-from-gateway'));
  sms.fail = Object.assign(new Error('x'), { status: 400 }); time.offset = 3600e3; await run(); assert.equal((await t.q('SELECT status FROM deliveries WHERE id = $1', [d.id]))[0].status, 'dead');
  assert.ok(!JSON.stringify(await t.q("SELECT before, after FROM audit_log WHERE action = 'notifications.update'")).includes('500000077')); await m.patch(`${S}/notifications`, { customerEvents: [], merchantEvents: [] });
});
test('jobs: a failing row backs off, and a crowd of them starves nobody', async () => {
  const c = await t.shop().login(), make = async () => { await c.post('/cart/items', { productId: P['gift-card'].id, quantity: 1 }); const { number } = (await order(c, { physical: false })).body; return (await t.q("UPDATE orders SET expires_at = now() - interval '1 minute' WHERE number = $1 AND store_id = $2 RETURNING id", [number, demo]))[0].id; };
  const bad = await make(); let tries = 0; const orders = { ...t.sv.orders, expire: (s, id) => { if (id === bad) { tries++; throw new Error('broken row'); } return t.sv.orders.expire(s, id); } };
  const jobs = createJobs({ db: t.sv.db, services: { ...t.sv, orders }, log: createLogger('silent') }), due = async () => (await t.q("SELECT id FROM fs_due_work('order_expiry', 1)")).map((r) => r.id), failure = async () => (await t.q('SELECT * FROM job_failures WHERE id = $1', [bad]))[0];
  await jobs.runOnce(['order_expiry']); await jobs.runOnce(['order_expiry']); assert.equal(tries, 1, 'not on every tick'); assert.ok((await failure()).next_attempt_at > new Date());
  const good = await make(); assert.deepEqual(await due(), [good], 'a waiting row does not use up the batch'); await jobs.runOnce(['order_expiry']); assert.equal((await t.q('SELECT status FROM orders WHERE id = $1', [good]))[0].status, 'cancelled');
  await t.q('UPDATE job_failures SET next_attempt_at = now() WHERE id = $1', [bad]); await jobs.runOnce(['order_expiry']); assert.equal((await failure()).attempts, 2);
  await t.q('UPDATE job_failures SET next_attempt_at = now() WHERE id = $1', [bad]); await t.jobs.runOnce(['order_expiry']); assert.equal((await t.q('SELECT status FROM orders WHERE id = $1', [bad]))[0].status, 'cancelled', 'in the end it is done'); assert.equal(await failure(), undefined);
});
test('cleanup keeps recent history and removes the old', async () => {
  await fact(); const [e] = await t.q("UPDATE events SET occurred_at = now() - interval '91 days' WHERE id = (SELECT id FROM events ORDER BY occurred_at DESC LIMIT 1) RETURNING id"), n = async () => (await t.q('SELECT count(*)::int AS n FROM events'))[0].n, before_ = await n();
  await t.sv.db.call('SELECT fs_cleanup()'); assert.equal(await n(), before_ - 1); assert.equal((await t.q('SELECT 1 FROM events WHERE id = $1', [e.id])).length, 0);
});
