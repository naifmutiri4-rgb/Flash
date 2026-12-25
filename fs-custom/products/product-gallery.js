import { html, resolveState, view } from '../shared/kit.js';
import { productImage } from './product-image.js';
import { icon } from '../components/icon.js';

/** productGallery({ images, type?, title }) — swipeable without JS; thumbnails and arrows appear once the client starts. */
export function productGallery(props = {}, ctx) {
  const { images = [], type, title = '' } = props;
  const many = images.length > 1;
  const state = resolveState(props, images.length === 0);
  if (state === 'empty') return html`<div class="fs-product-gallery" data-fs-state="empty">${productImage({ type, ratio: 'square', state }, ctx)}</div>`;
  return view({
    block: 'fs-product-gallery', tag: 'div', mods: [many && 'many'], state, props, ctx, skeleton: { variant: 'cards', count: 1 },
    attributes: { 'data-fs-gallery': many, role: 'group', 'aria-label': ctx.t('custom.gallery.label', { title }) },
    ready: () => html`<div class="fs-product-gallery__viewport" data-fs-viewport${many ? html` tabindex="0" role="group" aria-label="${ctx.t('custom.gallery.scroll')}"` : ''}>
  ${images.map((image, i) => html`<div class="fs-product-gallery__item" data-fs-slide>${productImage({ image, alt: image.alt || title, type, ratio: 'square', whole: true, eager: i === 0, sizes: '(min-width: 768px) 50vw, 100vw' }, ctx)}</div>`)}
</div>
${many ? html`<div class="fs-product-gallery__controls" data-fs-controls hidden>
  <p class="fs-product-gallery__count" aria-hidden="true"><bdi><span data-fs-now>1</span> / ${images.length}</bdi></p>
  <div class="fs-product-gallery__thumbs">${images.map((image, i) => html`<button type="button" class="fs-product-gallery__thumb" data-fs-goto="${i}" aria-label="${ctx.t('custom.gallery.show', { n: i + 1, total: images.length })}"${i === 0 ? html` aria-current="true"` : ''}>${productImage({ image, alt: '', ratio: 'square', whole: true }, ctx)}</button>`)}</div>
  <div class="fs-product-gallery__arrows"><button type="button" class="fs-product-gallery__arrow" data-fs-step="-1" aria-label="${ctx.t('custom.slider.prev')}">${icon({ name: 'prev' }, ctx)}</button><button type="button" class="fs-product-gallery__arrow" data-fs-step="1" aria-label="${ctx.t('custom.slider.next')}">${icon({ name: 'next' }, ctx)}</button></div>
</div>` : ''}`,
  });
}
