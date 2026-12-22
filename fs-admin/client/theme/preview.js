import { h, replace, setVar } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { app } from '../core/app.js';
import { button, errorState } from '../core/ui.js';

const DEVICES = [[390, 'phone', 780], [768, 'tablet', 1024], [1280, 'desktop', 860]];
/** Which storefront page shows a slot. Slots on pages that need real data fall back to the home page. */
const PAGE = { cart: '/cart', checkout: '/checkout', category: '/products', account: '/account' };

/**
 * Live preview in an iframe on the store's own subdomain. A new frame loads behind the old one and
 * replaces it when ready, so saving never flashes white and never adds browser history entries.
 */
export function createPreview({ base, onLeave }) {
  let url = null;
  let expires = 0;
  let width = 1280;
  let path = '/';
  let frame = null;
  let run = 0;
  const stage = h('div', { class: 'fs-admin-theme-customizer__stage' });
  const note = h('div', { class: 'fs-admin-theme-customizer__preview-note' });
  const open = h('a', { class: 'fs-admin-app__button fs-admin-app__button--quiet', target: '_blank', rel: 'noopener', hidden: true }, t('studio.openPreview'));
  const devices = DEVICES.map(([w, ic]) => {
    const b = button(t(`device.${ic}`, { w }), { icon: ic, iconOnly: true, kind: 'quiet', 'aria-pressed': String(w === width), onClick: () => { width = w; devices.forEach((d, i) => d.setAttribute('aria-pressed', String(DEVICES[i][0] === w))); fit(); } });
    return b;
  });
  const el = h('section', { class: 'fs-admin-theme-customizer__preview', 'aria-label': t('studio.preview') },
    h('div', { class: 'fs-admin-theme-customizer__preview-bar' }, h('div', { class: 'fs-admin-theme-customizer__devices', role: 'group', 'aria-label': t('device.group') }, devices), open), note, stage);

  function fit() {
    const room = stage.clientWidth;
    if (!room) return;
    const scale = Math.min(1, room / width);
    const tall = Math.max(stage.clientHeight, 320);
    for (const f of stage.children) {
      setVar(f, 'width', `${width}px`); setVar(f, 'height', `${Math.round(tall / scale)}px`);
      setVar(f, 'transform', `scale(${scale})`); setVar(f, 'inset-inline-start', `${Math.max(0, (room - width * scale) / 2)}px`);
    }
  }
  const watch = new ResizeObserver(fit);
  watch.observe(stage);
  onLeave(() => watch.disconnect());

  const target = () => { const u = new URL(url); if (path !== '/') u.pathname = path; return u.href; };
  async function refresh() {
    const mine = ++run;
    try {
      if (!url || Date.now() > expires - 60000) {
        const r = await app.api.post(`${base}/preview`);
        if (!/^https?:\/\//.test(r.url)) throw new Error('preview url');
        url = r.url; expires = new Date(r.expiresAt).getTime() || Date.now() + 600000;
      }
      if (mine !== run) return;
      replace(note);
      open.href = target(); open.hidden = false;
      const next = h('iframe', { class: 'fs-admin-theme-customizer__frame', title: t('studio.preview'), src: target(), sandbox: 'allow-scripts allow-same-origin allow-forms', referrerpolicy: 'no-referrer', 'data-pending': '' });
      const swap = () => { if (mine !== run) { next.remove(); return; } next.removeAttribute('data-pending'); for (const f of [...stage.children]) if (f !== next) f.remove(); frame = next; };
      next.addEventListener('load', swap, { once: true });
      for (const f of [...stage.children]) if (f !== frame) f.remove(); // an older frame that never finished
      stage.append(next);
      fit();
    } catch (e) { if (mine === run) replace(note, errorState(e, refresh)); }
  }
  refresh();
  return { el, refresh, fit, show(slot) { const next = PAGE[slot.split('.')[0]] || '/'; if (next !== path) { path = next; refresh(); } } };
}
