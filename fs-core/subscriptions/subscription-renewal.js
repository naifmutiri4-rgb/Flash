import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { button, money } from '../shared/ui.js';

export function subscriptionRenewal(props = {}, ctx) {
  const { subscription: sub } = props;
  const { t } = ctx;
  return view({
    block: 'fs-subscription-renewal', tag: 'div', state: resolveState(props, !sub), props, ctx, skeleton: { count: 1 }, empty: { iconName: 'refresh', title: t('core.subscription.none') },
    ready: () => {
      const running = ['active', 'expiring'].includes(sub.status);
      const canRenew = sub.canRenew ?? sub.status !== 'cancelled'; // the server refuses anything else
      return html`<div class="fs-subscription-renewal__terms"><p class="fs-subscription-renewal__price">${money(sub.price, ctx)}</p>
      <p class="fs-subscription-renewal__auto">${t(running && sub.autoRenew ? 'core.subscription.auto_on' : 'core.subscription.auto_off')}</p></div>
      <div class="fs-subscription-renewal__actions">
        ${canRenew && button({ label: t('core.subscription.renew'), action: 'subscription.renew', variant: sub.status === 'active' ? 'secondary' : 'primary', iconName: 'refresh', attributes: { 'data-fs-id': sub.id, 'aria-label': `${t('core.subscription.renew')}: ${sub.productTitle}` } })}
        ${running && button({ label: t('core.subscription.cancel'), action: 'subscription.cancel', variant: 'ghost', attributes: { 'data-fs-id': sub.id, 'aria-label': `${t('core.subscription.cancel')}: ${sub.productTitle}` } })}
      </div>`;
    },
  });
}
