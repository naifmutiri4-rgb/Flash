import { html, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';

/** carousel({ items: SafeHtml[], label }) — horizontal row of cards; swipe, wheel, keyboard and buttons. */
export function carousel(props = {}, ctx) {
  const { items = [], label } = props;
  return view({
    block: 'fs-carousel', tag: 'div', state: resolveState(props, items.length === 0), props, ctx, skeleton: { variant: 'cards', count: 4 }, attributes: { 'data-fs-carousel': true },
    ready: () => html`<div class="fs-carousel__viewport" data-fs-viewport tabindex="0" role="group" aria-label="${label || ctx.t('custom.carousel.label')}"><ul class="fs-carousel__track">${items.map((item) => html`<li class="fs-carousel__item" data-fs-slide>${item}</li>`)}</ul></div>
<div class="fs-carousel__controls" data-fs-controls hidden><button type="button" class="fs-carousel__button" data-fs-step="-1" aria-label="${ctx.t('custom.slider.prev')}">${icon({ name: 'prev' }, ctx)}</button><button type="button" class="fs-carousel__button" data-fs-step="1" aria-label="${ctx.t('custom.slider.next')}">${icon({ name: 'next' }, ctx)}</button></div>`,
  });
}
