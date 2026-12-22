import { replaceView, validate, values, whileBusy } from './dom.js';

const FIRST = 2000;
const MAX_DELAY = 12000;
const GIVE_UP = 4 * 60 * 1000;

export function paymentBehaviour(env) {
  const { fs, root, ctx, components, t, toast } = env;
  let timer = null;
  let stopped = false;

  env.action('payment.pay', (button) => whileBusy(button, async () => {
    const number = button.dataset.fsOrder;
    const payment = await fs.payments.create(number);
    toast({ message: t('core.payment.redirecting') });
    env.leaving = true;
    env.navigate(payment.redirectUrl || ctx.url(`/order/${encodeURIComponent(number)}`));
    return env.never();
  }));

  env.form('transfer.submit', (form) => {
    if (!validate(form, t)) return undefined;
    return whileBusy(form, async () => {
      const { reference, senderName } = values(form);
      const order = await fs.orders.submitTransfer(form.dataset.fsOrder, { reference, senderName: senderName || undefined });
      const page = replaceView(form.closest('.fs-order-confirmation'), components.orderConfirmation({ order }, ctx));
      const status = page.querySelector('.fs-payment-status'); // says the reference arrived and what happens next
      status.tabIndex = -1;
      status.focus();
    });
  });

  /** Ask the server until the payment leaves `pending`: growing delays, paused while the tab is hidden. */
  function watch(element) {
    const { fsPayment: paymentId, fsOrder: orderNumber } = element.dataset;
    if (!paymentId && !orderNumber) return;
    const started = Date.now();
    let delay = FIRST;
    const next = () => { if (!stopped) timer = setTimeout(check, delay); };
    async function check() {
      if (stopped || !element.isConnected) return;
      if (document.hidden) { document.addEventListener('visibilitychange', check, { once: true }); return; }
      try {
        const status = paymentId ? (await fs.payments.get(paymentId)).status : (await fs.orders.get(orderNumber)).payment.status;
        if (status !== 'pending') {
          fs.event.emit('fs:payment:status', { status, paymentId: paymentId ?? null, orderNumber: orderNumber ?? null });
          replaceView(element, components.paymentStatus({ status, paymentId, orderNumber, poll: false }, ctx));
          // Codes, links and totals of a paid order come from the server.
          if (root.querySelector('.fs-order-confirmation')) env.navigate(null);
          return;
        }
      } catch (error) {
        if (error.status >= 400 && error.status < 500 && error.status !== 429) return;
      }
      if (Date.now() - started > GIVE_UP) {
        element.removeAttribute('data-fs-poll');
        const text = element.querySelector('.fs-payment-status__text');
        if (text) text.textContent = t('core.payment.slow');
        return;
      }
      delay = Math.min(delay * 1.5, MAX_DELAY);
      next();
    }
    next();
  }
  const pending = root.querySelector('.fs-payment-status[data-fs-poll="true"]');
  if (pending) watch(pending);
  return () => { stopped = true; clearTimeout(timer); };
}
