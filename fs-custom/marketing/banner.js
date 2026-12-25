import { html, heading, resolveState, view } from '../shared/kit.js';
import { buttonStyle } from '../components/button-style.js';
import { icon } from '../components/icon.js';
import { productImage } from '../products/product-image.js';
import { pieceLook } from '../looks/looks.js';

/** A discount written in the title ("15%", "٪15") is the part the light passes over; nothing is added. */
const lit = (title) => String(title).split(/(\d+(?:[.,]\d+)?\s?[%٪]|[%٪]\s?\d+(?:[.,]\d+)?)/).map((part, i) => (i % 2 ? html`<span class="fs-banner__shine"><bdi>${part}</bdi></span>` : part));

/** banner({ eyebrow?, title?, text?, code?, image?, action?:{label,url}, size:'sm'|'md'|'lg', id?, level?, note?: it stands under a product's details, eager?: it opens the page }) */
export function banner(props = {}, ctx) {
  const { eyebrow, title, text, code, image, action, size = 'md', id, level = 2, note = false, eager = false } = props;
  const media = Boolean(image?.url);
  // A picture with no words has nothing to lay out, so it stays the plain picture.
  const looks = title || text ? pieceLook(ctx, note ? 'note_template' : 'banner_template') : [];
  return view({
    block: 'fs-banner', tag: 'div', mods: [size, ...looks, looks.length > 0 && note && 'note', media && 'media', media && !title && !text && !action?.label && 'picture'], state: resolveState(props, !title && !media), props, ctx, skeleton: { count: 3 },
    ready: () => html`${media ? productImage({ image: { ...image, width: image.width || 1600, height: image.height || 600 }, ratio: 'natural', eager, sizes: title || text || action?.label ? '(min-width: 768px) 45vw, 100vw' : '100vw' }, ctx) : ''}${title || text || code || action?.label ? html`<div class="fs-banner__content">${eyebrow ? html`<p class="fs-banner__eyebrow">${eyebrow}</p>` : ''}${title ? heading(level, 'fs-banner__title', lit(title), { id }) : ''}${text ? html`<p class="fs-banner__text">${text}</p>` : ''}${code ? html`<button type="button" class="fs-banner__code" data-fs-action="copy" data-fs-value="${code}" aria-label="${ctx.t('custom.promo.copy', { code })}"><bdi>${code}</bdi>${icon({ name: 'copy', size: 'sm' }, ctx)}</button>` : ''}${action?.label && action?.url ? buttonStyle({ label: action.label, href: action.url, iconEnd: 'arrow' }, ctx) : ''}</div>` : ''}`,
  });
}
