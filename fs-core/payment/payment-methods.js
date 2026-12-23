import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { choice, localised, money } from '../shared/ui.js';

const KNOWN = {
  card: 'card', mada: 'card', applepay: 'phone', stcpay: 'phone', bank_transfer: 'bank', cod: 'cash', wallet: 'wallet', sandbox: 'card',
};
const ALIASES = { apple_pay: 'applepay', stc_pay: 'stcpay', bank: 'bank_transfer', cash: 'cod' };

/** The store's own name for a method, else ours. */
export function methodName(method, ctx) {
  const key = ALIASES[method.id] ?? method.id;
  return localised(method.label, ctx) || (KNOWN[key] ? ctx.t(`core.payment.method.${key}`) : method.id);
}
/** Methods to list. One that can never fit this cart is left out; one that only misses the address stays, with the reason. */
export const offered = (methods) => methods.map((m) => (typeof m === 'string' ? { id: m } : m)).filter((m) => m.reason !== 'physical_only').map((m) => ({ ...m, disabled: m.disabled ?? m.available === false }));
/** `selected: null` means nothing is chosen; undefined picks the first usable method. */
export const activeMethod = (list, selected) => (selected === undefined ? list.find((m) => !m.disabled) : list.find((m) => m.id === selected && !m.disabled));

/** Radio cards of the methods the store enabled. The server validates the choice again. */
export function paymentMethods(props = {}, ctx) {
  const { methods = [], selected, name = 'paymentMethod' } = props;
  const { t } = ctx;
  const list = offered(methods);
  const active = activeMethod(list, selected)?.id;
  return view({
    block: 'fs-payment-methods', tag: 'fieldset', state: resolveState(props, !list.length), props, ctx,
    attributes: { 'data-fs-field': name, 'aria-describedby': `fs-${name}-error` },
    empty: { iconName: 'card', title: t('core.payment.no_methods') },
    ready: () => html`<legend class="fs-app__sr">${t('core.checkout.payment')}</legend>
    <div class="fs-payment-methods__list">${list.map((method) => {
    const key = ALIASES[method.id] ?? method.id;
    const known = KNOWN[key];
    return choice({
      name, describedBy: `fs-${name}-error`, value: method.id, checked: method.id === active, disabled: method.disabled, attributes: { 'data-fs-action': 'payment.choose' }, iconName: known ?? 'card',
      title: methodName(method, ctx),
      end: method.fee ? html`<span class="fs-app__sr">${t('core.price.payment_fee')} </span>+${money(method.fee, ctx)}` : null,
      text: method.reason === 'not_in_area' ? t('core.payment.not_in_area') : localised(method.description, ctx) || (known ? t(`core.payment.method_text.${key}`) : null),
    });
  })}</div>
    <p class="fs-app__field-error" id="fs-${name}-error" hidden></p>`,
  });
}
