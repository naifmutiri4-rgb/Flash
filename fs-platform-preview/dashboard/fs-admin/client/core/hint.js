import { h } from './dom.js';

/** One small hint for every icon-only button: the words of its `aria-label`, on hover with a mouse or on keyboard focus. It never holds anything a screen reader has not already said. */
export function hints(root) {
  const tip = h('div', { class: 'fs-admin-app__hint', 'aria-hidden': 'true', hidden: true });
  let at = null; let timer;
  const hide = () => { clearTimeout(timer); at = null; tip.hidden = true; };
  const show = () => {
    if (!at?.isConnected || at.getAttribute('aria-expanded') === 'true') return hide();
    if (!tip.isConnected) document.body.append(tip);
    tip.textContent = at.dataset.tip; tip.hidden = false;
    // Above the button, or under it where there is no room; never past the edge of the window. The small arrow points at the button.
    const b = at.getBoundingClientRect(); const own = tip.getBoundingClientRect(); const width = document.documentElement.clientWidth;
    const under = b.top - own.height - 10 < 8; const middle = b.left + b.width / 2; const left = Math.max(8, Math.min(width - own.width - 8, middle - own.width / 2)); tip.classList.toggle('fs-admin-app__hint--under', under);
    tip.style.setProperty('left', `${left}px`); tip.style.setProperty('top', `${under ? b.bottom + 10 : b.top - own.height - 10}px`); tip.style.setProperty('--fs-admin-at', `${getComputedStyle(tip).direction === 'rtl' ? left + own.width - middle : middle - left}px`);
    return undefined;
  };
  const over = (target, wait) => { const el = target.closest?.('[data-tip]'); if (el === at) return; hide(); if (!el || el.disabled || el.getAttribute('aria-expanded') === 'true') return; at = el; timer = setTimeout(show, wait); };
  root.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') over(e.target, 400); });
  root.addEventListener('pointerleave', hide);
  root.addEventListener('focusin', (e) => { if (e.target.matches('[data-tip]:focus-visible')) over(e.target, 0); });
  root.addEventListener('focusout', hide);
  for (const ev of ['pointerdown', 'keydown', 'scroll']) document.addEventListener(ev, (e) => { if (ev !== 'keydown' || e.key !== 'Tab') hide(); }, true);
}
