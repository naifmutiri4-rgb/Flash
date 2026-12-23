import { html, attrs, dateTime, heading, resolveState, view } from '../shared/kit.js';
import { rating } from './rating.js';
import { icon } from '../components/icon.js';
import { buttonStyle } from '../components/button-style.js';

/** The first letters of the name, for the small round picture (joined Arabic letters would read as a word, so one is enough there). */
const initials = (name) => { const words = String(name ?? '').trim().split(/\s+/).map((w) => [...w][0] ?? ''); return /^[a-z]$/i.test(words[0]) ? words.slice(0, 2).join('').toUpperCase() : words[0]; };
const QUOTE = html`<svg class="fs-reviews__quote" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M10 6C6.7 6.8 4 9.6 4 13.5V18h6v-6H7c0-2.3 1.4-3.6 3.4-4.2zM20 6c-3.3.8-6 3.6-6 7.5V18h6v-6h-3c0-2.3 1.4-3.6 3.4-4.2z"/></svg>`;

/**
 * reviews({ items:[{id,name|customerName,rating,body,createdAt}], summary?:{average,count}, productSlug?, canReview?, title?, level? })
 * The form appears only with `productSlug` and `canReview`; the server still enforces "verified buyer" and moderation.
 */
export function reviews(props = {}, ctx) {
  const { summary, productSlug, canReview = false, title = ctx.t('custom.reviews.title'), level = 2 } = props;
  const items = Array.isArray(props.items) ? props.items : props.items?.items ?? [];
  const state = resolveState(props, items.length === 0 && !canReview);
  const form = () => html`<form class="fs-reviews__form" data-fs-review-form="${productSlug}" method="post" novalidate>
  ${heading(level + 1, 'fs-reviews__form-title', ctx.t('custom.reviews.write'))}
  ${rating({ mode: 'input' }, ctx)}
  <label class="fs-reviews__label" for="fs-review-body">${ctx.t('custom.reviews.body')}</label>
  <textarea${attrs({ class: 'fs-reviews__input', id: 'fs-review-body', name: 'body', rows: 4, maxlength: 2000, required: true, 'aria-describedby': 'fs-review-note' })}></textarea>
  <p class="fs-reviews__note" id="fs-review-note">${ctx.t('custom.reviews.moderated')}</p>
  ${buttonStyle({ label: ctx.t('custom.reviews.send'), type: 'submit', disabled: Boolean(ctx.preview) }, ctx)}
  <p class="fs-reviews__status" role="status" data-fs-review-status tabindex="-1"></p>
</form>`;
  return view({
    block: 'fs-reviews', state, props, ctx, skeleton: { count: 5 }, attributes: { id: 'fs-reviews' }, empty: { iconName: 'star', title: ctx.t('custom.reviews.empty'), text: ctx.t('custom.reviews.empty_text') },
    ready: () => html`<div class="fs-reviews__head">${heading(level, 'fs-reviews__title', title)}${summary?.count ? rating({ ...summary }, ctx) : ''}</div>
${items.length ? html`<ul class="fs-reviews__list">${items.map((r) => html`<li class="fs-reviews__item">${QUOTE}<div class="fs-reviews__meta"><span class="fs-reviews__avatar" aria-hidden="true">${initials(r.name ?? r.customerName) || icon({ name: 'user' }, ctx)}</span><span class="fs-reviews__name">${r.name ?? r.customerName ?? ctx.t('custom.reviews.anonymous')}</span><span class="fs-reviews__score">${rating({ average: r.rating }, ctx)}${r.createdAt ? html`<time class="fs-reviews__date" datetime="${r.createdAt}">${dateTime(r.createdAt, ctx, { dateStyle: 'medium' })}</time>` : ''}</span></div><p class="fs-reviews__body" dir="auto">${r.body}</p></li>`)}</ul>` : html`<p class="fs-reviews__note">${ctx.t('custom.reviews.empty')}</p>`}
${productSlug && canReview ? form() : ''}`,
  });
}
