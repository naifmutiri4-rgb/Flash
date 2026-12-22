/** From a card to its product page the photo travels instead of being replaced. Browsers without page transitions just load the page. */
export const PHOTO = 'fs-product-photo';

export function initPageTransition(root) {
  let photo = null;
  const abort = new AbortController();
  root.addEventListener('click', (event) => {
    const link = event.target.closest?.('.fs-product-card a[href]');
    photo = link ? link.closest('.fs-product-card').querySelector('.fs-product-image') : null;
  }, { signal: abort.signal });
  globalThis.addEventListener?.('pageswap', (event) => {
    const to = event.activation?.entry?.url;
    if (!event.viewTransition || !photo?.isConnected || !to || !/\/p\/[^/]+$/.test(new URL(to).pathname)) return;
    photo.style.viewTransitionName = PHOTO;
    const clear = () => { photo.style.viewTransitionName = ''; };
    event.viewTransition.finished.then(clear, clear);
  }, { signal: abort.signal });
  return () => abort.abort();
}
