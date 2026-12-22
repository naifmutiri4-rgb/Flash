import { h } from '../core/dom.js';
import { t, tOr, loc, ltr } from '../core/i18n.js';
import { app, sp } from '../core/app.js';
import { page, panel, badge, asyncView, alertBox, emptyState } from '../core/ui.js';
import { toast, confirmLeave } from '../core/overlay.js';
import { copyBtn } from '../components/copy.js';
import { createForm } from '../components/form.js';
import { parseCountries } from './shipping.js';

const list = (r) => (Array.isArray(r) ? r : r?.providers || []);
/** An empty secret means "keep the stored one", so it is left out rather than sent empty. */
export function paymentBody(provider, v, secrets) {
  const filled = Object.fromEntries(secrets.map((s) => [s.id, (v[`secret_${s.id}`] || '').trim()]).filter(([, x]) => x));
  return { id: provider, enabled: v.enabled, publicConfig: v.publicConfig || {}, ...(Object.keys(filled).length ? { secrets: filled } : {}) };
}
/** Methods without a gateway. A sent config replaces the stored one, so every value of the form goes along. */
const MANUAL = {
  bank_transfer: {
    values: (c) => ({ accounts: c.accounts || [] }),
    fields: () => [{ id: 'accounts', type: 'items', max: 5, label: t('payments.accounts'), hint: t('payments.accountsHint'), fields: [
      { id: 'bankName', type: 'text', localized: false, label: t('payments.bankName'), required: true, maxLength: 120 }, { id: 'accountName', type: 'text', localized: false, label: t('payments.accountName'), required: true, maxLength: 160 },
      { id: 'iban', type: 'code', label: t('payments.iban'), maxLength: 42 }, { id: 'accountNumber', type: 'code', label: t('payments.accountNumber'), maxLength: 40, width: 'half' }, { id: 'swift', type: 'code', label: t('payments.swift'), maxLength: 11, width: 'half' }] }],
    body: (v) => ({ accounts: v.accounts.map((a) => ({ bankName: a.bankName.trim(), accountName: a.accountName.trim(), iban: (a.iban || '').trim(), accountNumber: (a.accountNumber || '').trim(), swift: (a.swift || '').trim() })) }), max: 336 },
  cod: {
    values: (c) => ({ fee: c.fee || null, countries: (c.countries || []).join(', '), cities: c.cities || [] }),
    fields: () => [{ id: 'fee', type: 'money', currency: app.currency, label: t('payments.fee'), hint: t('payments.feeHint'), width: 'half' }, { id: 'countries', type: 'code', label: t('shipping.countries'), hint: t('payments.areaHint') }, { id: 'cities', type: 'lines', label: t('shipping.cities'), hint: t('payments.areaHint') }],
    body: (v, form) => {
      const { codes, bad } = parseCountries(v.countries || '');
      if (bad.length) { form.field('countries').setError(t('shipping.badCountry', { list: bad.join(', ') })); form.field('countries').focus(); return null; }
      return { fee: v.fee ?? 0, countries: codes, cities: v.cities };
    }, max: 2160 }
};
/** The server checks the IBAN digits; its English reasons are said in the interface language. */
const manualErrors = (map) => Object.fromEntries(Object.entries(map).map(([k, m]) => [k, /\.iban$/.test(k) ? t(/enter/.test(m) ? 'payments.accountNeeded' : 'payments.ibanInvalid') : k === 'accounts' ? t('payments.accountFirst') : m]));
function manualForm(m, onSaved) {
  const def = MANUAL[m.id];
  const name = loc(m.label) || m.id;
  const form = createForm({ guard: false, values: { enabled: m.enabled === true, instructions: m.config.instructions || {}, expiryHours: m.config.expiryHours, ...def.values(m.config) },
    fields: [{ id: 'enabled', type: 'switch', label: t('payments.enable', { name }) }, ...def.fields(),
      { id: 'instructions', type: 'textarea', localized: true, label: t('payments.config.instructions'), hint: t(`payments.instructions.${m.id}`), maxLength: 1000 },
      { id: 'expiryHours', type: 'number', integer: true, min: 1, max: def.max, required: true, label: t('payments.expiry'), hint: t(`payments.expiry.${m.id}`), width: 'half' }],
    onSubmit: (v, f) => { const own = def.body(v, f); return own ? app.api.patch(sp('payments-settings'), { manualMethods: [{ id: m.id, enabled: v.enabled, config: { ...own, instructions: v.instructions, expiryHours: v.expiryHours } }] }) : false; },
    onSaved: () => { toast(t('payments.saved', { name })); onSaved(); } });
  form.extraErrors = manualErrors;
  return { form, el: panel(null, h('div', { class: 'fs-admin-payments__head' }, h('h2', { class: 'fs-admin-main__panel-title' }, name), badge(m.enabled ? 'enabled' : 'inactive')), form.el) };
}
const hook = (path) => `${location.protocol}//${app.store.slug}.${location.host.replace(/^admin\./, '')}${path}`;
export function paymentsScreen() {
  const view = asyncView({ kind: 'form', load: (signal) => app.api.get(sp('payments-settings'), null, { signal }), empty: (d) => (list(d).length || d.manualMethods?.length ? null : emptyState(t('payments.empty'))), render: (d) => {
    const forms = [];
    const reload = () => { if (!forms.some((f) => f.dirty())) view.reload({ quiet: true }); };
    const nodes = list(d).map((p) => {
      const secrets = p.secretFields || [];
      const config = Object.keys(p.publicConfig || {});
      const name = loc(p.label) || p.id;
      const form = createForm({ guard: false, values: { enabled: p.enabled === true, publicConfig: p.publicConfig || {} },
        fields: [{ id: 'enabled', type: 'switch', label: t('payments.enable', { name }) }, ...config.map((k) => ({ id: `publicConfig.${k}`, type: typeof p.publicConfig[k] === 'boolean' ? 'switch' : 'text', label: tOr(`payments.config.${k}`, k), maxLength: 500 })),
          ...secrets.map((s) => ({ id: `secret_${s.id}`, type: 'password', autocomplete: 'new-password', label: tOr(`payments.secret.${s.id}`, s.id), hint: s.set ? t('payments.stored', { masked: s.masked }) : t('payments.notStored'), maxLength: 500 }))],
        onSubmit: (v) => app.api.patch(sp('payments-settings'), paymentBody(p.id, v, secrets)), onSaved: () => { toast(t('payments.saved', { name })); reload(); } });
      forms.push(form);
      return panel(null, h('div', { class: 'fs-admin-payments__head' }, h('h2', { class: 'fs-admin-main__panel-title' }, name), badge(p.enabled ? 'enabled' : 'inactive'), p.id === 'sandbox' && badge('sandbox')), p.available === false && alertBox('warning', t('payments.unavailable')), p.webhookPath && secrets.length > 0 && h('p', { class: 'fs-admin-payments__hook' }, t('payments.webhook'), ' ', ltr(hook(p.webhookPath)), copyBtn(hook(p.webhookPath), t('payments.webhook'))), form.el);
    });
    // Saving one method reloads only when no other form holds unsaved text.
    for (const m of (d.manualMethods || []).filter((x) => Object.hasOwn(MANUAL, x.id))) { const x = manualForm(m, reload); forms.push(x.form); nodes.push(x.el); }
    app.router.setGuard({ dirty: () => forms.some((f) => f.dirty()), confirm: confirmLeave });
    return nodes;
  } });
  return page({ title: t('nav.payments'), lead: t('payments.lead') }, h('div', { class: 'fs-admin-payments' }, alertBox('info', t('payments.writeOnly')), view));
}
