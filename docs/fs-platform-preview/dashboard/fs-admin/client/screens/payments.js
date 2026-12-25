import { h } from '../core/dom.js';
import { t, tOr, has, loc, ltr } from '../core/i18n.js';
import { app, sp } from '../core/app.js';
import { isPlatform } from '../core/permissions.js';
import { page, panel, badge, button, linkButton, asyncView, alertBox, emptyState, errorText } from '../core/ui.js';
import { copyBtn, toast, confirmLeave } from '../core/overlay.js';
import { createForm } from '../components/form.js';
import { parseCountries } from './shipping.js';

const list = (r) => (Array.isArray(r) ? r : r?.providers || []);
/**
 * An empty secret means "keep the stored one", so it is left out rather than sent empty.
 * `source` is there only when the platform gateway is offered; a key typed before changing to it is not sent along.
 */
export function paymentBody(provider, v, secrets) {
  const filled = v.source === 'platform' ? {} : Object.fromEntries(secrets.map((s) => [s.id, (v[`secret_${s.id}`] || '').trim()]).filter(([, x]) => x));
  return { id: provider, enabled: v.enabled, ...(v.source ? { source: v.source } : {}), publicConfig: v.publicConfig || {}, ...(Object.keys(filled).length ? { secrets: filled } : {}) };
}
/** A refused key is said under its own field, in the interface language. */
export const keyErrors = (map, secrets) => Object.fromEntries(Object.entries(map).map(([k, m]) => (k === 'secrets' ? [`secret_${(secrets.find((s) => !s.set) || secrets[0])?.id}`, t('payments.keyNeeded')] : k.startsWith('secrets.') ? [`secret_${k.slice(8)}`, t('payments.badKey')] : [k, m])));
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
/** The fields of a gateway's keys, the same for one store and for the platform. */
export const secretFields = (secrets, when) => secrets.map((s) => ({ id: `secret_${s.id}`, type: 'password', autocomplete: 'new-password', label: tOr(`payments.secret.${s.id}`, s.id), hint: s.set ? t('payments.stored', { masked: s.masked }) : t('payments.notStored'), maxLength: 500, ...(when ? { when } : {}) }));
/**
 * What the store may do with the platform owner's gateway. Only the owner can turn it on, so nobody else is offered it; a store already on it always sees so.
 * An existing store is never switched by itself: it gets one clear button.
 */
export function platformChoice(p, owner) {
  const on = p.source === 'platform';
  if (!p.platform || !(on || (owner && p.platform.allowed))) return null;
  return { offered: owner && p.platform.allowed, state: on && !p.platform.allowed ? 'notYours' : on && p.enabled && !p.platform.ready ? 'waiting' : on && p.active ? 'using' : p.platform.ready && !p.active && owner ? 'available' : null };
}
const hook = (path) => `${demoLocation.protocol}//${app.store.slug}.${demoLocation.host.replace(/^admin\./, '')}${path}`;
export function paymentsScreen() {
  const view = asyncView({ kind: 'form', load: (signal) => app.api.get(sp('payments-settings'), null, { signal }), empty: (d) => (list(d).length || d.manualMethods?.length ? null : emptyState(t('payments.empty'))), render: (d) => {
    const forms = [];
    const reload = () => { if (!forms.some((f) => f.dirty())) view.reload({ quiet: true }); };
    const nodes = list(d).map((p) => {
      const secrets = p.secretFields || [];
      const config = Object.keys(p.publicConfig || {});
      const name = loc(p.label) || p.id;
      const shared = platformChoice(p, isPlatform(app.session));
      const own = (v) => v.source !== 'platform';
      const use = shared?.state === 'available' && button(t('payments.usePlatform'), { kind: 'primary', onClick: async () => { try { await app.api.patch(sp('payments-settings'), { id: p.id, enabled: true, source: 'platform' }); toast(t('payments.saved', { name })); view.reload({ quiet: true }); } catch (e) { toast(errorText(e), 'danger'); } } });
      const form = createForm({ guard: false, values: { enabled: p.enabled === true, ...(shared ? { source: p.source } : {}), publicConfig: p.publicConfig || {} },
        fields: [{ id: 'enabled', type: 'switch', label: t('payments.enable', { name }) },
          ...(shared ? [{ id: 'source', type: 'cards', label: t('payments.source'), options: [...(shared.offered || p.source === 'platform' ? [{ value: 'platform', label: t('payments.source.platform') }] : []), { value: 'store', label: t('payments.source.store') }] }] : []),
          ...config.map((k) => ({ id: `publicConfig.${k}`, type: typeof p.publicConfig[k] === 'boolean' ? 'switch' : 'text', label: tOr(`payments.config.${k}`, k), maxLength: 500 })),
          ...secretFields(secrets, shared && own)],
        onSubmit: (v) => app.api.patch(sp('payments-settings'), paymentBody(p.id, v, secrets)), onSaved: () => { toast(t('payments.saved', { name })); reload(); } });
      form.extraErrors = (map) => keyErrors(map, secrets);
      forms.push(form);
      return panel(null, h('div', { class: 'fs-admin-payments__head' }, h('h2', { class: 'fs-admin-main__panel-title' }, name), badge(p.active ?? p.enabled ? 'enabled' : 'inactive'), p.id === 'sandbox' && badge('sandbox')),
        shared?.state && alertBox({ using: 'success', available: 'info' }[shared.state] || 'warning', h('p', null, t(`payments.platform.${shared.state}`)), use, shared.state === 'waiting' && isPlatform(app.session) && linkButton(t('nav.platformPayments'), '/platform/payments')), p.available === false && alertBox('warning', t('payments.unavailable')), p.source !== 'platform' && has(`payments.hint.${p.id}`) && h('p', { class: 'fs-admin-main__muted' }, t(`payments.hint.${p.id}`)), p.webhookPath && secrets.length > 0 && h('p', { class: 'fs-admin-payments__hook' }, t('payments.webhook'), ' ', ltr(hook(p.webhookPath)), copyBtn(hook(p.webhookPath), t('payments.webhook'))), form.el);
    });
    // Saving one method reloads only when no other form holds unsaved text.
    for (const m of (d.manualMethods || []).filter((x) => Object.hasOwn(MANUAL, x.id))) { const x = manualForm(m, reload); forms.push(x.form); nodes.push(x.el); }
    app.router.setGuard({ dirty: () => forms.some((f) => f.dirty()), confirm: confirmLeave });
    return nodes;
  } });
  return page({ title: t('nav.payments'), lead: t('payments.lead') }, h('div', { class: 'fs-admin-payments' }, alertBox('info', t('payments.writeOnly')), view));
}
