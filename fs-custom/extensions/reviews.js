import { html, attrs, dateTime, heading, resolveState, view } from '../shared/kit.js';
import { rating } from './rating.js';
import { buttonStyle } from '../components/button-style.js';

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
${items.length ? html`<ul class="fs-reviews__list">${items.map((r) => html`<li class="fs-reviews__item"><div class="fs-reviews__meta"><span class="fs-reviews__name">${r.name ?? r.customerName ?? ctx.t('custom.reviews.anonymous')}</span>${rating({ average: r.rating }, ctx)}${r.createdAt ? html`<time class="fs-reviews__date" datetime="${r.createdAt}">${dateTime(r.createdAt, ctx, { dateStyle: 'medium' })}</time>` : ''}</div><p class="fs-reviews__body" dir="auto">${r.body}</p></li>`)}</ul>` : html`<p class="fs-reviews__note">${ctx.t('custom.reviews.empty')}</p>`}
${productSlug && canReview ? form() : ''}`,
  });
}
