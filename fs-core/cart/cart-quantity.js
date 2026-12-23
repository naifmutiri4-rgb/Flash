import { html, attrs, cx } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { resolveState } from '../shared/state.js';

/** Quantity stepper. With `itemId` it edits a cart line; without, it is a form control named `name`. */
export function cartQuantity(props = {}, ctx) {
  const { itemId, value = 1, min = 1, max, label, name = 'quantity', disabled } = props;
  const state = resolveState(props);
  const { t } = ctx;
  const limit = Number.isFinite(max) ? max : null;
  const locked = disabled || state !== 'ready';
  const step = (action, iconName, text, off) => html`<button${attrs({
    type: 'button', class: 'fs-cart-quantity__btn', 'data-fs-action': action, 'data-fs-id': itemId, disabled: Boolean(off || locked), 'aria-label': label ? `${text}: ${label}` : text,
  })}>${icon(iconName, { size: 20 })}</button>`;
  return html`<div${attrs({ class: cx('fs-cart-quantity', !itemId && 'fs-cart-quantity--choose'), role: 'group', 'aria-label': label ? `${t('core.cart.quantity')}: ${label}` : t('core.cart.quantity'), 'data-fs-state': state, 'aria-busy': state === 'loading' ? 'true' : null })}>
  ${step('cart.decrement', 'minus', t('core.cart.decrease'), value <= min)}
  <input${attrs({
    class: 'fs-cart-quantity__input', type: 'number', inputmode: 'numeric', name: itemId ? null : name, value, min, max: limit, step: 1, disabled: locked,
    'data-fs-action': 'cart.quantity', 'data-fs-id': itemId, 'aria-label': t('core.cart.quantity'), autocomplete: 'off',
  })}>
  ${step('cart.increment', 'plus', t('core.cart.increase'), limit !== null && value >= limit)}
</div>`;
}
