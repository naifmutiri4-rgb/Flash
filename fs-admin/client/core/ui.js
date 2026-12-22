import { h, replace } from './dom.js';
import { icon } from './icons.js';
import { t, tOr, has, getLang } from './i18n.js';

/** Button. kind: primary | danger | plain | quiet */
export function button(label, { kind = 'plain', onClick, icon: ic, type = 'button', iconOnly = false, busyLabel, ...attrs } = {}) {
  const b = h('button', {
    type, class: ['fs-admin-app__button', `fs-admin-app__button--${kind}`, iconOnly && 'fs-admin-app__button--icon'],
    'aria-label': iconOnly ? label : null, title: iconOnly ? label : null, ...attrs,
    on: onClick ? { click: async (e) => {
      const r = onClick(e);
      if (r?.then) { setBusy(b, true, busyLabel); try { await r; } finally { setBusy(b, false); } }
    } } : null
  }, ic && icon(ic), !iconOnly && h('span', { class: 'fs-admin-app__button-label' }, label));
  return b;
}
export function setBusy(b, busy) {
  b.disabled = busy;
  if (busy) b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy');
}
export const linkButton = (label, href, { kind = 'plain', icon: ic, ...attrs } = {}) =>
  h('a', { href, class: ['fs-admin-app__button', `fs-admin-app__button--${kind}`], ...attrs }, ic && icon(ic), h('span', null, label));

/** Human message for an ApiError: known code, then the server's own text, then status class. */
export function errorText(e, fallback = 'error.generic') {
  if (e?.code && has(`error.${e.code}`)) return t(`error.${e.code}`);
  if (e?.status === 403) return t('error.FORBIDDEN');
  if (e?.status === 404) return t('error.NOT_FOUND');
  if (e?.status === 429) return t('error.RATE_LIMITED');
  if (e?.status >= 400 && e.status < 500 && e.message && e.message !== e.code) return e.message;
  return t(fallback);
}

export function alertBox(kind, ...children) {
  return h('div', { class: ['fs-admin-app__alert', `fs-admin-app__alert--${kind}`], role: kind === 'danger' ? 'alert' : 'status' },
    icon(kind === 'success' ? 'check' : 'alert'), h('div', { class: 'fs-admin-app__alert-body' }, children));
}

const TONES = {
  good: ['paid', 'delivered', 'completed', 'active', 'published', 'verified', 'approved', 'enabled', 'passed', 'valid', 'succeeded'],
  warn: ['pending_payment', 'pending', 'expiring', 'scheduled', 'preview', 'validated', 'low_stock', 'sandbox', 'warning', 'invited', 'refund_pending', 'retrying'],
  bad: ['cancelled', 'refunded', 'failed', 'refund_failed', 'rejected', 'expired', 'rolled-back', 'out_of_stock', 'error', 'blocked', 'paused', 'dead'],
  info: ['processing', 'shipped', 'running']
};
export function badge(status, label) {
  const tone = Object.keys(TONES).find((k) => TONES[k].includes(status)) || 'neutral';
  return h('span', { class: ['fs-admin-status-badge', `fs-admin-status-badge--${tone}`] }, label ?? tOr(`status.${status}`, status));
}

export function skeleton(kind = 'table') {
  const n = { table: 6, form: 5, tiles: 4, cards: 3 }[kind] || 4;
  return h('div', { class: ['fs-admin-main__skeleton', `fs-admin-main__skeleton--${kind}`], role: 'status' },
    h('span', { class: 'fs-admin-app__sr' }, t('state.loading')),
    Array.from({ length: n }, () => h('div', { class: 'fs-admin-main__skeleton-row', 'aria-hidden': 'true' })));
}
export const emptyState = (title, text, action) => h('div', { class: 'fs-admin-main__state' },
  h('p', { class: 'fs-admin-main__state-title' }, title), text && h('p', { class: 'fs-admin-main__state-text' }, text), action);
export const errorState = (e, retry) => h('div', { class: 'fs-admin-main__state fs-admin-main__state--error', role: 'alert' },
  h('p', { class: 'fs-admin-main__state-title' }, t('state.errorTitle')), h('p', { class: 'fs-admin-main__state-text' }, errorText(e, 'error.load')),
  retry && button(t('action.retry'), { icon: 'refresh', onClick: () => { retry(); } }));

/**
 * One data region with the four states. `render(data)` returns nodes; `empty(data)` returns a node or null.
 * A newer load always wins over an older one.
 */
export function asyncView({ load, render, empty, kind = 'table', label }) {
  const el = h('div', { class: 'fs-admin-main__data', role: label ? 'region' : null, 'aria-label': label });
  let run = 0;
  let ctrl;
  async function reload({ quiet = false } = {}) {
    const mine = ++run;
    ctrl?.abort();
    ctrl = new AbortController();
    el.setAttribute('aria-busy', 'true');
    if (!quiet || el.dataset.fsState !== 'ready') { el.dataset.fsState = 'loading'; replace(el, skeleton(kind)); }
    try {
      const data = await load(ctrl.signal);
      if (mine !== run) return;
      const none = empty?.(data);
      const view = none || render(data);
      el.dataset.fsState = none ? 'empty' : 'ready';
      replace(el, view);
    } catch (e) {
      if (mine !== run || e.name === 'AbortError') return;
      if (!e.status && e.status !== 0) console.error(e);
      el.dataset.fsState = 'error';
      replace(el, errorState(e, () => reload()));
    } finally { if (mine === run) el.removeAttribute('aria-busy'); }
  }
  el.reload = reload;
  /** Settles after the first load, whatever its result. */
  el.first = reload();
  return el;
}

/** Page frame: heading, optional back link and actions. */
export function page({ title, back, actions, lead, wide = false }, ...children) {
  return h('div', { class: ['fs-admin-main__page', wide && 'fs-admin-main__page--wide'] },
    h('header', { class: 'fs-admin-main__head' },
      h('div', { class: 'fs-admin-main__heading' },
        back && h('a', { class: 'fs-admin-main__back', href: back.href }, icon('back'), h('span', null, back.label)),
        h('h1', { class: 'fs-admin-main__title', tabindex: '-1' }, title), lead && h('p', { class: 'fs-admin-main__lead' }, lead)),
      actions && h('div', { class: 'fs-admin-main__actions' }, actions)),
    children);
}
export const panel = (title, ...children) => h('section', { class: 'fs-admin-main__panel' }, title && h('h2', { class: 'fs-admin-main__panel-title' }, title), children);
export const facts = (rows) => h('dl', { class: 'fs-admin-main__facts' }, rows.filter(Boolean).map(([k, v]) => h('div', { class: 'fs-admin-main__fact' }, h('dt', null, k), h('dd', null, v ?? '—'))));

/** Less used actions behind one button. items: falsy or [label, icon, onClick, danger]. Escape and leaving close it. */
export function moreMenu(name, items, { iconOnly = false } = {}) {
  const list = h('ul', { class: 'fs-admin-toolbar__menu', hidden: true }, items.filter(Boolean).map(([label, ic, run, danger]) => h('li', null, button(label, { icon: ic, kind: danger ? 'danger' : 'quiet', onClick: () => { show(false); trigger.focus(); run(); } }))));
  const show = (on) => {
    list.hidden = !on; trigger.setAttribute('aria-expanded', String(on));
    if (!on) return;
    // Opens towards the side that has room.
    list.classList.remove('fs-admin-toolbar__menu--end');
    const r = list.getBoundingClientRect(); if (r.left < 8 || r.right > document.documentElement.clientWidth - 8) list.classList.add('fs-admin-toolbar__menu--end');
    list.querySelector('button')?.focus();
  };
  const trigger = button(t('action.more'), { icon: 'more', iconOnly, ...(iconOnly && { kind: 'quiet' }), 'aria-label': t('action.moreFor', { name }), 'aria-expanded': 'false', onClick: () => { show(list.hidden); } });
  return h('div', { class: 'fs-admin-toolbar__more', on: { keydown: (e) => { if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); show(false); trigger.focus(); } }, focusout: (e) => { if (!list.hidden && !e.currentTarget.contains(e.relatedTarget)) show(false); } } }, trigger, list);
}

/** WAI-ARIA tabs with arrow keys. tabs: [{id,label,render}] */
export function tabs({ label, items, active, onChange }) {
  const panelEl = h('div', { class: 'fs-admin-toolbar__panel', role: 'tabpanel', tabindex: '0' });
  const btns = items.map((it) => h('button', { type: 'button', role: 'tab', class: 'fs-admin-toolbar__tab', on: { click: () => select(it.id) } }, it.label));
  const list = h('div', { class: 'fs-admin-toolbar__tabs', role: 'tablist', 'aria-label': label, on: { keydown: (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    let i = btns.indexOf(e.target);
    if (i < 0) return;
    if (step) i = (i + step * (getLang() === 'ar' ? -1 : 1) + btns.length) % btns.length;
    else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = btns.length - 1; else return;
    e.preventDefault(); select(items[i].id); btns[i].focus();
  } } }, btns);
  let cur = null;
  async function select(id, first = false) {
    const it = items.find((x) => x.id === id) || items[0];
    if (it.id === cur) return;
    if (!first && onChange && (await onChange(it.id)) === false) return;
    cur = it.id;
    btns.forEach((b, i) => { const on = items[i].id === cur; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    panelEl.setAttribute('aria-label', it.label);
    replace(panelEl, it.render());
  }
  select(active || items[0].id, true);
  return h('div', { class: 'fs-admin-toolbar fs-admin-toolbar--tabs' }, list, panelEl);
}
