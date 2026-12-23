import { lockSubmit, replaceView, validate, values, whileBusy } from './dom.js';
import { confirmChange } from './motion.js';

/** Cart behaviours. The page shows amounts from the last server cart only. */
export function cartBehaviour(env) {
  const { fs, root, ctx, components, toast, t, fail } = env;
  const wanted = new Map(); // item id -> latest quantity chosen by the shopper, until the server answers

  const views = () => root.querySelectorAll('[data-fs-view="cart"], [data-fs-view="checkout-summary"]');
  const markBusy = (busy) => { for (const view of views()) { if (busy) view.setAttribute('aria-busy', 'true'); else view.removeAttribute('aria-busy'); } };

  /** Spoken after the server confirms a quantity; the numbers on screen already show it. */
  const spoken = document.createElement('p');
  spoken.className = 'fs-app__sr';
  spoken.setAttribute('role', 'status');
  root.append(spoken);
  function say(id) {
    const cart = fs.cart.current;
    const item = cart?.items.find((i) => i.id === id);
    if (item) spoken.textContent = t('core.cart.updated', { title: item.title, quantity: item.quantity, total: ctx.formatMoney(cart.totals.total) });
  }

  function syncStepper(input) {
    const value = Number(input.value);
    const box = input.closest('.fs-cart-quantity');
    const down = box.querySelector('[data-fs-action="cart.decrement"]');
    const up = box.querySelector('[data-fs-action="cart.increment"]');
    const held = document.activeElement === down || document.activeElement === up ? document.activeElement : null;
    down.disabled = value <= Number(input.min || 1);
    up.disabled = input.max !== '' && value >= Number(input.max);
    if (held?.disabled) input.focus();
  }
  function paintQuantities() {
    for (const input of root.querySelectorAll('.fs-cart-quantity__input[data-fs-id]')) {
      const id = input.dataset.fsId;
      const value = wanted.get(id)?.quantity ?? fs.cart.current?.items.find((i) => i.id === id)?.quantity;
      if (value !== undefined) input.value = value;
      syncStepper(input);
    }
  }

  function render(cart) {
    for (const node of root.querySelectorAll('[data-fs-bind="cart.count"]')) {
      const count = Number(cart.itemCount) || 0;
      const label = node.querySelector('bdi') ?? node;
      const changed = label.textContent !== String(count);
      node.hidden = count === 0;
      label.textContent = String(count);
      if (changed && count) confirmChange(node);
    }
    const page = root.querySelector('.fs-checkout');
    if (page && cart.items.length === 0) { replaceView(page, components.checkout({ cart, customer: ctx.customer }, ctx)); return; }
    const method = env.paymentQuote?.(cart);
    const totalNode = () => root.querySelector('.fs-price-calculator__row--total dd');
    const totalBefore = totalNode()?.textContent;
    for (const view of views()) {
      const code = view.querySelector('.fs-coupon__code')?.textContent;
      const next = view.dataset.fsView === 'cart' ? replaceView(view, components.cart({ cart }, ctx)) : replaceView(view, components.checkoutSummary({
        cart, submit: view.dataset.fsSubmit === 'true', method,
        ways: [...view.querySelectorAll('.fs-checkout-summary__way')].map((n) => n.textContent), open: view.querySelector('.fs-checkout-summary__box')?.open,
      }, ctx));
      if (code && code === next?.querySelector('.fs-coupon__code')?.textContent) next.querySelector('.fs-coupon__applied').dataset.fsSeen = 'true'; // its entrance plays once
    }
    for (const node of root.querySelectorAll('.fs-checkout__detail[data-fs-count]')) node.textContent = t('core.cart.items', { count: cart.itemCount });
    for (const node of root.querySelectorAll('[data-fs-bind="cart.total"]')) node.textContent = ctx.formatMoney(method?.total ?? cart.totals.total);
    if (totalBefore && totalBefore !== totalNode()?.textContent) confirmChange(totalNode());
    if (cart.shippingMethod) for (const radio of root.querySelectorAll('.fs-shipping input[type="radio"]')) radio.checked = radio.value === cart.shippingMethod.id;
    paintQuantities();
    // A checkout form being submitted, or waiting for delivery methods, keeps its (re-rendered) button locked.
    const form = root.querySelector('.fs-checkout-form[aria-busy="true"], .fs-checkout-form[data-fs-refreshing]');
    if (form) lockSubmit(form, true);
    if (wanted.size) markBusy(true);
  }

  env.renderCart = () => { if (fs.cart.current) render(fs.cart.current); };
  fs.event.on('fs:cart:updated', ({ cart }) => render(cart));
  fs.event.on('fs:cart:failed', ({ action }) => {
    if (action === 'refresh') return;
    if (fs.cart.current) render(fs.cart.current); // back to the last state the server confirmed
    else markBusy(false);
  });

  async function setQuantity(input, quantity) {
    const id = input.dataset.fsId;
    const min = Number(input.min || 1);
    const max = input.max === '' ? Infinity : Number(input.max);
    const next = Math.min(Math.max(Math.trunc(Number(quantity)) || min, min), max);
    input.value = next;
    syncStepper(input);
    if (!id) { input.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const mark = { quantity: next };
    wanted.set(id, mark);
    markBusy(true);
    try { await fs.cart.setQuantity(id, next); if (wanted.get(id) === mark) say(id); } catch (error) { if (wanted.get(id) === mark) fail(error); } finally {
      if (wanted.get(id) === mark) wanted.delete(id);
      if (!wanted.size) markBusy(false);
      paintQuantities();
    }
  }
  const step = (delta) => (button) => {
    const input = button.closest('.fs-cart-quantity')?.querySelector('input');
    return input && setQuantity(input, Number(input.value) + delta);
  };
  const added = () => toast({ message: t('core.cart.added'), type: 'success', action: { url: ctx.url('/cart'), label: t('core.cart.view') } });

  /** A removed line can be put back only if nothing in it is lost: no booked time, and no answers typed on the product page. */
  async function canPutBack(item) {
    if (!item?.available || !item.variantId || item.booking || item.type === 'booking') return false;
    try { return !(await fs.catalog.product(item.slug)).fields?.length; } catch { return false; }
  }
  async function putBack({ productId, variantId, quantity }) {
    await fs.cart.add({ productId, variantId, quantity });
    added();
  }

  env.action('cart.add', (button) => whileBusy(button, async () => {
    const line = { productId: button.dataset.fsProductId, quantity: Number(button.dataset.fsQuantity) || 1 };
    if (button.dataset.fsVariantId) line.variantId = button.dataset.fsVariantId;
    await fs.cart.add(line);
    added();
  }));
  env.form('cart.add', (form) => {
    if (!validate(form, t)) return undefined;
    return whileBusy(form, async () => {
      const data = values(form);
      const line = { productId: data.productId, quantity: Number(data.quantity) || 1 };
      if (data.variantId) line.variantId = data.variantId;
      if (data.bookingSlotId) line.bookingSlotId = data.bookingSlotId;
      const extra = Object.entries(data).filter(([k, v]) => k.startsWith('fields.') && v !== '').map(([k, v]) => [k.slice(7), v]);
      if (extra.length) line.fields = Object.fromEntries(extra);
      await fs.cart.add(line);
      added();
    });
  });
  env.action('cart.increment', step(1));
  env.action('cart.decrement', step(-1));
  env.action('cart.quantity', (input) => setQuantity(input, input.value));
  env.action('cart.remove', (button) => whileBusy(button, async () => {
    markBusy(true);
    const item = fs.cart.current?.items.find((i) => i.id === button.dataset.fsId);
    const undoable = canPutBack(item);
    try { await fs.cart.remove(button.dataset.fsId); } finally { markBusy(false); }
    wanted.delete(button.dataset.fsId);
    const action = await undoable && { label: t('core.action.undo'), run: () => { putBack(item).catch(fail); } };
    toast({ message: item ? t('core.cart.removed_item', { title: item.title }) : t('core.cart.removed'), type: 'success', action: action || undefined });
  }));
  env.action('coupon.remove', (button) => whileBusy(button, async () => {
    await fs.cart.removeCoupon();
    toast({ message: t('core.coupon.removed'), type: 'success' });
  }));
  env.form('coupon.apply', (form) => {
    if (!validate(form, t)) return undefined;
    return whileBusy(form, async () => {
      try {
        await fs.cart.applyCoupon(values(form).code);
        toast({ message: t('core.coupon.applied'), type: 'success' });
      } catch (error) {
        // The failed render replaced the form, so show the reason on the live one.
        env.formFail(root.querySelector('[data-fs-form="coupon.apply"]') ?? form, error, 'code');
      }
    });
  });
  env.action('currency.set', async (control) => {
    const currency = control.value || control.dataset.fsValue;
    if (!currency || currency === ctx.currency) return;
    control.setAttribute('aria-busy', 'true');
    try {
      await fs.cart.setCurrency(currency);
      env.navigate(null); // every price on the page depends on it
    } catch (error) {
      if (control.tagName === 'SELECT') control.value = ctx.currency;
      throw error;
    } finally { control.removeAttribute('aria-busy'); }
  });

  // Other tabs, and pages restored by the back button, may hold an old cart.
  let channel = null;
  if (!ctx.preview && 'BroadcastChannel' in window) {
    channel = new BroadcastChannel('fs-cart');
    channel.onmessage = () => { fs.cart.refresh().catch(() => {}); };
    fs.event.on('fs:cart:updated', ({ action }) => { if (action !== 'refresh') channel?.postMessage('changed'); });
  }
  env.onRestore(() => { fs.cart.refresh().catch(() => {}); });
  return () => { channel?.close(); channel = null; };
}
