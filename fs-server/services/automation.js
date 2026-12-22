// From events to deliveries: routing, delivery with retries, the dead-letter list, and the merchant's webhooks and notifications.
// Delivery is at least once. A worker can stop between sending and noting it, and nothing can close that gap, so every attempt of one
// event carries the same id (Idempotency-Key) for the receiver to recognise. The order of deliveries is not guaranteed.
import crypto from 'node:crypto';
import { randomToken } from '../lib/crypto.js';
import { conflict, invalid, notFound, unprocessable } from '../lib/errors.js';
import { normalizePhone } from '../lib/phone.js';
import { backoff, checkStatus, DeliveryError, HOUR, retryAfterMs, SECOND } from '../lib/retry.js';
import { check, paging, partial, v } from '../lib/validate.js';
import { EVENTS, EVENT_TYPES } from './events.js';
import { readStore } from './store.js';

export const RETRY = { maxAttempts: 12, base: 30 * SECOND, cap: 6 * HOUR, retryAfterCap: HOUR, leaseMs: 60 * SECOND, pauseAfter: 10, pauseMinAge: HOUR };
const MAX_ENDPOINTS = 10, SECRET_OVERLAP_H = 24;
/** Not the endpoint's fault: these never count towards pausing it. */
const OURS = new Set(['internal_error', 'worker_lost']);
const URL_PROBLEM = { invalid_url: 'invalid URL', https_required: 'must start with https://', port_not_allowed: 'only ports 443 and 8443 can be used', blocked_address: 'this address is not on the public internet' };

/** `t=<unix>,v1=<hex>`: HMAC-SHA256 of "t.body". Two v1 values while a replaced secret is still valid. */
export const signDelivery = (body, secrets, t) => [`t=${t}`, ...secrets.map((s) => `v1=${crypto.createHmac('sha256', s).update(`${t}.${body}`).digest('hex')}`)].join(',');

export function createAutomationService({ db, audit, vault, log, sms, egress, clock, random }) {
  const aad = (storeId, id) => `webhook:${storeId}:${id}`;
  const readSettings = async (c) => (await c.query('SELECT * FROM automation_settings')).rows[0] ?? { customer_events: [], merchant_events: [], merchant_phone: '', low_stock_threshold: 5 };
  const text = (e, who, store) => `${store.name}: ${EVENTS[e.type][who][store.defaultLocale] ?? EVENTS[e.type][who].en}`
    .replace(/\{(\w+)\}/g, (_, k) => String({ n: e.data.order?.number, left: e.data.left, slug: e.data.product?.slug }[k] ?? ''));

  // ------------------------------------------------------------------ handlers
  // targets(c, event) -> endpoint ids, or [null] for "once", or [].  prepare(c, delivery, event) -> what to send, read inside a transaction.
  // send(prepared) runs outside any transaction, so a slow receiver never holds a database connection.
  const smsHandler = (who, recipient) => ({
    targets: async (c, e) => (sms.enabled && (await readSettings(c))[`${who}_events`].includes(e.type) ? [null] : []),
    async prepare(c, d, e) {
      const to = await recipient(c, e);
      if (!to) throw new DeliveryError('recipient_missing', { permanent: true });
      return { to, id: d.id, text: text(e, who, await readStore(c, d.store_id)) };
    },
    async send(m) {
      if (!sms.enabled) throw new DeliveryError('sms_not_configured', { permanent: true });
      let timer; const limit = new Promise((_, no) => { timer = setTimeout(() => no(new DeliveryError('timeout')), 20 * SECOND); });
      try { await Promise.race([sms.send(m), limit]); } catch (e) { if (e instanceof DeliveryError) throw e; if (e.status) checkStatus(e.status); throw new DeliveryError('sms_failed'); } finally { clearTimeout(timer); }
      return {};
    },
  });
  const handlers = {
    webhook: {
      // FOR SHARE: an endpoint being switched off or deleted right now finishes first, so it never gets a delivery nobody will handle.
      targets: async (c, e) => (await c.query("SELECT id FROM webhook_endpoints WHERE deleted_at IS NULL AND status <> 'disabled' AND events && ARRAY[$1, '*'] ORDER BY id FOR SHARE", [e.type])).rows.map((r) => r.id),
      async prepare(c, d, e) {
        const { rows: [w] } = await c.query('SELECT * FROM webhook_endpoints WHERE id = $1 AND deleted_at IS NULL', [d.endpoint_id]);
        if (!w) throw new DeliveryError('endpoint_deleted', { permanent: true });
        const now = clock(), secrets = [w.secret_enc, w.previous_until > now ? w.previous_secret_enc : null].filter(Boolean).map((s) => vault.decrypt(s, aad(d.store_id, w.id)));
        const body = JSON.stringify({ id: e.id, type: e.type, createdAt: e.occurred_at, storeId: d.store_id, data: e.data });
        return { url: w.url, body, headers: { 'content-type': 'application/json', 'user-agent': 'FS-Webhooks/1', 'idempotency-key': e.id, 'x-fs-event': e.type, 'x-fs-delivery': d.id,
          'x-fs-signature': signDelivery(body, secrets, Math.floor(now / 1000)) } };
      },
      async send({ url, body, headers }) { const r = await egress.post(url, { headers, body }); checkStatus(r.status, r.retryAfter); return r; },
    },
    customer_sms: smsHandler('customer', async (c, e) => (await c.query('SELECT phone FROM customers WHERE id = $1', [e.data.order?.customerId ?? e.data.subscription?.customerId ?? null])).rows[0]?.phone),
    merchant_sms: smsHandler('merchant', async (c) => (await readSettings(c)).merchant_phone),
  };
  /** The registry: event type -> the handlers that may act on it. Whether they do is the merchant's choice, asked in targets(). */
  const routes = Object.fromEntries(EVENT_TYPES.map((t) => [t, ['webhook', ...(EVENTS[t].customer ? ['customer_sms'] : []), ...(EVENTS[t].merchant ? ['merchant_sms'] : [])]]));

  // ------------------------------------------------------------------ worker
  const route = (storeId, id) => db.withStore(storeId, async (c) => {
    const { rows: [e] } = await c.query('SELECT * FROM events WHERE id = $1 AND routed_at IS NULL FOR UPDATE SKIP LOCKED', [id]);
    if (!e) return false;
    for (const channel of routes[e.type] ?? []) for (const target of await handlers[channel].targets(c, e)) await c.query('INSERT INTO deliveries (store_id, event_id, channel, endpoint_id, next_attempt_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [storeId, e.id, channel, target, clock()]);
    await c.query('UPDATE events SET routed_at = now() WHERE id = $1', [id]);
    return true;
  });

  /** One conditional UPDATE: of several workers only the first still finds the row due. A lease that ran out makes it due again. */
  const claim = (storeId, id) => db.withStore(storeId, async (c) => {
    const now = clock();
    return (await c.query(`UPDATE deliveries d SET status = 'running', attempts = attempts + 1, lease_token = $2, lease_until = $3, updated_at = $4 WHERE d.id = $1
      AND ((d.status IN ('pending','retrying') AND d.next_attempt_at <= $4) OR (d.status = 'running' AND d.lease_until <= $4))
      AND (d.endpoint_id IS NULL OR EXISTS (SELECT 1 FROM webhook_endpoints w WHERE w.id = d.endpoint_id AND w.status = 'active')) RETURNING *`, [id, crypto.randomUUID(), new Date(+now + RETRY.leaseMs), now])).rows[0];
  });
  async function deliver(storeId, id) {
    const d = await claim(storeId, id);
    if (!d) return false;
    let error = null, answer = {};
    try {
      if (d.attempts > RETRY.maxAttempts) throw new DeliveryError('worker_lost', { permanent: true });
      const handler = handlers[d.channel];
      answer = await handler.send(await db.withStore(storeId, async (c) => handler.prepare(c, d, (await c.query('SELECT * FROM events WHERE id = $1', [d.event_id])).rows[0])));
    } catch (e) {
      error = e instanceof DeliveryError ? e : new DeliveryError('internal_error');
      if (error !== e) log.error('delivery could not be prepared', { store: storeId, id, reason: e.message });
    }
    await finish(storeId, d, error, answer.status ?? error?.status ?? null);
    return !error;
  }
  function next(d, error, now) {
    if (!error) return { status: 'succeeded', at: d.next_attempt_at };
    if (error.permanent || d.attempts >= RETRY.maxAttempts) return { status: 'dead', at: d.next_attempt_at };
    const wait = Math.max(backoff(d.attempts, { ...RETRY, random }), Math.min(retryAfterMs(error.retryAfter, +now) ?? 0, RETRY.retryAfterCap));
    return { status: 'retrying', at: new Date(+now + wait) };
  }
  /** Writes only while the lease is still this worker's, so one that comes back late cannot undo what happened since. Lock order: endpoint, then deliveries. */
  const finish = (storeId, d, error, httpStatus) => db.withStore(storeId, async (c) => {
    const now = clock(), to = next(d, error, now);
    const w = d.endpoint_id && (await c.query('SELECT * FROM webhook_endpoints WHERE id = $1 FOR NO KEY UPDATE', [d.endpoint_id])).rows[0];
    const { rowCount } = await c.query('UPDATE deliveries SET status = $3, next_attempt_at = $4, attempts = LEAST(attempts, $5), last_error = $6, last_status = $7, updated_at = $8, lease_token = NULL, lease_until = NULL WHERE id = $1 AND lease_token = $2',
      [d.id, d.lease_token, to.status, to.at, RETRY.maxAttempts, error?.reason ?? null, httpStatus, now]);
    if (!rowCount) { log.warn('delivery finished after its lease was taken over', { store: storeId, id: d.id }); return; }
    if (error) log.warn('delivery failed', { store: storeId, id: d.id, channel: d.channel, attempt: d.attempts, status: to.status, reason: error.reason });
    if (!w || OURS.has(error?.reason)) return;
    if (!error) { if (w.consecutive_failures) await c.query('UPDATE webhook_endpoints SET consecutive_failures = 0, failing_since = NULL WHERE id = $1', [w.id]); return; }
    const failures = w.consecutive_failures + 1, since = w.failing_since ?? now;
    // Both a count and a duration: a burst of orders during a short outage must not switch anything off.
    const pause = w.status === 'active' && failures >= RETRY.pauseAfter && now - since >= RETRY.pauseMinAge;
    await c.query("UPDATE webhook_endpoints SET consecutive_failures = $2, failing_since = $3, status = CASE WHEN $4 THEN 'paused' ELSE status END, paused_at = CASE WHEN $4 THEN $5 ELSE paused_at END WHERE id = $1", [w.id, failures, since, pause, now]);
    if (pause) await audit(c, null, 'webhook.auto_paused', 'webhook_endpoint', w.id, { status: 'active' }, { status: 'paused', failures, since, lastError: error.reason });
  });

  // ------------------------------------------------------------------ merchant: endpoints
  const endpointOut = (w, extra = {}) => ({ id: w.id, url: w.url, description: w.description, events: w.events, status: w.status, consecutiveFailures: w.consecutive_failures, failingSince: w.failing_since, pausedAt: w.paused_at,
    previousSecretUntil: w.previous_until > clock() ? w.previous_until : null, createdAt: w.created_at, updatedAt: w.updated_at, ...extra });
  const shape = { url: v.str({ min: 1, max: 500 }), description: v.opt(v.str({ max: 200 }), ''), events: v.arr(v.oneOf(['*', ...EVENT_TYPES]), { max: 50 }) };
  async function clean(b) {
    if (b.events) { b.events = [...new Set(b.events)]; if (!b.events.length) throw invalid({ events: 'choose at least one event' }); }
    if (b.url) try { await egress.check(b.url); b.url = new URL(b.url).toString(); } catch (e) { if (!(e instanceof DeliveryError)) throw e; throw invalid({ url: URL_PROBLEM[e.reason] ?? URL_PROBLEM.invalid_url }); }
    return b;
  }
  const own = async (c, id) => { const { rows: [w] } = await c.query('SELECT * FROM webhook_endpoints WHERE id = $1 AND deleted_at IS NULL FOR UPDATE', [id]); if (!w) throw notFound('Webhook not found.'); return w; };
  /** The log keeps the host only: some receivers put a key in the path or query. */
  const view = (w) => ({ host: new URL(w.url).host, events: w.events, status: w.status });
  const newSecret = () => `whsec_${randomToken(32)}`;
  /** Stops what is still open. It stays in the dead-letter list and can be sent again by hand. One being sent right now may still arrive. */
  const bury = (c, id, reason) => c.query("UPDATE deliveries SET status = 'dead', last_error = $2, lease_token = NULL, lease_until = NULL, updated_at = $3 WHERE endpoint_id = $1 AND status IN ('pending','running','retrying')", [id, reason, clock()]);
  const endpoints = {
    list: (storeId) => db.withStore(storeId, async (c) => {
      const { rows } = await c.query(`SELECT w.*, coalesce(n.waiting, 0)::int AS waiting, coalesce(n.dead, 0)::int AS dead FROM webhook_endpoints w LEFT JOIN (SELECT endpoint_id, count(*) FILTER (WHERE status <> 'dead') AS waiting, count(*) FILTER (WHERE status = 'dead') AS dead
        FROM deliveries WHERE endpoint_id IS NOT NULL AND status IN ('pending','running','retrying','dead') GROUP BY endpoint_id) n ON n.endpoint_id = w.id WHERE w.deleted_at IS NULL ORDER BY w.created_at, w.id`);
      return { items: rows.map((w) => endpointOut(w, { waiting: w.waiting, dead: w.dead })), page: 1, pageSize: rows.length, total: rows.length, eventTypes: EVENT_TYPES };
    }),
    get: (storeId, id) => db.withStore(storeId, async (c) => endpointOut(await own(c, id))),
    /** The only answers that contain a secret are this one and rotate(). */
    async create(storeId, body, actor) {
      const b = await clean(check(shape, body)), id = crypto.randomUUID(), secret = newSecret();
      return db.withStore(storeId, async (c) => {
        await c.query('SELECT 1 FROM store_settings FOR UPDATE');   // one at a time, so the limit holds
        if ((await c.query('SELECT count(*) AS n FROM webhook_endpoints WHERE deleted_at IS NULL')).rows[0].n >= MAX_ENDPOINTS) throw unprocessable('TOO_MANY_WEBHOOKS', `A store can have ${MAX_ENDPOINTS} webhooks.`);
        const { rows: [w] } = await c.query('INSERT INTO webhook_endpoints (store_id, id, url, description, events, secret_enc) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [storeId, id, b.url, b.description, b.events, vault.encrypt(secret, aad(storeId, id))]);
        await audit(c, actor, 'webhook.create', 'webhook_endpoint', id, null, view(w));
        return endpointOut(w, { secret });
      }, { userId: actor.id });
    },
    async update(storeId, id, body, actor) {
      const b = await clean(check({ ...partial(shape), status: v.opt(v.oneOf(['active', 'disabled'])) }, body));
      return db.withStore(storeId, async (c) => {
        const w = await own(c, id), status = b.status ?? w.status, resumed = status === 'active' && w.status !== 'active';
        const { rows: [out] } = await c.query(`UPDATE webhook_endpoints SET url = $2, description = $3, events = $4, status = $5, updated_at = now(),
          consecutive_failures = CASE WHEN $6 THEN 0 ELSE consecutive_failures END, failing_since = CASE WHEN $6 THEN NULL ELSE failing_since END, paused_at = CASE WHEN $5 = 'paused' THEN paused_at END WHERE id = $1 RETURNING *`,
        [id, b.url ?? w.url, b.description ?? w.description, b.events ?? w.events, status, resumed]);
        if (status === 'disabled' && w.status !== 'disabled') await bury(c, id, 'endpoint_disabled');
        await audit(c, actor, 'webhook.update', 'webhook_endpoint', id, view(w), view(out));
        return endpointOut(out);
      }, { userId: actor.id });
    },
    /** The old secret keeps signing next to the new one for a day, unless it leaked. */
    rotate(storeId, id, body, actor) {
      const { expireOldNow } = check({ expireOldNow: v.opt(v.bool(), false) }, body), secret = newSecret();
      return db.withStore(storeId, async (c) => {
        await own(c, id);
        const until = expireOldNow ? null : new Date(+clock() + SECRET_OVERLAP_H * HOUR);
        const { rows: [w] } = await c.query('UPDATE webhook_endpoints SET previous_secret_enc = CASE WHEN $3::timestamptz IS NULL THEN NULL ELSE secret_enc END, previous_until = $3, secret_enc = $2, updated_at = now() WHERE id = $1 RETURNING *', [id, vault.encrypt(secret, aad(storeId, id)), until]);
        await audit(c, actor, 'webhook.rotate', 'webhook_endpoint', id, null, { oldValidUntil: until });
        return endpointOut(w, { secret });
      }, { userId: actor.id });
    },
    remove: (storeId, id, actor) => db.withStore(storeId, async (c) => {
      const w = await own(c, id);
      await c.query("UPDATE webhook_endpoints SET deleted_at = now(), status = 'disabled', secret_enc = NULL, previous_secret_enc = NULL, previous_until = NULL WHERE id = $1", [id]);
      await bury(c, id, 'endpoint_deleted');
      await audit(c, actor, 'webhook.delete', 'webhook_endpoint', id, view(w), null);
    }, { userId: actor.id }),
  };

  // ------------------------------------------------------------------ merchant: deliveries
  const LIST = 'FROM deliveries d JOIN events e ON e.store_id = d.store_id AND e.id = d.event_id LEFT JOIN webhook_endpoints w ON w.store_id = d.store_id AND w.id = d.endpoint_id';
  const COLUMNS = 'd.*, e.type, e.occurred_at, e.data, w.url, w.status AS endpoint_status, w.deleted_at';
  const deliveryOut = (d) => ({ id: d.id, event: { id: d.event_id, type: d.type, createdAt: d.occurred_at }, channel: d.channel, endpoint: d.endpoint_id ? { id: d.endpoint_id, url: d.url, status: d.deleted_at ? 'deleted' : d.endpoint_status } : null,
    status: d.status, attempts: d.attempts, maxAttempts: RETRY.maxAttempts, redrives: d.redrives, nextAttemptAt: ['pending', 'retrying'].includes(d.status) ? d.next_attempt_at : null, lastError: d.last_error, lastStatus: d.last_status,
    canRedrive: d.status === 'dead' && (!d.endpoint_id || d.endpoint_status === 'active'), createdAt: d.created_at, updatedAt: d.updated_at });
  const readDelivery = async (c, id) => { const { rows: [d] } = await c.query(`SELECT ${COLUMNS} ${LIST} WHERE d.id = $1`, [id]); if (!d) throw notFound('Delivery not found.'); return d; };
  /** Back to the start with a full set of attempts. The event id stays, so a receiver that did get it the first time can tell. */
  const REDRIVE = "UPDATE deliveries SET status = 'pending', attempts = 0, redrives = redrives + 1, next_attempt_at = $2, updated_at = $2 WHERE status = 'dead'";
  const deliveries = {
    list: (storeId, query = {}) => db.withStore(storeId, async (c) => {
      const { page, pageSize, offset } = paging(query, { size: 50 });
      const where = ['true'], args = [];
      const arg = (x) => { args.push(x); return `$${args.length}`; };
      if (query.status) where.push(`d.status = ANY(${arg(String(query.status).split(','))})`);
      for (const [k, column] of [['type', 'e.type'], ['channel', 'd.channel'], ['endpointId', 'd.endpoint_id::text'], ['eventId', 'd.event_id::text']]) if (query[k]) where.push(`${column} = ${arg(String(query[k]))}`);
      const total = (await c.query(`SELECT count(*) AS n ${LIST} WHERE ${where.join(' AND ')}`, args)).rows[0].n;
      const { rows } = await c.query(`SELECT ${COLUMNS} ${LIST} WHERE ${where.join(' AND ')} ORDER BY d.created_at DESC, d.id LIMIT ${pageSize} OFFSET ${offset}`, args);
      return { items: rows.map(deliveryOut), page, pageSize, total };
    }),
    get: (storeId, id) => db.withStore(storeId, async (c) => { const d = await readDelivery(c, id); return { ...deliveryOut(d), data: d.data }; }),
    redrive: (storeId, id, actor) => db.withStore(storeId, async (c) => {
      const d = await readDelivery(c, id);
      if (d.endpoint_id && d.endpoint_status !== 'active') throw conflict('ENDPOINT_NOT_ACTIVE', 'Switch the webhook on before sending this again.');
      if (!(await c.query(`${REDRIVE} AND id = $1`, [id, clock()])).rowCount) throw conflict('NOT_DEAD', 'Only a delivery that has given up can be sent again.');
      await audit(c, actor, 'delivery.redrive', 'delivery', id, { attempts: d.attempts, lastError: d.last_error }, null);
      return deliveryOut(await readDelivery(c, id));
    }, { userId: actor.id }),
    /** After an outage. Webhooks unless a channel is named: repeating messages to customers should be a decision. */
    redriveAll(storeId, body, actor) {
      const b = check({ endpointId: v.opt(v.nullable(v.uuid()), null), type: v.opt(v.nullable(v.oneOf(EVENT_TYPES)), null), channel: v.opt(v.oneOf(Object.keys(handlers)), 'webhook') }, body);
      return db.withStore(storeId, async (c) => {
        const { rowCount } = await c.query(`${REDRIVE} AND id IN (SELECT d.id ${LIST} WHERE d.status = 'dead' AND d.channel = $1 AND ($3::uuid IS NULL OR d.endpoint_id = $3) AND ($4::text IS NULL OR e.type = $4) AND (d.endpoint_id IS NULL OR w.status = 'active') ORDER BY d.created_at LIMIT 1000)`, [b.channel, clock(), b.endpointId, b.type]);
        if (rowCount) await audit(c, actor, 'delivery.redrive_all', 'delivery', b.endpointId ?? '', null, { ...b, count: rowCount });
        return { redriven: rowCount };
      }, { userId: actor.id });
    },
  };

  // ------------------------------------------------------------------ merchant: SMS notifications
  const typesFor = (who) => EVENT_TYPES.filter((t) => EVENTS[t][who]);
  const settingsOut = (s) => ({ smsAvailable: sms.enabled, customerEvents: s.customer_events, merchantEvents: s.merchant_events, merchantPhone: s.merchant_phone, lowStockThreshold: s.low_stock_threshold, available: { customer: typesFor('customer'), merchant: typesFor('merchant') } });
  const settings = {
    read: (storeId) => db.withStore(storeId, async (c) => settingsOut(await readSettings(c))),
    update: (storeId, body, actor) => db.withStore(storeId, async (c) => {
      const b = check({ customerEvents: v.opt(v.arr(v.oneOf(typesFor('customer')))), merchantEvents: v.opt(v.arr(v.oneOf(typesFor('merchant')))), merchantPhone: v.opt(v.str({ max: 32 })), lowStockThreshold: v.opt(v.int({ min: 0, max: 100000 })) }, body);
      const before = await readSettings(c);
      const phone = b.merchantPhone === undefined ? before.merchant_phone : b.merchantPhone && normalizePhone(b.merchantPhone, (await readStore(c, storeId)).country);
      if (phone === null) throw invalid({ merchantPhone: 'Enter a valid mobile number.' });
      const merchant = [...new Set(b.merchantEvents ?? before.merchant_events)];
      if (merchant.length && !phone) throw invalid({ merchantPhone: 'Enter the number that receives these messages.' });
      const { rows: [s] } = await c.query(`INSERT INTO automation_settings (store_id, customer_events, merchant_events, merchant_phone, low_stock_threshold) VALUES ($1,$2,$3,$4,$5)
        ON CONFLICT (store_id) DO UPDATE SET customer_events = EXCLUDED.customer_events, merchant_events = EXCLUDED.merchant_events, merchant_phone = EXCLUDED.merchant_phone, low_stock_threshold = EXCLUDED.low_stock_threshold, updated_at = now() RETURNING *`,
      [storeId, [...new Set(b.customerEvents ?? before.customer_events)], merchant, phone, b.lowStockThreshold ?? before.low_stock_threshold]);
      const view_ = (x) => ({ customerEvents: x.customer_events, merchantEvents: x.merchant_events, merchantPhone: x.merchant_phone, lowStockThreshold: x.low_stock_threshold });
      await audit(c, actor, 'notifications.update', 'automation_settings', '', view_(before), view_(s));
      return settingsOut(s);
    }, { userId: actor.id }),
  };

  return { routes, route, deliver, due: (limit = 200) => db.call('SELECT * FROM fs_due_deliveries($1, $2)', [clock(), limit]), endpoints, deliveries, settings };
}
