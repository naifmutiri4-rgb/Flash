import { html, productUrl, resolveState, sr, view } from '../shared/kit.js';
import { badge } from '../components/badge.js';
import { icon } from '../components/icon.js';
import { buyButton, interval } from '../products/product-card.js';

/** planComparison({ plans: Product[], caption?, highlight? (plan id), highlightLabel? }) — rows are the union of the plans' features, in first-seen order. */
export function planComparison(props = {}, ctx) {
  const { plans = [], caption = ctx.t('custom.plan.comparison'), highlight, highlightLabel } = props;
  const lit = (p) => (highlight && p.id === highlight ? ' fs-plan-comparison__lit' : '');
  return view({
    block: 'fs-plan-comparison', tag: 'div', state: resolveState(props, plans.length === 0), props, ctx, skeleton: { count: 6 }, empty: { title: ctx.t('custom.plan.empty') },
    ready: () => {
      const rows = [...new Set(plans.flatMap((p) => p.plan?.features ?? []))];
      const cell = (p, yes) => html`<td class="fs-plan-comparison__cell fs-plan-comparison__cell--${yes ? 'yes' : 'no'}${lit(p)}">${icon({ name: yes ? 'check' : 'minus', size: 'sm' }, ctx)}${sr(ctx.t(yes ? 'custom.plan.included' : 'custom.plan.not_included'))}</td>`;
      return html`<div class="fs-plan-comparison__scroll" tabindex="0" role="group" aria-label="${caption}"><table class="fs-plan-comparison__table">
<caption class="fs-plan-comparison__caption">${sr(caption)}</caption>
<thead><tr><th scope="col" class="fs-plan-comparison__corner">${ctx.t('custom.plan.feature')}</th>${plans.map((p) => html`<th scope="col" class="fs-plan-comparison__plan${lit(p)}">${lit(p) && highlightLabel ? badge({ label: highlightLabel }, ctx) : ''}<a class="fs-plan-comparison__link" href="${productUrl(p, ctx)}">${p.title}</a></th>`)}</tr></thead>
<tbody><tr class="fs-plan-comparison__prices"><th scope="row" class="fs-plan-comparison__feature">${ctx.t('custom.plan.price')}</th>${plans.map((p) => html`<td class="fs-plan-comparison__cell fs-plan-comparison__cell--price${lit(p)}"><span class="fs-plan-comparison__price"><bdi>${ctx.formatMoney(p.price).replace(/\u00a0/g, ' ')}</bdi></span>${p.plan ? html` <span class="fs-plan-comparison__interval">${interval(p.plan, ctx)}</span>` : ''}</td>`)}</tr>
${rows.map((row) => html`<tr><th scope="row" class="fs-plan-comparison__feature">${row}</th>${plans.map((p) => cell(p, p.plan?.features?.includes(row)))}</tr>`)}</tbody>
<tfoot><tr><th scope="row" class="fs-plan-comparison__feature">${sr(ctx.t('custom.plan.choose'))}</th>${plans.map((p) => html`<td class="fs-plan-comparison__cell${lit(p)}">${buyButton(p, ctx, { variant: lit(p) ? 'primary' : 'outline' })}</td>`)}</tr></tfoot></table></div>`;
    },
  });
}
