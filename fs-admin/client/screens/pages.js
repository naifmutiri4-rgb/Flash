import { h } from '../core/dom.js';
import { t, loc, timeEl, ltr } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, linkButton, emptyState, badge, asyncView } from '../core/ui.js';
import { toast } from '../core/overlay.js';
import { createForm } from '../components/form.js';
import { listing } from '../components/table.js';
import { rowActions, deleteRow } from './catalog.js';

export function pagesScreen(params, query) {
  const list = listing({ query, caption: t('nav.pages'), fetchPage: (s, signal) => app.api.get(sp('pages'), { page: s.page }, { signal }), empty: () => emptyState(t('pages.empty'), t('pages.emptyText'), linkButton(t('pages.add'), storeUrl('pages/new'), { kind: 'primary', icon: 'plus' }), 'pages'),
    columns: [{ id: 'title', label: t('pages.title'), primary: true, render: (r) => h('a', { href: storeUrl(`pages/${seg(r.id)}`) }, loc(r.title)) }, { id: 'slug', label: t('field.slug'), render: (r) => ltr(`/pages/${r.slug}`) }, { id: 'status', label: t('field.status'), render: (r) => badge(r.published === false ? 'draft' : 'published') }, { id: 'updated', label: t('field.updated'), render: (r) => timeEl(r.updatedAt, false) },
      { id: 'act', actions: true, render: (r) => rowActions({ name: loc(r.title), onEdit: () => app.router.go(storeUrl(`pages/${seg(r.id)}`)), onDelete: () => deleteRow({ path: sp(`pages/${seg(r.id)}`), name: loc(r.title), reload: list.reload }) }) }] });
  return page({ title: t('nav.pages'), lead: t('pages.lead'), actions: linkButton(t('pages.add'), storeUrl('pages/new'), { kind: 'primary', icon: 'plus' }) }, list);
}
export function pageEditScreen({ pid }) {
  const isNew = pid === 'new';
  return page({ title: isNew ? t('pages.add') : t('pages.edit'), back: { href: storeUrl('pages'), label: t('nav.pages') } }, asyncView({ kind: 'form', load: async (signal) => (isNew ? { published: true } : app.api.get(sp(`pages/${seg(pid)}`), null, { signal })), render: (p) => createForm({
    values: p, groups: [{ fields: [{ id: 'title', type: 'text', localized: true, label: t('pages.title'), required: true, maxLength: 200 }, { id: 'slug', type: 'code', label: t('field.slug'), hint: t('field.slugHint'), maxLength: 100 }, { id: 'body', type: 'richtext', localized: true, label: t('pages.body') }, { id: 'published', type: 'switch', label: t('pages.published') }] },
      { title: t('field.seo'), fields: [{ id: 'seo.title', type: 'text', localized: true, label: t('field.seoTitle'), maxLength: 70 }, { id: 'seo.description', type: 'textarea', localized: true, label: t('field.seoDescription'), maxLength: 160 }] }],
    onSubmit: (v) => { const body = { title: v.title, body: v.body, published: v.published, seo: v.seo || {}, ...(v.slug ? { slug: v.slug } : {}) }; return isNew ? app.api.post(sp('pages'), body) : app.api.patch(sp(`pages/${seg(pid)}`), body); },
    onSaved: () => { toast(t('state.saved')); app.router.go(storeUrl('pages')); }
  }).el }));
}
