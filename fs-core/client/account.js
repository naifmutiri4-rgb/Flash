import { isManual } from '../orders/manual-payment.js';
import { toE164 } from '../shared/countries.js';
import { replaceView, validate, values, whileBusy } from './dom.js';

const listOf = (result) => (Array.isArray(result) ? result : result?.items ?? []);

/** Subscriptions, address book and wishlist. */
export function accountBehaviour(env) {
  // Phones: the sections scroll sideways, so the open one is brought into view (never moves the page).
  const here = env.root.querySelector('.fs-account__side .fs-sidebar__link[aria-current="page"]');
  here?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
  const { fs, root, ctx, components, t, toast } = env;

  async function refreshSubscriptions() {
    const view = root.querySelector('.fs-subscription');
    if (view) replaceView(view, components.subscription({ subscriptions: listOf(await fs.subscriptions.list()) }, ctx));
  }
  env.action('subscription.renew', (button) => whileBusy(button, async () => {
    const result = await fs.subscriptions.renew(button.dataset.fsId);
    const order = result?.order ?? result;
    let url = result?.redirectUrl;
    if (!url && order?.number) {
      url = ctx.url(`/order/${encodeURIComponent(order.number)}`);
      if (order.status === 'pending_payment' && !isManual(order.payment)) {
        try { url = (await fs.payments.create(order.number)).redirectUrl || url; } catch { /* the order page offers to pay */ }
      }
    }
    if (url) { env.leaving = true; env.navigate(url); return env.never(); }
    toast({ message: t('core.subscription.renewed'), type: 'success' });
    return refreshSubscriptions();
  }));
  env.action('subscription.cancel', async (button) => {
    const sure = await env.confirm({ title: t('core.subscription.cancel_title'), text: t('core.subscription.cancel_text'), confirm: t('core.subscription.cancel') });
    if (!sure) return;
    await whileBusy(button, async () => {
      await fs.subscriptions.cancel(button.dataset.fsId);
      toast({ message: t('core.subscription.cancelled'), type: 'success' });
      await refreshSubscriptions();
    });
  });

  const book = () => root.querySelector('[data-fs-view="addresses"]');
  function edit(address) {
    env.dialog({
      id: 'fs-address-dialog', title: t(address ? 'core.address.edit_title' : 'core.address.new'),
      body: components.address({ mode: 'form', address, country: book()?.dataset.fsCountry }, ctx),
    });
  }
  async function refreshBook() {
    const view = book();
    if (view) replaceView(view, components.address({ mode: 'manage', addresses: listOf(await fs.addresses.list()), country: view.dataset.fsCountry }, ctx));
  }
  env.action('address.new', () => edit(undefined));
  env.action('address.edit', (button) => edit(JSON.parse(button.closest('[data-fs-address]').dataset.fsAddress)));
  env.action('address.remove', async (button) => {
    if (!await env.confirm({ title: t('core.address.remove_title'), text: t('core.address.remove_text'), confirm: t('core.action.remove') })) return;
    await whileBusy(button, async () => {
      await fs.addresses.remove(button.dataset.fsId);
      toast({ message: t('core.address.removed'), type: 'success' });
      await refreshBook();
    });
  });
  env.form('address.save', (form) => {
    if (!validate(form, t)) return undefined;
    return whileBusy(form, async () => {
      const value = { ...values(form), isDefault: form.elements.namedItem('isDefault').checked };
      if (value.phone) value.phone = toE164(value.phone, value.country) ?? value.phone;
      if (form.dataset.fsId) await fs.addresses.update(form.dataset.fsId, value); else await fs.addresses.create(value);
      await refreshBook();
      env.overlays.close(form.closest('[data-fs-overlay]') ?? undefined);
      toast({ message: t('core.address.saved'), type: 'success' });
    });
  });

  env.action('wishlist.toggle', async (button) => {
    if (button.getAttribute('aria-busy') === 'true') return;
    const saved = button.getAttribute('aria-pressed') === 'true';
    const id = button.dataset.fsProductId;
    button.setAttribute('aria-busy', 'true');
    try {
      if (saved) await fs.wishlist.remove(id); else await fs.wishlist.add(id);
      toast({ message: t(saved ? 'core.wishlist.removed' : 'core.wishlist.added'), type: 'success' });
    } finally { button.removeAttribute('aria-busy'); }
  });
  fs.event.on('fs:wishlist:updated', ({ productId, saved }) => {
    for (const node of root.querySelectorAll(`[data-fs-action="wishlist.toggle"][data-fs-product-id="${CSS.escape(String(productId))}"]`)) node.setAttribute('aria-pressed', String(saved));
  });
}
