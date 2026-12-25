import { h, replace } from '../core/dom.js';
import { t, tOr, loc, timeEl, ltr, fmtDate, fmtTime } from '../core/i18n.js';
import { app, sp, seg } from '../core/app.js';
import { icon } from '../core/icons.js';
import { page, button, emptyState, badge, asyncView, panel } from '../core/ui.js';
import { copyBtn, toast, toastError } from '../core/overlay.js';
import { can } from '../core/permissions.js';
import { showInvite } from '../components/invite.js';
import { formModal } from '../components/form.js';
import { listing, asList, dataTable } from '../components/table.js';
import { rowActions, deleteRow } from './catalog.js';

/* ---- domains ---- */
/** The TXT record proves ownership; the CNAME sends visitors to the store. */
export const dnsRecords = (d, target) => [d.record, { type: 'CNAME', name: d.domain, value: target }].filter((r) => r?.value);
export function domainsScreen() {
  const target = `${app.store.slug}.${demoLocation.host.replace(/^admin\./, '').replace(/:\d+$/, '')}`;
  const verify = async (d) => {
    try { const r = await app.api.post(sp(`domains/${seg(d.id)}/verify`)); if (r?.status === 'verified') toast(t('domains.verified')); else toast(t('domains.notYet'), 'danger'); view.reload({ quiet: true }); } catch (e) { if (e.status === 409 || e.status === 422 || e.status === 400) toast(t('domains.notYet'), 'danger'); else toastError(e); }
  };
  /** For a domain in the platform owner's own Cloudflare account: the platform writes both records itself. */
  const connect = async (d) => {
    try { const r = await app.api.post(sp(`domains/${seg(d.id)}/cloudflare`)); toast(t(r?.status === 'verified' ? 'domains.verified' : 'domains.connected')); view.reload({ quiet: true }); } catch (e) { toastError(e); }
  };
  let cloudflare = false;
  const add = () => formModal({ title: t('domains.add'), size: 'sm', submitLabel: t('domains.add'), savedText: t('domains.added'), values: {}, fields: [{ id: 'domain', type: 'code', label: t('domains.domain'), hint: t('domains.hint'), required: true, maxLength: 253 }], onDone: () => view.reload(), onSubmit: (v, f) => {
    const domain = v.domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!/^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/.test(domain)) { f.field('domain').setError(t('domains.invalid')); f.field('domain').focus(); return false; }
    return app.api.post(sp('domains'), { domain });
  } });
  // An empty list has its own button, so the one in the header waits for the first domain.
  const top = button(t('domains.add'), { kind: 'primary', icon: 'plus', hidden: true, onClick: () => { add(); } });
  const view = asyncView({ kind: 'cards', load: async (signal) => { const r = await app.api.get(sp('domains'), null, { signal }); cloudflare = r?.cloudflare === true; return asList(r).items; }, empty: (d) => { top.hidden = !d.length; return d.length ? null : emptyState(t('domains.empty'), t('domains.emptyText', { host: target }), button(t('domains.add'), { kind: 'primary', icon: 'plus', onClick: () => { add(); } }), 'domains'); },
    render: (rows) => rows.map((d) => h('section', { class: 'fs-admin-main__panel' }, h('div', { class: 'fs-admin-main__row' }, h('h2', { class: 'fs-admin-main__panel-title' }, ltr(d.domain)), badge(d.status), button(`${t('action.delete')} — ${d.domain}`, { icon: 'trash', iconOnly: true, kind: 'quiet', onClick: () => deleteRow({ path: sp(`domains/${seg(d.id)}`), name: d.domain, text: t('domains.deleteText'), reload: view.reload }) })),
      d.status !== 'verified' && [cloudflare && h('p', null, t('domains.cloudflareText')), cloudflare && button(t('domains.cloudflare'), { kind: 'primary', icon: 'domains', onClick: () => connect(d) }), h('p', null, t('domains.steps')), h('div', { class: 'fs-admin-table' }, h('table', { class: 'fs-admin-table__table' }, h('caption', { class: 'fs-admin-app__sr' }, t('domains.records')), h('thead', null, h('tr', null, ['type', 'name', 'value'].map((k) => h('th', { scope: 'col', class: 'fs-admin-table__head' }, t(`domains.${k}`))))),
        h('tbody', null, dnsRecords(d, target).map((r) => h('tr', { class: 'fs-admin-table__row' }, h('th', { scope: 'row', class: 'fs-admin-table__cell fs-admin-table__cell--primary' }, ltr(r.type)), ['name', 'value'].map((k) => h('td', { class: 'fs-admin-table__cell', 'data-label': t(`domains.${k}`) }, h('span', { class: 'fs-admin-main__code' }, ltr(r[k]), copyBtn(r[k], t(`domains.${k}`)))))))))), h('p', { class: 'fs-admin-main__muted' }, t('domains.wait')), button(t('domains.verify'), { kind: cloudflare ? 'plain' : 'primary', icon: 'refresh', onClick: () => verify(d) })])) });
  return page({ title: t('nav.domains'), lead: t('domains.lead', { host: target }), actions: top }, view);
}

/* ---- members ---- */
const ROLES = ['merchant', 'designer', 'support'];
export function membersScreen(params, query) {
  const mayRead = can(app.store, 'members.read'); const mayInvite = can(app.store, 'members.invite'); const mayWrite = can(app.store, 'members.write');
  const roleField = { id: 'role', type: 'select', label: t('members.role'), options: ROLES.map((v) => ({ value: v, label: `${t(`role.${v}`)}: ${t(`role.${v}.can`)}` })) };
  const refresh = () => { invites?.reload({ quiet: true }); list?.reload(); };
  // Someone becomes a member only by accepting, so until then they are listed as an invitation. Inviting the same address again replaces its link.
  const invite = (body) => app.api.post(sp('members'), body);
  const invited = async (r) => { refresh(); if (r?.invite) showInvite(r.invite); else { await app.reloadSession(); app.router.refresh(); } };
  const add = () => formModal({ title: t('members.add'), submitLabel: t('members.send'), savedText: t('members.added'), values: { role: mayRead ? 'support' : 'merchant', email: '', name: '' }, fields: [{ id: 'email', type: 'email', label: t('field.email'), required: true, maxLength: 200 }, { id: 'name', type: 'text', label: t('field.name'), maxLength: 120 }, roleField],
    onSubmit: (v) => invite({ email: v.email.trim(), name: v.name.trim(), role: v.role }), onDone: invited });
  const renew = async (i) => { try { await invited(await invite({ email: i.email, name: i.name || '', role: i.role })); } catch (e) { toastError(e); refresh(); } };
  const edit = (m) => formModal({ title: t('members.edit'), values: { role: m.role }, fields: [roleField], onSubmit: (v) => app.api.patch(sp(`members/${seg(m.id)}`), { role: v.role }), onDone: () => list.reload() });
  const invites = mayInvite && asyncView({ kind: 'cards', load: async (signal) => {
    // The platform may invite only while a store has no merchant; after that its merchant does.
    try { return asList(await app.api.get(sp('invites'), null, { signal })).items; } catch (e) { if (e.status === 403 && !mayRead) return null; throw e; }
  }, empty: (d) => (d === null ? emptyState(t('members.byMerchant'), t('members.byMerchantText')) : d.length ? null : h('p', { class: 'fs-admin-main__muted' }, t('members.noInvites'))),
  render: (rows) => dataTable({ caption: t('members.pending'), rows, columns: [{ id: 'email', label: t('field.email'), primary: true, render: (r) => [ltr(r.email), r.name && h('p', { class: 'fs-admin-main__muted' }, r.name)] }, { id: 'role', label: t('members.role'), render: (r) => tOr(`role.${r.role}`, r.role) }, { id: 'until', label: t('members.expires'), render: (r) => timeEl(r.expiresAt) },
    { id: 'act', actions: true, render: (r) => [button(`${t('members.newLink')} — ${r.email}`, { icon: 'link', iconOnly: true, kind: 'quiet', onClick: () => renew(r) }), button(`${t('members.cancel')} — ${r.email}`, { icon: 'trash', iconOnly: true, kind: 'quiet', onClick: () => deleteRow({ path: sp(`invites/${seg(r.id)}`), name: r.email, text: t('members.cancelText'), reload: () => invites.reload({ quiet: true }) }) })] }] }) });
  const list = mayRead && listing({ query, caption: t('nav.members'), fetchPage: (s, signal) => app.api.get(sp('members'), { page: s.page }, { signal }), empty: () => emptyState(t('members.empty')),
    columns: [{ id: 'name', label: t('field.name'), primary: true, render: (r) => (r.name ?? r.user?.name) || '—' }, { id: 'email', label: t('field.email'), line: true, render: (r) => ltr(r.email ?? r.user?.email) }, { id: 'role', label: t('members.role'), render: (r) => tOr(`role.${r.role}`, r.role) }, { id: 'since', label: t('members.since'), render: (r) => timeEl(r.createdAt, false) },
      { id: 'act', actions: true, render: (r) => ((r.userId ?? r.user?.id) === app.session.user.id ? h('span', { class: 'fs-admin-main__muted' }, t('members.you')) : mayWrite && rowActions({ name: r.name || r.email, onEdit: () => edit(r), onDelete: () => deleteRow({ path: sp(`members/${seg(r.id)}`), name: r.name || r.email, text: t('members.deleteText'), reload: list.reload }) })) }] });
  const waiting = invites && panel(t('members.pending'), invites);
  // It stands under the list, so it comes in once the list has its height.
  if (waiting && list) { waiting.hidden = true; list.first.then(() => { waiting.hidden = false; }); }
  return page({ title: t('nav.members'), lead: t('members.lead'), actions: mayInvite && button(t('members.add'), { kind: 'primary', icon: 'plus', onClick: () => { add(); } }) }, list, waiting);
}

/* ---- audit log ---- */
const flat = (v) => (v == null ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v));
export function changes(before, after) {
  const keys = [...new Set([...Object.keys(before || {}), ...Object.keys(after || {})])];
  return keys.filter((k) => flat(before?.[k]) !== flat(after?.[k])).map((k) => ({ key: k, from: flat(before?.[k]).slice(0, 200), to: flat(after?.[k]).slice(0, 200) }));
}
/** The name the entry itself recorded for its item; null when it holds none. */
export function subjectOf({ before, after }) {
  const d = { ...before, ...after };
  if (d.themeId) return [d.name, d.themeId, d.version].filter(Boolean).join(' ');
  return loc(d.name) || loc(d.title) || d.code || d.domain || d.email || d.description || d.url || null;
}
/** The picture of the area an entry belongs to; the words beside it say the same. */
const AREAS = [['order', 'orders'], ['refund', 'undo'], ['payment', 'payments'], ['product', 'products'], ['inventory', 'products'], ['categor', 'categories'], ['customer', 'customers'], ['wallet', 'customers'], ['coupon', 'coupons'], ['review', 'reviews'], ['shipping', 'shipping'], ['theme', 'themes'], ['page', 'pages'], ['domain', 'domains'], ['member', 'members'], ['invit', 'members'], ['webhook', 'automation'], ['setting', 'settings'], ['store', 'store']];
const iconOf = (r) => AREAS.find(([k]) => `${r.entity} ${r.action}`.toLowerCase().includes(k))?.[1] || 'audit';
/** What happened, newest first, under the day it happened on. */
function activity(rows) {
  const days = []; const now = fmtDate(new Date().toISOString(), false);
  for (const r of rows) { const at = r.at ?? r.createdAt; const day = fmtDate(at, false); if (days.at(-1)?.day !== day) days.push({ day, rows: [] }); days.at(-1).rows.push({ ...r, at }); }
  const subject = (r) => r.entityId && (tOr(`pay.${r.entityId}`, '') || (subjectOf(r) ? h('bdi', null, subjectOf(r)) : ltr(r.entityId.slice(0, 8))));
  const detail = (r) => { const c = changes(r.before, r.after); if (!c.length) return null; const box = h('div'); const d = h('details', { class: 'fs-admin-table__diff', on: { toggle: () => { if (d.open && !box.firstChild) replace(box, h('ul', null, c.map((x) => h('li', null, ltr(x.key), ': ', h('bdi', null, x.from), ' ← ', h('bdi', null, x.to))))); } } }, h('summary', null, t('audit.count', { n: c.length })), box); return d; };
  return h('section', { class: 'fs-admin-main__panel fs-admin-main__log' }, days.map((d) => [h('h2', null, d.day === now ? t('audit.today') : d.day), h('ol', null, d.rows.map((r) => h('li', null, h('time', { datetime: r.at }, fmtTime(r.at)), h('span', { class: 'fs-admin-main__log-icon', 'aria-hidden': 'true' }, icon(iconOf(r))),
    h('div', null, h('p', null, h('strong', null, tOr(`audit.act.${r.action.split('.').pop()}`, r.action)), ' ', tOr(`entity.${r.entity}`, r.entity), ' ', subject(r)), h('p', { class: 'fs-admin-main__muted' }, (r.actorName ?? r.actor?.name) || t('audit.system')), detail(r)))))]));
}
export function auditScreen(params, query) {
  return page({ title: t('nav.audit'), lead: t('audit.lead') }, listing({ query, caption: t('nav.audit'), fetchPage: (s, signal) => app.api.get(sp('audit-log'), { page: s.page }, { signal }), empty: () => emptyState(t('audit.empty')), rows: activity }));
}
