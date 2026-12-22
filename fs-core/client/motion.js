// Motion shared by the storefront behaviours. Values match the motion tokens in fs-tokens/core.css.
export const ARRIVE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** A value just changed: show it once, where it stands. */
export function confirmChange(element) {
  const from = reduced() ? { opacity: 0.4 } : { opacity: 0.4, transform: 'translateY(6px)' };
  element?.animate?.([from, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
}

/**
 * Drag a sheet (axis "y", down) or a drawer (axis "x", towards its own edge) to close it.
 * The panel follows the finger 1:1; on release, position and speed decide. The close button does the same job.
 */
export function dragToClose(panel, { handle = panel, axis = 'y', enabled = () => true, onClose }) {
  const vertical = axis === 'y';
  const shift = (d) => { panel.style.transform = d ? (vertical ? `translateY(${d}px)` : `translateX(${d}px)`) : ''; };
  const at = (event) => (vertical ? event.clientY : event.clientX);
  let drag = null;

  const settle = (to, done) => {
    const from = panel.style.transform || 'none';
    shift(to);
    const run = reduced() ? null : panel.animate?.([{ transform: from }, { transform: panel.style.transform || 'none' }], { duration: to ? 160 : 320, easing: to ? 'cubic-bezier(0.2, 0, 0, 1)' : ARRIVE });
    if (run) run.finished.then(done, () => {}); else done?.();
  };
  function down(event) {
    if (!enabled() || !event.isPrimary || event.button !== 0 || event.pointerType === 'mouse' || event.target.closest('button, a, input, select, textarea') && handle !== panel) return;
    const now = getComputedStyle(panel).transform;
    const held = now && now !== 'none' ? new DOMMatrixReadOnly(now)[vertical ? 'm42' : 'm41'] : 0; // taken over mid-animation
    const sign = vertical || getComputedStyle(panel).direction === 'rtl' ? 1 : -1;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: at(event), held, sign, active: false, d: held, samples: [] };
  }
  function move(event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.active) {
      const dx = Math.abs(event.clientX - drag.x);
      const dy = Math.abs(event.clientY - drag.y);
      if (Math.max(dx, dy) < 8) return;
      if (vertical ? dx > dy : dy > dx) { drag = null; return; }
      drag.active = true;
      drag.start = at(event); // no jump when the threshold is crossed
      panel.getAnimations?.().forEach((a) => a.cancel());
      handle.setPointerCapture?.(event.pointerId);
    }
    const raw = drag.held + at(event) - drag.start;
    drag.d = raw * drag.sign > 0 ? raw : raw * 0.15; // past the open position it resists
    drag.samples.push([event.timeStamp, at(event)]);
    drag.samples = drag.samples.filter(([time]) => event.timeStamp - time < 100);
    shift(drag.d);
  }
  function end(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { active, d, sign, samples } = drag;
    drag = null;
    if (!active) return;
    const size = vertical ? panel.offsetHeight : panel.offsetWidth;
    const [first, last] = [samples[0], samples.at(-1)];
    const paused = !last || event.timeStamp - last[0] > 80;
    const speed = paused || last[0] === first[0] ? 0 : ((last[1] - first[1]) / (last[0] - first[0])) * sign; // px per ms
    const close = event.type === 'pointerup' && d * sign + speed * 180 > size * 0.4;
    if (!close) { settle(0); return; }
    settle(size * sign, () => { onClose(); setTimeout(() => shift(0), 200); }); // stays out until the exit has ended
  }
  const abort = new AbortController();
  const on = (target, type, fn) => target.addEventListener(type, fn, { signal: abort.signal });
  on(handle, 'pointerdown', down);
  on(handle, 'pointermove', move);
  on(handle, 'pointerup', end);
  on(handle, 'pointercancel', end);
  return () => abort.abort();
}
