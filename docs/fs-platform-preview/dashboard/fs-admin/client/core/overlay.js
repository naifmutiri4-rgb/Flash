import { h, uid, replace } from './dom.js';
import { t } from './i18n.js';
import { icon } from './icons.js';
import { button, errorText, alertBox } from './ui.js';
import { takeAway } from './motion.js';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[contenteditable="true"],[tabindex]:not([tabindex="-1"])';
const root = () => document.getElementById('fs-admin-app');
const stack = [];

/**
 * Modal with focus trap, Escape, scroll lock and focus return.
 * `beforeClose` may veto (unsaved changes). Returns {el, body, close}.
 */
export function openModal({ title, body, footer, size = 'md', role = 'dialog', mark, tone = '', onClose, beforeClose, initialFocus }) {
  const opener = document.activeElement;
  const id = uid('modal');
  const bodyEl = h('div', { class: 'fs-admin-modal__body' });
  const box = h('div', { class: ['fs-admin-modal__box', `fs-admin-modal__box--${size}`], role, 'aria-modal': 'true', 'aria-labelledby': id, tabindex: '-1' },
    h('header', { class: ['fs-admin-modal__head', mark && 'fs-admin-modal__head--mark'] }, mark && h('span', { class: ['fs-admin-modal__mark', tone && `fs-admin-modal__mark--${tone}`], 'aria-hidden': 'true' }, icon(mark)), h('h2', { class: 'fs-admin-modal__title', id }, title), button(t('action.close'), { kind: 'quiet', icon: 'close', iconOnly: true, onClick: () => { close(); } })),
    bodyEl, footer && h('footer', { class: 'fs-admin-modal__foot' }, footer));
  const el = h('div', { class: 'fs-admin-modal', on: { mousedown: (e) => { if (e.target === el) close(); } } }, box);
  let open = true;
  async function close(result, force = false) {
    if (!open) return;
    if (!force && beforeClose && !(await beforeClose())) return;
    open = false;
    stack.splice(stack.indexOf(handle), 1);
    // The dialog and what it held, sometimes a secret, are gone at once; only the veil fades.
    box.remove(); el.className = 'fs-admin-modal__leaving'; el.setAttribute('aria-hidden', 'true');
    takeAway(el);
    sync();
    if (opener?.isConnected) opener.focus(); else document.querySelector('.fs-admin-main__title')?.focus();
    onClose?.(result);
  }
  const visible = () => [...box.querySelectorAll(FOCUSABLE)].filter((n) => n.getClientRects().length);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = visible();
    if (!f.length) { e.preventDefault(); return; }
    const edge = e.shiftKey ? f[0] : f.at(-1);
    if (document.activeElement === edge || document.activeElement === box) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); }
  });
  const handle = { el, body: bodyEl, box, close };
  replace(bodyEl, body);
  stack.push(handle);
  root().append(el);
  sync();
  (initialFocus ? box.querySelector(initialFocus) : bodyEl.querySelector(FOCUSABLE) || box)?.focus();
  return handle;
}
/** Everything under the top modal is inert, so screen readers cannot wander behind it. */
function sync() {
  const top = stack.at(-1)?.el;
  for (const c of root().children) c.inert = Boolean(top) && c !== top && !c.classList.contains('fs-admin-app__toasts');
  document.documentElement.classList.toggle('fs-admin-app__locked', Boolean(top));
}
export function closeAllModals() { for (const m of [...stack]) m.close(undefined, true); }

/**
 * Confirmation. With `action`, runs it while the dialog stays open and shows its error in place; `false` from it keeps the dialog open.
 * Resolves true only when confirmed (and the action succeeded).
 */
export function confirmDialog({ title, text, confirm, danger = false, cancel, action, body, mark = danger ? 'bang' : 'check' }) {
  return new Promise((resolve) => {
    let ok = false;
    const slot = h('div');
    const cancelBtn = button(cancel || t('action.cancel'), { onClick: () => { m.close(); } });
    const go = button(confirm, { kind: danger ? 'danger' : 'primary', onClick: async () => {
      if (action) { try { if ((await action()) === false) return; } catch (e) { replace(slot, alertBox('danger', errorText(e))); return; } }
      ok = true; m.close();
    } });
    const m = openModal({ title, role: 'alertdialog', size: 'sm', mark, tone: danger ? 'danger' : '', body: [h('p', { class: 'fs-admin-modal__text' }, text), body, slot], footer: [cancelBtn, go], onClose: () => resolve(ok) });
    if (!body) cancelBtn.focus(); // the safe choice has focus
  });
}
export const confirmLeave = () => confirmDialog({ title: t('unsaved.title'), text: t('unsaved.text'), confirm: t('unsaved.leave'), cancel: t('unsaved.stay'), danger: true });

function region() {
  let r = document.querySelector('.fs-admin-app__toasts');
  if (!r) { r = h('div', { class: 'fs-admin-app__toasts', role: 'status', 'aria-live': 'polite' }); root().append(r); }
  return r;
}
/** `undo` adds a button that takes the change back; such a notice stays longer. */
export function toast(text, kind = 'success', undo = null) {
  const el = h('div', { class: ['fs-admin-app__toast', `fs-admin-app__toast--${kind}`] }, h('span', { class: 'fs-admin-app__toast-icon', 'aria-hidden': 'true' }, icon(kind === 'danger' ? 'bang' : 'check')), h('span', { class: 'fs-admin-app__toast-text' }, text), undo && button(t('action.undo'), { icon: 'undo', onClick: async () => { el.remove(); try { await undo(); toast(t('state.undone')); } catch (e) { toastError(e); } } }), button(t('action.dismiss'), { kind: 'quiet', icon: 'close', iconOnly: true, onClick: () => { el.remove(); } }));
  // One confirmation at a time: a pile of them would cover the controls below.
  if (kind !== 'danger') for (const x of region().querySelectorAll('.fs-admin-app__toast:not(.fs-admin-app__toast--danger)')) x.remove();
  region().append(el);
  // Errors stay until dismissed; confirmations leave on their own.
  if (kind !== 'danger') setTimeout(() => el.remove(), undo ? 10000 : 5000);
}
export const toastError = (e) => toast(errorText(e), 'danger');
/** Speaks a change that is only visible on screen (reordering). */
export function announce(text) {
  let r = document.getElementById('fs-admin-live');
  if (!r) { r = h('div', { id: 'fs-admin-live', class: 'fs-admin-app__sr', role: 'status', 'aria-live': 'assertive' }); root().append(r); }
  r.textContent = '';
  setTimeout(() => { r.textContent = text; }, 50);
}

export const copyBtn = (value, label) => button(`${t('action.copy')} — ${label}`, { icon: 'copy', iconOnly: true, kind: 'quiet', onClick: async () => {
  try { await navigator.clipboard.writeText(value); toast(t('state.copied')); } catch { toast(t('state.copyFailed'), 'danger'); announce(t('state.copyFailed')); }
} });
