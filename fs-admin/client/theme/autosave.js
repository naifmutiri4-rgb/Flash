/**
 * Debounced, single-flight saver with optimistic revisions.
 * States: saved | dirty | saving | invalid | error | conflict.
 * `save(value, revision)` resolves to the new revision; a 409 (other than RETRY, a lost database race) stops saving until resolved.
 */
export function createAutosave({ save, revision, value, validate = () => true, onState = () => {}, delay = 900, retry = 5000, timers = globalThis }) {
  let state = 'saved';
  let latest = value;
  let stored = value;
  let timer = null;
  let flight = null;
  let dead = false;
  const set = (s, info) => { state = s; if (!dead) onState(s, info); };
  const plan = (ms) => { timers.clearTimeout(timer); timer = timers.setTimeout(() => { run(); }, ms); };
  async function run() {
    timers.clearTimeout(timer);
    if (flight) return flight.then(() => (latest !== stored && state === 'dirty' ? run() : undefined));
    if (state === 'conflict' || latest === stored) return undefined;
    if (!validate(latest)) { set('invalid'); return undefined; }
    const sending = latest;
    set('saving');
    flight = (async () => {
      try {
        revision = await save(sending, revision);
        stored = sending;
        if (latest === stored) set('saved', { fresh: true }); else { set('dirty', { fresh: true }); plan(delay); }
      } catch (e) {
        if (e.status === 409 && e.code !== 'RETRY') { timers.clearTimeout(timer); set('conflict', e); } else {
          set('error', e);
          // Network and server failures retry by themselves; a rejected value waits for the next edit.
          if (!e.status || e.status >= 500 || e.status === 429 || e.status === 409) plan(retry);
        }
      } finally { flight = null; }
    })();
    return flight;
  }
  return {
    get state() { return state; },
    get revision() { return revision; },
    get pending() { return latest !== stored; },
    change(next) {
      latest = next;
      if (state === 'conflict') return;
      if (latest === stored && !flight) { timers.clearTimeout(timer); set('saved'); return; }
      if (!flight) set('dirty');
      plan(delay);
    },
    /** Saves now. Resolves true when everything is stored. */
    async flush() { await run(); if (state === 'dirty') await run(); return state === 'saved'; },
    /** After a conflict: keep mine on top of the server's newer revision, or take theirs. */
    async overwrite(newRevision) { revision = newRevision; set('dirty'); await run(); return state === 'saved'; },
    adopt(next, newRevision) { revision = newRevision; latest = next; stored = next; set('saved', { fresh: true }); },
    stop() { dead = true; timers.clearTimeout(timer); }
  };
}
