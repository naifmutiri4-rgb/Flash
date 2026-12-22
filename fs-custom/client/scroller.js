/** Scroll-snap behaviour shared by slider, gallery and carousel. Direction-agnostic: works from measured rectangles. */
export const prefersReducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function createScroller(root, { page = false, onChange } = {}) {
  const viewport = root.querySelector('[data-fs-viewport]');
  const slides = [...root.querySelectorAll('[data-fs-slide]')];
  const controls = root.querySelector('[data-fs-controls]');
  if (!viewport || slides.length < 2) return null;
  const abort = new AbortController();
  const on = (target, type, fn, options) => target.addEventListener(type, fn, { signal: abort.signal, ...options });
  const rtl = () => getComputedStyle(viewport).direction === 'rtl';
  const offset = (el) => {
    const a = el.getBoundingClientRect();
    const b = viewport.getBoundingClientRect();
    return rtl() ? a.right - b.right : a.left - b.left;
  };
  const nearest = () => slides.reduce((best, s, i) => (Math.abs(offset(s)) < Math.abs(offset(slides[best])) ? i : best), 0);
  let current = 0;

  // scrollBy on the viewport only: scrollIntoView could move the page under the reader.
  const goTo = (index, { smooth = true } = {}) => {
    const i = (index + slides.length) % slides.length;
    viewport.scrollBy({ left: offset(slides[i]), behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'instant' });
    return i;
  };
  const step = (delta) => {
    if (!page) return goTo(current + delta);
    const sign = (rtl() ? -1 : 1) * delta;
    viewport.scrollBy({ left: sign * viewport.clientWidth * 0.85, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    return current;
  };
  const sync = () => {
    const next = nearest();
    if (page) {
      const max = viewport.scrollWidth - viewport.clientWidth;
      const at = Math.abs(viewport.scrollLeft);
      if (controls) controls.hidden = max <= 4;
      root.querySelector('[data-fs-step="-1"]')?.toggleAttribute('disabled', at <= 4);
      root.querySelector('[data-fs-step="1"]')?.toggleAttribute('disabled', at >= max - 4);
    }
    if (next !== current) { current = next; onChange?.(current); }
  };
  let timer;
  on(viewport, 'scroll', () => { clearTimeout(timer); timer = setTimeout(sync, 90); }, { passive: true });
  on(root, 'click', (event) => {
    const button = event.target.closest('[data-fs-step],[data-fs-goto]');
    if (!button || !root.contains(button)) return;
    if (button.dataset.fsGoto !== undefined) goTo(Number(button.dataset.fsGoto)); else step(Number(button.dataset.fsStep));
  });
  on(viewport, 'keydown', (event) => {
    if (event.target !== viewport) return;
    const forward = rtl() ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl() ? 'ArrowRight' : 'ArrowLeft';
    const run = { [forward]: () => step(1), [back]: () => step(-1), Home: () => goTo(0), End: () => goTo(slides.length - 1) }[event.key];
    if (run) { event.preventDefault(); run(); }
  });
  if (page) { const observer = new ResizeObserver(sync); observer.observe(viewport); abort.signal.addEventListener('abort', () => observer.disconnect()); }
  if (controls) controls.hidden = false;
  sync();
  return { viewport, slides, controls, on, goTo, step, get current() { return current; }, destroy: () => { clearTimeout(timer); abort.abort(); } };
}
