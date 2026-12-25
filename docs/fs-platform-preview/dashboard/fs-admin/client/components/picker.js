import { h, replace, debounce } from '../core/dom.js';
import { t, loc } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { button, asyncView, emptyState } from '../core/ui.js';
import { openModal } from '../core/overlay.js';

/**
 * Product/category reference field. `source` = { list(kind, q, signal) => [{id,title,image?}], names(kind, ids) => Map }.
 */
export function referencePicker({ kind, multiple, max = 50, value, emit, a11y = {}, source }) {
  let ids = multiple ? [...(value || [])] : value ? [value] : [];
  const names = new Map();
  const list = h('ul', { class: 'fs-admin-field__refs' });
  const open = button(t(multiple ? `pick.${kind}` : `pick.${kind}One`), { icon: 'search', onClick: () => { browse(); }, id: a11y.id, 'aria-describedby': a11y['aria-describedby'] });
  function draw() {
    replace(list, ids.map((id) => h('li', { class: 'fs-admin-field__ref' }, h('span', { class: 'fs-admin-field__ref-name' }, names.get(id) || t('pick.loading')),
      button(`${t('action.remove')} — ${names.get(id) || id}`, { icon: 'close', iconOnly: true, kind: 'quiet', onClick: () => { ids = ids.filter((x) => x !== id); draw(); emit(); open.focus(); } }))));
    list.hidden = !ids.length;
  }
  async function resolve() {
    const missing = ids.filter((id) => !names.has(id));
    if (missing.length && source) {
      const found = await source.names(kind, missing).catch(() => new Map());
      for (const id of missing) names.set(id, found.get(id) || t('pick.gone'));
    }
    draw();
  }
  function browse() {
    let chosen = new Set(ids);
    let q = '';
    const groupName = `pick-${Math.random().toString(36).slice(2)}`;
    const count = h('span', { class: 'fs-admin-field__count' });
    const showCount = () => { count.textContent = multiple ? t('pick.count', { n: chosen.size, max }) : ''; };
    const view = asyncView({ kind: 'form', label: t(`pick.${kind}`), load: (signal) => source.list(kind, q, signal), empty: (d) => (d.length ? null : emptyState(t('pick.none'))), render: (rows) => h('ul', { class: 'fs-admin-field__browse' }, rows.map((r) => {
      names.set(r.id, loc(r.title));
      return h('li', null, h('label', { class: 'fs-admin-field__choice' }, h('input', { type: multiple ? 'checkbox' : 'radio', name: groupName, class: 'fs-admin-field__check', checked: chosen.has(r.id), on: { change: (e) => {
        if (!multiple) chosen = new Set([r.id]);
        else if (!e.target.checked) chosen.delete(r.id);
        else if (chosen.size >= max) e.target.checked = false;
        else chosen.add(r.id);
        showCount();
      } } }), r.image && h('img', { class: 'fs-admin-field__browse-img', src: r.image, alt: '', loading: 'lazy' }), h('span', null, loc(r.title))));
    })) });
    const search = debounce((v) => { q = v; view.reload(); }, 250);
    showCount();
    const m = openModal({ title: t(multiple ? `pick.${kind}` : `pick.${kind}One`), body: [h('div', { class: 'fs-admin-filters__search' }, icon('search'), h('input', { type: 'search', class: 'fs-admin-field__input', 'aria-label': t('filter.search'), placeholder: t('filter.search'), on: { input: (e) => search(e.target.value.trim()) } })), view],
      footer: [count, button(t('action.cancel'), { onClick: () => { m.close(); } }), button(t('pick.use'), { kind: 'primary', onClick: () => { ids = [...ids.filter((i) => chosen.has(i)), ...[...chosen].filter((i) => !ids.includes(i))]; draw(); emit(); m.close(); } })] });
  }
  draw(); resolve();
  return { el: h('div', { class: 'fs-admin-field__picker' }, list, open), get: () => (multiple ? [...ids] : ids[0] ?? null), set: (v) => { ids = multiple ? [...(v || [])] : v ? [v] : []; draw(); resolve(); }, focus: () => open.focus() };
}
