import { html, heading, href as link, resolveState, view } from '../shared/kit.js';
import { productImage } from './product-image.js';
import { icon } from '../components/icon.js';

/** card({ title, text?, href?, image?, iconName?, footer? (SafeHtml), level?, children? }) — generic content card. */
export function card(props = {}, ctx) {
  const { title, text, href, image, iconName, footer, level = 3, children } = props;
  return view({
    block: 'fs-card', tag: 'article', mods: [image && 'media', href && 'linked'], state: resolveState(props, !title && !children), props, ctx, skeleton: { count: 3 },
    ready: () => html`${image ? productImage({ image, ratio: 'wide' }, ctx) : ''}<div class="fs-card__body">
  ${iconName ? icon({ name: iconName, size: 'lg' }, ctx) : ''}
  ${title ? heading(level, 'fs-card__title', href ? html`<a class="fs-card__link" data-fs-cover href="${link(href, ctx)}">${title}</a>` : title) : ''}
  ${text ? html`<p class="fs-card__text">${text}</p>` : ''}${children}${footer ? html`<div class="fs-card__footer">${footer}</div>` : ''}
</div>`,
  });
}
