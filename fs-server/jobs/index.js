/** Every instance may run the jobs: work is claimed per row with FOR UPDATE SKIP LOCKED, so nothing is done twice. */
export function createJobs({ db, services, log, intervalMs = 15000 }) {
  const handlers = {
    theme_schedule: (s, id) => services.themes.runSchedule(s, id),
    theme_revert: (s, id) => services.themes.runRevert(s, id),
    order_expiry: (s, id) => services.orders.expire(s, id),
    booking_hold: (s, id) => services.orders.expireHold(s, id),
    subscription: (s, id) => services.subscriptions.refresh(s, id),
    awaiting_stock: (s, id) => services.orders.fulfilWaiting(s, id),
    refund: (s, id) => services.payments.processRefund(s, id),
  };
  async function runOnce(kinds = Object.keys(handlers)) {
    const done = {};
    for (const kind of kinds) {
      let rows = [];
      try { rows = await db.call('SELECT * FROM fs_due_work($1, 200)', [kind]); } catch (e) { log.error('job queue failed', { kind, reason: e.message }); }
      for (const r of rows) {
        try { if (await handlers[kind](r.store_id, r.id)) done[kind] = (done[kind] || 0) + 1; }
        catch (e) { log.error('job failed', { kind, store: r.store_id, id: r.id, reason: e.message }); }   // one bad row never blocks the rest
      }
    }
    return done;
  }
  let timer = null, running = null, ticks = 0;
  const tick = async () => {
    running = (async () => {
      const done = await runOnce();
      if (Object.keys(done).length) log.info('jobs', done);
      if (ticks++ % 240 === 0) await db.call('SELECT fs_cleanup()').catch((e) => log.error('cleanup failed', { reason: e.message }));
    })();
    await running.catch((e) => log.error('jobs tick failed', { reason: e.message }));
    if (timer) timer = setTimeout(tick, intervalMs * (0.8 + Math.random() * 0.4)).unref();
  };
  return {
    runOnce,
    start() { timer = setTimeout(tick, 200).unref(); },
    async stop() { clearTimeout(timer); timer = null; await running?.catch(() => {}); },
  };
}
