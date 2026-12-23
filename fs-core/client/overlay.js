// Dialogs and the drawer: focus trap, Escape, inert background, focus return, scroll lock, drag to close.
import { dragToClose } from './motion.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function createOverlays(root) {
  const stack = []; // { element, opener, inerted, onClose }
  const draggable = new WeakSet();
  const phone = () => globalThis.matchMedia?.('(max-width: 767.98px)').matches ?? false;

  function makeDraggable(element, panel) {
    if (draggable.has(element) || panel === element) return;
    draggable.add(element);
    if (element.getAttribute('role') === 'alertdialog') return; // a question floats in the middle; it is answered, not swiped away
    const head = panel.querySelector('.fs-modal__head');
    dragToClose(panel, head ? { handle: head, axis: 'y', enabled: phone, onClose: () => close(element) } : { axis: 'x', onClose: () => close(element) });
  }

  const focusables = (element) => [...element.querySelectorAll(FOCUSABLE)].filter((n) => !n.closest('[hidden]') && n.getClientRects().length > 0);

  function makeInert(element) {
    const changed = [];
    for (let node = element; node && node !== root; node = node.parentElement) {
      for (const sibling of node.parentElement?.children ?? []) {
        // Toasts must stay reachable and announced above a dialog.
        if (sibling === node || sibling.inert || sibling.hasAttribute('data-fs-notifications') || sibling.tagName === 'SCRIPT') continue;
        sibling.inert = true;
        changed.push(sibling);
      }
    }
    return changed;
  }
  function lock() {
    const page = document.documentElement;
    if (stack.length) {
      const gap = window.innerWidth - page.clientWidth;
      page.style.overflow = 'hidden';
      if (gap > 0) page.style.paddingInlineEnd = `${gap}px`;
    } else { page.style.overflow = ''; page.style.paddingInlineEnd = ''; }
  }

  function open(element, { opener = document.activeElement, onClose } = {}) {
    if (!element || stack.some((s) => s.element === element)) return;
    element.hidden = false;
    stack.push({ element, opener, inerted: makeInert(element), onClose });
    if (stack.length === 1) lock();
    if (opener?.hasAttribute?.('aria-expanded')) opener.setAttribute('aria-expanded', 'true');
    const panel = element.querySelector('[data-fs-panel]') ?? element;
    makeDraggable(element, panel);
    const body = panel.querySelector('.fs-modal__body');
    (element.querySelector('[data-fs-autofocus]') ?? (body && focusables(body)[0]) ?? focusables(panel)[0] ?? panel).focus({ preventScroll: true });
  }

  function close(element = stack.at(-1)?.element, result = undefined) {
    const index = stack.findIndex((s) => s.element === element);
    if (index === -1) return;
    const [entry] = stack.splice(index, 1);
    element.hidden = true;
    for (const node of entry.inerted) node.inert = false;
    // A dialog that is still open below must keep its own background inert.
    for (const other of stack) other.inerted.push(...makeInert(other.element));
    if (!stack.length) lock();
    if (entry.opener?.getAttribute?.('aria-expanded') === 'true') entry.opener.setAttribute('aria-expanded', 'false');
    if (entry.opener?.isConnected && entry.opener !== document.body) entry.opener.focus({ preventScroll: true });
    else root.querySelector('#fs-main')?.focus({ preventScroll: true });
    entry.onClose?.(result);
  }

  function onKeydown(event) {
    const top = stack.at(-1)?.element;
    if (!top) return false;
    if (event.key === 'Escape') { event.preventDefault(); close(top); return true; }
    if (event.key !== 'Tab') return false;
    const items = focusables(top);
    const first = items[0];
    const last = items.at(-1);
    const active = document.activeElement;
    if (!items.length) event.preventDefault();
    else if (!top.contains(active)) { if (!active.closest?.('[data-fs-notifications]')) { event.preventDefault(); first.focus(); } }
    else if (event.shiftKey && (active === first || active.matches?.('[data-fs-panel]'))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
    return true;
  }
  return { open, close, onKeydown, get top() { return stack.at(-1)?.element ?? null; } };
}
