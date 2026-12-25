import { html, heading, resolveState, view } from '../shared/kit.js';
import { buttonStyle } from '../components/button-style.js';
import { typography } from '../components/typography.js';
import { productImage } from '../products/product-image.js';

/** customSection({ title?, body? (Markdown subset), image?, mediaSide:'start'|'end', action?:{label,url}, id?, level?, eager? (it opens the page) }) */
export function customSection(props = {}, ctx) {
  const { title, body, image, mediaSide = 'end', action, id, level = 2, eager = false } = props;
  const media = Boolean(image?.url);
  return view({
    block: 'fs-custom-section', tag: 'div', mods: [media && 'media', media && mediaSide === 'start' && 'media-start'], state: resolveState(props, !title && !body && !media), props, ctx, skeleton: { count: 4 },
    ready: () => html`<div class="fs-custom-section__content">${title ? heading(level, 'fs-custom-section__title', title, { id }) : ''}${body ? typography({ text: body, level: level + 1 }, ctx) : ''}${action?.label && action?.url ? buttonStyle({ label: action.label, href: action.url }, ctx) : ''}</div>
${media ? html`<div class="fs-custom-section__media">${productImage({ image, ratio: 'natural', eager, sizes: '(min-width: 768px) 50vw, 100vw' }, ctx)}</div>` : ''}`,
  });
}
