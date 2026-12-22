import { html, resolveState, view } from '../shared/kit.js';
import { rating } from '../extensions/rating.js';
import { carousel } from '../home/carousel.js';

/** testimonials({ items:[{quote|body,name,role?,rating?,productTitle?}], label? }) — up to three stand side by side, more become one swipeable row. */
export function testimonials(props = {}, ctx) {
  const { items = [] } = props;
  return view({
    block: 'fs-testimonials', tag: 'div', mods: [items.length === 1 && 'single'], state: resolveState(props, items.length === 0), props, ctx, skeleton: { variant: 'cards', count: 3 },
    empty: { iconName: 'star', title: ctx.t('custom.reviews.empty') },
    ready: () => (items.length > 3
      ? carousel({ label: props.label || ctx.t('custom.reviews.title'), items: items.map((t) => html`<div class="fs-testimonials__item">${figure(t, ctx)}</div>`) }, ctx)
      : html`<ul class="fs-testimonials__list">${items.map((t) => html`<li class="fs-testimonials__item">${figure(t, ctx)}</li>`)}</ul>`),
  });
}

const figure = (t, ctx) => html`<figure class="fs-testimonials__figure">${t.rating ? rating({ average: t.rating }, ctx) : ''}<blockquote class="fs-testimonials__quote" dir="auto"><p>${t.quote ?? t.body}</p></blockquote><figcaption class="fs-testimonials__author"><span class="fs-testimonials__name">${t.name ?? t.customerName ?? ctx.t('custom.reviews.anonymous')}</span>${t.role ?? t.productTitle ? html`<span class="fs-testimonials__role">${t.role ?? t.productTitle}</span>` : ''}</figcaption></figure>`;
