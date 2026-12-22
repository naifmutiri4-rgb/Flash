import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { badge } from '../shared/ui.js';

const TONES = { active: 'success', expiring: 'warning', expired: 'danger', cancelled: 'neutral' };
const DAY = 86400000;

export function subscriptionStatus(props = {}, ctx) {
  const { subscription: sub, now } = props;
  const { t } = ctx;
  return view({
    block: 'fs-subscription-status', tag: 'div', state: resolveState(props, !sub), props, ctx, skeleton: { count: 2 }, empty: { iconName: 'refresh', title: t('core.subscription.none') },
    ready: () => {
      const time = now ? Date.parse(now) : Date.now();
      const start = Date.parse(sub.startsAt);
      const end = Date.parse(sub.endsAt);
      const total = Math.max(1, Math.round((end - start) / DAY));
      const left = Math.max(0, Math.ceil((end - time) / DAY));
      const over = sub.status === 'expired' || left === 0;
      const status = TONES[sub.status] ? sub.status : 'active';
      return html`<div class="fs-subscription-status__row">${badge(t(`core.subscription.status.${status}`), TONES[status])}
      <p class="fs-subscription-status__left">${over ? t('core.subscription.ended') : t('core.subscription.days_left', { count: left })}</p></div>
      <progress class="fs-subscription-status__bar" max="${total}" value="${Math.min(left, total)}" aria-label="${t('core.subscription.remaining')}">${left}</progress>
      <p class="fs-subscription-status__dates">${ctx.formatDate(sub.startsAt)} – ${ctx.formatDate(sub.endsAt)}</p>`;
    },
  });
}
