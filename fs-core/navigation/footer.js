import { html, attrs, cx, safeUrl } from '../shared/html.js';
import { icon } from '../shared/icons.js';
import { slot } from '../shared/slot.js';
import { resolveState } from '../shared/state.js';
import { loading } from '../shared/loading.js';
import { localised } from '../shared/ui.js';
import { navLink } from './navbar.js';
import { templateClass } from './templates.js';

const NETWORKS = { x: 'X', twitter: 'X', instagram: 'Instagram', snapchat: 'Snapchat', tiktok: 'TikTok', whatsapp: 'WhatsApp', facebook: 'Facebook', youtube: 'YouTube', telegram: 'Telegram', linkedin: 'LinkedIn' };
const METHODS = { mada: 'mada', visa: 'Visa', mastercard: 'Mastercard', applepay: 'Apple Pay', stcpay: 'STC Pay', googlepay: 'Google Pay', amex: 'Amex', paypal: 'PayPal', tabby: 'Tabby', tamara: 'Tamara' };

export function footer(props = {}, ctx) {
  const { columns = [], social = [], payments = [], description, taxNumber, contact = {}, year = new Date().getFullYear() } = props;
  const state = resolveState(props);
  const { t } = ctx;
  const name = localised(ctx.store?.name, ctx);
  const whatsapp = String(contact.whatsapp ?? '').replace(/\D/g, '');
  return html`${slot('footer.before', ctx)}<footer${attrs({ class: cx('fs-footer', state === 'ready' && !columns.length && !social.length && 'fs-footer--compact', templateClass(ctx, 'footer_template', 'fs-footer')), 'data-fs-state': state, 'aria-busy': state === 'loading' ? 'true' : null })}>
  <div class="fs-footer__inner">
    ${state === 'loading' ? loading({ variant: 'lines' }, ctx) : html`<div class="fs-footer__about">
      <p class="fs-footer__name">${name}</p>
      ${description && html`<p class="fs-footer__text">${description}</p>`}
      ${(contact.phone || contact.email || whatsapp) && html`<div class="fs-footer__contact">${contact.phone && html`<a class="fs-footer__link" href="${safeUrl(`tel:${contact.phone}`)}">${icon('phone', { size: 20 })}<bdi dir="ltr">${contact.phone}</bdi></a>`}
      ${contact.email && html`<a class="fs-footer__link" href="${safeUrl(`mailto:${contact.email}`)}">${icon('mail', { size: 20 })}<bdi dir="ltr">${contact.email}</bdi></a>`}
      ${whatsapp && html`<a class="fs-footer__link" href="${safeUrl(`https://wa.me/${whatsapp}`)}" target="_blank" rel="noopener noreferrer">${icon('external', { size: 20 })}<span>WhatsApp</span></a>`}</div>`}
    </div>
    ${columns.map((column) => html`<nav class="fs-footer__column" aria-label="${column.title}"><h2 class="fs-footer__title">${column.title}</h2><ul class="fs-footer__list" role="list">${(column.links ?? []).map((item) => html`<li>${navLink(item, 'fs-footer__link')}</li>`)}</ul></nav>`)}
    ${social.length > 0 && html`<nav class="fs-footer__column" aria-label="${t('core.footer.social')}"><h2 class="fs-footer__title">${t('core.footer.social')}</h2><ul class="fs-footer__list" role="list">${social.map((item) => html`<li>${navLink({ url: item.url, label: NETWORKS[item.type] ?? item.label ?? item.type, external: true }, 'fs-footer__link')}</li>`)}</ul></nav>`}`}
  </div>
  <div class="fs-footer__base">
    <p class="fs-footer__legal">${t('core.footer.rights', { year, name })}${taxNumber && html` <span class="fs-footer__tax">${t('core.footer.tax')} <bdi dir="ltr">${taxNumber}</bdi></span>`}</p>
    ${payments.length > 0 && html`<ul class="fs-footer__payments" role="list" aria-label="${t('core.footer.payments')}">${payments.map((id) => html`<li class="fs-footer__payment"><bdi>${METHODS[id] ?? id}</bdi></li>`)}</ul>`}
  </div>
</footer>`;
}
