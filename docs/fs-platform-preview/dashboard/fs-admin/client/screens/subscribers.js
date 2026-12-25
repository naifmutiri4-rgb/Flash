import { h } from '../core/dom.js';
import { t, tOr, ltr, timeEl, fmtNumber } from '../core/i18n.js';
import { app, sp, seg } from '../core/app.js';
import { page, button, emptyState, badge, face, moreMenu } from '../core/ui.js';
import { announce, confirmDialog, toast } from '../core/overlay.js';
import { can } from '../core/permissions.js';
import { listing } from '../components/table.js';
import { deleteRow } from './catalog.js';

export async function copyText(value) {
  try { await navigator.clipboard.writeText(value); toast(t('state.copied')); } catch { toast(t('state.copyFailed'), 'danger'); announce(t('state.copyFailed')); }
}
/** Deletes one by one and says how many went; a row that somebody else deleted meanwhile counts as gone. */
export function deletePicked({ rows, path, done }) {
  return confirmDialog({ mark: 'trash', title: t('pick.deleteTitle', { n: fmtNumber(rows.length) }), text: t('delete.text'), confirm: t('action.delete'), danger: true,
    action: async () => { for (const r of rows) await app.api.delete(path(r)).catch((e) => { if (e.status !== 404) throw e; }); } }).then((ok) => { if (ok) toast(t('delete.done')); done(); });
}

export function subscribersScreen(params, query) {
  const write = can(app.store, 'subscribers.write');
  const path = (r) => sp(`newsletter/${seg(r.id)}`);
  const list = listing({ query, search: t('subscribers.search'), caption: t('nav.subscribers'), fetchPage: (s, signal) => app.api.get(sp('newsletter'), { q: s.q, status: s.status, page: s.page }, { signal }),
    filters: [{ id: 'status', label: t('field.status'), views: true, options: ['subscribed', 'unsubscribed'].map((v) => ({ value: v, label: t(`status.${v}`) })), count: async (status) => (await app.api.get(sp('newsletter'), { status, pageSize: 1 })).total }],
    empty: () => emptyState(t('subscribers.empty'), t('subscribers.emptyText'), null, 'subscribers'),
    pick: { key: (r) => r.id, name: (r) => r.email, actions: (rows, done) => { const on = rows.filter((r) => r.status === 'subscribed');
      return [on.length > 0 && button(t('subscribers.copyEmails'), { icon: 'copy', kind: 'quiet', onClick: () => copyText(on.map((r) => r.email).join('\n')) }), write && button(t('action.delete'), { icon: 'trash', kind: 'danger', onClick: () => deletePicked({ rows, path, done }) })]; } },
    columns: [{ id: 'email', label: t('field.email'), primary: true, render: (r) => h('span', { class: 'fs-admin-table__who' }, face(r.email), ltr(r.email)) },
      { id: 'status', label: t('field.status'), render: (r) => badge(r.status === 'subscribed' ? 'active' : r.status, t(`status.${r.status}`)) }, { id: 'locale', label: t('subscribers.locale'), render: (r) => tOr(`lang.${r.locale}`, r.locale) },
      { id: 'at', label: t('subscribers.at'), render: (r) => timeEl(r.subscribedAt, false) }, { id: 'left', label: t('subscribers.left'), render: (r) => (r.unsubscribedAt ? timeEl(r.unsubscribedAt, false) : '—') },
      { id: 'act', actions: true, render: (r) => moreMenu(r.email, [[t('subscribers.copyEmail'), 'copy', () => copyText(r.email)], [t('subscribers.copyLink'), 'link', () => copyText(r.unsubscribeUrl)], write && [t('action.delete'), 'trash', () => deleteRow({ path: path(r), name: r.email, text: t('subscribers.deleteText'), reload: () => { list.recount?.(); list.reload({ quiet: true }); } }), true]], { iconOnly: true }) }] });
  return page({ title: t('nav.subscribers'), lead: t('subscribers.lead') }, h('div', { class: 'fs-admin-customers' }, list));
}
