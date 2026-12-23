import { h } from '../core/dom.js';
import { joined, t, tOr, loc, timeEl, ltr, fmtNumber } from '../core/i18n.js';
import { app, sp, seg, storeUrl } from '../core/app.js';
import { page, panel, facts, button, linkButton, emptyState, badge, face, asyncView, alertBox, moreMenu } from '../core/ui.js';
import { icon } from '../core/icons.js';
import { newKey } from '../core/api.js';
import { can } from '../core/permissions.js';
import { copyBtn, confirmLeave, confirmDialog, toast, toastError } from '../core/overlay.js';
import { createForm, formModal } from '../components/form.js';
import { createFieldset } from '../components/fields.js';
import { fieldEnv } from '../components/env.js';
import { listing } from '../components/table.js';
import { money } from './dashboard.js';

const STATUSES = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refunded'];
/** Offered next steps; the server has the final say. Refunds have their own button because money moves. */
export const NEXT_STATUS = {
  pending_payment: ['cancelled'], paid: ['processing', 'shipped', 'delivered', 'completed'], processing: ['shipped', 'delivered', 'completed'],
  shipped: ['delivered', 'completed'], delivered: ['completed'], completed: [], cancelled: [], refunded: []
};
/** Orders waiting for the merchant -> API filter. */
/** The tabs above the list, in the order an order travels. */
const TODO = { awaiting_confirmation: { payment: 'awaiting_confirmation' }, awaiting_stock: { fulfilment: 'awaiting_stock' }, to_prepare: { status: 'paid' }, processing: { status: 'processing' }, shipped: { status: 'shipped' }, done: { status: 'delivered,completed' } };
/** Steps that may be given to many orders at once. Cancelling and refunding stay one at a time. */
const BULK = ['processing', 'shipped', 'delivered', 'completed'];
/** The picture on the step an order stands at while more are to come. */
const NOW = { processing: 'products', shipped: 'shipping', pending_payment: 'clock' };
const nextOf = (o) => o.nextStatuses || NEXT_STATUS[o.status] || [];
/** The server writes some notes as codes; people's own notes are shown as written. */
function noteText(note, currency) {
  const part = /^partial refund (\d+) ([A-Z]{3})$/.exec(note);
  if (part) return t('timeline.partial_refund', { amount: money(Number(part[1]), part[2] || currency) });
  return /^[a-z_]+$/.test(note) ? tOr(`timeline.${note}`, note) : note;
}
/** Same rule as the store: a repeated status is an event of its own, so its note is the title, and without a note it says nothing new. */
export const historyOf = (o) => (o.timeline || []).flatMap((e, i, all) => {
  const again = e.status === all[i - 1]?.status; const text = e.note ? noteText(e.note, o.currency) : '';
  return again ? (text ? [{ title: text, at: e.at }] : []) : [{ title: tOr(`status.${e.status}`, e.status), text, at: e.at }];
});
/** The order's status, then its payment only when that says something the status does not. */
function states(o) {
  const pay = o.payment?.status ?? o.paymentStatus; const word = pay && tOr(`payStatus.${pay}`, pay);
  return [badge(o.status), pay && pay !== o.status && !(o.status === 'cancelled' && ['pending', 'failed'].includes(pay)) && word !== t(`status.${o.status}`) && !(pay === 'paid' && ['processing', 'shipped', 'delivered', 'completed'].includes(o.status)) && badge(pay, word), o.fulfilment === 'awaiting_stock' && badge('pending', t('orders.awaitingStock'))];
}
const totalOf = (o) => money(o.totals?.total ?? o.total, o.currency);

async function moveOrder(o, status, done) {
  try { await app.api.patch(sp(`orders/${seg(o.number)}`), { status }); toast(t('orders.updated')); done(); } catch (e) { toastError(e); }
}
/** Gives the chosen step to every ticked order that may take it, one after the other, and says what was left out. */
function bulkBar(rows, done) {
  const open = BULK.filter((s) => rows.some((o) => nextOf(o).includes(s)));
  if (!open.length) return h('span', { class: 'fs-admin-main__muted' }, t('orders.bulkNone'));
  const choice = h('select', { class: 'fs-admin-field__input', 'aria-label': t('orders.bulkStatus') }, open.map((s) => h('option', { value: s }, t(`status.${s}`))));
  return h('div', { class: 'fs-admin-filters__bulk' }, choice, button(t('orders.bulkApply'), { kind: 'primary', onClick: async () => {
    const status = choice.value; const able = rows.filter((o) => nextOf(o).includes(status)); const skipped = rows.length - able.length;
    if (!(await confirmDialog({ title: t('orders.bulkTitle', { n: fmtNumber(able.length), status: t(`status.${status}`) }), text: skipped ? t('orders.bulkSkipped', { n: fmtNumber(skipped) }) : t('orders.bulkText'), confirm: t('orders.bulkApply') }))) return;
    const failed = [];
    for (const o of able) { try { await app.api.patch(sp(`orders/${seg(o.number)}`), { status }); } catch { failed.push(o.number); } }
    if (failed.length) toast(t('orders.bulkFailed', { numbers: joined(failed.map((n) => `#${n}`)) }), 'danger'); else toast(t('orders.bulkDone', { n: fmtNumber(able.length) }));
    done();
  } }));
}

export function ordersScreen(params, query) {
  const mayWrite = can(app.store, 'orders.write');
  const list = listing({ query, search: t('orders.search'), caption: t('nav.orders'), filters: [{ id: 'todo', views: true, count: (v) => app.api.get(sp('orders'), { ...TODO[v], pageSize: 1 }).then((r) => r.total), label: t('orders.todo'), options: Object.keys(TODO).map((v) => ({ value: v, label: t(`orders.todo.${v}`) })) }, { id: 'status', label: t('field.status'), options: STATUSES.map((v) => ({ value: v, label: t(`status.${v}`) })) },
      { id: 'method', label: t('orders.method'), options: ['bank_transfer', 'cod'].map((v) => ({ value: v, label: t(`pay.${v}`) })) }],
    fetchPage: (s, signal) => app.api.get(sp('orders'), { q: s.q, status: s.status, paymentMethod: s.method, ...(Object.hasOwn(TODO, s.todo) ? TODO[s.todo] : {}), page: s.page }, { signal }), empty: () => emptyState(t('orders.empty'), t('orders.emptyText'), null, 'orders'),
    pick: mayWrite && { key: (r) => r.number, name: (r) => `#${r.number}`, actions: bulkBar },
    columns: [{ id: 'number', label: t('orders.number'), primary: true, render: (r) => h('div', { class: 'fs-admin-orders__number' }, h('a', { href: storeUrl(`orders/${seg(r.number)}`) }, ltr(`#${r.number}`)), h('span', { class: 'fs-admin-main__muted' }, timeEl(r.createdAt))) },
      { id: 'customer', label: t('orders.customer'), plain: true, render: (r) => { const who = r.contact?.name || r.customer?.name || r.customerName; return who ? h('span', { class: 'fs-admin-table__who' }, face(who), h('span', null, who)) : ltr(r.contact?.phone); } },
      { id: 'status', label: t('field.status'), plain: true, render: (r) => h('div', { class: 'fs-admin-orders__states' }, states(r)) },
      { id: 'total', label: t('orders.total'), num: true, end: true, render: (r) => h('strong', null, totalOf(r)) },
      { id: 'act', actions: true, wide: true, render: (r) => [r.canConfirmPayment === true && can(app.store, 'orders.payment') && linkButton(t('orders.toConfirm'), storeUrl(`orders/${seg(r.number)}`), { 'aria-label': t('orders.toConfirmOf', { number: r.number }) }),
        moreMenu(`#${r.number}`, [[t('orders.open'), 'eye', () => app.router.go(storeUrl(`orders/${seg(r.number)}`))], ...(mayWrite ? nextOf(r).filter((s) => BULK.includes(s)).map((s) => [t('orders.moveTo', { status: t(`status.${s}`) }), 'check', () => moveOrder(r, s, () => list.reload({ quiet: true }))]) : [])], { iconOnly: true })] }] });
  return page({ title: t('nav.orders') }, h('div', { class: 'fs-admin-orders' }, list));
}

export function orderScreen({ number }) {
  const path = sp(`orders/${seg(number)}`);
  const view = asyncView({ kind: 'form', load: (signal) => app.api.get(path, null, { signal }), render: (o) => detail(o, path, () => { app.router.setGuard(null); view.reload({ quiet: true }); }) });
  return page({ title: t('orders.one', { number }), back: { href: storeUrl('orders'), label: t('nav.orders') } }, view);
}

const address = (a) => a && joined([a.name, a.street, a.building, a.district, a.city, a.postalCode, a.country].filter(Boolean));
/** What the customer filled in for an item, one line per answer. */
const answers = (f) => (!f || typeof f !== 'object' ? [] : Array.isArray(f) ? f.filter(Boolean).map((x) => `${loc(x.label ?? x.id)}: ${x.value}`) : Object.entries(f).filter(([, x]) => x).map(([k, x]) => `${k}: ${typeof x === 'object' ? loc(x.value ?? x) : x}`));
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
    submitKind: 'plain',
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
  const steps = next.filter((s) => BULK.includes(s));
  // What is typed in the form below is asked about before the page loads again.
  const step = async (s) => { if (form && form.dirty() && !(await confirmLeave())) return; await moveOrder(o, s, reload); };
  const transfer = o.payment?.transfer;
  const canConfirm = o.canConfirmPayment === true && can(app.store, 'orders.payment');
  const row = (k, v, strong, code) => v != null && h('div', { class: ['fs-admin-orders__total', strong && 'fs-admin-orders__total--sum', k === 'discount' && 'fs-admin-orders__total--off'] }, h('dt', null, t(`totals.${k}`), code && h('span', { class: 'fs-admin-orders__code', dir: 'ltr' }, code)), h('dd', null, k === 'discount' ? money({ amount: -(v.amount ?? v), currency: v.currency || o.currency }) : money(v, o.currency)));
  // While money is awaited, confirming it is the next step, so it comes right after the status, in the document itself, and is the only primary button.
  const payment = panel(t('orders.payment'), facts([[t('orders.method'), tOr(`pay.${o.payment?.method ?? o.paymentMethod}`, o.payment?.method ?? o.paymentMethod)], (o.shipping?.name || o.shipping?.method || o.shippingMethod) && [t('orders.shipping'), loc(o.shipping?.name ?? o.shipping?.method?.name ?? o.shipping?.method ?? o.shippingMethod?.name)], o.coupon && [t('coupons.code'), ltr(o.coupon.code)],
    transfer && [t('confirmPay.reference'), ltr(transfer.reference || '—')], transfer?.senderName && [t('orders.sender'), transfer.senderName], transfer?.submittedAt && [t('orders.transferAt'), timeEl(transfer.submittedAt)],
    o.payment?.confirmedAt && [t('orders.confirmedAt'), timeEl(o.payment.confirmedAt)], o.payment?.confirmedAt && o.payment.reference && o.payment.reference !== transfer?.reference && [t('orders.confirmedRef'), ltr(o.payment.reference)]]),
    canConfirm && button(t('confirmPay.open'), { kind: 'primary', icon: 'check', onClick: confirmPayment }), refundable && button(t('refund.open'), { kind: 'danger', onClick: refund }));
  const line = (i, at) => h('li', { class: 'fs-admin-orders__item' }, i.image?.url ? h('img', { class: 'fs-admin-products__thumb', src: i.image.url, alt: '', loading: at < 3 ? null : 'lazy', width: 44, height: 44 }) : h('span', { class: 'fs-admin-products__thumb', 'aria-hidden': 'true' }),
    h('div', { class: 'fs-admin-orders__what' }, h('strong', null, loc(i.title)), h('p', { class: 'fs-admin-main__muted' }, [tOr(`type.${i.type}`, i.type), loc(i.optionsLabel)].filter(Boolean).join(' · ')),
      answers(i.fields).map((x) => h('p', { class: 'fs-admin-main__muted', dir: 'auto' }, x)), i.awaitingQuantity > 0 && h('p', null, h('a', { href: storeUrl(`products/${seg(i.productId)}`) }, t('orders.awaitingItem', { n: fmtNumber(i.awaitingQuantity) })))),
    h('span', { class: 'fs-admin-orders__price' }, h('strong', null, money(i.lineTotal, o.currency)), i.quantity > 1 && h('span', { class: 'fs-admin-main__muted' }, t('orders.times', { n: fmtNumber(i.quantity), price: money(i.unitPrice, o.currency) }))));
  const phone = o.contact?.phone; const mail = o.contact?.email;
  return h('div', { class: 'fs-admin-orders__detail' },
    h('div', { class: 'fs-admin-orders__status' }, states(o), h('span', { class: 'fs-admin-main__muted' }, timeEl(o.createdAt)),
      write && steps.length > 0 && h('div', { class: 'fs-admin-orders__step' }, button(t('orders.moveTo', { status: t(`status.${steps[0]}`) }), { kind: canConfirm ? 'plain' : 'primary', icon: 'check', onClick: () => step(steps[0]) }),
        steps.length > 1 && moreMenu(`#${o.number}`, steps.slice(1).map((s) => [t('orders.moveTo', { status: t(`status.${s}`) }), 'check', () => step(s)])))),
    h('div', { class: 'fs-admin-orders__col' },
      canConfirm && payment,
      panel(t('orders.items'), h('ul', { class: 'fs-admin-orders__items' }, (o.items || []).map(line)),
        h('dl', { class: 'fs-admin-orders__totals' }, row('subtotal', T.subtotal), (T.discount?.amount ?? T.discount) > 0 && row('discount', T.discount, false, o.coupon?.code), row('shipping', T.shipping), T.paymentFee?.amount > 0 && row('paymentFee', T.paymentFee), row('tax', T.tax), row('total', T.total ?? o.total, true), o.amountDue?.amount > 0 && o.amountDue.amount !== T.total?.amount && row('amountDue', o.amountDue))),
      o.deliverables?.length > 0 && panel(t('orders.deliverables'), h('ul', { class: 'fs-admin-orders__deliverables' }, o.deliverables.map((d) => h('li', null, h('span', null, loc(d.productTitle)), deliverable(d)))))),
    h('div', { class: 'fs-admin-orders__col fs-admin-orders__col--side' },
      form && panel(t('orders.manage'), form.el), !form && !next.length && alertBox('info', t('orders.final')),
      panel(t('orders.customer'), h('p', { class: 'fs-admin-orders__who' }, o.contact?.name), phone && h('p', { class: 'fs-admin-orders__reach' }, h('a', { href: `tel:${phone}` }, ltr(phone)), copyBtn(phone, t('field.phone'))), mail && h('p', { class: 'fs-admin-orders__reach' }, h('a', { href: `mailto:${mail}` }, ltr(mail))), o.address && facts([[t('orders.address'), address({ ...o.address, name: o.address.name === o.contact?.name ? '' : o.address.name })]])),
      !canConfirm && payment,
      o.refunds?.length > 0 && panel(t('refund.list'), stuck && alertBox('danger', t('refund.failedText')), h('ul', { class: 'fs-admin-orders__deliverables' }, o.refunds.map((r) => h('li', null, money(r.amount, r.currency || o.currency), badge(r.status, r.manual ? t('refund.manualDone') : undefined), timeEl(r.createdAt || r.at),
        r.canRetry === true && can(app.store, 'orders.refund') && button(t('refund.retry'), { icon: 'refresh', onClick: () => retryRefund(r) })))))),
    h('div', { class: 'fs-admin-orders__log' }, panel(t('orders.timeline'), h('ol', { class: 'fs-admin-orders__timeline' }, historyOf(o).map((e, i, all) => h('li', null, h('span', { class: 'fs-admin-orders__dot', 'aria-hidden': 'true' }, icon(i < all.length - 1 || !steps.length ? 'check' : (e.title === tOr(`status.${o.status}`, '') && NOW[o.status]) || 'clock')), h('strong', { dir: 'auto' }, e.title), h('span', { class: 'fs-admin-main__muted' }, timeEl(e.at)), e.text && h('p', { dir: 'auto' }, e.text)))),
      ships && steps.length > 0 && [h('p', { class: 'fs-admin-app__sr' }, t('orders.ahead')), h('ol', { class: 'fs-admin-orders__timeline fs-admin-orders__timeline--ahead' }, steps.map((s) => h('li', null, h('span', { class: 'fs-admin-orders__dot', 'aria-hidden': 'true' }), h('span', null, t(`status.${s}`)))))])));
}
