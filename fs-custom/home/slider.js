import { html, heading, resolveState, view } from '../shared/kit.js';
import { buttonStyle } from '../components/button-style.js';
import { icon } from '../components/icon.js';
import { productImage } from '../products/product-image.js';

/**
 * slider({ slides:[{image,title,text,label,url}], label, autoplay?, interval? (s), level?, eager? })
 * Scroll-snap track, usable without JS. Controls stay hidden until the client starts.
 */
export function slider(props = {}, ctx) {
  const { slides = [], label, autoplay = false, interval = 7, level = 2, eager = false } = props;
  const many = slides.length > 1;
  return view({
    block: 'fs-slider', state: resolveState(props, slides.length === 0), props, ctx, skeleton: { variant: 'cards', count: 1 },
    attributes: { 'aria-roledescription': ctx.t('custom.slider.role'), 'aria-label': label || ctx.t('custom.slider.label'), 'data-fs-slider': many, 'data-fs-autoplay': many && autoplay ? String(Math.max(4, Number(interval) || 7)) : null },
    ready: () => html`<div class="fs-slider__viewport" data-fs-viewport${many ? html` tabindex="0" role="group" aria-label="${ctx.t('custom.slider.scroll')}"` : ''}>
${slides.map((s, i) => html`<div class="fs-slider__slide${s.image?.url ? '' : ' fs-slider__slide--text'}" data-fs-slide role="group" aria-roledescription="${ctx.t('custom.slider.slide')}" aria-label="${ctx.t('custom.slider.position', { n: i + 1, total: slides.length })}">
  ${s.image?.url ? productImage({ image: { ...s.image, width: s.image.width || 1600, height: s.image.height || 700 }, ratio: 'natural', eager: i === 0 && eager, sizes: '100vw' }, ctx) : ''}
  ${s.title || s.text || s.label ? html`<div class="fs-slider__content">${s.title ? heading(i === 0 ? level : Math.max(2, level), 'fs-slider__title', s.title) : ''}${s.text ? html`<p class="fs-slider__text">${s.text}</p>` : ''}${s.label && s.url ? buttonStyle({ label: s.label, href: s.url }, ctx) : ''}</div>` : ''}
</div>`)}</div>
${many ? html`<div class="fs-slider__controls" data-fs-controls hidden>
  ${autoplay ? html`<button type="button" class="fs-slider__button" data-fs-pause data-fs-label-pause="${ctx.t('custom.slider.pause')}" data-fs-label-play="${ctx.t('custom.slider.play')}" aria-label="${ctx.t('custom.slider.pause')}"><span class="fs-slider__when-playing">${icon({ name: 'pause' }, ctx)}</span><span class="fs-slider__when-paused">${icon({ name: 'play' }, ctx)}</span></button>` : ''}
  <button type="button" class="fs-slider__button" data-fs-step="-1" aria-label="${ctx.t('custom.slider.prev')}">${icon({ name: 'prev' }, ctx)}</button>
  <span class="fs-slider__position" aria-hidden="true"><bdi><span data-fs-current>1</span> / ${slides.length}</bdi></span>
  <button type="button" class="fs-slider__button" data-fs-step="1" aria-label="${ctx.t('custom.slider.next')}">${icon({ name: 'next' }, ctx)}</button>
</div><p class="fs-app__sr" aria-live="polite" data-fs-announce data-fs-template="${ctx.t('custom.slider.position', { n: '%n%', total: slides.length })}"></p>` : ''}`,
  });
}
