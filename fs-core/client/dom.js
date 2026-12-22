// DOM helpers shared by the behaviours. HTML always comes from SafeHtml templates.
import { SafeHtml } from '../shared/html.js';
import { toE164 } from '../shared/countries.js';

export function toElement(markup, doc = document) {
  if (!(markup instanceof SafeHtml)) throw new TypeError('Expected SafeHtml');
  const template = doc.createElement('template');
  template.innerHTML = markup.toString().trim();
  return template.content.firstElementChild;
}

function focusKey(element) {
  if (!element) return null;
  const action = element.getAttribute('data-fs-action');
  if (action) {
    const id = element.getAttribute('data-fs-id');
    return `[data-fs-action="${CSS.escape(action)}"]${id ? `[data-fs-id="${CSS.escape(id)}"]` : ''}`;
  }
  return element.id ? `#${CSS.escape(element.id)}` : null;
}

/** Swap a component for a fresh render, keeping merchant slot content, typed coupon text, scroll and keyboard focus. */
export function replaceView(current, markup) {
  const next = toElement(markup, current.ownerDocument);
  const active = current.contains(document.activeElement) ? document.activeElement : null;
  const key = focusKey(active);
  for (const old of current.querySelectorAll('[data-fs-slot]')) {
    const target = next.querySelector(`[data-fs-slot="${CSS.escape(old.dataset.fsSlot)}"]`);
    if (target && old.childNodes.length) target.replaceWith(old);
  }
  const draft = current.querySelector('.fs-coupon__form [name="code"]');
  const scroller = current.querySelector('.fs-checkout-summary__items')?.scrollTop;
  current.replaceWith(next);
  const freshDraft = next.querySelector('.fs-coupon__form [name="code"]');
  if (draft?.value && freshDraft) freshDraft.value = draft.value;
  if (scroller) { const list = next.querySelector('.fs-checkout-summary__items'); if (list) list.scrollTop = scroller; }
  if (active) {
    let target = next.contains(active) ? active : key && next.querySelector(key);
    if (!target || target.disabled) {
      // The control is gone (item removed, limit reached): stay nearby instead of dropping to <body>.
      const id = active.getAttribute('data-fs-id');
      target = (id && next.querySelector(`input[data-fs-id="${CSS.escape(id)}"]`)) || next.querySelector('h1, h2');
      if (target && !target.matches('input') && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    }
    target?.focus({ preventScroll: true });
  }
  return next;
}

export function setBusy(target, busy) {
  if (!target) return;
  if (busy) target.setAttribute('aria-busy', 'true'); else target.removeAttribute('aria-busy');
  if (target.tagName !== 'FORM') {
    // Not `disabled`: that would drop keyboard focus to <body>. whileBusy() ignores repeated clicks.
    if (busy) target.setAttribute('aria-disabled', 'true'); else target.removeAttribute('aria-disabled');
    return;
  }
  lockSubmit(target, busy);
}

/** Lock only the submit buttons, including those tied to the form from outside. */
export function lockSubmit(form, locked) {
  for (const control of form.elements) {
    if (control.type !== 'submit') continue;
    control.disabled = locked;
    if (locked) control.setAttribute('aria-busy', 'true'); else control.removeAttribute('aria-busy');
  }
}

/** Runs one task per element at a time; submit buttons are disabled, other controls aria-disabled, both aria-busy. */
export async function whileBusy(target, task) {
  if (target.getAttribute('aria-busy') === 'true') return undefined;
  const focused = document.activeElement;
  setBusy(target, true);
  try { return await task(); } finally {
    setBusy(target, false);
    if (focused?.isConnected && document.activeElement === document.body) focused.focus({ preventScroll: true });
  }
}

/* ---- forms ---- */
const controlsNamed = (form, name) => [...form.elements].filter((c) => c.name === name);
const wrapperOf = (form, name) => form.querySelector(`[data-fs-field="${CSS.escape(name)}"]`);

export function setFieldError(form, name, message) {
  const controls = controlsNamed(form, name);
  const wrapper = wrapperOf(form, name) ?? controls[0]?.closest('[data-fs-field]');
  const node = wrapper?.querySelector('.fs-app__field-error')
    ?? document.getElementById(controls[0]?.getAttribute('aria-describedby')?.split(' ').pop() ?? '');
  if (node) { node.textContent = message ?? ''; node.hidden = !message; }
  for (const control of controls) {
    if (message) control.setAttribute('aria-invalid', 'true'); else control.removeAttribute('aria-invalid');
  }
  if (!message || !node) return null; // null = the message is not visible here; the caller shows it elsewhere
  return controls.find((c) => c.type !== 'hidden' && !c.disabled) ?? wrapper;
}

/** `link` = { url, label }: where the shopper can solve the problem. */
export function setFormError(form, message, link) {
  const node = form.querySelector('[data-fs-form-error]');
  if (!node) return false;
  node.textContent = message ?? '';
  if (message && link) {
    const a = document.createElement('a');
    a.className = 'fs-app__link';
    a.href = link.url;
    a.textContent = link.label;
    node.append(' ', a);
  }
  node.hidden = !message;
  return true;
}

export function clearErrors(form) {
  setFormError(form, null);
  for (const control of form.querySelectorAll('[aria-invalid="true"]')) control.removeAttribute('aria-invalid');
  for (const node of form.querySelectorAll('.fs-app__field-error:not([hidden])')) { node.textContent = ''; node.hidden = true; }
}

function flattenFields(fields, prefix = '', out = {}) {
  for (const [name, value] of Object.entries(fields ?? {})) {
    const key = prefix ? `${prefix}.${name}` : name;
    if (value && typeof value === 'object' && !Array.isArray(value)) flattenFields(value, key, out);
    else out[key] = String(Array.isArray(value) ? value[0] : value);
  }
  return out;
}

/** API field messages are short English codes: translate by meaning. Already translated text passes through. */
function readable(value, control, t) {
  if (/[^\x00-\x7f]/.test(value)) return value;
  if (/required|must be set|missing/i.test(value)) return t('core.validation.required');
  if (control?.type === 'email') return t('core.validation.email');
  if (control?.type === 'tel') return t('core.validation.phone');
  return t('core.validation.invalid');
}

/** Put field messages next to their controls and focus the first one. Returns the messages that had no control. */
export function showFieldErrors(form, fields, t, { translated = false } = {}) {
  const rest = [];
  const targets = [];
  for (const [name, value] of Object.entries(flattenFields(fields))) {
    const leaf = name.split('.').pop();
    const match = [...form.elements].find((c) => c.name === name) ?? [...form.elements].find((c) => c.name && c.name.split('.').pop() === leaf);
    const message = translated ? value : readable(value, match, t);
    const target = match || wrapperOf(form, name) ? setFieldError(form, match?.name ?? name, message) : null;
    if (target) targets.push(target); else rest.push(message);
  }
  targets.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  (targets[0]?.matches('input, select, textarea') ? targets[0] : targets[0]?.querySelector('input'))?.focus();
  return rest;
}

/** Client-side check for quick feedback only. The server validates everything again. */
export function validate(form, t) {
  const errors = {};
  const seen = new Set();
  for (const control of form.elements) {
    if (!control.name || control.matches(':disabled') || control.type === 'hidden' || control.closest('[hidden]') || seen.has(control.name)) continue;
    const value = control.value.trim();
    if (control.type === 'radio') {
      seen.add(control.name);
      if (!controlsNamed(form, control.name).some((c) => c.checked)) errors[control.name] = t(control.name === 'addressId' ? 'core.validation.address' : 'core.validation.choice');
    } else if (control.type === 'checkbox') {
      if (control.required && !control.checked) errors[control.name] = t('core.validation.required');
    } else if (control.required && !value) errors[control.name] = t('core.validation.required');
    else if (value && control.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) errors[control.name] = t('core.validation.email');
    else if (value && control.type === 'tel' && !toE164(value, form.elements.namedItem('country')?.value)) errors[control.name] = t('core.validation.phone');
  }
  clearErrors(form);
  if (!Object.keys(errors).length) return true;
  const rest = showFieldErrors(form, errors, t, { translated: true });
  if (rest.length || Object.keys(errors).length > 1) setFormError(form, t('core.checkout.fix_errors'));
  return false;
}

export const values = (form) => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
