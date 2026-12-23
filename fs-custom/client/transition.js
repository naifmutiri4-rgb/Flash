/** From a card to its product page the photo travels instead of being replaced. Browsers without page transitions just load the page. */
export const PHOTO = 'fs-product-photo';

/** The browser may drop a transition at any time (a second click, a hidden tab). The page is fine then, so its three promises must not end as page errors. */
export function settle(transition) {
  for (const step of ['ready', 'finished', 'updateCallbackDone']) transition?.[step]?.catch?.(() => {});
}

export function initPageTransition(root) {
  let photo = null;
  const abort = new AbortController();
  const { signal } = abort;
  root.addEventListener('click', (event) => {
    const link = event.target.closest?.('.fs-product-card a[href]');
    photo = link ? link.closest('.fs-product-card').querySelector('.fs-product-image') : null;
  }, { signal });
  globalThis.addEventListener?.('pageswap', (event) => {
    settle(event.viewTransition);
    const to = event.activation?.entry?.url;
    if (!event.viewTransition || !photo?.isConnected || !to || !/\/p\/[^/]+$/.test(new URL(to).pathname)) return;
    photo.style.viewTransitionName = PHOTO;
    const clear = () => { photo.style.viewTransitionName = ''; };
    event.viewTransition.finished.then(clear, clear);
  }, { signal });
  globalThis.addEventListener?.('pagereveal', (event) => settle(event.viewTransition), { signal });
  // The page may have been revealed before this script ran.
  settle(globalThis.document?.activeViewTransition);
  return () => abort.abort();
}
