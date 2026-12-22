import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { badge } from '../shared/ui.js';
import { deliverableList } from '../orders/order-parts.js';
import { subscriptionStatus } from './subscription-status.js';
import { subscriptionRenewal } from './subscription-renewal.js';

export function subscription(props = {}, ctx) {
  const { subscription: single, subscriptions = single ? [single] : [], now } = props;
  const { t } = ctx;
  return view({
    block: 'fs-subscription', state: resolveState(props, !subscriptions.length), props, ctx,
    attributes: { 'aria-label': t('core.subscription.title') },
    empty: { iconName: 'refresh', title: t('core.subscription.none'), text: t('core.subscription.none_text'), action: { url: ctx.url('/plans'), label: t('core.subscription.plans') } },
    ready: () => html`<ul class="fs-subscription__list" role="list">${subscriptions.map((sub) => html`<li class="fs-subscription__card fs-app__card" data-fs-subscription="${sub.id}">
      <h2 class="fs-subscription__title">${sub.productTitle}</h2>
      ${subscriptionStatus({ subscription: sub, now }, ctx)}
      ${sub.awaitingDelivery && html`<p>${badge(t('core.subscription.awaiting'), 'info')}</p>`}
      ${sub.deliverables?.length > 0 && deliverableList(sub.deliverables, ctx, { under: sub.productTitle })}
      ${subscriptionRenewal({ subscription: sub }, ctx)}
    </li>`)}</ul>`,
  });
}
