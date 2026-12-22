import { prefersReducedMotion } from './scroller.js';

/** Only elements still below the fold are hidden first, so nothing on screen flashes. */
export function initAnimation(el) {
  if (prefersReducedMotion() || el.getBoundingClientRect().top < innerHeight) { el.dataset.fsAnimate = 'in'; return undefined; }
  el.dataset.fsAnimate = 'wait';
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { el.dataset.fsAnimate = 'in'; observer.disconnect(); }
  }, { rootMargin: '0px 0px -8% 0px' });
  observer.observe(el);
  return () => observer.disconnect();
}
