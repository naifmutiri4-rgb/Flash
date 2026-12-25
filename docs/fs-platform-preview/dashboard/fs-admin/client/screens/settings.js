import { h, uid, replace } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { app, sp } from '../core/app.js';
import { page, tabs, asyncView, button, alertBox } from '../core/ui.js';
import { can } from '../core/permissions.js';
import { toast, confirmLeave } from '../core/overlay.js';
import { createForm } from '../components/form.js';
import { currencyOptions } from './stores.js';

const SOCIAL = ['x', 'instagram', 'snapchat', 'tiktok', 'youtube', 'facebook', 'linkedin', 'telegram'];
const POLICIES = ['returns', 'privacy', 'terms', 'shipping'];
const pick = (v, ...keys) => Object.fromEntries(keys.map((k) => [k, v[k]]));

/** Exchange rate: a positive decimal string with at most 8 decimals, sent as text so it is never a float. */
export const validRate = (s) => /^\d{1,11}(\.\d{1,8})?$/.test(String(s).trim()) && !/^0+(\.0+)?$/.test(String(s).trim());

/** 1e-7 -> "0.0000001": the API sends numbers, the field shows plain decimals. */
export const rateText = (n) => (/e/i.test(String(n)) ? Number(n).toFixed(8).replace(/\.?0+$/, '') : String(n));

export function settingsScreen(params, query) {
  const write = can(app.store, 'settings.write');
  const view = asyncView({ kind: 'form', load: (signal) => app.api.get(sp('settings'), null, { signal }), render: (s) => {
    let current = s;
    let form = null;
    const save = async (body) => { current = (await app.api.patch(sp('settings'), body)) || { ...current, ...body }; await app.refreshStore(); return current; };
    const make = (groups, body, extra, values = current) => () => { form = createForm({ footer: write, guard: write, values, groups, extra: extra?.el, onSubmit: (v, f) => { const b = body(v, f); return b === false ? false : save(b); }, onSaved: () => { toast(t('state.saved')); } }); extra?.bind(form); if (extra) form.markSaved(); if (write) return form.el; for (const x of form.el.querySelectorAll('[contenteditable]')) x.contentEditable = 'false'; return h('fieldset', { class: 'fs-admin-settings__locked', disabled: true }, form.el); };
    const rates = () => rateEditor(current);
    const items = [
      { id: 'identity', label: t('settings.identity'), render: make([{ fields: [{ id: 'name', type: 'text', label: t('stores.name'), required: true, maxLength: 120 }, { id: 'slug', type: 'code', label: t('stores.slug'), hint: t('settings.slugHint'), readOnly: true }, { id: 'description', type: 'textarea', localized: true, label: t('field.description'), maxLength: 500 }, { id: 'logo', type: 'imageUrl', label: t('settings.logo') }, { id: 'favicon', type: 'imageUrl', label: t('settings.favicon'), hint: t('settings.faviconHint') }] },
        { side: true, title: t('settings.contact'), fields: [{ id: 'contact.email', type: 'email', label: t('field.email'), width: 'half' }, { id: 'contact.phone', type: 'tel', label: t('field.phone'), width: 'half' }, { id: 'contact.whatsapp', type: 'tel', label: t('settings.whatsapp'), width: 'half' }, { id: 'contact.address', type: 'text', label: t('orders.address'), width: 'half', maxLength: 300 }] }], (v) => pick(v, 'name', 'description', 'logo', 'favicon', 'contact')) },
      { id: 'languages', label: t('settings.languages'), render: () => { const ex = rates(); return make([{ title: t('settings.locales'), fields: [{ id: 'locales', type: 'checks', label: t('settings.enabledLocales'), required: true, options: [{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }] }, { id: 'defaultLocale', type: 'select', label: t('stores.locale'), options: [{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }] }] }],
        (v, f) => { if (!v.locales.includes(v.defaultLocale)) { f.field('defaultLocale').setError(t('settings.localeNotEnabled')); f.field('defaultLocale').focus(); return false; } const r = ex.get(); return r && { locales: v.locales, defaultLocale: v.defaultLocale, currencies: r }; }, ex)(); } },
      { id: 'tax', label: t('settings.tax'), render: make([{ fields: [{ id: 'tax.rateBps', type: 'percent', label: t('settings.taxRate'), required: true, width: 'half' }, { id: 'tax.number', type: 'code', label: t('settings.taxNumber'), maxLength: 40, width: 'half' }, { id: 'tax.included', type: 'switch', label: t('settings.taxIncluded') }] }], (v) => pick(v, 'tax')) },
      { id: 'policies', label: t('settings.policies'), render: make([{ hint: t('settings.policiesHint'), fields: POLICIES.map((k) => ({ id: `policies.${k}`, type: 'richtext', localized: true, label: t(`policy.${k}`) })) }], (v) => pick(v, 'policies')) },
      { id: 'seo', label: t('settings.seo'), render: make([{ title: t('field.seo'), fields: [{ id: 'seo.title', type: 'text', localized: true, label: t('field.seoTitle'), maxLength: 70 }, { id: 'seo.description', type: 'textarea', localized: true, label: t('field.seoDescription'), maxLength: 160 }] }, { title: t('settings.social'), fields: SOCIAL.map((k) => ({ id: `social.${k}`, type: 'url', label: t(`social.${k}`), placeholder: 'https://', width: 'half', maxLength: 300 })) }],
        (v, f) => { for (const k of SOCIAL) { const x = v.social?.[k]; if (x && !/^https?:\/\/[^\s]+$/i.test(x)) { f.field(`social.${k}`).setError(t('field.urlInvalid')); f.field(`social.${k}`).focus(); return false; } } return { seo: v.seo, social: Object.fromEntries(Object.entries(v.social || {}).filter(([, x]) => x)) }; }) }
    ];
    return tabs({ label: t('nav.settings'), items, active: query.tab, onChange: async (id) => { if (form?.dirty() && !(await confirmLeave())) return false; app.router.setQuery({ tab: id === 'identity' ? '' : id }); return true; } });
  } });
  return page({ title: t('nav.settings') }, h('div', { class: 'fs-admin-settings' }, !write && alertBox('info', t('settings.readOnly')), view));
}

function rateEditor(s) {
  let rows = (s.currencies || []).filter((c) => c.code !== s.baseCurrency).map((c) => ({ code: c.code, rate: rateText(c.rate) }));
  let form;
  const body = h('ul', { class: 'fs-admin-settings__rates' });
  const error = h('p', { class: 'fs-admin-field__error', role: 'alert', hidden: true });
  const add = h('select', { class: 'fs-admin-field__input', 'aria-label': t('settings.addCurrency'), on: { change: () => { if (add.value) { rows.push({ code: add.value, rate: '' }); draw(); form.state(); body.lastElementChild.querySelector('input').focus(); } } } });
  function draw() {
    replace(body, rows.map((r, i) => { const id = uid('rate'); return h('li', { class: 'fs-admin-settings__rate' }, h('label', { for: id }, h('bdi', { dir: 'ltr' }, `1 ${s.baseCurrency} =`)), h('input', { id, type: 'text', inputmode: 'decimal', dir: 'ltr', class: 'fs-admin-field__input fs-admin-field__input--num', value: r.rate, on: { input: (e) => { r.rate = e.target.value; error.hidden = true; form.state(); } } }), h('bdi', { dir: 'ltr' }, r.code), button(`${t('action.remove')} — ${r.code}`, { icon: 'trash', iconOnly: true, kind: 'quiet', onClick: () => { rows.splice(i, 1); draw(); form.state(); add.focus(); } })); }));
    const left = currencyOptions().filter((o) => o.value !== s.baseCurrency && !rows.some((r) => r.code === o.value));
    replace(add, h('option', { value: '' }, t('settings.addCurrency')), left.map((o) => h('option', { value: o.value }, o.label[document.documentElement.lang] || o.value)));
    add.value = '';
  }
  draw();
  const start = JSON.stringify(rows);
  let base = start;
  return { el: h('section', { class: 'fs-admin-form__group' }, h('h2', { class: 'fs-admin-form__title' }, t('settings.currencies')), h('p', { class: 'fs-admin-form__hint' }, t('settings.baseCurrency', { code: s.baseCurrency })), body, h('div', { class: 'fs-admin-settings__add' }, add), error),
    bind(f) { form = f; f.extraDirty = () => JSON.stringify(rows) !== base; },
    /** false when a rate is not a valid positive decimal. */
    get() {
      const bad = rows.findIndex((r) => !validRate(r.rate));
      if (bad >= 0) { error.textContent = t('settings.rateInvalid', { code: rows[bad].code }); error.hidden = false; body.children[bad].querySelector('input').focus(); return false; }
      base = JSON.stringify(rows);
      return rows.map((r) => ({ code: r.code, rate: r.rate.trim() }));
    } };
}
