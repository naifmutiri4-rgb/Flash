import { h } from '../core/dom.js';
import { t, loc, timeEl, ltr } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, linkButton, emptyState, badge, asyncView } from '../core/ui.js';
import { toast } from '../core/overlay.js';
import { createForm } from '../components/form.js';
import { listing } from '../components/table.js';
import { rowActions, deleteRow } from './catalog.js';

const STATUSES = ['published', 'draft'];
const options = () => STATUSES.map((v) => ({ value: v, label: t(`status.${v}`) }));
/** The store's own address: admin.example.com -> shop.example.com. */
const publicUrl = (slug) => `${demoLocation.protocol}//${app.store.slug}.${demoLocation.host.replace(/^admin\./, '')}/blog/${seg(slug)}`;
const add = () => linkButton(t('articles.add'), storeUrl('blog/new'), { kind: 'primary', icon: 'plus' });

export function articlesScreen(params, query) {
  const list = listing({ query, search: t('articles.search'), caption: t('nav.blog'), fetchPage: (s, signal) => app.api.get(sp('articles'), { q: s.q, status: s.status, page: s.page }, { signal }),
    filters: [{ id: 'status', label: t('field.status'), views: true, options: options(), count: async (status) => (await app.api.get(sp('articles'), { status, pageSize: 1 })).total }],
    empty: () => emptyState(t('articles.empty'), t('articles.emptyText'), add(), 'blog'),
    columns: [{ id: 'title', label: t('articles.title'), primary: true, render: (r) => h('a', { href: storeUrl(`blog/${seg(r.id)}`) }, loc(r.title)) },
      { id: 'status', label: t('field.status'), render: (r) => badge(r.status) }, { id: 'author', label: t('articles.author'), render: (r) => h('bdi', null, r.author || '—') },
      { id: 'at', label: t('articles.publishedAt'), render: (r) => (r.publishedAt ? timeEl(r.publishedAt, false) : '—') }, { id: 'updated', label: t('field.updated'), render: (r) => timeEl(r.updatedAt, false) },
      { id: 'act', actions: true, render: (r) => rowActions({ name: loc(r.title), onEdit: () => app.router.go(storeUrl(`blog/${seg(r.id)}`)), onDelete: () => deleteRow({ path: sp(`articles/${seg(r.id)}`), name: loc(r.title), reload: list.reload }) }) }] });
  return page({ title: t('nav.blog'), lead: t('articles.lead'), actions: add() }, list);
}

export function articleEditScreen({ aid }) {
  const isNew = aid === 'new';
  return page({ title: isNew ? t('articles.add') : t('articles.edit'), back: { href: storeUrl('blog'), label: t('nav.blog') } }, asyncView({ kind: 'form', load: async (signal) => (isNew ? { status: 'draft' } : app.api.get(sp(`articles/${seg(aid)}`), null, { signal })), render: (a) => createForm({
    values: a, groups: [
      { fields: [{ id: 'title', type: 'text', localized: true, label: t('articles.title'), required: true, maxLength: 200 }, { id: 'summary', type: 'textarea', localized: true, label: t('articles.summary'), hint: t('articles.summaryHint'), maxLength: 300 }, { id: 'body', type: 'richtext', localized: true, label: t('articles.body') }] },
      { side: true, title: t('articles.publishing'), fields: [{ id: 'status', type: 'select', label: t('field.status'), hint: t('articles.statusHint'), options: options() }, { id: 'author', type: 'text', label: t('articles.author'), hint: t('articles.authorHint'), maxLength: 120 }, { id: 'slug', type: 'code', label: t('field.slug'), hint: t('field.slugHint'), maxLength: 100 }],
        node: a.status === 'published' && h('p', null, h('a', { class: 'fs-admin-app__button fs-admin-app__button--quiet', href: publicUrl(a.slug), target: '_blank', rel: 'noopener' }, t('articles.view'), ' ', ltr(`/blog/${a.slug}`))) },
      { side: true, title: t('articles.cover'), fields: [{ id: 'cover', type: 'imageUrl', label: t('field.image'), hint: t('articles.coverHint') }] }],
    onSubmit: (v) => { const body = { title: v.title, summary: v.summary || {}, body: v.body || {}, cover: v.cover || null, author: v.author || '', status: v.status, ...(v.slug ? { slug: v.slug } : {}) }; return isNew ? app.api.post(sp('articles'), body) : app.api.patch(sp(`articles/${seg(aid)}`), body); },
    onSaved: () => { toast(t('state.saved')); app.router.go(storeUrl('blog')); }
  }).el }));
}
