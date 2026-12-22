/** FS Core performs the request (`wishlist.toggle`); this keeps every heart and the saved list in step with it. */
export function initWishlist(root, { fs }) {
  if (!fs?.event) return undefined;
  const hearts = (productId) => [...root.querySelectorAll('.fs-wishlist--toggle')].filter((b) => b.dataset.fsProductId === String(productId));
  return fs.event.on('fs:wishlist:updated', ({ productId, saved } = {}) => {
    if (productId === undefined || typeof saved !== 'boolean') return;
    for (const heart of hearts(productId)) heart.setAttribute('aria-pressed', String(saved));
    if (saved) return;
    for (const heart of hearts(productId)) {
      const item = heart.closest('[data-fs-wishlist="list"] li');
      if (!item) continue;
      const next = item.nextElementSibling ?? item.previousElementSibling;
      const list = item.parentElement;
      item.remove();
      if (next) next.querySelector('a')?.focus(); // removing the focused heart would drop focus to <body>
      else if (!list.children.length) location.reload(); // the server renders the empty state
    }
  });
}
