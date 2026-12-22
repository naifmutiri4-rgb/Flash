import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { icon } from '../shared/icons.js';
import { slot } from '../shared/slot.js';
import { activeMethod, offered } from '../payment/payment-methods.js';
import { auth } from '../auth/auth.js';
import { checkoutForm } from './checkout-form.js';
import { checkoutSummary } from './checkout-summary.js';

const mark = (done) => html`<span class="fs-checkout__dot" aria-hidden="true">${done && icon('check', { size: 14 })}</span>`;

/** Checkout page: sign-in gate for guests, then one form beside the order summary. */
export function checkout(props = {}, ctx) {
  const { cart, customer = ctx.customer } = props;
  const { t } = ctx;
  const { state, ...rest } = props;
  return view({
    block: 'fs-checkout', state: resolveState(props, !cart?.items?.length), props, ctx,
    attributes: { 'aria-label': t('core.checkout.title') },
    empty: { iconName: 'cart', heading: 1, title: t('core.cart.empty'), text: t('core.cart.empty_text'), action: { url: ctx.url('/products'), label: t('core.cart.browse') } },
    ready: () => html`<h1 class="fs-checkout__title">${t('core.checkout.title')}</h1>
    ${slot('checkout.before', ctx)}
    <ol class="fs-checkout__steps" aria-label="${t('core.checkout.progress')}">
      <li class="fs-checkout__step" data-done="true">${mark(true)}${t('core.cart.title')}</li>
      <li class="fs-checkout__step"${customer ? html` data-done="true"` : html` aria-current="step"`}>${mark(customer)}${t('core.checkout.step_account')}</li>
      <li class="fs-checkout__step"${customer ? html` aria-current="step"` : ''}>${mark(false)}${t('core.checkout.step_details')}</li>
    </ol>
    <div class="fs-checkout__columns">
      <div class="fs-checkout__main">${customer
    ? checkoutForm(rest, ctx)
    : auth({ step: 'login', headingLevel: 2, embedded: true, subtitle: t('core.checkout.login_text'), redirect: ctx.url('/checkout'), country: rest.country }, ctx)}</div>
      <div class="fs-checkout__aside">${checkoutSummary({ cart, submit: Boolean(customer), method: customer ? activeMethod(offered(props.paymentMethods ?? [])) : undefined }, ctx)}</div>
    </div>`,
  });
}
