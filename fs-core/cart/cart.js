import { html, safeUrl } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { slot } from '../shared/slot.js';
import { cartItem } from './cart-item.js';
import { cartSummary } from './cart-summary.js';

/** Full cart. The client re-renders it only from a Cart returned by the server. */
export function cart(props = {}, ctx) {
  const { cart: data } = props;
  const { t } = ctx;
  return view({
    block: 'fs-cart', state: resolveState(props, !data?.items?.length), props, ctx,
    attributes: { 'aria-label': t('core.cart.title'), 'data-fs-view': 'cart' },
    empty: { iconName: 'cart', heading: 1, title: t('core.cart.empty'), text: t('core.cart.empty_text'), action: { url: ctx.url('/products'), label: t('core.cart.browse') } },
    ready: () => html`<div class="fs-cart__main">
      ${slot('cart.before-items', ctx)}
      <div class="fs-cart__head"><h1 class="fs-cart__title">${t('core.cart.title')}</h1><p class="fs-cart__count">${t('core.cart.items', { count: data.itemCount })}</p></div>
      <ul class="fs-cart__items" role="list">${data.items.map((item, i) => html`<li>${cartItem({ item, headingLevel: 2, eager: i < 4 }, ctx)}</li>`)}</ul>
      <a class="fs-cart__continue" href="${safeUrl(ctx.url('/products'))}">${t('core.cart.continue')}</a>
    </div>
    <div class="fs-cart__aside">${cartSummary({ cart: data }, ctx)}${slot('cart.after-summary', ctx)}</div>`,
  });
}
