import { html, safeUrl } from '../shared/html.js';
import { button as buttonMarkup } from '../shared/ui.js';
import * as core from '../index.js';
import { setFieldError, setFormError, showFieldErrors, toElement } from './dom.js';
import { createOverlays } from './overlay.js';
import { createToasts } from './toast.js';
import { cartBehaviour } from './cart.js';
import { authBehaviour } from './auth.js';
import { checkoutBehaviour } from './checkout.js';
import { paymentBehaviour } from './payment.js';
import { accountBehaviour } from './account.js';
import { pageLoadingBehaviour } from './loading.js';

const started = new WeakMap();
const isControl = (element) => element.matches('select, input, textarea');

/**
 * Attach the core behaviours to a server-rendered page.
 * Returns { toast, confirm, dialog, openModal, closeModal, action, form, destroy }; `action(name, fn)` adds a delegated handler.
 */
export function initCore({ fs, root = document.getElementById('fs-app'), components, ctx: pageCtx, cart, navigate } = {}) {
  if (started.has(root)) return started.get(root);
  const ctx = { ...pageCtx, client: true };
  const { t } = ctx;
  const all = { ...components, ...core }; // core wins: a custom component can never replace a transactional one
  const actions = new Map();
  const forms = new Map();
  const restore = [];
  const overlays = createOverlays(root);
  const toast = createToasts(root, ctx);

  function describe(error) {
    if (error?.code === 'NETWORK') return t('core.errors.network');
    if (error?.code === 'TIMEOUT') return t('core.errors.timeout');
    if (error?.code === 'PREVIEW_DISABLED') return t('core.errors.preview');
    if (error?.status === 429) return t('core.errors.rate_limited');
    if (error?.status === 401) return t('core.errors.login');
    const known = t(`core.errors.${error?.code}`);
    if (!known.startsWith('core.')) return known;
    // The API answers in English; other languages get the translated general message instead.
    if (error?.status >= 400 && error.status < 500 && error.message && error.message !== error.code && ctx.locale.startsWith('en')) return error.message;
    return t('core.errors.default');
  }
  function fail(error) {
    if (error?.code === 'ABORTED') return;
    toast({ message: describe(error), type: 'error' });
    if (error?.status === 401 && !root.querySelector('.fs-auth')) {
      env.navigate(`${ctx.url('/login')}?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    } else if (!error?.code) fs.event.emit('fs:error', { error, source: 'core' }); // a bug, not an API answer
  }
  /** Show an API error inside its form: fields first, then the given field, then the form alert. */
  function formFail(form, error, fieldName) {
    if (!error?.code || error.code === 'ABORTED' || (error.status === 401 && !form.closest('.fs-auth'))) { fail(error); return; }
    if (error.code !== 'CART_CHANGED' && error.fields && Object.keys(error.fields).length) {
      const rest = showFieldErrors(form, error.fields, t);
      if (rest.length && !setFormError(form, rest.join(' '))) toast({ message: rest.join(' '), type: 'error' });
      return;
    }
    const message = describe(error);
    const target = fieldName && setFieldError(form, fieldName, message);
    if (target) { if (target.matches('input')) target.focus(); return; }
    const link = error.code === 'TOO_MANY_OPEN_ORDERS' ? { url: ctx.url('/orders'), label: t('core.order.all') } : null;
    if (setFormError(form, message, link)) form.querySelector('[data-fs-form-error]').focus();
    else toast({ message, type: 'error' });
  }

  function dialog({ id, title, body, footer, size, alert }) {
    root.querySelector(`#${CSS.escape(id)}`)?.remove();
    const element = toElement(all.modal({ id, title, body, footer, size, alert }, ctx));
    root.append(element);
    return new Promise((resolve) => {
      overlays.open(element, { onClose: (result) => { element.remove(); resolve(result); } });
    });
  }
  const confirm = ({ title, text, confirm: label }) => dialog({
    id: 'fs-confirm', title, size: 'sm', alert: true, body: html`<p>${text}</p>`,
    footer: html`${buttonMarkup({ label: t('core.action.cancel'), variant: 'secondary', action: 'modal.close', attributes: { 'data-fs-autofocus': true } })}${buttonMarkup({ label, variant: 'danger', action: 'dialog.confirm' })}`,
  }).then(Boolean);

  const env = {
    fs, root, ctx, t, components: all, overlays, toast, fail, formFail, dialog, confirm, leaving: false,
    action: (name, handler) => { actions.set(name, handler); },
    form: (name, handler) => { forms.set(name, handler); },
    onRestore: (handler) => { restore.push(handler); },
    never: () => new Promise(() => {}),
    /** null reloads. Only http(s) and local URLs can be followed. */
    navigate: navigate ?? ((url) => {
      if (url === null) { window.location.reload(); return; }
      const target = safeUrl(url);
      if (target !== '#' && !/^(mailto|tel):/i.test(target)) window.location.assign(target);
    }),
  };

  function toggleMenu(trigger, open) {
    trigger.setAttribute('aria-expanded', String(open));
    const menu = document.getElementById(trigger.getAttribute('aria-controls'));
    if (menu) menu.hidden = !open;
  }
  function closeMenus(except) {
    for (const trigger of root.querySelectorAll('[data-fs-action="nav.toggle"][aria-expanded="true"]')) if (trigger !== except) toggleMenu(trigger, false);
  }
  env.action('nav.toggle', (trigger) => { const open = trigger.getAttribute('aria-expanded') !== 'true'; closeMenus(trigger); toggleMenu(trigger, open); });
  env.action('nav.open', (trigger) => overlays.open(root.querySelector('#fs-mobile-nav'), { opener: trigger }));
  env.action('modal.open', (trigger) => overlays.open(document.getElementById(trigger.dataset.fsTarget), { opener: trigger }));
  env.action('modal.close', (trigger) => overlays.close(trigger.closest('[data-fs-overlay]') ?? undefined));
  env.action('dialog.confirm', (trigger) => overlays.close(trigger.closest('[data-fs-overlay]'), true));
  env.action('toast.close', (trigger) => trigger.closest('[data-fs-toast]')?.remove());
  env.action('ui.retry', () => env.navigate(null));
  env.action('secret.toggle', (trigger) => {
    const show = trigger.getAttribute('aria-pressed') !== 'true';
    trigger.setAttribute('aria-pressed', String(show));
    trigger.parentElement.querySelector('code').textContent = show ? trigger.dataset.fsValue : trigger.dataset.fsMask;
  });
  env.action('copy', async (trigger) => {
    try { await navigator.clipboard.writeText(trigger.dataset.fsValue); toast({ message: t('core.message.copied'), type: 'success' }); } catch { toast({ message: t('core.message.copy_failed'), type: 'error' }); }
  });

  const cleanups = [cartBehaviour, authBehaviour, checkoutBehaviour, paymentBehaviour, accountBehaviour, pageLoadingBehaviour].map((behaviour) => behaviour(env));

  // Handlers start synchronously so their busy lock is in place before a second click can arrive.
  function run(handler, element, event, onError) {
    try { Promise.resolve(handler(element, event)).catch(onError); } catch (error) { onError(error); }
  }
  function dispatch(element, event) {
    const handler = actions.get(element.dataset.fsAction);
    if (!handler) return; // fs-custom and fs-storefront have actions of their own
    if (!isControl(element)) event.preventDefault();
    if (!element.disabled) run(handler, element, event, fail);
  }
  const onClick = (event) => {
    if (!event.target.closest('[data-fs-disclosure]')) closeMenus();
    const element = event.target.closest('[data-fs-action]');
    if (element && root.contains(element) && !isControl(element)) dispatch(element, event);
  };
  const onChange = (event) => {
    if (event.target.hasAttribute?.('data-fs-action') && isControl(event.target)) dispatch(event.target, event);
  };
  const onInput = ({ target }) => {
    if (target.name && target.form && target.getAttribute('aria-invalid') === 'true') setFieldError(target.form, target.name, null);
  };
  const onSubmit = (event) => {
    const form = event.target.closest('[data-fs-form]');
    const handler = form && forms.get(form.dataset.fsForm);
    if (!handler) return;
    event.preventDefault();
    if (form.getAttribute('aria-busy') !== 'true') run(handler, form, event, (error) => formFail(form, error));
  };
  const onKeydown = (event) => {
    if (overlays.onKeydown(event)) return;
    if (event.key === 'Escape') {
      const open = root.querySelector('[data-fs-action="nav.toggle"][aria-expanded="true"]');
      if (open) { closeMenus(); open.focus(); }
    }
  };
  const onPageshow = (event) => {
    if (!event.persisted) return;
    if (env.leaving) window.location.reload();
    else for (const handler of restore) handler();
  };
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  root.addEventListener('input', onInput);
  root.addEventListener('submit', onSubmit);
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('pageshow', onPageshow);

  if (cart) fs.cart.set(cart);
  else if (!ctx.preview && root.querySelector('.fs-checkout-form, [data-fs-view="cart"]')) fs.cart.refresh().catch(() => {});

  const api = {
    toast, confirm, dialog, action: env.action, form: env.form, closeModal: overlays.close,
    openModal: (target, options) => overlays.open(typeof target === 'string' ? document.getElementById(target) : target, options),
    destroy() {
      root.removeEventListener('click', onClick);
      root.removeEventListener('change', onChange);
      root.removeEventListener('input', onInput);
      root.removeEventListener('submit', onSubmit);
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('pageshow', onPageshow);
      for (const cleanup of cleanups) cleanup?.();
      started.delete(root);
    },
  };
  started.set(root, api);
  fs.event.emit('fs:app:initiated', { locale: ctx.locale, currency: ctx.currency, page: root.dataset.fsPage ?? null });
  return api;
}
