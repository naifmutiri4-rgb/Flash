import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { choice, localised } from '../shared/ui.js';

const KNOWN = {
  card: 'card', mada: 'card', applepay: 'phone', stcpay: 'phone', bank_transfer: 'bank', cod: 'cash', wallet: 'wallet', sandbox: 'card',
};
const ALIASES = { apple_pay: 'applepay', stc_pay: 'stcpay', bank: 'bank_transfer', cash: 'cod' };

/** Radio cards of the methods the store enabled. The server validates the choice again. */
export function paymentMethods(props = {}, ctx) {
  const { methods = [], selected, name = 'paymentMethod' } = props;
  const { t } = ctx;
  const list = methods.map((m) => (typeof m === 'string' ? { id: m } : m));
  const active = selected ?? list.find((m) => !m.disabled)?.id;
  return view({
    block: 'fs-payment-methods', tag: 'fieldset', state: resolveState(props, !list.length), props, ctx,
    attributes: { 'data-fs-field': name, 'aria-describedby': `fs-${name}-error` },
    empty: { iconName: 'card', title: t('core.payment.no_methods') },
    ready: () => html`<legend class="fs-app__sr">${t('core.checkout.payment')}</legend>
    <div class="fs-payment-methods__list">${list.map((method) => {
    const key = ALIASES[method.id] ?? method.id;
    const known = KNOWN[key];
    return choice({
      name, value: method.id, checked: method.id === active, disabled: method.disabled, iconName: known ?? 'card',
      title: localised(method.label, ctx) || (known ? t(`core.payment.method.${key}`) : method.id),
      text: localised(method.description, ctx) || (known ? t(`core.payment.method_text.${key}`) : null),
    });
  })}</div>
    <p class="fs-app__field-error" id="fs-${name}-error" hidden></p>`,
  });
}
