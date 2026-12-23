import { html, heading, resolveState, savingPercent, view } from '../shared/kit.js';
import { productGallery } from './product-gallery.js';
import { deliveryText, productOptions, initialVariant } from './product-options.js';
import { productDescription } from './product-description.js';
import { priceBlock, isClassic } from './product-card.js';
import { badge } from '../components/badge.js';
import { icon } from '../components/icon.js';
import { buttonStyle } from '../components/button-style.js';
import { rating } from '../extensions/rating.js';
import { wishlist } from '../extensions/wishlist.js';

const DELIVERY = { physical: 'truck', digital: 'download', service: 'headset', booking: 'calendar', subscription: 'refresh' };

/** Details and reviews as two tabs. They are links to the two panels, so they work without a script and a link to the reviews opens the reviews. */
const tabs = ({ product, description, reviews }, ctx) => html`<section class="fs-product-layout__info">
  <nav class="fs-product-layout__tabs" aria-label="${product.title}"><a class="fs-product-layout__tab" href="#fs-details">${ctx.t('custom.product.description')}</a><a class="fs-product-layout__tab" href="#fs-reviews">${ctx.t('custom.reviews.title')}${product.rating?.count > 0 ? html`<bdi class="fs-product-layout__tab-count">${product.rating.count}</bdi>` : ''}</a></nav>
  <div class="fs-product-layout__panel" id="fs-details">${description}</div>
  <div class="fs-product-layout__panel fs-product-layout__panel--reviews">${reviews}</div>
</section>`;

/**
 * productLayout({ product, variantId?, wished?, breadcrumbs?, afterDetails?, level? }) — the whole product page body.
 * Overridable SafeHtml parts: `gallery`, `options`, `purchase`, `description`, `reviews`.
 */
export function productLayout(props = {}, ctx) {
  const { product, wished = false, breadcrumbs, afterDetails, reviews, level = 1 } = props;
  return view({
    block: 'fs-product-layout', tag: 'article', mods: [product?.type], state: resolveState(props, !product), props, ctx, skeleton: { variant: 'cards', count: 2 },
    empty: { title: ctx.t('custom.product.not_found'), action: { label: ctx.t('custom.product.browse'), url: ctx.url('/products') } },
    attributes: { 'data-fs-product-page': product?.id },
    ready: () => {
      const picked = initialVariant(product, props.variantId);
      const shown = picked?.price ? { ...product, price: picked.price } : product;
      const inStock = picked ? picked.inStock : product.inStock;
      const saving = savingPercent(shown.price, product.compareAt);
      const quantity = ['physical', 'digital'].includes(product.type) && ctx.components?.cartQuantity
        ? html`<div class="fs-product-layout__quantity">${ctx.components.cartQuantity({ value: 1, max: product.maxQuantity, label: ctx.t('custom.product.quantity') }, ctx)}</div>` : '';
      const noTimes = product.type === 'booking' && !(product.bookingSlots ?? []).some((s) => s.remaining > 0);
      const description = props.description ?? (product.description ? productDescription({ html: product.description }, ctx) : '');
      const tabbed = Boolean(description && reviews) && !isClassic(ctx);
      return html`${breadcrumbs ?? ''}<div class="fs-product-layout__main">
  <div class="fs-product-layout__media">${props.gallery ?? productGallery({ images: product.images, type: product.type, title: product.title }, ctx)}</div>
  <div class="fs-product-layout__side"><div class="fs-product-layout__details">
    <p class="fs-product-layout__type">${ctx.t(`custom.type.${product.type}`)}${product.badge ? badge({ label: product.badge }, ctx) : ''}</p>
    ${heading(level, 'fs-product-layout__title', product.title)}
    ${product.rating?.count > 0 ? html`<a class="fs-product-layout__rating" href="#fs-reviews">${rating({ ...product.rating }, ctx)}</a>` : ''}
    <div class="fs-product-layout__price-row">${priceBlock(shown, ctx, { block: 'fs-product-layout', live: true })}${saving ? html`<span data-fs-price-saving>${badge({ label: ctx.t('custom.price.save', { percent: saving }) }, ctx)}</span>` : ''}</div>
    ${product.plan?.features?.length ? html`<ul class="fs-product-layout__features">${product.plan.features.map((f) => html`<li>${icon({ name: 'check', size: 'sm' }, ctx)}<span>${f}</span></li>`)}</ul>` : ''}
    <form class="fs-product-layout__form" data-fs-form="cart.add" method="post" action="${ctx.url('/cart')}">
      <input type="hidden" name="productId" value="${product.id}">
      ${props.options ?? (product.options?.length || product.variants?.length || product.fields?.length || product.type === 'booking' ? productOptions({ product, variantId: props.variantId }, ctx) : '')}
      ${props.purchase ?? html`<div class="fs-product-layout__purchase">${inStock ? quantity : ''}
        ${buttonStyle({ label: ctx.t(!inStock ? 'custom.product.out_of_stock' : { booking: 'custom.product.book_now', subscription: 'custom.product.subscribe', service: 'custom.product.request' }[product.type] ?? 'custom.product.add'), type: 'submit', size: 'lg', block: true, iconName: inStock && ['physical', 'digital'].includes(product.type) && !isClassic(ctx) ? 'cart' : undefined, disabled: !inStock || noTimes || Boolean(ctx.preview), attributes: { 'data-fs-submit': true } }, ctx)}
        ${wishlist({ mode: 'toggle', productId: product.id, title: product.title, active: wished }, ctx)}</div>`}
    </form>
    <p class="fs-product-layout__delivery">${icon({ name: DELIVERY[product.type] ?? 'box' }, ctx)}<span data-fs-delivery${product.variants?.length > 1 ? html` aria-live="polite"` : ''}>${deliveryText(product, picked, ctx)}</span></p>
  </div></div>
</div>
${tabbed ? tabs({ product, description, reviews }, ctx) : description}
${afterDetails ?? ''}${tabbed ? '' : reviews ?? ''}`;
    },
  });
}
