import { createScroller, prefersReducedMotion } from './scroller.js';

export function initCarousel(root) { return createScroller(root, { page: true })?.destroy; }

export function initSlider(root) {
  const currentLabel = root.querySelector('[data-fs-current]');
  const announcer = root.querySelector('[data-fs-announce]');
  let playing = false;
  const scroller = createScroller(root, {
    onChange(index) {
      if (currentLabel) currentLabel.textContent = String(index + 1);
      // Automatic changes are not announced: they would interrupt a screen reader every few seconds.
      if (announcer && !playing) announcer.textContent = announcer.dataset.fsTemplate.replace('%n%', String(index + 1));
    },
  });
  if (!scroller) return undefined;
  const seconds = Number(root.dataset.fsAutoplay);
  const button = root.querySelector('[data-fs-pause]');
  if (!seconds || !button) return scroller.destroy;

  let wanted = !prefersReducedMotion();
  let blocked = false;
  let visible = false;
  let timer;
  const update = () => {
    clearInterval(timer);
    playing = wanted && !blocked && visible && !document.hidden;
    if (playing) timer = setInterval(() => scroller.goTo(scroller.current + 1), Math.max(4, seconds) * 1000);
    root.dataset.fsPlaying = String(wanted);
    button.setAttribute('aria-label', wanted ? button.dataset.fsLabelPause : button.dataset.fsLabelPlay);
  };
  const block = (value) => () => { blocked = value; update(); };
  scroller.on(button, 'click', (event) => { event.stopPropagation(); wanted = !wanted; blocked = false; update(); });
  scroller.on(root, 'pointerenter', block(true));
  scroller.on(root, 'pointerleave', block(false));
  scroller.on(root, 'focusin', block(true));
  scroller.on(root, 'focusout', (event) => { if (!root.contains(event.relatedTarget)) block(false)(); });
  scroller.on(scroller.viewport, 'pointerdown', () => { wanted = false; update(); });
  scroller.on(document, 'visibilitychange', update);
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  scroller.on(media, 'change', () => { if (media.matches) { wanted = false; update(); } });
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, { threshold: 0.4 });
  observer.observe(root);
  update();
  return () => { clearInterval(timer); observer.disconnect(); scroller.destroy(); };
}
