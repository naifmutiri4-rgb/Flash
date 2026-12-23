import { notificationItem } from '../shared/notification.js';
import { toElement } from './dom.js';

const LIMIT = 3;

/** toast({ message, type, action }) in the page's aria-live regions. Stays while hovered or focused.
    action: { url, label } or, to undo what was just done, { label, run }: run() is called once and the message leaves. */
export function createToasts(root, ctx) {
  return function toast({ message, type = 'info', action, duration = type === 'error' ? 10000 : 6000 }) {
    const list = root.querySelector(`[data-fs-live="${type === 'error' ? 'assertive' : 'polite'}"]`);
    if (!list || !message) return null;
    for (const same of [...list.children]) if (same.dataset.message === message) same.remove();
    while (list.children.length >= LIMIT) list.firstElementChild.remove();
    const item = toElement(notificationItem({ message, type, action, dismissible: true }, ctx));
    item.dataset.message = message;
    let timer;
    const start = () => { clearTimeout(timer); timer = setTimeout(() => { if (item.matches(':hover, :focus-within')) start(); else item.remove(); }, duration); };
    for (const name of ['pointerleave', 'focusout']) item.addEventListener(name, start);
    item.querySelector('[data-fs-toast-action]')?.addEventListener('click', () => { clearTimeout(timer); item.remove(); action.run?.(); }, { once: true });
    list.append(item);
    start();
    return item;
  };
}
