import { lazyOn } from '../loading/option.js';

/**
 * With lazy loading on, a picture still on its way shows a quiet tint and a passing light in its own box (loading.css) until it arrives or fails.
 * Without scripts nothing is marked, so a box can never stay "loading".
 */
export function initPicture(img, { ctx } = {}) {
  if (!lazyOn(ctx) || img.complete) return undefined;
  const box = img.parentElement;
  const done = () => {
    box.removeAttribute('data-fs-loading');
    img.removeEventListener('load', done);
    img.removeEventListener('error', done);
  };
  box.setAttribute('data-fs-loading', '');
  img.addEventListener('load', done);
  img.addEventListener('error', done);
  return done;
}
