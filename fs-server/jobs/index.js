import { backoff, HOUR, SECOND } from '../lib/retry.js';

/**
 * Every instance may run the jobs: work is claimed per row with FOR UPDATE SKIP LOCKED, so nothing is done twice.
 * Deliveries have their own lane: a slow webhook receiver never holds up expiry, refunds or schedules.
 */
export function createJobs({ db, services, log, intervalMs = 15000 }) {
  const due = (kind) => db.call('SELECT * FROM fs_due_work($1, 200)', [kind]);
  const LANES = [['theme_schedule', 'theme_revert', 'order_expiry', 'booking_hold', 'subscription', 'awaiting_stock', 'refund'], ['event_route', 'delivery']];
  const handlers = {
    theme_schedule: (s, id) => services.themes.runSchedule(s, id),
    theme_revert: (s, id) => services.themes.runRevert(s, id),
    order_expiry: (s, id) => services.orders.expire(s, id),
    booking_hold: (s, id) => services.orders.expireHold(s, id),
    subscription: (s, id) => services.subscriptions.refresh(s, id),
    awaiting_stock: (s, id) => services.orders.fulfilWaiting(s, id),
    refund: (s, id) => services.payments.processRefund(s, id),
    event_route: (s, id) => services.automation.route(s, id),
    delivery: (s, id) => services.automation.deliver(s, id),
  };
  const OWN_RETRY = new Set(['refund', 'delivery']);   // these keep their attempts and next time in their own row
  const PARALLEL = { delivery: 5 };

  /** A row that fails waits longer each time (up to 15 s, 30 s, 1 min ... one hour) instead of failing on every tick. It is never given up: a business step must happen in the end. */
  async function postpone(kind, r) {
    await db.withStore(r.store_id, async (c) => {
      const { rows: [f] } = await c.query('INSERT INTO job_failures (store_id, kind, id, next_attempt_at) VALUES ($1,$2,$3, now()) ON CONFLICT (store_id, kind, id) DO UPDATE SET attempts = job_failures.attempts + 1, updated_at = now() RETURNING attempts', [r.store_id, kind, r.id]);
      await c.query("UPDATE job_failures SET next_attempt_at = now() + $3 * interval '1 millisecond' WHERE kind = $1 AND id = $2", [kind, r.id, backoff(f.attempts, { base: 15 * SECOND, cap: HOUR })]);
    });
  }
  async function runRow(kind, r) {
    try {
      const did = await handlers[kind](r.store_id, r.id);
      if (!OWN_RETRY.has(kind)) await db.withStore(r.store_id, (c) => c.query('DELETE FROM job_failures WHERE kind = $1 AND id = $2', [kind, r.id]));
      return did;
    } catch (e) {   // one bad row never blocks the rest
      log.error('job failed', { kind, store: r.store_id, id: r.id, reason: e.message });
      if (!OWN_RETRY.has(kind)) await postpone(kind, r).catch((x) => log.error('job could not be postponed', { kind, id: r.id, reason: x.message }));
      return false;
    }
  }

  let stopping = false;
  async function runOnce(kinds = LANES.flat()) {
    const done = {};
    for (const kind of kinds) {
      let rows = [];
      try { rows = kind === 'delivery' ? await services.automation.due(200) : await due(kind); } catch (e) { log.error('job queue failed', { kind, reason: e.message }); }
      const worker = async () => { while (rows.length && !stopping) if (await runRow(kind, rows.shift())) done[kind] = (done[kind] || 0) + 1; };
      await Promise.all(Array.from({ length: PARALLEL[kind] ?? 1 }, worker));
    }
    return done;
  }

  const lanes = LANES.map((kinds, i) => {
    let timer = null, running = null, ticks = 0;
    const tick = async () => {
      running = (async () => {
        const done = await runOnce(kinds);
        if (Object.keys(done).length) log.info('jobs', done);
        if (i === 0 && ticks++ % 240 === 0) await db.call('SELECT fs_cleanup()').catch((e) => log.error('cleanup failed', { reason: e.message }));
      })();
      await running.catch((e) => log.error('jobs tick failed', { reason: e.message }));
      if (timer) timer = setTimeout(tick, intervalMs * (0.8 + Math.random() * 0.4)).unref();
    };
    return {
      start() { timer = setTimeout(tick, 200).unref(); },
      async stop() { clearTimeout(timer); timer = null; await running?.catch(() => {}); },
    };
  });
  return {
    runOnce,
    start() { stopping = false; for (const l of lanes) l.start(); },
    /** Rows in progress are finished, the rest of the batch is left for the next start or another instance. */
    async stop() { stopping = true; await Promise.all(lanes.map((l) => l.stop())); },
  };
}
