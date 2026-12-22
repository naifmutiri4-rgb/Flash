import { html, attrs, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';
import { productCard } from '../products/product-card.js';

/** wishlist({ mode:'toggle', productId, title, active }) heart button, or wishlist({ items: Product[] }) the saved list. */
export function wishlist(props = {}, ctx) {
  if (props.mode === 'toggle') {
    const { productId, title = '', active = false } = props;
    const state = resolveState(props, !productId);
    return html`<button${attrs({
      type: 'button', class: 'fs-wishlist fs-wishlist--toggle', 'data-fs-state': state, 'data-fs-action': 'wishlist.toggle', 'data-fs-product-id': productId,
      'aria-pressed': active ? 'true' : 'false', 'aria-label': ctx.t('custom.wishlist.save', { title }), hidden: state === 'empty', disabled: state === 'loading' || Boolean(ctx.preview), 'aria-busy': state === 'loading' ? 'true' : null,
    })}>${icon({ name: 'heart' }, ctx)}</button>`;
  }
  const items = Array.isArray(props.items) ? props.items : props.items?.items ?? [];
  return view({
    block: 'fs-wishlist', mods: ['list'], state: resolveState(props, items.length === 0), props, ctx, skeleton: { variant: 'cards', count: 4 }, attributes: { 'data-fs-wishlist': 'list' },
    empty: { iconName: 'heart', title: ctx.t('custom.wishlist.empty'), text: ctx.t('custom.wishlist.empty_text'), action: { label: ctx.t('custom.product.browse'), url: ctx.url('/products') } },
    ready: () => html`<ul class="fs-wishlist__list">${items.map((product, i) => html`<li class="fs-wishlist__item">${productCard({ product, wished: true, level: 2, eager: i < 2 || (i < 6 && 'soon') }, ctx)}</li>`)}</ul>`,
  });
}
