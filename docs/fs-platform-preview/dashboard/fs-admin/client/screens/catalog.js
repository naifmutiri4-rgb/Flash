import { h } from '../core/dom.js';
import { t, loc, timeEl, ltr } from '../core/i18n.js';
import { app, sp, seg } from '../core/app.js';
import { page, button, badge, emptyState } from '../core/ui.js';
import { confirmDialog, toast, toastError } from '../core/overlay.js';
import { formModal } from '../components/form.js';
import { listing, asList } from '../components/table.js';

/** Edit + delete buttons for a row; labels name the row for screen readers. */
export function rowActions({ name, onEdit, onDelete }) {
  return [onEdit && button(`${t('action.edit')} — ${name}`, { icon: 'edit', iconOnly: true, kind: 'quiet', onClick: () => { onEdit(); } }), onDelete && button(`${t('action.delete')} — ${name}`, { icon: 'trash', iconOnly: true, kind: 'quiet', onClick: () => onDelete() })];
}
export async function deleteRow({ path, name, text, reload }) {
  if (await confirmDialog({ mark: 'trash', title: t('delete.title', { name }), text: text || t('delete.text'), confirm: t('action.delete'), danger: true, action: () => app.api.delete(path) })) { toast(t('delete.done')); reload(); }
}

export function categoriesScreen(params, query) {
  let all = [];
  const edit = (c) => formModal({
    title: c ? t('category.edit') : t('category.add'), values: c || { title: {}, description: {}, slug: '', image: null, parentId: '', sort: 0, hidden: false }, onDone: () => list.reload(),
    fields: [
      { id: 'title', type: 'text', localized: true, label: t('category.name'), required: true, maxLength: 120 }, { id: 'slug', type: 'code', label: t('field.slug'), hint: t('field.slugHint'), maxLength: 100 },
      { id: 'description', type: 'textarea', localized: true, label: t('field.description'), maxLength: 1000 }, { id: 'image', type: 'imageUrl', label: t('field.image') },
      { id: 'parentId', type: 'select', label: t('category.parent'), options: [{ value: '', label: t('category.noParent') }, ...all.filter((x) => x.id !== c?.id && !x.parentId).map((x) => ({ value: x.id, label: loc(x.title) }))] },
      { id: 'sort', type: 'number', integer: true, min: 0, max: 10000, label: t('field.sort'), hint: t('field.sortHint'), width: 'half' }, { id: 'hidden', type: 'switch', label: t('category.hidden') }],
    onSubmit: (v) => {
      const body = { title: v.title, description: v.description, image: v.image, parentId: v.parentId || null, sort: v.sort ?? 0, hidden: v.hidden, ...(v.slug ? { slug: v.slug } : {}) };
      return c ? app.api.patch(sp(`categories/${seg(c.id)}`), body) : app.api.post(sp('categories'), body);
    }
  });
  const list = listing({ query, caption: t('nav.categories'),
    fetchPage: async (s, signal) => { const r = asList(await app.api.get(sp('categories'), { page: s.page, pageSize: 100 }, { signal })); all = r.items; return r; },
    empty: () => emptyState(t('category.empty'), t('category.emptyText'), button(t('category.add'), { kind: 'primary', icon: 'plus', onClick: () => { edit(null); } }), 'categories'),
    columns: [{ id: 'title', label: t('category.name'), primary: true, render: (r) => h('button', { type: 'button', class: 'fs-admin-table__link', on: { click: () => edit(r) } }, loc(r.title)) },
      { id: 'parent', label: t('category.parent'), render: (r) => loc(all.find((x) => x.id === r.parentId)?.title) || '—' },
      { id: 'hidden', label: t('field.status'), plain: true, render: (r) => (r.hidden ? badge('hidden') : h('span', { class: 'fs-admin-main__muted' }, t('status.active'))) },
      { id: 'act', actions: true, render: (r) => rowActions({ name: loc(r.title), onEdit: () => edit(r), onDelete: () => deleteRow({ path: sp(`categories/${seg(r.id)}`), name: loc(r.title), text: t('category.deleteText'), reload: list.reload }) }) }] });
  return page({ title: t('nav.categories'), actions: button(t('category.add'), { kind: 'primary', icon: 'plus', onClick: () => { edit(null); } }) }, list);
}

export function reviewsScreen(params, query) {
  const set = async (r, status) => { try { await app.api.patch(sp(`reviews/${seg(r.id)}`), { status }); toast(t(`reviews.${status}Done`)); list.reload({ quiet: true }); } catch (e) { toastError(e); } };
  const list = listing({ query: { status: 'pending', ...query }, caption: t('nav.reviews'), filters: [{ id: 'status', label: t('field.status'), options: ['pending', 'approved', 'rejected'].map((v) => ({ value: v, label: t(`status.${v}`) })) }],
    fetchPage: (s, signal) => app.api.get(sp('reviews'), { status: s.status, page: s.page }, { signal }), empty: () => emptyState(t('reviews.empty'), t('reviews.emptyText'), null, 'reviews'),
    quiet: (s, showAll) => s.status === 'pending' && s.page === 1 && emptyState(t('reviews.noneWaiting'), null, button(t('reviews.all'), { onClick: () => { showAll(); } }), 'check'),
    columns: [{ id: 'product', label: t('reviews.product'), primary: true, render: (r) => loc(r.productTitle ?? r.product?.title) || '—' }, { id: 'rating', label: t('reviews.rating'), render: (r) => ltr(`${r.rating} / 5`) },
      { id: 'body', label: t('reviews.body'), render: (r) => h('div', { class: 'fs-admin-table__text' }, h('p', { dir: 'auto' }, r.body || '—'), h('p', { class: 'fs-admin-main__muted' }, r.author || t('reviews.anonymous'), ' · ', timeEl(r.createdAt, false))) },
      { id: 'status', label: t('field.status'), plain: true, render: (r) => badge(r.status) },
      { id: 'act', actions: true, render: (r) => [r.status !== 'approved' && button(t('reviews.approve'), { icon: 'check', onClick: () => set(r, 'approved') }), r.status !== 'rejected' && button(t('reviews.reject'), { icon: 'close', onClick: () => set(r, 'rejected') })] }] });
  return page({ title: t('nav.reviews'), lead: t('reviews.lead') }, list);
}
