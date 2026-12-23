import { html, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { view, resolveState } from '../shared/state.js';
import { money, picture } from '../shared/ui.js';
import { amount } from './amount.js';
import { cartQuantity } from './cart-quantity.js';

/** One line of a cart or order. `readonly` drops the controls; `compact` is the checkout-summary look. */
export function cartItem(props = {}, ctx) {
  const { item, readonly, compact, eager, headingLevel = 3 } = props;
  const { t } = ctx;
  return view({
    block: 'fs-cart-item', tag: 'article', mods: [compact && 'compact', (readonly || compact) && 'readonly'],
    state: resolveState(props, !item), props, ctx, skeleton: { variant: 'lines', count: compact ? 2 : 4 },
    attributes: { 'data-fs-item': item?.id },
    ready: () => {
      const fixed = readonly || compact;
      const title = item.slug ? html`<a class="fs-cart-item__link" href="${safeUrl(ctx.url(`/p/${encodeURIComponent(item.slug)}`))}">${item.title}</a>` : item.title;
      return html`<div class="fs-cart-item__media">${picture(item.image, { className: 'fs-cart-item__image', width: 88, height: 88, eager })}${compact && html`<span class="fs-cart-item__badge" aria-hidden="true"><bdi>${item.quantity}</bdi></span>`}</div>
    <div class="fs-cart-item__info">
      ${headingLevel === 2 ? html`<h2 class="fs-cart-item__title">${title}</h2>` : html`<h3 class="fs-cart-item__title">${title}</h3>`}
      ${item.optionsLabel && html`<p class="fs-cart-item__options">${item.optionsLabel}</p>`}
      ${item.awaitingQuantity > 0 && html`<p class="fs-cart-item__options">${t('core.order.awaiting_items', { count: item.awaitingQuantity })}</p>`}
      ${item.delivery?.text && html`<p class="fs-cart-item__options">${item.delivery.text}</p>`}
      ${item.available === false && !readonly && html`<p class="fs-cart-item__notice">${t('core.cart.unavailable')}</p>`}
      ${compact ? html`<p class="fs-app__sr">${t('core.cart.quantity')}: ${item.quantity}</p>` : html`<p class="fs-cart-item__unit">${money(item.unitPrice, ctx)}${fixed && html` <span>× <bdi>${item.quantity}</bdi></span>`}</p>`}
    </div>
    <p class="fs-cart-item__total"><span class="fs-app__sr">${t('core.cart.line_total')}</span>${amount(item.lineTotal, ctx, 'fs-cart-item')}</p>
    ${!fixed && html`<div class="fs-cart-item__controls">
      ${cartQuantity({ itemId: item.id, value: item.quantity, max: item.maxQuantity, label: item.title }, ctx)}
      <button type="button" class="fs-app__icon-btn fs-cart-item__remove" data-fs-action="cart.remove" data-fs-id="${item.id}" aria-label="${t('core.cart.remove')}: ${item.title}">${icon('trash', { size: 22 })}</button>
    </div>`}`;
    },
  });
}
