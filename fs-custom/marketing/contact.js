import { attrs, html } from '../shared/kit.js';
import { icon } from '../components/icon.js';
import { arrow, bubble, mail, ways, words } from './parts.js';
import { answer } from './newsletter.js';

const field = ({ id, name, label, area, extra = {} }) => {
  const all = attrs({ class: 'fs-section__input', id: `${id}-${name}`, name, ...extra });
  return html`<div class="fs-section__field"><label class="fs-section__label" for="${id}-${name}">${label}</label>${area ? html`<textarea${all}></textarea>` : html`<input${all}>`}</div>`;
};
const EMAIL = { type: 'email', inputmode: 'email', autocomplete: 'email', maxlength: 254, dir: 'ltr' };

/** contact({ id, eyebrow?, title, text?, reply?, address?, hours?, topicLabel?, topics?, askPhone?, button?, level? }) — ways come from the store settings. */
export function contact(props = {}, ctx) {
  const { id = 'contact', eyebrow, title, text, reply, address, hours, topicLabel, topics = [], askPhone, button, level = 2 } = props;
  const mark = { email: mail(18), phone: icon({ name: 'phone', size: 'sm' }, ctx), whatsapp: bubble(18) };
  const reach = [
    ...ways(ctx).map((w) => ({ icon: mark[w.kind], label: ctx.t(`custom.contact.${w.kind}`), body: html`<a href="${w.url}"${w.external ? html` target="_blank" rel="noopener noreferrer"` : ''}><bdi dir="ltr">${w.value}</bdi></a>` })),
    address && { icon: icon({ name: 'pin', size: 'sm' }, ctx), label: ctx.t('custom.contact.address'), body: html`<b>${address}</b>` },
    hours && { icon: icon({ name: 'clock', size: 'sm' }, ctx), label: ctx.t('custom.contact.hours'), body: html`<b>${hours}</b>` },
  ].filter(Boolean);
  return html`<div class="fs-section__contact"><div class="fs-section__contact-words">${words({ eyebrow, title, text, level })}${reply ? html`<p class="fs-section__reply">${reply}</p>` : ''}
${reach.length ? html`<ul class="fs-section__ways">${reach.map((w) => html`<li><span class="fs-section__way-icon" aria-hidden="true">${w.icon}</span><div><small>${w.label}</small>${w.body}</div></li>`)}</ul>` : ''}</div>
<form class="fs-section__panel fs-section__form fs-section__contact-form" method="post" action="${ctx.url('/contact')}" data-fs-piece="contact"><input type="hidden" name="csrf" value="${ctx.csrf ?? ''}">
<div class="fs-app__sr" aria-hidden="true"><label for="${id}-ref">${ctx.t('custom.form.trap')}</label><input id="${id}-ref" type="text" name="subject_ref" tabindex="-1" autocomplete="off"></div>
<div class="fs-section__pair">${field({ id, name: 'name', label: ctx.t('custom.form.name'), extra: { type: 'text', autocomplete: 'name', maxlength: 120, required: true } })}${field({ id, name: 'email', label: ctx.t('custom.form.email'), extra: { ...EMAIL, required: !askPhone, 'aria-describedby': askPhone ? `${id}-either` : null } })}</div>
${askPhone ? html`${field({ id, name: 'phone', label: ctx.t('custom.form.phone'), extra: { type: 'tel', autocomplete: 'tel', maxlength: 32, dir: 'ltr', 'aria-describedby': `${id}-either` } })}<p class="fs-section__fine" id="${id}-either">${ctx.t('custom.form.either')}</p>` : ''}
${topics.length ? html`<fieldset class="fs-section__topics"><legend class="fs-section__label">${topicLabel || ctx.t('custom.form.topic')}</legend>${topics.map((x) => html`<label class="fs-section__topic"><input type="radio" name="topic" value="${x}">${x}</label>`)}</fieldset>` : ''}
${field({ id, name: 'message', label: ctx.t('custom.form.message'), area: true, extra: { rows: 4, maxlength: 4000, required: true } })}
<button class="fs-section__send fs-section__send--metal" type="submit">${button || ctx.t('custom.contact.submit')}${arrow()}</button>${answer}</form></div>`;
}
