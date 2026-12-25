import { html, resolveState, view } from '../shared/kit.js';
import { rating } from '../extensions/rating.js';
import { carousel } from '../home/carousel.js';
import { icon } from '../components/icon.js';
import { pieceLook } from '../looks/looks.js';

/** testimonials({ items:[{quote|body,name,role?,rating?,productTitle?}], label? }) — up to three stand side by side, more become one swipeable row. */
export function testimonials(props = {}, ctx) {
  const { items = [] } = props;
  const quote = items.length === 1 && String(items[0].quote ?? items[0].body ?? '').length <= 160;
  return view({
    block: 'fs-testimonials', tag: 'div', mods: [...pieceLook(ctx, 'reviews_template'), items.length === 1 && 'single', quote && 'quote'], state: resolveState(props, items.length === 0), props, ctx, skeleton: { variant: 'cards', count: 3 },
    empty: { iconName: 'star', title: ctx.t('custom.reviews.empty') },
    ready: () => (items.length > 3
      ? carousel({ label: props.label || ctx.t('custom.reviews.title'), items: items.map((t) => html`<div class="fs-testimonials__item">${figure(t, ctx)}</div>`) }, ctx)
      : html`<ul class="fs-testimonials__list">${items.map((t) => html`<li class="fs-testimonials__item">${figure(t, ctx, quote)}</li>`)}</ul>`),
  });
}

const mark = html`<svg class="fs-testimonials__mark" viewBox="0 0 48 36" width="48" height="36" fill="currentColor" aria-hidden="true"><path d="M0 36V22C0 9.5 6.5 2 19 0l2 5.5C13.5 7.5 10 12 10 18h9v18zm27 0V22C27 9.5 33.5 2 46 0l2 5.5C40.5 7.5 37 12 37 18h9v18z"/></svg>`;
/** First letters of the first and last name; they come from the review, so nothing is invented. */
const initials = (name) => {
  const words = String(name).trim().split(/\s+/).map((w) => [...w.replace(/^ال(?=\p{L}{2})/u, '')].find((c) => /\p{L}/u.test(c))).filter(Boolean);
  return [words[0], words.length > 1 ? words.at(-1) : ''].filter(Boolean).join(' ');
};
const figure = (t, ctx, quote = false) => html`<figure class="fs-testimonials__figure">${quote ? mark : ''}${t.rating ? rating({ average: t.rating }, ctx) : ''}<blockquote class="fs-testimonials__quote" dir="auto"><p>${t.quote ?? t.body}</p></blockquote>${t.productTitle ? html`<p class="fs-testimonials__product">${t.productTitle}</p>` : ''}<figcaption class="fs-testimonials__author"><span class="fs-testimonials__avatar" aria-hidden="true">${initials(t.name ?? t.customerName ?? '') || icon({ name: 'user', size: 'sm' }, ctx)}</span><span class="fs-testimonials__name">${t.name ?? t.customerName ?? ctx.t('custom.reviews.anonymous')}</span>${t.role ? html`<span class="fs-testimonials__role">${t.role}</span>` : ''}</figcaption></figure>`;
