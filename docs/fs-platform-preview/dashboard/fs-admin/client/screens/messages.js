import { h } from '../core/dom.js';
import { t, ltr, timeEl } from '../core/i18n.js';
import { app, sp, seg } from '../core/app.js';
import { page, button, emptyState, badge, face, facts, linkButton, panel } from '../core/ui.js';
import { openModal, toastError } from '../core/overlay.js';
import { can } from '../core/permissions.js';
import { listing } from '../components/table.js';
import { rowActions, deleteRow } from './catalog.js';
import { deletePicked } from './subscribers.js';

export function messagesScreen(params, query) {
  const write = can(app.store, 'messages.write');
  const path = (r) => sp(`messages/${seg(r.id)}`);
  const mark = async (rows, read) => { try { for (const r of rows) if (r.read !== read) await app.api.patch(path(r), { read }); } catch (e) { toastError(e); } };
  const refresh = () => { list.recount?.(); return list.reload({ quiet: true }); };
  const remove = (r) => deleteRow({ path: path(r), name: r.name, text: t('messages.deleteText'), reload: refresh });
  function detail(r) {
    const subject = encodeURIComponent(r.topic || t('messages.replySubject', { store: app.store.name }));
    const m = openModal({ title: r.name, size: 'lg', body: h('div', { class: 'fs-admin-customers__detail' },
      facts([r.email && [t('field.email'), ltr(r.email)], r.phone && [t('field.phone'), ltr(r.phone)], r.topic && [t('messages.topic'), h('bdi', null, r.topic)], [t('messages.at'), timeEl(r.createdAt)]]),
      panel(t('messages.message'), r.message.split('\n').map((x) => h('p', { dir: 'auto' }, x || '\u00a0')))),
    footer: [write && button(t('action.delete'), { icon: 'trash', kind: 'quiet', onClick: () => { m.close(); remove(r); } }), write && button(t('messages.keepUnread'), { onClick: async () => { await mark([{ ...r, read: true }], false); m.close(); refresh(); } }),
      r.phone && linkButton(t('messages.call'), `tel:${r.phone}`, { icon: 'phone', kind: r.email ? 'plain' : 'primary' }), r.email && linkButton(t('messages.reply'), `mailto:${encodeURIComponent(r.email)}?subject=${subject}`, { icon: 'subscribers', kind: 'primary' })] });
    if (write && !r.read) mark([r], true).then(refresh); // opening it is reading it
  }
  const list = listing({ query, search: t('messages.search'), caption: t('nav.messages'), fetchPage: (s, signal) => app.api.get(sp('messages'), { q: s.q, status: s.status, page: s.page }, { signal }),
    filters: [{ id: 'status', label: t('field.status'), views: true, options: ['unread', 'read'].map((v) => ({ value: v, label: t(`status.${v}`) })), count: async (status) => (await app.api.get(sp('messages'), { status, pageSize: 1 })).total }],
    empty: () => emptyState(t('messages.empty'), t('messages.emptyText'), null, 'messages'),
    pick: write && { key: (r) => r.id, name: (r) => r.name, actions: (rows, done) => [button(t('messages.markRead'), { icon: 'check', kind: 'quiet', onClick: () => mark(rows, true).then(done) }), button(t('messages.markUnread'), { icon: 'eyeoff', kind: 'quiet', onClick: () => mark(rows, false).then(done) }), button(t('action.delete'), { icon: 'trash', kind: 'danger', onClick: () => deletePicked({ rows, path, done }) })] },
    columns: [{ id: 'name', label: t('field.name'), primary: true, render: (r) => h('span', { class: 'fs-admin-table__who' }, face(r.name), h('button', { type: 'button', class: 'fs-admin-table__link', on: { click: () => detail(r) } }, h('bdi', null, r.name))) },
      { id: 'message', label: t('messages.message'), plain: true, render: (r) => h('div', { class: 'fs-admin-table__text' }, r.topic && h('p', { class: 'fs-admin-main__muted', dir: 'auto' }, r.topic), h('p', { dir: 'auto' }, r.message.length > 120 ? `${r.message.slice(0, 120).trimEnd()}…` : r.message)) },
      { id: 'contact', label: t('messages.contact'), render: (r) => ltr(r.email || r.phone) }, { id: 'at', label: t('messages.at'), render: (r) => timeEl(r.createdAt, false) }, { id: 'status', label: t('field.status'), render: (r) => badge(r.read ? 'read' : 'processing', t(r.read ? 'status.read' : 'status.unread')) },
      write && { id: 'act', actions: true, render: (r) => rowActions({ name: r.name, onDelete: () => remove(r) }) }].filter(Boolean) });
  return page({ title: t('nav.messages'), lead: t('messages.lead') }, h('div', { class: 'fs-admin-customers' }, list));
}
