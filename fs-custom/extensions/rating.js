import { html, inline, resolveState } from '../shared/kit.js';
import { icon } from '../components/icon.js';

/** rating({ average, count?, compact? }) display (`compact` draws one star, for cards), or rating({ mode:'input', name, value?, legend }) radio stars for a form. */
export function rating(props = {}, ctx) {
  const { mode = 'display', compact = false, average = 0, count, name = 'rating', value, legend } = props;
  if (mode === 'input') {
    return inline({
      block: 'fs-rating', tag: 'fieldset', mods: ['input'], state: resolveState(props),
      ready: () => html`<legend class="fs-rating__legend">${legend ?? ctx.t('custom.reviews.rating')}</legend><div class="fs-rating__choices">${[1, 2, 3, 4, 5].map((n) => html`<label class="fs-rating__choice"><input class="fs-rating__radio" type="radio" name="${name}" value="${n}" required${n === value ? html` checked` : ''}><span class="fs-rating__face">${icon({ name: 'star-empty' }, ctx)}</span><span class="fs-app__sr">${ctx.t('custom.reviews.stars', { count: n })}: ${ctx.t(`custom.reviews.word_${n}`)}</span></label>`)}</div><p class="fs-rating__words" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => html`<span class="fs-rating__word">${ctx.t(`custom.reviews.word_${n}`)}</span>`)}</p>`,
    });
  }
  const score = Math.min(5, Math.max(0, Number(average) || 0));
  return inline({
    block: 'fs-rating', mods: [compact && 'compact'], state: resolveState(props, count === 0),
    ready: () => {
      const halves = Math.round(score * 2);
      const shown = (Math.round(score * 10) / 10).toFixed(1);
      return html`<span class="fs-rating__stars" aria-hidden="true">${compact ? icon({ name: 'star', size: 'sm' }, ctx) : [1, 2, 3, 4, 5].map((n) => icon({ name: halves >= n * 2 ? 'star' : halves === n * 2 - 1 ? 'star-half' : 'star-empty', size: 'sm' }, ctx))}</span><span class="fs-rating__value"><span aria-hidden="true"><bdi>${shown}</bdi>${count ? html` <span class="fs-rating__count">(${count})</span>` : ''}</span><span class="fs-app__sr">${ctx.t('custom.reviews.average', { average: shown, count: count ?? 0 })}</span></span>`;
    },
  });
}
