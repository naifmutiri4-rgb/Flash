// Sections are rendered without knowing the shopper, so saved hearts are marked once the page is interactive.
export function initWishlistState(root, { fs, ids = [] }) {
  const saved = new Set(ids.map(String));
  const mark = (node) => {
    if (!node.querySelectorAll) return;
    for (const button of node.querySelectorAll('[data-fs-action="wishlist.toggle"][data-fs-product-id]')) {
      const pressed = saved.has(button.dataset.fsProductId) ? 'true' : 'false';
      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
    }
  };
  mark(root);
  fs.event.on('fs:wishlist:updated', (event) => {
    if (event?.productId == null) return;
    saved[event.saved ? 'add' : 'delete'](String(event.productId));
    mark(root);
  });
}
