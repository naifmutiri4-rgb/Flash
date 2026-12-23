import { html } from '../shared/html.js';
import { view, resolveState } from '../shared/state.js';
import { icon } from '../shared/icons.js';
import { slot } from '../shared/slot.js';
import { activeMethod, methodName, offered } from '../payment/payment-methods.js';
import { auth } from '../auth/auth.js';
import { checkoutForm } from './checkout-form.js';
import { checkoutSummary } from './checkout-summary.js';

const mark = (done, number) => html`<span class="fs-checkout__dot" aria-hidden="true">${done ? icon('check', { size: 18 }) : number}</span>`;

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
      <li class="fs-checkout__step" data-done="true">${mark(true, 1)}<span>${t('core.cart.title')}</span><span class="fs-checkout__detail" data-fs-count>${t('core.cart.items', { count: cart.itemCount })}</span></li>
      <li class="fs-checkout__step"${customer ? html` data-done="true"` : html` aria-current="step"`}>${mark(customer, 2)}<span>${t('core.checkout.step_account')}</span>${customer?.name && html`<span class="fs-checkout__detail"><bdi>${customer.name}</bdi></span>`}</li>
      <li class="fs-checkout__step"${customer ? html` aria-current="step"` : ''}>${mark(false, 3)}<span>${t('core.checkout.step_details')}</span></li>
    </ol>
    <div class="fs-checkout__columns">
      <div class="fs-checkout__main">${customer
    ? checkoutForm(rest, ctx)
    : auth({ step: 'login', headingLevel: 2, embedded: true, subtitle: t('core.checkout.login_text'), redirect: ctx.url('/checkout'), country: rest.country }, ctx)}</div>
      <div class="fs-checkout__aside">${checkoutSummary({ cart, submit: Boolean(customer), ways: customer ? offered(props.paymentMethods ?? []).filter((m) => !m.disabled).map((m) => methodName(m, ctx)) : [], method: customer ? activeMethod(offered(props.paymentMethods ?? [])) : undefined }, ctx)}</div>
    </div>`,
  });
}
