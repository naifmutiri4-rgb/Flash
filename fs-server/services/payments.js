import { money } from '../lib/money.js';
import { check, v } from '../lib/validate.js';
import { ApiError, badRequest, conflict, invalid, notFound, unauthorized } from '../lib/errors.js';
import { sha256hex } from '../lib/crypto.js';
import { providers, getProvider } from '../providers/payments/index.js';
import { displayOpts, readStore } from './store.js';
import { lockOrder, markPaid, settleRefund } from './fulfilment.js';
import { cleanConfig, configured, isManual, publicMethod, readManual, refusal } from './manual-payments.js';
import { once } from './idempotency.js';
import { refundEvent } from './events.js';

const MAX_REFUND_ATTEMPTS = 8;

export function createPaymentsService({ db, audit, config, vault, log }) {
  const aad = (storeId, provider) => `payment:${storeId}:${provider}`;
  async function configOf(c, storeId, provider) {
    const { rows: [r] } = await c.query('SELECT * FROM payment_settings WHERE provider = $1', [provider.id]);
    const secrets = r?.secrets_enc ? JSON.parse(vault.decrypt(r.secrets_enc, aad(storeId, provider.id))) : {};
    if (provider.id === 'sandbox') secrets.webhookSecret = vault.hmac('sandbox-webhook', storeId).toString('hex');
    return { enabled: r ? r.enabled : provider.id === 'sandbox', secrets, publicConfig: r?.public_config || {} };
  }
  const orderOf = (r) => ({ id: r.order_id, number: r.number, customer_id: r.customer_id, store_id: r.store_id });
  const ready = (p, cfg) => cfg.enabled && p.secretFields.every((f) => cfg.secrets[f]);
  const out = (p, orderNumber) => ({ id: p.id, status: p.status, redirectUrl: p.status === 'pending' ? p.redirect_url : null, orderNumber, amount: money(p.amount, p.currency) });

  const service = {
    /**
     * Methods a customer can really use now: provider allowed here, enabled by the merchant, and fully configured. Gateways come first.
     * ctx = { o, physicalOnly, destination, all } narrows manual methods to one order; `all` keeps refused ones with their reason.
     */
    async methodsFor(c, store, ctx = null) {
      const list = [];
      for (const p of providers.values()) if (p.available({ config, store }) && ready(p, await configOf(c, store.id, p))) list.push({ id: p.id, label: p.label, kind: 'online' });
      for (const m of await readManual(c)) {
        if (!m.enabled || !configured(m.id, m.config)) continue;
        const reason = refusal(m, ctx);
        if (!reason || ctx.all) list.push({ ...publicMethod(m, ctx?.o ?? displayOpts(store)), ...(reason ? { available: false, reason } : {}) });
      }
      return list.map((m) => ({ available: true, ...m }));
    },
    methods: (storeId) => db.withStore(storeId, async (c) => service.methodsFor(c, await readStore(c, storeId))),
    sandboxSecret: (storeId) => vault.hmac('sandbox-webhook', storeId).toString('hex'),

    create: (storeId, session, key, body) => db.withStore(storeId, async (c) => {
      const { orderNumber } = check({ orderNumber: v.str({ min: 1, max: 40 }) }, body);
      return once(c, storeId, `payment:${session.customerId}`, key, body, async () => {
        const order = await lockOrder(c, 'number', orderNumber);
        if (!order || order.customer_id !== session.customerId) throw notFound('Order not found.');
        if (order.status !== 'pending_payment' || (order.expires_at && new Date(order.expires_at) <= new Date())) throw conflict('ORDER_NOT_PAYABLE', 'This order is not awaiting payment.');
        // Nothing to start: the order page shows how to pay, and the merchant confirms.
        if (isManual(order.payment_method)) return { status: 200, body: { id: null, status: 'pending', kind: 'manual', redirectUrl: null, orderNumber: order.number, amount: money(order.total - order.wallet_applied, order.currency) } };
        const { rows: [open] } = await c.query("SELECT * FROM payments WHERE order_id = $1 AND status = 'pending'", [order.id]);
        if (open) return { status: 200, body: out(open, order.number) };
        const store = await readStore(c, storeId);
        const provider = getProvider(order.payment_method);
        const cfg = provider && await configOf(c, storeId, provider);
        if (!provider || !provider.available({ config, store }) || !ready(provider, cfg)) throw conflict('PAYMENT_METHOD_UNAVAILABLE', 'This payment method is no longer available.');
        const id = crypto.randomUUID();
        const amount = order.total - order.wallet_applied;
        const r = await provider.createPayment({ paymentId: id, orderNumber: order.number, amount: money(amount, order.currency), returnUrl: `/order/${order.number}`, secrets: cfg.secrets, publicConfig: cfg.publicConfig });
        const { rows: [p] } = await c.query('INSERT INTO payments (store_id, id, order_id, provider, provider_ref, amount, currency, redirect_url) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *', [storeId, id, order.id, provider.id, r.providerRef, amount, order.currency, r.redirectUrl]);
        await c.query("UPDATE orders SET payment_status = 'pending' WHERE id = $1", [order.id]);
        return { status: 201, body: out(p, order.number) };
      });
    }),
    get: (storeId, customerId, id) => db.withStore(storeId, async (c) => {
      const { rows: [p] } = await c.query('SELECT p.*, o.number, o.customer_id FROM payments p JOIN orders o ON o.store_id = p.store_id AND o.id = p.order_id WHERE p.id = $1', [id]);
      if (!p || p.customer_id !== customerId) throw notFound('Payment not found.');
      return { ...out(p, p.number), provider: p.provider, providerRef: undefined };
    }),
    /** Data the sandbox page needs to build its webhook. Never exposed through the API. */
    sandboxEvent: (storeId, customerId, id, result) => db.withStore(storeId, async (c) => {
      const { rows: [p] } = await c.query("SELECT p.*, o.number, o.customer_id FROM payments p JOIN orders o ON o.store_id = p.store_id AND o.id = p.order_id WHERE p.id = $1 AND p.provider = 'sandbox'", [id]);
      if (!p || p.customer_id !== customerId) throw notFound('Payment not found.');
      return { orderNumber: p.number, raw: JSON.stringify({ id: `evt_${crypto.randomUUID()}`, type: result === 'paid' ? 'payment.paid' : 'payment.failed', data: { providerRef: p.provider_ref, orderNumber: p.number, amount: p.amount, currency: p.currency } }) };
    }),

    /** Signature, tolerance, dedupe, then amount/currency/order. Answers are uniform for every authentication failure. */
    async handleWebhook(providerId, rawBody, headers, { now = Date.now() } = {}) {
      const provider = getProvider(providerId);
      const ref = provider?.parseRef(rawBody);
      const denied = () => unauthorized('Webhook could not be verified.');
      if (!ref) throw denied();
      const [{ store_id: storeId }] = await db.call('SELECT fs_payment_store($1,$2) AS store_id', [provider.id, ref]);
      if (!storeId) throw denied();
      const result = await db.withStore(storeId, async (c) => {
        const store = await readStore(c, storeId);
        if (!provider.available({ config, store })) throw denied();
        const cfg = await configOf(c, storeId, provider);
        let e;
        try { e = provider.verifyWebhook({ rawBody, headers, secrets: cfg.secrets, now }); } catch { throw denied(); }
        if (typeof e.eventId !== 'string' || !e.eventId || e.eventId.length > 200 || e.providerRef !== ref) throw badRequest('INVALID_EVENT', 'Malformed event.');
        const { rows: [p0] } = await c.query('SELECT id, order_id FROM payments WHERE provider = $1 AND provider_ref = $2', [provider.id, ref]);
        // Order first: the event's foreign key locks the payment row, and concurrent deliveries must queue before that, not after.
        const order = await lockOrder(c, 'id', p0.order_id);
        const ins = await c.query('INSERT INTO payment_events (store_id, provider, event_id, payment_id, type, body_hash) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING', [storeId, provider.id, e.eventId, p0.id, String(e.type).slice(0, 60), sha256hex(rawBody)]);
        if (!ins.rowCount) return { outcome: 'duplicate' };
        const { rows: [p] } = await c.query('SELECT * FROM payments WHERE id = $1 FOR UPDATE', [p0.id]);
        const outcome = await apply(c, storeId, store, order, p, e);
        await c.query('UPDATE payment_events SET outcome = $3 WHERE provider = $1 AND event_id = $2', [provider.id, e.eventId, outcome.outcome]);
        return outcome;
      });
      if (result.refundId) await service.processRefund(storeId, result.refundId).catch((x) => log.error('refund attempt failed', { reason: x.message }));
      if (result.outcome === 'mismatch') { log.error('payment webhook mismatch', { provider: provider.id, store: storeId }); throw new ApiError(422, 'PAYMENT_MISMATCH', 'Amount, currency or order does not match.'); }
      return { received: true, outcome: result.outcome };
    },

    /** Outbox step: the provider call is idempotent by refund id, so a crash between call and commit is safe to repeat. */
    async processRefund(storeId, id) {
      try {
        return await db.withStore(storeId, async (c) => {
          const { rows: [r] } = await c.query("SELECT r.*, p.provider, p.provider_ref AS payment_ref, o.number, o.customer_id FROM refunds r JOIN payments p ON p.store_id = r.store_id AND p.id = r.payment_id JOIN orders o ON o.store_id = r.store_id AND o.id = r.order_id WHERE r.id = $1 AND r.status = 'pending' FOR UPDATE OF r SKIP LOCKED", [id]);
          if (!r) return false;
          const provider = getProvider(r.provider);
          const done = await provider.refund({ refundId: r.id, providerRef: r.payment_ref, amount: money(r.amount, r.currency), secrets: (await configOf(c, storeId, provider)).secrets });
          await c.query("UPDATE refunds SET status = 'succeeded', provider_ref = $2, attempts = attempts + 1, last_error = NULL WHERE id = $1", [r.id, done.providerRef]);
          await refundEvent(c, orderOf(r), r);
          await settleRefund(c, r.order_id);
          return true;
        });
      } catch (e) {
        await db.withStore(storeId, async (c) => {
          const { rows: [r] } = await c.query(`UPDATE refunds SET attempts = attempts + 1, last_error = $2, status = CASE WHEN attempts + 1 >= ${MAX_REFUND_ATTEMPTS} THEN 'failed' ELSE status END,
          next_attempt_at = now() + make_interval(mins => (2 ^ LEAST(attempts, 8))::int) WHERE id = $1 AND status = 'pending' RETURNING *`, [id, String(e.message).slice(0, 300)]);
          if (r?.status === 'failed') {
            await refundEvent(c, (await c.query('SELECT * FROM orders WHERE id = $1', [r.order_id])).rows[0], r, 'failed');
            await settleRefund(c, r.order_id);
          }
        });
        throw e;
      }
    },

    settings: {
      read: (storeId) => db.withStore(storeId, (c) => readSettings(c, storeId)),
      update: (storeId, body, actor) => db.withStore(storeId, async (c) => {
        const manual = Array.isArray(body?.manualMethods) ? body.manualMethods : isManual(body?.id) ? [body] : null;
        if (manual) await saveManual(c, storeId, manual, actor);
        if (manual && !Array.isArray(body.providers)) return readSettings(c, storeId);
        const { providers: list } = check({ providers: v.arr(v.obj({ id: v.str({ max: 40 }), enabled: v.opt(v.bool()), secrets: v.opt(v.record({ maxLen: 500 }), {}), publicConfig: v.opt(v.record({ maxLen: 500 }), {}) }), { max: 20 }) }, Array.isArray(body?.providers) ? body : { providers: [body] });
        for (const x of list) {
          const p = getProvider(x.id);
          if (!p) throw invalid({ provider: `unknown payment provider "${x.id}"` });
          const cur = await configOf(c, storeId, p);
          const secrets = Object.fromEntries(p.secretFields.map((f) => [f, typeof x.secrets[f] === 'string' && x.secrets[f] ? x.secrets[f] : cur.secrets[f]]).filter(([, s]) => s));
          const pub = Object.fromEntries(p.publicFields.map((f) => [f, x.publicConfig[f] ?? cur.publicConfig[f]]).filter(([, s]) => s !== undefined));
          const enabled = x.enabled ?? cur.enabled;
          if (enabled && p.secretFields.some((f) => !secrets[f])) throw invalid({ secrets: 'enter every key before enabling this method' });
          await c.query('INSERT INTO payment_settings (store_id, provider, enabled, public_config, secrets_enc) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (store_id, provider) DO UPDATE SET enabled=EXCLUDED.enabled, public_config=EXCLUDED.public_config, secrets_enc=EXCLUDED.secrets_enc, updated_at=now()',
            [storeId, p.id, enabled, pub, p.secretFields.length ? vault.encrypt(JSON.stringify(secrets), aad(storeId, p.id)) : null]);
          await audit(c, actor, 'payment_settings.update', 'payment_provider', p.id, { enabled: cur.enabled }, { enabled, changedFields: Object.keys(x.secrets).filter((f) => p.secretFields.includes(f)) });
        }
        return readSettings(c, storeId);
      }, { userId: actor.id }),
    },
  };
  async function readSettings(c, storeId) {
    const store = await readStore(c, storeId); const list = [];
    for (const p of providers.values()) {
      const cfg = await configOf(c, storeId, p);
      list.push({ id: p.id, label: p.label, available: p.available({ config, store }), enabled: cfg.enabled, configured: p.secretFields.every((f) => cfg.secrets[f]), publicConfig: cfg.publicConfig,
        secretFields: p.secretFields.map((f) => ({ id: f, set: Boolean(cfg.secrets[f]), masked: cfg.secrets[f] ? '••••••••' : null })), webhookPath: `/webhooks/payments/${p.id}` });
    }
    return { providers: list, manualMethods: (await readManual(c)).map((m) => ({ ...m, configured: configured(m.id, m.config) })) };
  }
  async function saveManual(c, storeId, input, actor) {
    const list = check({ manualMethods: v.arr(v.obj({ id: v.oneOf(['bank_transfer', 'cod']), enabled: v.opt(v.bool()), config: v.opt(v.record({ maxLen: 1000 })) }), { max: 2 }) }, { manualMethods: input }).manualMethods;
    const all = await readManual(c);
    for (const x of list) {
      const cur = all.find((m) => m.id === x.id), config_ = x.config ? cleanConfig(x.id, x.config) : cur.config, enabled = x.enabled ?? cur.enabled;
      if (enabled && !configured(x.id, config_)) throw invalid({ accounts: 'add a bank account before enabling this method' });
      await c.query('INSERT INTO payment_settings (store_id, provider, enabled, public_config) VALUES ($1,$2,$3,$4) ON CONFLICT (store_id, provider) DO UPDATE SET enabled=EXCLUDED.enabled, public_config=EXCLUDED.public_config, updated_at=now()', [storeId, x.id, enabled, config_]);
      // Changing where customers send money is worth seeing in the log; the last digits are enough to recognise it.
      const tail = (s) => (s ? `…${s.slice(-4)}` : '');
      const view = (on, k) => ({ enabled: on, fee: k.fee, expiryHours: k.expiryHours, accounts: k.accounts?.map((a) => `${a.bankName} ${tail(a.iban || a.accountNumber)}`) });
      await audit(c, actor, 'payment_settings.update', 'payment_provider', x.id, view(cur.enabled, cur.config), view(enabled, config_));
    }
  }

  async function apply(c, storeId, store, order, p, e) {
    if (e.amount !== p.amount || e.currency !== p.currency || String(e.orderNumber) !== order.number) return { outcome: 'mismatch' };
    if (e.type === 'payment.failed') {
      if (p.status !== 'pending') return { outcome: 'ignored_out_of_order' };
      await c.query("UPDATE payments SET status = 'failed', updated_at = now() WHERE id = $1", [p.id]);
      if (order.status === 'pending_payment') await c.query("UPDATE orders SET payment_status = 'failed' WHERE id = $1", [order.id]);
      return { outcome: 'failed' };
    }
    if (e.type !== 'payment.paid') return { outcome: 'ignored' };
    if (p.status === 'paid' || p.status === 'refunded') return { outcome: 'already_paid' };
    await c.query("UPDATE payments SET status = 'paid', updated_at = now() WHERE id = $1", [p.id]);   // from pending, or from failed when "paid" arrives after "failed"
    if (await markPaid(c, order, store)) return { outcome: 'paid' };
    // Money arrived for an order that is cancelled or was already paid another way: return it in full, automatically.
    const { rows: [r] } = await c.query("INSERT INTO refunds (store_id, order_id, payment_id, amount, currency, destination, reason) VALUES ($1,$2,$3,$4,$5,'original','late or duplicate payment') RETURNING id", [storeId, order.id, p.id, p.amount, p.currency]);
    await c.query("UPDATE payments SET status = 'refunded', refunded_amount = amount WHERE id = $1", [p.id]);
    await audit(c, null, 'payment.auto_refund', 'order', order.number, { status: order.status }, { amount: p.amount, currency: p.currency });
    return { outcome: 'late_refunded', refundId: r.id };
  }
  return service;
}
