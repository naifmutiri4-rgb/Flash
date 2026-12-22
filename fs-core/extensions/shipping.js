import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { choice, money, localised } from '../shared/ui.js';
import { isZero } from '../shared/money.js';

/** Delivery methods. Choosing one posts its id; the server answers with a recalculated cart. */
export function shipping(props = {}, ctx) {
  const { methods = [], selected, name = 'shippingMethodId', place } = props;
  const { t } = ctx;
  return view({
    block: 'fs-shipping', tag: 'fieldset', state: resolveState(props, !methods.length), props, ctx,
    attributes: { 'data-fs-field': name, 'aria-describedby': `fs-${name}-error` }, skeleton: { count: Math.min(Math.max(methods.length, 2), 4) },
    empty: { iconName: 'truck', title: place ? t('core.shipping.not_served', { place }) : t('core.shipping.none'), text: t('core.shipping.not_served_text') },
    ready: () => html`<legend class="fs-app__sr">${t('core.checkout.shipping')}</legend>
    <div class="fs-shipping__list">${methods.map((method) => choice({
    name, describedBy: `fs-${name}-error`, value: method.id, checked: method.id === selected, title: localised(method.name, ctx), text: localised(method.estimate ?? method.description, ctx) || null, iconName: 'truck',
    end: method.price ? (isZero(method.price) ? t('core.price.free') : money(method.price, ctx)) : null, attributes: { 'data-fs-action': 'cart.shipping' },
  }))}</div>
    <p class="fs-app__field-error" id="fs-${name}-error" hidden></p>`,
  });
}
