import { h } from '../core/dom.js';
import { t, timeEl, ltr, fmtNumber } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, button, emptyState, asyncView, badge, face, facts, panel } from '../core/ui.js';
import { openModal } from '../core/overlay.js';
import { newKey } from '../core/api.js';
import { can } from '../core/permissions.js';
import { formModal } from '../components/form.js';
import { listing, asList, dataTable } from '../components/table.js';
import { money } from './dashboard.js';

export function customersScreen(params, query) {
  const list = listing({ query, search: t('customers.search'), caption: t('nav.customers'), fetchPage: (s, signal) => app.api.get(sp('customers'), { q: s.q, page: s.page }, { signal }),
    empty: () => emptyState(t('customers.empty'), t('customers.emptyText'), null, 'customers'),
    columns: [{ id: 'name', label: t('field.name'), primary: true, render: (r) => h('span', { class: 'fs-admin-table__who' }, r.name && face(r.name), h('button', { type: 'button', class: 'fs-admin-table__link', on: { click: () => detail(r) } }, r.name || t('customers.noName'))) },
      { id: 'phone', label: t('field.phone'), render: (r) => ltr(r.phone) }, { id: 'email', label: t('field.email'), render: (r) => ltr(r.email || '—') },
      { id: 'orders', label: t('nav.orders'), num: true, render: (r) => fmtNumber(r.ordersCount ?? r.orderCount ?? r.orders ?? 0) }, { id: 'spent', label: t('customers.spent'), num: true, render: (r) => money(r.totalSpent ?? r.spent) }, { id: 'since', label: t('customers.since'), render: (r) => timeEl(r.createdAt, false) }] });
  function detail(c) {
    const m = openModal({ title: c.name || t('customers.noName'), size: 'lg', body: h('div', { class: 'fs-admin-customers__detail' },
      facts([[t('field.phone'), ltr(c.phone)], [t('field.email'), ltr(c.email || '—')], [t('customers.since'), timeEl(c.createdAt)], [t('customers.lastLogin'), timeEl(c.lastLoginAt)], c.walletBalance != null && [t('customers.wallet'), money(c.walletBalance)]]),
      panel(t('nav.orders'), asyncView({ kind: 'form', load: async (signal) => asList(await app.api.get(sp('orders'), { customerId: c.id, q: c.phone, pageSize: 20 }, { signal })).items, empty: (d) => (d.length ? null : emptyState(t('customers.noOrders'))),
        render: (rows) => dataTable({ caption: t('nav.orders'), rows, columns: [{ id: 'number', label: t('orders.number'), primary: true, render: (o) => h('a', { href: storeUrl(`orders/${seg(o.number)}`) }, ltr(o.number)) }, { id: 'at', label: t('orders.date'), render: (o) => timeEl(o.createdAt, false) }, { id: 'status', label: t('field.status'), render: (o) => badge(o.status) }, { id: 'total', label: t('orders.total'), num: true, render: (o) => money(o.total ?? o.totals?.total, o.currency) }] }) }))),
    footer: [can(app.store, 'customers.credit') && button(t('customers.credit'), { onClick: () => { m.close(); credit(c); } }), button(t('action.close'), { onClick: () => { m.close(); } })] });
  }
  const credit = (c) => {
    const key = newKey(); // one key per dialog: pressing twice, or retrying after a dropped reply, credits once
    return formModal({ title: t('customers.creditTitle', { name: c.name || c.phone }), size: 'sm', values: { amount: null, note: '' }, submitLabel: t('customers.credit'), savedText: t('customers.credited'), onDone: () => list.reload(),
    fields: [{ id: 'amount', type: 'money', label: t('refund.amount'), hint: t('customers.creditHint'), required: true }, { id: 'note', type: 'text', label: t('refund.reason'), maxLength: 200 }],
    onSubmit: (v, f) => { if (v.amount < 1) { f.field('amount').setError(t('field.invalid')); return false; } return app.api.post(sp(`customers/${seg(c.id)}/wallet`), { amount: v.amount, note: v.note.trim() }, { key }); } });
  };
  return page({ title: t('nav.customers') }, h('div', { class: 'fs-admin-customers' }, list));
}
