import { countryName, toE164 } from '../shared/countries.js';
import { lockSubmit, setFieldError, setFormError, toElement, validate, values, whileBusy } from './dom.js';

const ADDRESS_FIELDS = ['country', 'city', 'district', 'street', 'building', 'postalCode'];
const CITY_DELAY = 450;

export function checkoutBehaviour(env) {
  const { fs, root, ctx, components, t } = env;

  function destination(form) {
    const picked = form.querySelector('input[name="addressId"]:checked');
    if (picked && picked.value !== 'new') return { country: picked.dataset.fsCountry, city: picked.dataset.fsCity };
    return { country: form.elements.namedItem('address.country')?.value, city: form.elements.namedItem('address.city')?.value.trim() || undefined };
  }

  const shippingBox = (form) => form.querySelector('.fs-shipping');
  const checkedMethod = (form) => form.querySelector('input[name="shippingMethodId"]:checked')?.value ?? null;
  const keyOf = ({ country, city }) => `${country ?? ''}|${(city ?? '').toLowerCase()}`;
  const placeName = ({ country, city }) => [city, country && countryName(country, ctx.locale)].filter(Boolean).join(ctx.dir === 'rtl' ? '، ' : ', ');

  let run = null; // the latest refresh: { key, controller }
  let shown = null; // JSON of the methods on screen
  let chosen = null; // method to keep while the list is being replaced
  let tried = null; // destination of the last finished refresh, failed ones included: only a new place or "retry" loads again
  let cityTimer = null;

  function paint(form, props) {
    const box = shippingBox(form);
    const focused = box.contains(document.activeElement);
    const next = toElement(components.shipping({ ...props, retryAction: 'shipping.retry' }, ctx));
    next.tabIndex = -1;
    box.replaceWith(next);
    if (!focused) return;
    // Focus was in the list: wait on the group while loading, then return to the chosen (or first) control.
    const target = next.querySelector('input:checked') ?? next.querySelector('input, button') ?? next;
    target.focus({ preventScroll: true });
  }
  const announce = (form, message) => { const node = form.querySelector('[data-fs-shipping-status]'); if (node) node.textContent = message; };

  function finish(form, current) {
    if (run !== current) return;
    run = null;
    tried = current.key;
    form.removeAttribute('data-fs-refreshing');
    if (form.getAttribute('aria-busy') !== 'true') lockSubmit(form, false);
  }

  /** Load the methods that serve the destination, keep the choice if it is still offered, and let the server reprice the cart. */
  async function refreshShipping(form, { force = false, quiet = false } = {}) {
    if (!form?.isConnected || !shippingBox(form)) return;
    clearTimeout(cityTimer);
    const place = destination(form);
    const key = keyOf(place);
    if (!force && key === (run?.key ?? tried)) return;
    run?.controller.abort();
    const current = { key, controller: new AbortController() };
    run = current;
    if (form.querySelector('input[name="shippingMethodId"]')) chosen = checkedMethod(form);
    form.dataset.fsRefreshing = 'true';
    lockSubmit(form, true);
    shippingBox(form).setAttribute('aria-busy', 'true');
    if (!quiet) {
      paint(form, { state: 'loading', methods: Array(form.querySelectorAll('input[name="shippingMethodId"]').length).fill(null) });
      shown = null;
      announce(form, t('core.shipping.loading'));
    }
    let methods;
    try {
      const result = await fs.api.get('/shipping/methods', { query: { country: place.country, city: place.city }, signal: current.controller.signal });
      methods = Array.isArray(result) ? result : result?.items ?? [];
    } catch (error) {
      if (run !== current || !form.isConnected) return;
      shown = null;
      paint(form, { state: 'error', errorMessage: t('core.shipping.failed') });
      announce(form, ''); // the error panel is an alert already
      finish(form, current);
      if (!error?.code) throw error;
      return;
    }
    if (run !== current || !form.isConnected) return;

    const kept = methods.some((m) => m.id === chosen) ? chosen : null;
    const dropped = chosen !== null && kept === null;
    chosen = kept;
    const json = JSON.stringify([methods, place.country]);
    if (json === shown && checkedMethod(form) === kept) shippingBox(form).removeAttribute('aria-busy');
    else paint(form, { methods, selected: kept, place: placeName(place) });
    shown = json;
    if (dropped && methods.length) setFieldError(form, 'shippingMethodId', t('core.shipping.choose_again'));
    if (!quiet || dropped || !methods.length) {
      announce(form, [methods.length ? t('core.shipping.available', { count: methods.length }) : t('core.shipping.not_served', { place: placeName(place) }), dropped && methods.length && t('core.shipping.choose_again')].filter(Boolean).join(' '));
    }

    await fs.cart.settled();
    if (run !== current || !form.isConnected) return;
    const cart = fs.cart.current;
    const moved = keyOf({ country: cart?.shippingCountry, city: cart?.shippingCity }) !== key;
    try {
      // null clears a method that does not serve the new destination, so its price leaves the totals.
      if ((cart?.shippingMethod?.id ?? null) !== kept || (kept && moved)) await fs.cart.setShipping({ methodId: kept, country: place.country, city: place.city });
    } catch (error) {
      if (run === current) chooseFailed(form, error);
    } finally { finish(form, current); }
  }

  function chooseFailed(form, error) {
    const id = fs.cart.current?.shippingMethod?.id;
    for (const radio of form.querySelectorAll('input[name="shippingMethodId"]')) radio.checked = radio.value === id;
    env.formFail(form, error, 'shippingMethodId');
  }
  env.action('cart.shipping', async (input) => {
    const { form } = input;
    if (run) return; // the refresh in progress reads the checked method itself
    setFieldError(form, 'shippingMethodId', null);
    const { country, city } = destination(form);
    try { await fs.cart.setShipping({ methodId: input.value, country, city }); } catch (error) { if (!run) chooseFailed(form, error); }
  });
  env.action('shipping.retry', (button) => refreshShipping(button.closest('form'), { force: true }));
  env.action('address.select', (input) => {
    const fresh = input.form.querySelector('[data-fs-new-address]');
    if (fresh) { fresh.hidden = input.value !== 'new'; fresh.disabled = input.value !== 'new'; }
    return refreshShipping(input.form);
  });
  const inCheckout = (target) => target.form?.dataset.fsForm === 'checkout.submit';
  const onChange = ({ target }) => {
    if (['address.country', 'address.city'].includes(target.name) && inCheckout(target)) refreshShipping(target.form).catch(env.fail);
  };
  const onInput = ({ target }) => {
    if (target.name !== 'address.city' || !inCheckout(target)) return;
    clearTimeout(cityTimer);
    cityTimer = setTimeout(() => refreshShipping(target.form).catch(env.fail), CITY_DELAY);
  };
  root.addEventListener('change', onChange);
  root.addEventListener('input', onInput);

  /** An order that needs delivery cannot go out without a method, whatever state the list is in. */
  function hasShipping(form) {
    const box = shippingBox(form);
    if (!box || checkedMethod(form)) return true;
    const failed = box.dataset.fsState === 'error';
    setFormError(form, failed ? t('core.shipping.failed') : t('core.shipping.not_served', { place: placeName(destination(form)) }));
    form.querySelector('[data-fs-form-error]').focus();
    return false;
  }

  function payload(form) {
    const data = values(form);
    const contact = { name: data['contact.name'], phone: toE164(data['contact.phone'], ctx.store?.country) ?? data['contact.phone'] };
    if (data['contact.email']) contact.email = data['contact.email'];
    const body = { contact, paymentMethod: data.paymentMethod };
    if (data.addressId && data.addressId !== 'new') body.addressId = data.addressId;
    else if (data['address.country']) {
      body.address = { name: contact.name, phone: contact.phone };
      for (const name of ADDRESS_FIELDS) if (data[`address.${name}`]) body.address[name] = data[`address.${name}`];
    }
    if (data.shippingMethodId) body.shippingMethodId = data.shippingMethodId;
    if (data.useWallet) body.useWallet = true;
    return body;
  }

  env.form('checkout.submit', (form) => {
    // A city still being debounced, or a list still loading: nothing may be ordered against the old destination.
    if (shippingBox(form) && tried !== null && keyOf(destination(form)) !== tried) refreshShipping(form).catch(env.fail);
    if (run) return undefined;
    if (!validate(form, t) || !hasShipping(form)) return undefined;
    return whileBusy(form, async () => {
      await fs.cart.settled(); // the order must match what the shopper sees
      let order;
      try { order = await fs.orders.create(payload(form)); } catch (error) {
        // Stock, coupon or delivery changed since the page loaded: show the current cart next to the reason.
        if (error.status === 409 || error.status === 422) await fs.cart.refresh().catch(() => {});
        throw error;
      }
      const page = ctx.url(`/order/${encodeURIComponent(order.number)}`);
      // From here the order exists: "back" from the gateway must land on it, not on an empty checkout.
      window.history.replaceState(null, '', page);
      env.leaving = true;
      let next = page;
      const offline = ['cod', 'bank_transfer'].includes(order.payment?.method);
      if (order.status === 'pending_payment' && order.payment?.status !== 'paid' && !offline) {
        env.toast({ message: t('core.payment.redirecting') });
        try { next = (await fs.payments.create(order.number)).redirectUrl || page; } catch { /* the order page offers to pay again */ }
      }
      env.navigate(next);
      return env.never(); // stay locked until the next page loads
    });
  });
  const form = root.querySelector('.fs-checkout-form');
  // The page may have been rendered for an earlier destination. Runs after initCore has set the cart.
  if (form && !ctx.preview) queueMicrotask(() => refreshShipping(form, { force: true, quiet: true }).catch(env.fail));
  return () => {
    run?.controller.abort();
    run = null;
    clearTimeout(cityTimer);
    root.removeEventListener('change', onChange);
    root.removeEventListener('input', onInput);
  };
}
