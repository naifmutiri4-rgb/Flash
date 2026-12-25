/** Undo/redo over immutable snapshots. Edits with the same `key` within `window` ms collapse into one step. */
export function createHistory(initial, { limit = 100, window = 1200, now = Date.now } = {}) {
  let past = [];
  let present = initial;
  let future = [];
  let last = { key: null, at: 0 };
  return {
    get value() { return present; },
    get canUndo() { return past.length > 0; },
    get canRedo() { return future.length > 0; },
    push(next, key = null) {
      if (next === present) return;
      const merge = key !== null && key === last.key && now() - last.at < window && past.length > 0;
      if (!merge) { past.push(present); if (past.length > limit) past.shift(); }
      present = next; future = []; last = { key, at: now() };
    },
    undo() { if (past.length) { future.push(present); present = past.pop(); last.key = null; } return present; },
    redo() { if (future.length) { past.push(present); present = future.pop(); last.key = null; } return present; },
    reset(value) { past = []; future = []; present = value; last.key = null; }
  };
}
