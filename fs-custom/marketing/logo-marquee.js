import { cx, html } from '../shared/kit.js';
import { productImage } from '../products/product-image.js';
import { initial, words } from './parts.js';

const chip = (item, ctx) => html`<li class="fs-section__name"><span class="fs-section__name-mark" aria-hidden="true">${item.logo?.url ? productImage({ image: { ...item.logo, alt: '' }, sizes: '34px' }, ctx) : initial(item.name)}</span><b>${item.name}</b>${item.note ? html`<span class="fs-section__name-note">${item.note}</span>` : ''}</li>`;

/** logoMarquee({ eyebrow?, title?, items:[{name,note?,logo?}], level? }) — ten names or more run in two rows; the switch under them stops the movement. */
export function logoMarquee(props = {}, ctx) {
  const { eyebrow, title, items = [], level = 2 } = props;
  const half = Math.ceil(items.length / 2);
  const rows = items.length > 9 ? [items.slice(0, half), items.slice(half)] : [items];
  return html`<div class="fs-section__marquee"><div class="fs-section__marquee-words">${words({ eyebrow, title, level })}</div>
${rows.map((row, i) => html`<div class="${cx('fs-section__run', i && 'fs-section__run--back')}"><ul class="fs-section__track">${row.map((x) => chip(x, ctx))}</ul><ul class="fs-section__track fs-section__track--copy" aria-hidden="true">${row.map((x) => chip(x, ctx))}</ul></div>`)}
<label class="fs-section__pause"><input type="checkbox">${ctx.t('custom.marquee.pause')}</label></div>`;
}
