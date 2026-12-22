import { html } from '../shared/html.js';
import { button, field, formAlert, money } from '../shared/ui.js';
import { copyRow, dateTime } from './order-parts.js';

/** Bank transfer and cash: no gateway to send the shopper to, the merchant confirms the payment. */
export const isManual = (payment) => (payment?.kind ? payment.kind === 'manual' : ['bank_transfer', 'cod'].includes(payment?.method));

/** Wording for an unpaid order that no payment provider will confirm. */
export function manualStatus(payment, ctx) {
  const key = payment.method === 'cod' ? 'cod' : payment.transfer ? 'transfer_sent' : 'transfer';
  return { title: ctx.t(`core.payment.manual.${key}`), text: ctx.t(`core.payment.manual_text.${key}`) };
}

const paragraph = (text) => html`<p>${text.split('\n').map((line, i) => html`${i > 0 && html`<br>`}${line}`)}</p>`;

function account(a, ctx) {
  const row = (key, value, shown, plain) => value && copyRow({ label: ctx.t(`core.payment.account.${key}`), value, shown, plain, context: a.bankName }, ctx);
  return html`<li class="fs-order-confirmation__delivery"><p class="fs-order-confirmation__delivery-title">${a.bankName}</p>
    ${row('name', a.accountName, undefined, true)}${row('iban', a.iban, a.iban?.replace(/(.{4})(?=.)/g, '$1 '))}${row('number', a.accountNumber)}${row('swift', a.swift)}</li>`;
}

function transferForm(order, ctx) {
  const { t } = ctx;
  const { transfer } = order.payment;
  const input = (name, extra) => field({ name, prefix: 'fs-transfer', label: t(`core.payment.transfer.${name}`), value: transfer?.[name] ?? '', ...extra });
  return html`<form class="fs-order-confirmation__deliverables" data-fs-form="transfer.submit" data-fs-order="${order.number}" method="post" novalidate aria-label="${t('core.payment.transfer.form')}">
    <h3 class="fs-order-confirmation__delivery-title">${t('core.payment.transfer.form')}</h3>
    ${formAlert()}
    ${input('reference', { required: true, hint: t('core.payment.transfer.reference_hint'), attributes: { maxlength: 100, autocomplete: 'off', spellcheck: 'false', dir: 'auto' } })}
    ${input('senderName', { optionalLabel: t('core.form.optional'), attributes: { maxlength: 120, autocomplete: 'name' } })}
    ${button({ label: t(transfer ? 'core.payment.transfer.update' : 'core.payment.transfer.submit'), type: 'submit', variant: transfer ? 'secondary' : 'primary' })}
  </form>`;
}

/** How to pay an unpaid order by transfer or in cash. Only its owner receives `instructions`. */
export function manualPayment(order, ctx) {
  const { instructions, transfer, method } = order.payment ?? {};
  const { t } = ctx;
  const bank = method === 'bank_transfer';
  if (!instructions || (!bank && !instructions.text)) return html``;
  return html`<section class="fs-order-confirmation__deliverables fs-app__card"><h2 class="fs-app__card-title">${t(bank ? 'core.payment.transfer.title' : 'core.payment.instructions')}</h2>
  ${bank && html`<p>${t('core.payment.transfer.amount')} <strong>${money(instructions.amount, ctx)}</strong></p>`}
  ${bank && !transfer && instructions.expiresAt && html`<p>${t('core.payment.transfer.before')} <time datetime="${instructions.expiresAt}">${dateTime(instructions.expiresAt, ctx)}</time></p>`}
  ${instructions.text && paragraph(instructions.text)}
  ${bank && instructions.accounts?.length > 0 && html`<ul class="fs-order-confirmation__delivery-list" role="list">${instructions.accounts.map((a) => account(a, ctx))}</ul>`}
  ${bank && instructions.reference && copyRow({ label: t('core.payment.transfer.write'), value: instructions.reference }, ctx)}
  ${bank && order.status === 'pending_payment' && transferForm(order, ctx)}</section>`;
}
