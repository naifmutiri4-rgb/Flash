import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { field, formAlert } from '../shared/ui.js';
import { address } from '../extensions/address.js';
import { shipping } from '../extensions/shipping.js';
import { wallet as walletBox } from '../extensions/wallet.js';
import { paymentMethods as paymentBox } from '../payment/payment-methods.js';
import { isZero } from '../shared/money.js';

export const CHECKOUT_FORM_ID = 'fs-checkout-form';

const step = (title, body) => html`<section class="fs-checkout-form__step fs-app__card"><h2 class="fs-app__card-title">${title}</h2>${body}</section>`;

/** Contact, delivery and payment choices. Sends identifiers only, never amounts. */
export function checkoutForm(props = {}, ctx) {
  const { cart, customer = ctx.customer, addresses = [], shippingMethods = [], paymentMethods = [], wallet, country = ctx.store?.country ?? 'SA' } = props;
  const { t } = ctx;
  const selected = addresses.find((a) => a.isDefault) ?? addresses[0];
  return view({
    block: 'fs-checkout-form', tag: 'form', state: resolveState(props, !cart), props, ctx,
    attributes: { id: CHECKOUT_FORM_ID, 'data-fs-form': 'checkout.submit', method: 'post', novalidate: true, 'aria-label': t('core.checkout.title') },
    ready: () => html`${formAlert()}
    ${step(t('core.checkout.contact'), html`<div class="fs-checkout-form__fields">
      ${field({ name: 'contact.name', prefix: 'fs-co', label: t('core.account.name'), value: customer?.name ?? '', required: true, attributes: { autocomplete: 'name', maxlength: 120 } })}
      ${field({ name: 'contact.phone', prefix: 'fs-co', label: t('core.auth.phone'), type: 'tel', value: customer?.phone ?? '', required: true, attributes: { autocomplete: 'tel', dir: 'ltr', inputmode: 'tel', maxlength: 20 } })}
      ${field({ name: 'contact.email', prefix: 'fs-co', label: t('core.account.email'), type: 'email', value: customer?.email ?? '', optionalLabel: t('core.form.optional'), hint: t('core.account.email_hint'), className: 'fs-checkout-form__wide', attributes: { autocomplete: 'email', dir: 'ltr', inputmode: 'email', maxlength: 200 } })}
    </div>`)}
    ${cart.requiresShipping && step(t('core.checkout.address'), address({ mode: 'select', addresses, selected: selected?.id, country }, ctx))}
    ${cart.requiresShipping && step(t('core.checkout.shipping'), html`${shipping({ methods: shippingMethods, selected: cart.shippingMethod?.id }, ctx)}<p class="fs-app__sr" role="status" data-fs-shipping-status></p>`)}
    ${step(t('core.checkout.payment'), html`${wallet?.balance && !isZero(wallet.balance) && walletBox({ ...wallet, variant: 'toggle' }, ctx)}${paymentBox({ methods: paymentMethods }, ctx)}`)}`,
  });
}
