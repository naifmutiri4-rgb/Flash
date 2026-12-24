import { html, heading, hasPriceRange, lowestPrice, money, needsChoice, productUrl, resolveState, savingPercent, sr, view } from '../shared/kit.js';
import { productImage } from './product-image.js';
import { badge } from '../components/badge.js';
import { buttonStyle } from '../components/button-style.js';
import { rating } from '../extensions/rating.js';
import { wishlist } from '../extensions/wishlist.js';
import { moneyParts } from '../client/money-parts.js';
import { isColours } from './product-options.js';
import { cardLook } from '../looks/looks.js';

/** Themes drawn before the library look: each places the button, the frame and its own lines on the card, so they keep the plain card. */
const CLASSIC = new Set(['aurora', 'dukhoon', 'fihris', 'mono', 'oasis', 'ramz', 'sofra', 'tayya']);
export const isClassic = (ctx) => CLASSIC.has(ctx.theme?.id);

/** The number large and its currency small, as the library writes a price. The text stays exactly what the formatter gave. */
function bigMoney(value, ctx, block) {
  const parts = moneyParts(ctx.formatMoney(value));
  if (!parts) return money(value, ctx);
  const small = (text) => (text ? html`<span class="${block}__currency">${text}</span>` : '');
  return html`<bdi>${small(parts.before)}${parts.number}${small(parts.after)}</bdi>`;
}

/** Up to four colours of the product, drawn as dots. Only a hint: the names are on the product page. */
function dots(product) {
  const colours = (product.options ?? []).find(isColours)?.values.slice(0, 4) ?? [];
  if (colours.length < 2) return '';
  return html`<span class="fs-product-card__dots" aria-hidden="true">${colours.map((c) => html`<svg class="fs-product-card__dot" width="14" height="14" viewBox="0 0 14 14" focusable="false"><circle cx="7" cy="7" r="6" fill="${c.swatch}" stroke="currentColor" stroke-width="2"/></svg>`)}</span>`;
}

/** Price block shared by cards and the product page. `data-fs-price` is updated from server-provided variant data. */
export function priceBlock(product, ctx, { block = 'fs-product-card', live = false } = {}) {
  const from = !live && hasPriceRange(product);
  const price = from ? lowestPrice(product) : product.price;
  const saving = from ? 0 : savingPercent(price, product.compareAt);
  return html`<p class="${block}__price"${live ? html` data-fs-price-for="${product.id}"` : ''}>
  ${from ? html`<span class="${block}__price-from">${ctx.t('custom.price.from')}</span> ` : ''}
  <span class="${block}__price-now"${live ? html` data-fs-price-now` : ''}>${bigMoney(price, ctx, block)}</span>
  ${product.plan ? html`<span class="${block}__price-unit">${interval(product.plan, ctx)}</span>` : ''}
  ${saving ? html`<span class="${block}__price-was" data-fs-price-was>${sr(ctx.t('custom.price.was'))}<del>${money(product.compareAt, ctx)}</del></span>` : ''}
</p>`;
}

export const interval = (plan, ctx) => ctx.t(`custom.interval.${plan.interval}`, { count: plan.intervalCount ?? 1 });

/** Straight to cart when nothing has to be chosen, otherwise to the product page. */
export function buyButton(product, ctx, { block = true, variant = 'primary', size, label, marked = false } = {}) {
  if (!product.inStock) return buttonStyle({ label: ctx.t('custom.product.out_of_stock'), disabled: true, variant: 'outline', block, size }, ctx);
  if (needsChoice(product)) {
    return buttonStyle({ label: ctx.t(product.type === 'booking' ? 'custom.product.book' : 'custom.product.choose'), hiddenLabel: product.title, href: `/p/${encodeURIComponent(product.slug)}`, variant, block, size, iconEnd: marked ? 'next' : undefined }, ctx);
  }
  const variantId = product.variants?.length === 1 ? product.variants[0].id : null;
  return buttonStyle({
    label: label ?? ctx.t({ subscription: 'custom.product.subscribe', service: 'custom.product.request' }[product.type] ?? 'custom.product.add'), hiddenLabel: product.title, action: 'cart.add', variant, block, size, disabled: Boolean(ctx.preview), iconEnd: marked ? 'plus' : undefined,
    attributes: { 'data-fs-product-id': product.id, 'data-fs-variant-id': variantId },
  }, ctx);
}

/** productCard({ product, eager?, level?, wished?, showWishlist?, compact?, open? }) — `open` drops the box round the words. The picture always shows whole: badge, heart and button have their own places beside or under it. */
export function productCard(props = {}, ctx) {
  const { product, eager, level = 3, wished = false, showWishlist = true, compact = false, open = false } = props;
  const looks = cardLook(ctx);
  const classic = !looks && isClassic(ctx);
  return view({
    block: 'fs-product-card', tag: 'article', mods: [product?.type, compact && 'compact', ...(looks ?? [classic ? 'classic' : open && 'open']), product && !product.inStock && 'sold-out'],
    state: resolveState(props, !product), props, ctx, skeleton: { variant: 'cards', count: 1 }, empty: { title: ctx.t('custom.product.empty') },
    attributes: { 'data-fs-product-id': product?.id },
    ready: () => {
      const saving = hasPriceRange(product) ? 0 : savingPercent(product.price, product.compareAt);
      return html`<div class="fs-product-card__media">
  ${productImage({ image: product.images?.[0], alt: '', type: product.type, eager, whole: true, sizes: '(min-width: 1280px) 280px, (min-width: 768px) 33vw, 50vw' }, ctx)}
  <span class="fs-product-card__badges">${product.badge ? badge({ label: product.badge }, ctx) : saving ? badge({ label: ctx.t('custom.price.save', { percent: saving }), tone: 'primary' }, ctx) : ''}</span>
</div>
<div class="fs-product-card__body">
  <p class="fs-product-card__type">${ctx.t(`custom.type.${product.type}`)}</p>
  ${heading(level, 'fs-product-card__title', html`<a class="fs-product-card__link" data-fs-cover href="${productUrl(product, ctx)}">${product.title}</a>`)}
  ${product.rating?.count > 0 ? rating({ ...product.rating, compact: true }, ctx) : ''}
  ${priceBlock(product, ctx)}${classic ? '' : dots(product)}
</div>
<div class="fs-product-card__actions">${buyButton(product, ctx, { marked: !classic })}</div>${showWishlist ? wishlist({ mode: 'toggle', productId: product.id, title: product.title, active: wished }, ctx) : ''}`;
    },
  });
}
