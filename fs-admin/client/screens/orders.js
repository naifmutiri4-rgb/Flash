import { h } from '../core/dom.js';
import { t, tOr, loc, timeEl, ltr, fmtNumber } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, panel, facts, button, emptyState, badge, asyncView, alertBox } from '../core/ui.js';
import { newKey } from '../core/api.js';
import { can } from '../core/permissions.js';
import { confirmDialog, toast, toastError } from '../core/overlay.js';
import { createForm, formModal } from '../components/form.js';
import { createFieldset } from '../components/fields.js';
import { fieldEnv } from '../components/env.js';
import { listing, dataTable } from '../components/table.js';
import { money } from './dashboard.js';

const STATUSES = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded'];
/** Offered next steps; the server has the final say. Refunds have their own button because money moves. */
export const NEXT_STATUS = {
  pending_payment: ['cancelled'], paid: ['processing', 'shipped', 'delivered', 'completed'], processing: ['shipped', 'delivered', 'completed'],
  shipped: ['delivered', 'completed'], delivered: ['completed'], completed: [], cancelled: [], refunded: []
};
/** Orders waiting for the merchant -> API filter. */
const TODO = { awaiting_stock: { fulfilment: 'awaiting_stock' }, awaiting_confirmation: { payment: 'awaiting_confirmation' } };
/** The server writes some notes as codes; people's own notes are shown as written. */
function noteText(note, currency) {
  const part = /^partial refund (\d+) ([A-Z]{3})$/.exec(note);
  if (part) return t('timeline.partial_refund', { amount: money(Number(part[1]), part[2] || currency) });
  return /^[a-z_]+$/.test(note) ? tOr(`timeline.${note}`, note) : note;
}
const totalOf = (o) => money(o.totals?.total ?? o.total, o.currency);

export function ordersScreen(params, query) {
  const list = listing({ query, search: t('orders.search'), caption: t('nav.orders'), filters: [{ id: 'status', label: t('field.status'), options: STATUSES.map((v) => ({ value: v, label: t(`status.${v}`) })) },
      { id: 'todo', label: t('orders.todo'), options: Object.keys(TODO).map((v) => ({ value: v, label: t(`orders.todo.${v}`) })) }, { id: 'method', label: t('orders.method'), options: ['bank_transfer', 'cod'].map((v) => ({ value: v, label: t(`pay.${v}`) })) }],
    fetchPage: (s, signal) => app.api.get(sp('orders'), { q: s.q, status: s.status, paymentMethod: s.method, ...(Object.hasOwn(TODO, s.todo) ? TODO[s.todo] : {}), page: s.page }, { signal }), empty: () => emptyState(t('orders.empty'), t('orders.emptyText')),
    columns: [{ id: 'number', label: t('orders.number'), primary: true, render: (r) => h('a', { href: storeUrl(`orders/${seg(r.number)}`) }, ltr(`#${r.number}`)) }, { id: 'customer', label: t('orders.customer'), render: (r) => r.contact?.name || r.customer?.name || r.customerName || ltr(r.contact?.phone) },
      { id: 'date', label: t('orders.date'), render: (r) => timeEl(r.createdAt) }, { id: 'status', label: t('field.status'), render: (r) => [badge(r.status), r.fulfilment === 'awaiting_stock' && [' ', badge('pending', t('orders.awaitingStock'))]] }, { id: 'pay', label: t('orders.payment'), render: (r) => { const p = r.payment?.status ?? r.paymentStatus; return p ? badge(p, tOr(`payStatus.${p}`, p)) : '—'; } },
      { id: 'total', label: t('orders.total'), num: true, render: totalOf }] });
  return page({ title: t('nav.orders') }, h('div', { class: 'fs-admin-orders' }, list));
}

export function orderScreen({ number }) {
  const path = sp(`orders/${seg(number)}`);
  const view = asyncView({ kind: 'form', load: (signal) => app.api.get(path, null, { signal }), render: (o) => detail(o, path, () => { app.router.setGuard(null); view.reload({ quiet: true }); }) });
  return page({ title: t('orders.one', { number }), back: { href: storeUrl('orders'), label: t('nav.orders') } }, view);
}

const address = (a) => a && [a.name, a.street, a.building, a.district, a.city, a.postalCode, a.country].filter(Boolean).join('، ');
const deliverable = (d) => (d.kind === 'link' && /^https?:\/\//.test(d.value) ? h('a', { href: d.value, target: '_blank', rel: 'noopener noreferrer' }, ltr(d.value)) : d.value == null ? t('orders.hiddenValue') : ltr(d.value));

function detail(o, path, reload) {
  const T = o.totals || {};
  const next = o.nextStatuses || NEXT_STATUS[o.status] || [];
  const ships = (o.items || []).some((i) => i.type === 'physical');
  const write = can(app.store, 'orders.write');
  const payStatus = o.payment?.status ?? o.paymentStatus;
  const form = write && (next.length > 0 || ships) && createForm({
    submitLabel: t('orders.update'), values: { status: o.status, trackingNumber: o.trackingNumber || '', trackingUrl: o.trackingUrl || '', note: '' },
    fields: [{ id: 'status', type: 'select', label: t('field.status'), options: [o.status, ...next].map((v) => ({ value: v, label: t(`status.${v}`) })) },
      ...(ships ? [{ id: 'trackingNumber', type: 'code', label: t('orders.tracking'), maxLength: 100 }, { id: 'trackingUrl', type: 'url', label: t('orders.trackingUrl'), maxLength: 500 }] : []), { id: 'note', type: 'textarea', rows: 2, label: t('orders.note'), hint: t('orders.noteHint'), maxLength: 500 }],
    onSubmit: async (v) => {
      const body = {};
      if (v.status !== o.status) body.status = v.status;
      if (ships) for (const k of ['trackingNumber', 'trackingUrl']) if (v[k].trim() !== (o[k] || '')) body[k] = v[k].trim();
      if (v.note.trim()) body.note = v.note.trim();
      if (!Object.keys(body).length) { toast(t('orders.nothing')); return false; }
      if (v.status === 'cancelled' && !(await confirmDialog({ title: t('orders.cancelTitle'), text: t('orders.cancelText'), confirm: t('orders.cancel'), cancel: t('action.keep'), danger: true }))) return false;
      return app.api.patch(path, body);
    },
    submitKind: o.canConfirmPayment && can(app.store, 'orders.payment') ? 'plain' : 'primary',
    onSaved: () => { toast(t('orders.updated')); reload(); }
  });
  const refundable = can(app.store, 'orders.refund') && payStatus === 'paid' && !['refunded', 'pending_payment'].includes(o.status);
  const manual = o.payment?.kind === 'manual';
  const confirmPayment = () => {
    const key = newKey(); // one key per dialog, as for refunds
    const due = o.amountDue;
    const m = formModal({ title: t('confirmPay.title', { number: o.number }), size: 'sm', submitLabel: t('confirmPay.submit'), savedText: t('confirmPay.done'), onDone: reload, values: { received: [], reference: o.payment.transfer?.reference || '', note: '' },
      groups: [{ hint: t(`confirmPay.text.${o.payment.method}`, { amount: money(due) }), fields: [
        { id: 'received', type: 'checks', label: t('confirmPay.amount', { amount: money(due) }), required: true, options: [{ value: 'yes', label: t('confirmPay.received', { amount: money(due) }) }] },
        { id: 'reference', type: 'code', label: t('confirmPay.reference'), hint: t('field.optional'), maxLength: 100 }, { id: 'note', type: 'textarea', rows: 2, label: t('orders.note'), hint: t('confirmPay.noteHint'), maxLength: 500 }] }],
      onSubmit: async (v) => {
        try { return await app.api.post(`${path}/confirm-payment`, { amount: due.amount, currency: due.currency, reference: v.reference.trim(), note: v.note.trim() }, { key }); } catch (e) {
          // The order changed since this page was opened, so the page is out of date, not the form.
          if (!['NOT_CONFIRMABLE', 'NOT_MANUAL_PAYMENT', 'PAYMENT_MISMATCH'].includes(e.code)) throw e;
          m.close(undefined, true); toastError(e); reload(); return false;
        }
      } });
  };
  const refund = async () => {
    const key = newKey(); // one key per dialog: pressing twice, or retrying after a dropped reply, refunds once
    const currency = o.totals?.total?.currency || o.currency;
    const set = createFieldset([
      { id: 'amount', type: 'money', currency, label: t('refund.amount'), hint: t('refund.amountHint', { amount: totalOf(o) }) },
      { id: 'destination', type: 'select', label: t('refund.destination'), options: ['original', 'wallet'].map((v) => ({ value: v, label: t(`refund.to.${manual && v === 'original' ? 'manual' : v}`) })) },
      { id: 'reason', type: 'text', label: t('refund.reason'), maxLength: 500 }, { id: 'restock', type: 'switch', label: t('refund.restock') }], { amount: null, destination: 'original', reason: '', restock: true }, fieldEnv({ onChange: () => { warn.hidden = set.get().destination !== 'original'; } }));
    const warn = h('div', { hidden: !manual }, alertBox('warning', t('refund.byHand')));
    if (!manual) warn.replaceChildren();
    const send = async () => {
      if (!set.validate()) { set.focusError(); return false; }
      const v = set.get();
      return app.api.post(`${path}/refund`, { ...(v.amount === null ? {} : { amount: v.amount }), destination: v.destination, reason: v.reason, restock: v.restock }, { key });
    };
    if (await confirmDialog({ title: t('refund.title', { number: o.number }), text: t(manual ? 'refund.textManual' : 'refund.text'), body: h('div', null, set.el, warn), confirm: t('refund.confirm'), danger: true, action: send })) { toast(t('refund.done')); reload(); }
  };
  // The money leaves only when the gateway says so; a failed attempt stays here until it is sent again.
  const stuck = o.refunds?.some((r) => r.status === 'failed');
  const retryRefund = async (r) => {
    try { await app.api.post(`${path}/refunds/${seg(r.id)}/retry`, {}); toast(t('refund.retried')); } catch (e) { toastError(e); if (e.code !== 'REFUND_NOT_FAILED') return; }
    reload();
  };
  const transfer = o.payment?.transfer;
  const canConfirm = o.canConfirmPayment === true && can(app.store, 'orders.payment');
  const row = (k, v, strong) => v != null && h('div', { class: ['fs-admin-orders__total', strong && 'fs-admin-orders__total--sum'] }, h('dt', null, t(`totals.${k}`)), h('dd', null, money(v, o.currency)));
  // While money is awaited, confirming it is the next step, so it comes right after the status, in the document itself, and is the only primary button.
  const payment = panel(t('orders.payment'), facts([[t('orders.method'), tOr(`pay.${o.payment?.method ?? o.paymentMethod}`, o.payment?.method ?? o.paymentMethod)], (o.shipping?.name || o.shipping?.method || o.shippingMethod) && [t('orders.shipping'), loc(o.shipping?.name ?? o.shipping?.method?.name ?? o.shipping?.method ?? o.shippingMethod?.name)], o.coupon && [t('coupons.code'), ltr(o.coupon.code)],
    transfer && [t('confirmPay.reference'), ltr(transfer.reference || '—')], transfer?.senderName && [t('orders.sender'), transfer.senderName], transfer?.submittedAt && [t('orders.transferAt'), timeEl(transfer.submittedAt)],
    o.payment?.confirmedAt && [t('orders.confirmedAt'), timeEl(o.payment.confirmedAt)], o.payment?.confirmedAt && o.payment.reference && o.payment.reference !== transfer?.reference && [t('orders.confirmedRef'), ltr(o.payment.reference)]]),
    canConfirm && button(t('confirmPay.open'), { kind: 'primary', icon: 'check', onClick: confirmPayment }), refundable && button(t('refund.open'), { kind: 'danger', onClick: refund }));
  return h('div', { class: 'fs-admin-orders__detail' },
    h('div', { class: 'fs-admin-orders__col' },
      panel(null, h('div', { class: 'fs-admin-orders__status' }, badge(o.status), payStatus && payStatus !== o.status && tOr(`payStatus.${payStatus}`, payStatus) !== t(`status.${o.status}`) && badge(payStatus, tOr(`payStatus.${payStatus}`, payStatus)), o.fulfilment === 'awaiting_stock' && badge('pending', t('orders.awaitingStock')), h('span', { class: 'fs-admin-main__muted' }, timeEl(o.createdAt)))),
      canConfirm && payment,
      panel(t('orders.items'), dataTable({ caption: t('orders.items'), rows: o.items || [], columns: [{ id: 'title', label: t('product.title'), primary: true, render: (i) => h('div', null, loc(i.title), loc(i.optionsLabel) && h('p', { class: 'fs-admin-main__muted' }, loc(i.optionsLabel)), i.awaitingQuantity > 0 && h('p', null, h('a', { href: storeUrl(`products/${seg(i.productId)}`) }, t('orders.awaitingItem', { n: fmtNumber(i.awaitingQuantity) }))), i.fields && typeof i.fields === 'object' && Object.values(i.fields).filter(Boolean).length > 0 && h('p', { class: 'fs-admin-main__muted' }, (Array.isArray(i.fields) ? i.fields.map((f) => `${loc(f.label ?? f.id)}: ${f.value}`) : Object.entries(i.fields).map(([k, x]) => `${k}: ${typeof x === 'object' ? loc(x.value ?? x) : x}`)).join(' · '))) },
        { id: 'type', label: t('product.type'), render: (i) => tOr(`type.${i.type}`, i.type) }, { id: 'unit', label: t('orders.unit'), num: true, render: (i) => money(i.unitPrice, o.currency) }, { id: 'qty', label: t('dash.quantity'), num: true, render: (i) => fmtNumber(i.quantity) }, { id: 'line', label: t('orders.total'), num: true, render: (i) => money(i.lineTotal, o.currency) }] }),
        h('dl', { class: 'fs-admin-orders__totals' }, row('subtotal', T.subtotal), (T.discount?.amount ?? T.discount) > 0 && row('discount', T.discount), row('shipping', T.shipping), T.paymentFee?.amount > 0 && row('paymentFee', T.paymentFee), row('tax', T.tax), row('total', T.total ?? o.total, true), o.amountDue?.amount > 0 && o.amountDue.amount !== T.total?.amount && row('amountDue', o.amountDue))),
      o.deliverables?.length > 0 && panel(t('orders.deliverables'), h('ul', { class: 'fs-admin-orders__deliverables' }, o.deliverables.map((d) => h('li', null, h('span', null, loc(d.productTitle)), deliverable(d))))),
      panel(t('orders.timeline'), h('ol', { class: 'fs-admin-orders__timeline' }, (o.timeline || []).map((e) => h('li', null, h('strong', null, tOr(`status.${e.status}`, e.status)), h('span', { class: 'fs-admin-main__muted' }, timeEl(e.at)), e.note && h('p', { dir: 'auto' }, noteText(e.note, o.currency))))))),
    h('div', { class: 'fs-admin-orders__col fs-admin-orders__col--side' },
      form && panel(t('orders.manage'), form.el), !form && !next.length && alertBox('info', t('orders.final')),
      panel(t('orders.customer'), facts([[t('field.name'), o.contact?.name], [t('field.phone'), ltr(o.contact?.phone)], [t('field.email'), ltr(o.contact?.email || '—')], o.address && [t('orders.address'), address(o.address)]])),
      !canConfirm && payment,
      o.refunds?.length > 0 && panel(t('refund.list'), stuck && alertBox('danger', t('refund.failedText')), h('ul', { class: 'fs-admin-orders__deliverables' }, o.refunds.map((r) => h('li', null, money(r.amount, r.currency || o.currency), badge(r.status, r.manual ? t('refund.manualDone') : undefined), timeEl(r.createdAt || r.at),
        r.canRetry === true && can(app.store, 'orders.refund') && button(t('refund.retry'), { icon: 'refresh', onClick: () => retryRefund(r) })))))));
}
