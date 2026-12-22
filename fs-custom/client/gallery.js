import { createScroller } from './scroller.js';

export function initGallery(root) {
  const thumbs = [...root.querySelectorAll('[data-fs-goto]')];
  const now = root.querySelector('[data-fs-now]');
  const scroller = createScroller(root, {
    onChange(index) {
      if (now) now.textContent = String(index + 1);
      thumbs.forEach((t, i) => (i === index ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
      thumbs[index]?.parentElement?.scrollTo?.({ left: thumbs[index].offsetLeft - thumbs[index].parentElement.offsetLeft - 48, behavior: 'instant' });
    },
  });
  return scroller?.destroy;
}
