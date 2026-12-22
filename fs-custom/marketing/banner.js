import { html, heading, resolveState, view } from '../shared/kit.js';
import { buttonStyle } from '../components/button-style.js';
import { productImage } from '../products/product-image.js';

/** banner({ title?, text?, image?, action?:{label,url}, size:'sm'|'md'|'lg', id?, level? }) */
export function banner(props = {}, ctx) {
  const { title, text, image, action, size = 'md', id, level = 2 } = props;
  const media = Boolean(image?.url);
  return view({
    block: 'fs-banner', tag: 'div', mods: [size, media && 'media'], state: resolveState(props, !title && !media), props, ctx, skeleton: { count: 3 },
    ready: () => html`${media ? productImage({ image: { ...image, width: image.width || 1600, height: image.height || 600 }, ratio: 'natural', sizes: '100vw' }, ctx) : ''}${title || text || action?.label ? html`<div class="fs-banner__content">${title ? heading(level, 'fs-banner__title', title, { id }) : ''}${text ? html`<p class="fs-banner__text">${text}</p>` : ''}${action?.label && action?.url ? buttonStyle({ label: action.label, href: action.url }, ctx) : ''}</div>` : ''}`,
  });
}
