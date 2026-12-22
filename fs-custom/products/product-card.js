import { html, heading, hasPriceRange, lowestPrice, money, needsChoice, productUrl, resolveState, savingPercent, sr, view } from '../shared/kit.js';
import { productImage } from './product-image.js';
import { badge } from '../components/badge.js';
import { buttonStyle } from '../components/button-style.js';
import { rating } from '../extensions/rating.js';
import { wishlist } from '../extensions/wishlist.js';

/** Price block shared by cards and the product page. `data-fs-price` is updated from server-provided variant data. */
export function priceBlock(product, ctx, { block = 'fs-product-card', live = false } = {}) {
  const from = !live && hasPriceRange(product);
  const price = from ? lowestPrice(product) : product.price;
  const saving = from ? 0 : savingPercent(price, product.compareAt);
  return html`<p class="${block}__price"${live ? html` data-fs-price-for="${product.id}"` : ''}>
  ${from ? html`<span class="${block}__price-from">${ctx.t('custom.price.from')}</span> ` : ''}
  <span class="${block}__price-now"${live ? html` data-fs-price-now` : ''}>${money(price, ctx)}</span>
  ${product.plan ? html`<span class="${block}__price-unit">${interval(product.plan, ctx)}</span>` : ''}
  ${saving ? html`<span class="${block}__price-was" data-fs-price-was>${sr(ctx.t('custom.price.was'))}<del>${money(product.compareAt, ctx)}</del></span>` : ''}
</p>`;
}

export const interval = (plan, ctx) => ctx.t(`custom.interval.${plan.interval}`, { count: plan.intervalCount ?? 1 });

/** Straight to cart when nothing has to be chosen, otherwise to the product page. */
export function buyButton(product, ctx, { block = true, variant = 'primary', size, label } = {}) {
  if (!product.inStock) return buttonStyle({ label: ctx.t('custom.product.out_of_stock'), disabled: true, variant: 'outline', block, size }, ctx);
  if (needsChoice(product)) {
    return buttonStyle({ label: ctx.t(product.type === 'booking' ? 'custom.product.book' : 'custom.product.choose'), hiddenLabel: product.title, href: `/p/${encodeURIComponent(product.slug)}`, variant, block, size }, ctx);
  }
  const variantId = product.variants?.length === 1 ? product.variants[0].id : null;
  return buttonStyle({
    label: label ?? ctx.t({ subscription: 'custom.product.subscribe', service: 'custom.product.request' }[product.type] ?? 'custom.product.add'), hiddenLabel: product.title, action: 'cart.add', variant, block, size, disabled: Boolean(ctx.preview),
    attributes: { 'data-fs-product-id': product.id, 'data-fs-variant-id': variantId },
  }, ctx);
}

/** productCard({ product, eager?, level?, wished?, showWishlist?, compact? }) */
export function productCard(props = {}, ctx) {
  const { product, eager, level = 3, wished = false, showWishlist = true, compact = false } = props;
  return view({
    block: 'fs-product-card', tag: 'article', mods: [product?.type, compact && 'compact', product && !product.inStock && 'sold-out'],
    state: resolveState(props, !product), props, ctx, skeleton: { variant: 'cards', count: 1 }, empty: { title: ctx.t('custom.product.empty') },
    attributes: { 'data-fs-product-id': product?.id },
    ready: () => {
      const saving = hasPriceRange(product) ? 0 : savingPercent(product.price, product.compareAt);
      return html`<div class="fs-product-card__media">
  ${productImage({ image: product.images?.[0], alt: '', type: product.type, eager, sizes: '(min-width: 1280px) 280px, (min-width: 768px) 33vw, 50vw' }, ctx)}
  <span class="fs-product-card__badges">${product.badge ? badge({ label: product.badge }, ctx) : saving ? badge({ label: ctx.t('custom.price.save', { percent: saving }), tone: 'primary' }, ctx) : ''}</span>
</div>
<div class="fs-product-card__body">
  <p class="fs-product-card__type">${ctx.t(`custom.type.${product.type}`)}</p>
  ${heading(level, 'fs-product-card__title', html`<a class="fs-product-card__link" data-fs-cover href="${productUrl(product, ctx)}">${product.title}</a>`)}
  ${product.rating?.count > 0 ? rating({ ...product.rating, compact: true }, ctx) : ''}
  ${priceBlock(product, ctx)}
</div>
<div class="fs-product-card__actions">${buyButton(product, ctx)}</div>${showWishlist ? wishlist({ mode: 'toggle', productId: product.id, title: product.title, active: wished }, ctx) : ''}`;
    },
  });
}
