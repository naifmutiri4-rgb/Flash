import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { money } from '../shared/ui.js';
import { icon } from '../shared/icons.js';

export function loyalty(props = {}, ctx) {
  const { points, value, transactions = [], nextReward } = props;
  const { t } = ctx;
  return view({
    block: 'fs-loyalty', tag: 'div', state: resolveState(props, !Number.isFinite(points)), props, ctx, empty: { iconName: 'star', title: t('core.loyalty.none') },
    ready: () => html`<div class="fs-loyalty__card fs-app__card"><span class="fs-loyalty__icon">${icon('star', { size: 28 })}</span>
      <div><p class="fs-loyalty__label">${t('core.loyalty.title')}</p><p class="fs-loyalty__points">${t('core.loyalty.points', { count: points })}</p>
      ${value && html`<p class="fs-loyalty__value">${t('core.loyalty.worth')} ${money(value, ctx)}</p>`}</div>
      ${nextReward?.points > 0 && html`<div class="fs-loyalty__next"><progress class="fs-loyalty__bar" max="${nextReward.points}" value="${Math.min(points, nextReward.points)}" aria-label="${nextReward.label}">${points}</progress><p>${nextReward.label} <bdi dir="ltr">${points}/${nextReward.points}</bdi></p></div>`}</div>
    ${transactions.length > 0 && html`<h2 class="fs-app__card-title">${t('core.loyalty.history')}</h2><ul class="fs-loyalty__list" role="list">${transactions.map((x) => html`<li class="fs-loyalty__row"><div><p>${x.note || t('core.wallet.transaction')}</p><p class="fs-loyalty__date">${ctx.formatDate(x.createdAt)}</p></div><p><bdi dir="ltr">${x.points > 0 ? '+' : ''}${x.points}</bdi></p></li>`)}</ul>`}`,
  });
}
