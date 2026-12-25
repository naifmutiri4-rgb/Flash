import { html } from '../shared/html.js';
import { loading, skeleton } from '../shared/loading.js';
import { toElement } from './dom.js';

const WAIT = 250;       // a page that answers sooner needs no loading picture
const GIVE_UP = 15000;  // the address led to a file, or the shopper stopped the load

/** What the next page shows while it is on its way: `shape` (the page drawn in bars) when there is one, else the home page as a skeleton and every other page as a spinner. */
export function pageLoading(isHome, ctx, shape = null) {
  if (shape) return html`<div class="fs-loading__page fs-loading__page--shape" role="status"><span class="fs-app__sr">${ctx.t('core.loading.label')}</span><div aria-hidden="true">${shape}</div></div>`;
  if (!isHome) return html`<div class="fs-loading__page">${loading({ variant: 'spinner' }, ctx)}</div>`;
  return html`<div class="fs-loading__page" role="status"><span class="fs-app__sr">${ctx.t('core.loading.label')}</span>
  <div class="fs-loading__home" aria-hidden="true"><div class="fs-loading__hero"><span class="fs-loading__bar"></span><div class="fs-loading__copy"><span class="fs-loading__bar"></span><span class="fs-loading__line"></span><span class="fs-loading__line"></span></div></div>
  <div class="fs-loading fs-loading--cards">${skeleton('cards', 4)}</div></div>
</div>`;
}

/** The address a click or a GET form leads to in this tab, or null when the page stays. */
export function leavesTo(event, here) {
  if (event.defaultPrevented) return null;
  let target;
  if (event.type === 'submit') {
    const form = event.target;
    if (form.method !== 'get' || (form.target && form.target !== '_self')) return null;
    target = form.action;
  } else {
    const link = event.target.closest?.('a[href]');
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
    if (link.hasAttribute('download') || (link.target && link.target !== '_self')) return null;
    target = link.href;
  }
  const from = new URL(here);
  const to = new URL(target, from);
  if (to.origin !== from.origin || !/^https?:$/.test(to.protocol) || /^\/(api|assets)\//.test(to.pathname)) return null;
  if (event.type !== 'submit' && to.hash && to.pathname + to.search === from.pathname + from.search) return null;
  return to;
}

/** `components.pageSkeleton(path, ctx)` draws the next page in the theme's own shapes; `path` has no language prefix. It is decoration, so its failure only means the plain picture. */
function shapeFor(path, ctx) {
  try { return ctx.components?.pageSkeleton?.(path, ctx) ?? null; } catch { return null; }
}

/** Lays the loading picture over the old page, under the header. Without scripts the browser simply keeps the old page until the new one arrives. */
export function pageLoadingBehaviour({ root, ctx }) {
  if (ctx.preview) return () => {};
  let timer;
  let layer;
  const clear = () => { clearTimeout(timer); layer?.remove(); layer = null; root.removeAttribute('aria-busy'); };
  const onLeave = (event) => {
    const to = leavesTo(event, window.location.href);
    if (!to) return;
    clear();
    const path = (value) => value.replace(/\/+$/, '');
    const home = path(ctx.url('/'));
    timer = setTimeout(() => {
      layer = toElement(pageLoading(path(to.pathname) === home, ctx, shapeFor(path(to.pathname).slice(home.length) || '/', ctx)));
      root.append(layer);
      root.setAttribute('aria-busy', 'true');
      timer = setTimeout(clear, GIVE_UP);
    }, WAIT);
  };
  const onKeydown = (event) => { if (event.key === 'Escape') clear(); }; // Escape stops a load in the browser too
  // On window: every handler of the page has had its say by then.
  window.addEventListener('click', onLeave);
  window.addEventListener('submit', onLeave);
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('pageshow', clear); // back from the page cache
  return () => {
    clear();
    window.removeEventListener('click', onLeave);
    window.removeEventListener('submit', onLeave);
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('pageshow', clear);
  };
}
