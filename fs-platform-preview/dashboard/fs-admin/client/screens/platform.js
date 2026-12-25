import { h } from '../core/dom.js';
import { t, tOr, loc, ltr, timeEl } from '../core/i18n.js';
import { app, seg } from '../core/app.js';
import { isPrivate } from '../core/permissions.js';
import { page, button, badge, emptyState, alertBox } from '../core/ui.js';
import { toast } from '../core/overlay.js';
import { formModal } from '../components/form.js';
import { listing, dataTable, asList } from '../components/table.js';
import { guardResult } from '../components/guard.js';

/** Contract section 11 lifecycle. The server refuses anything else. */
export const NEXT = { draft: ['validated', 'rejected'], validated: ['preview', 'rejected'], preview: ['approved', 'rejected'], approved: ['published', 'rejected'], published: ['rolled-back'], rejected: [], 'rolled-back': [] };
const STEPS = ['draft', 'validated', 'preview', 'approved', 'published'];

export function themeReviewScreen(params, query) {
  /** Private platform only: the uploader is also the reviewer, so it takes a deliberate confirmation and a written reason. The server records both. */
  const moveOwn = (v, to) => formModal({
    title: `${t(`review.do.${to}`)}: ${t('review.selfTitle')}`, size: 'sm', submitLabel: t(`review.do.${to}`), values: { confirm: [], note: '', isGlobal: v.isGlobal === true }, savedText: t('review.moved'), onDone: () => list.reload(),
    groups: [{ hint: t('review.selfText'), fields: [{ id: 'confirm', type: 'checks', label: t('review.selfConfirm'), required: true, options: [{ value: 'yes', label: t('review.selfCheck') }] },
      { id: 'note', type: 'textarea', label: t('review.note'), hint: t('review.selfNote'), required: true, maxLength: 1000 },
      ...(to === 'published' ? [{ id: 'isGlobal', type: 'switch', label: t('review.global'), hint: t('review.globalHint') }] : [])] }],
    onSubmit: (x, form) => {
      if (!x.note.trim()) { form.field('note').setError(t('field.required')); form.field('note').focus(); return false; }
      return app.api.post(`theme-reviews/${seg(v.id)}/transition`, { to, note: x.note.trim(), confirmSelfApproval: true, ...(to === 'published' ? { isGlobal: x.isGlobal } : {}) });
    }
  });
  const move = (v, to) => formModal({
    title: t(`review.do.${to}`), size: 'sm', submitLabel: t(`review.do.${to}`), values: { note: '', isGlobal: v.isGlobal === true }, savedText: t('review.moved'), onDone: () => list.reload(),
    fields: [{ id: 'note', type: 'textarea', label: t('review.note'), hint: t(to === 'rejected' || to === 'rolled-back' ? 'review.noteRequired' : 'field.optional'), required: to === 'rejected' || to === 'rolled-back', maxLength: 1000 },
      ...(to === 'published' ? [{ id: 'isGlobal', type: 'switch', label: t('review.global'), hint: t('review.globalHint') }] : [])],
    onSubmit: (x) => app.api.post(`theme-reviews/${seg(v.id)}/transition`, { to, note: x.note.trim(), ...(to === 'published' ? { isGlobal: x.isGlobal } : {}) })
  });
  const list = listing({ query, caption: t('nav.themeReviews'), kind: 'cards', filters: [{ id: 'status', label: t('field.status'), options: Object.keys(NEXT).map((v) => ({ value: v, label: t(`review.${v}`) })) }],
    fetchPage: (s, signal) => app.api.get('theme-reviews', { status: s.status, page: s.page }, { signal }), empty: () => emptyState(t('review.empty')),
    rows: (items) => h('ul', { class: 'fs-admin-theme-review__list' }, items.map((v) => {
      const solo = isPrivate(app.session);
      const own = v.uploadedBy === app.session.user.id;
      const at = STEPS.indexOf(v.status);
      return h('li', { class: 'fs-admin-theme-review__item' }, h('div', { class: 'fs-admin-theme-review__head' }, h('h2', { class: 'fs-admin-theme-review__name' }, loc(v.name) || v.themeId, ' ', ltr(v.version)), badge(v.status, tOr(`review.${v.status}`, v.status)), h('span', { class: 'fs-admin-main__muted' }, v.store?.name, ' ', timeEl(v.createdAt))),
        at >= 0 && h('ol', { class: 'fs-admin-theme-review__steps' }, STEPS.map((s, i) => h('li', { class: ['fs-admin-theme-review__step', i <= at && 'fs-admin-theme-review__step--done'], 'aria-current': i === at ? 'step' : null }, t(`review.${s}`)))),
        guardResult({ warnings: v.warnings }, v.hash), v.isGlobal && h('p', null, t('review.isGlobal')), own && STEPS.indexOf(v.status) < 4 && at >= 0 && (solo ? h('p', { class: 'fs-admin-main__muted' }, t('review.ownPrivate')) : alertBox('warning', t('review.own'))),
        v.history?.length > 0 && h('details', { class: 'fs-admin-table__diff' }, h('summary', null, t('review.history')), h('ol', { class: 'fs-admin-guard-log__entries' }, v.history.map((x) => h('li', null, timeEl(x.at), ' ', tOr(`review.${x.to}`, x.to), x.selfApproved && [' ', badge('pending', t('review.selfApproved'))], x.note && [' — ', h('bdi', null, x.note)])))),
        h('div', { class: 'fs-admin-theme-review__actions' }, (NEXT[v.status] || []).map((to) => { const self = own && ['approved', 'published'].includes(to); return button(t(`review.do.${to}`), { kind: to === 'rejected' || to === 'rolled-back' ? 'danger' : 'primary', disabled: self && !solo, onClick: () => { (self ? moveOwn : move)(v, to); } }); })));
    })) });
  return page({ title: t('nav.themeReviews'), lead: t('review.lead') }, h('div', { class: 'fs-admin-theme-review' }, list));
}
export function guardLogScreen(params, query) {
  let names = null;
  const list = listing({ query, caption: t('nav.guardLog'),
    fetchPage: async (s, signal) => { names ||= new Map(asList(await app.api.get('stores', { pageSize: 100 }, { signal })).items.map((x) => [x.id, x.name])); return app.api.get('guard-log', { page: s.page }, { signal }); }, empty: () => emptyState(t('guard.empty')),
    rows: (rows) => dataTable({ caption: t('nav.guardLog'), rows, columns: [{ id: 'subject', label: t('guard.subject'), primary: true, render: (r) => ltr(r.subject) }, { id: 'store', label: t('guard.store'), render: (r) => names.get(r.storeId) || '—' }, { id: 'at', label: t('field.time'), render: (r) => timeEl(r.at) },
      { id: 'result', label: t('guard.result'), render: (r) => guardResult({ ok: r.ok, errors: r.errors, warnings: r.warnings }, r.hash) }] }) });
  return page({ title: t('nav.guardLog'), lead: t('guard.lead') }, list);
}
