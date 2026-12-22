import { html } from '../shared/html.js';
import { money } from '../shared/ui.js';
import { isZero } from '../shared/money.js';

/** The amount from which the chosen shipping method is free, next to the server's subtotal. Shown only when the store set one, the method still costs something and no discount changes what counts. */
export function freeOver(cart, ctx) {
  const goal = cart?.shippingMethod?.freeOver;
  if (!goal || !(goal.amount > 0) || isZero(cart.totals?.shipping) || !isZero(cart.totals?.discount)) return '';
  return html`<div class="fs-price-calculator__free"><p>${ctx.t('core.cart.free_over')} ${money(goal, ctx)}</p><progress class="fs-price-calculator__free-bar" aria-hidden="true" max="${goal.amount}" value="${cart.totals.subtotal.amount}"></progress></div>`;
}
