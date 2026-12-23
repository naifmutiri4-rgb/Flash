import { html } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { view, resolveState } from '../shared/state.js';
import { field, button } from '../shared/ui.js';

export function coupon(props = {}, ctx) {
  const { coupon: applied, issue, saved } = props; // saved: the server's discount total
  const known = issue && ctx.t(`core.errors.${issue.reason}`);
  const problem = issue && (known.startsWith('core.') ? ctx.t('core.errors.COUPON_INVALID') : known);
  const { t } = ctx;
  return view({
    block: 'fs-coupon', tag: 'div', state: resolveState(props), props, ctx, skeleton: { count: 1 },
    ready: () => (applied
      ? html`<div class="fs-coupon__applied"><span class="fs-coupon__icon"><svg class="fs-app__icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg></span>
        <p class="fs-coupon__label"><bdi class="fs-coupon__code">${applied.code}</bdi>${Math.abs(saved?.amount ?? 0) > 0 ? html`<span>${t('core.coupon.saved', { amount: ctx.formatMoney({ ...saved, amount: Math.abs(saved.amount) }) })}</span>` : applied.label && applied.label !== applied.code && html`<span>${applied.label}</span>`}</p>
        <button type="button" class="fs-app__icon-btn" data-fs-action="coupon.remove" aria-label="${t('core.coupon.remove')} ${applied.code}">${icon('close', { size: 20 })}</button></div>`
      : html`<form class="fs-coupon__form" data-fs-form="coupon.apply" method="post" novalidate>
        <span class="fs-coupon__hint">${t('core.cart.coupon_one')}</span>
        <span class="fs-coupon__mark">${icon('tag', { size: 20 })}</span>
        ${field({ name: 'code', prefix: 'fs-coupon', label: t('core.coupon.label'), value: issue?.code ?? '', error: problem, required: true, attributes: { autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 40, dir: 'auto' } })}
        ${button({ label: t('core.coupon.apply'), type: 'submit', variant: 'secondary' })}
      </form>`),
  });
}
