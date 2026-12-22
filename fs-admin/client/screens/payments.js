import { h } from '../core/dom.js';
import { t, tOr, loc, ltr } from '../core/i18n.js';
import { app, sp } from '../core/app.js';
import { page, panel, badge, asyncView, alertBox, emptyState } from '../core/ui.js';
import { toast, confirmLeave } from '../core/overlay.js';
import { copyBtn } from '../components/copy.js';
import { createForm } from '../components/form.js';

const list = (r) => (Array.isArray(r) ? r : r?.providers || []);
/** An empty secret means "keep the stored one", so it is left out rather than sent empty. */
export function paymentBody(provider, v, secrets) {
  const filled = Object.fromEntries(secrets.map((s) => [s.id, (v[`secret_${s.id}`] || '').trim()]).filter(([, x]) => x));
  return { id: provider, enabled: v.enabled, publicConfig: v.publicConfig || {}, ...(Object.keys(filled).length ? { secrets: filled } : {}) };
}
const hook = (path) => `${location.protocol}//${app.store.slug}.${location.host.replace(/^admin\./, '')}${path}`;
export function paymentsScreen() {
  const view = asyncView({ kind: 'form', load: (signal) => app.api.get(sp('payments-settings'), null, { signal }), empty: (d) => (list(d).length ? null : emptyState(t('payments.empty'))), render: (d) => {
    const forms = [];
    const nodes = list(d).map((p) => {
      const secrets = p.secretFields || [];
      const config = Object.keys(p.publicConfig || {});
      const name = loc(p.label) || p.id;
      const form = createForm({ guard: false, values: { enabled: p.enabled === true, publicConfig: p.publicConfig || {} },
        fields: [{ id: 'enabled', type: 'switch', label: t('payments.enable', { name }) }, ...config.map((k) => ({ id: `publicConfig.${k}`, type: typeof p.publicConfig[k] === 'boolean' ? 'switch' : 'text', label: tOr(`payments.config.${k}`, k), maxLength: 500 })),
          ...secrets.map((s) => ({ id: `secret_${s.id}`, type: 'password', autocomplete: 'new-password', label: tOr(`payments.secret.${s.id}`, s.id), hint: s.set ? t('payments.stored', { masked: s.masked }) : t('payments.notStored'), maxLength: 500 }))],
        onSubmit: (v) => app.api.patch(sp('payments-settings'), paymentBody(p.id, v, secrets)), onSaved: () => { toast(t('payments.saved', { name })); view.reload({ quiet: true }); } });
      forms.push(form);
      return panel(null, h('div', { class: 'fs-admin-payments__head' }, h('h2', { class: 'fs-admin-main__panel-title' }, name), badge(p.enabled ? 'enabled' : 'inactive'), p.id === 'sandbox' && badge('sandbox')), p.available === false && alertBox('warning', t('payments.unavailable')), p.webhookPath && secrets.length > 0 && h('p', { class: 'fs-admin-payments__hook' }, t('payments.webhook'), ' ', ltr(hook(p.webhookPath)), copyBtn(hook(p.webhookPath), t('payments.webhook'))), form.el);
    });
    app.router.setGuard({ dirty: () => forms.some((f) => f.dirty()), confirm: confirmLeave });
    return nodes;
  } });
  return page({ title: t('nav.payments'), lead: t('payments.lead') }, h('div', { class: 'fs-admin-payments' }, alertBox('info', t('payments.writeOnly')), view));
}
