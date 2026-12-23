import { initCarousel, initSlider } from './slider.js';
import { initGallery } from './gallery.js';
import { initOptions } from './options.js';
import { initFilters } from './filters.js';
import { initReviewForm } from './reviews.js';
import { initCookieNote, initPieceForm } from './pieces.js';
import { initPriceSlider } from './price-slider.js';
import { initSearch } from './search.js';
import { initWishlist } from './wishlist.js';
import { initAnimation } from './animation.js';
import { initPageTransition } from './transition.js';

const BEHAVIOURS = [
  ['[data-fs-slider]', initSlider], ['[data-fs-carousel]', initCarousel], ['[data-fs-gallery]', initGallery], ['[data-fs-options][data-fs-variants]', initOptions],
  ['[data-fs-filters]', initFilters], ['[data-fs-price-slider]', initPriceSlider], ['[data-fs-review-form]', initReviewForm], ['[data-fs-search="suggest"]', initSearch], ['[data-fs-animate="idle"]', initAnimation],
  ['form[data-fs-piece]', initPieceForm],
  ['[data-fs-cookie-note]', initCookieNote],
];

/**
 * Starts custom behaviours in `root` and in anything added later. Returns { refresh, destroy }.
 * One failing component is reported as `fs:error` and never stops the others.
 */
export function initCustom({ fs, root, ctx }) {
  const live = new Map();
  const report = (error, where) => { try { fs?.event?.emit?.('fs:error', { source: `fs-custom:${where}`, error }); } catch { /* reporting must not throw */ } };
  const start = (node) => {
    if (!node.querySelectorAll) return;
    for (const [selector, init] of BEHAVIOURS) {
      const found = [...(node.matches?.(selector) ? [node] : []), ...node.querySelectorAll(selector)];
      for (const el of found) {
        if (live.has(el)) continue;
        try { live.set(el, init(el, { fs, ctx, root }) ?? (() => {})); } catch (error) { live.set(el, () => {}); report(error, selector); }
      }
    }
  };
  const sweep = () => { for (const [el, stop] of live) if (!root.contains(el)) { try { stop(); } catch (error) { report(error, 'destroy'); } live.delete(el); } };
  start(root);
  let stopWishlist;
  try { stopWishlist = initWishlist(root, { fs, ctx }); } catch (error) { report(error, 'wishlist'); }
  const stopTransition = initPageTransition(root);
  const observer = new MutationObserver((records) => {
    let removed = false;
    for (const r of records) { r.addedNodes.forEach(start); removed ||= r.removedNodes.length > 0; }
    if (removed) sweep();
  });
  observer.observe(root, { childList: true, subtree: true });
  return {
    refresh: () => { start(root); sweep(); },
    destroy: () => { observer.disconnect(); stopTransition(); stopWishlist?.(); for (const stop of live.values()) stop(); live.clear(); },
  };
}
