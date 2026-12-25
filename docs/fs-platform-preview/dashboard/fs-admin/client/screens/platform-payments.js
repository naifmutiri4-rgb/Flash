import { h } from '../core/dom.js';
import { t, has, loc, ltr } from '../core/i18n.js';
import { app, seg } from '../core/app.js';
import { page, panel, badge, asyncView, alertBox, emptyState } from '../core/ui.js';
import { toast } from '../core/overlay.js';
import { createForm } from '../components/form.js';
import { keyErrors, paymentBody, secretFields } from './payments.js';

/** The owner's own gateway: set up once, and every new store they open takes payments from its first day. */
export function platformPaymentsScreen() {
  const stores = (list) => h('ul', { class: 'fs-admin-stats__notes' }, list.map((s) => h('li', null, h('a', { href: `/s/${seg(s.id)}/payments` }, h('span', null, s.name), ltr(s.slug), badge(s.uses ? 'enabled' : 'inactive', t(`platformPay.uses.${s.uses || 'none'}`))))));
  const view = asyncView({ kind: 'form', load: (signal) => app.api.get('platform/payments', null, { signal }), empty: (d) => (d.providers.length ? null : emptyState(t('payments.empty'))), render: (d) => d.providers.flatMap((p) => {
    const name = loc(p.label) || p.id;
    // The first key is typed to be used, so the switch starts on.
    const form = createForm({ values: { enabled: p.configured ? p.enabled : true, publicConfig: p.publicConfig || {} },
      fields: [{ id: 'enabled', type: 'switch', label: t('platformPay.enable') }, ...secretFields(p.secretFields)],
      onSubmit: (v) => app.api.patch('platform/payments', paymentBody(p.id, v, p.secretFields)), onSaved: () => { toast(t('payments.saved', { name })); view.reload({ quiet: true }); } });
    form.extraErrors = (map) => keyErrors(map, p.secretFields);
    return [panel(null, h('div', { class: 'fs-admin-payments__head' }, h('h2', { class: 'fs-admin-main__panel-title' }, name), badge(p.active ? 'enabled' : 'inactive')), has(`payments.hint.${p.id}`) && h('p', { class: 'fs-admin-main__muted' }, t(`payments.hint.${p.id}`)), form.el, h('p', { class: 'fs-admin-main__muted' }, t('platformPay.sameAccount'))),
      panel(null, h('h2', { class: 'fs-admin-main__panel-title' }, t('platformPay.stores')), p.stores.length ? stores(p.stores) : h('p', { class: 'fs-admin-main__muted' }, t('platformPay.noStores')))];
  }) });
  return page({ title: t('nav.platformPayments'), lead: t('platformPay.lead') }, h('div', { class: 'fs-admin-payments' }, alertBox('info', h('p', null, t('platformPay.onlyYours')), h('p', null, t('payments.writeOnly'))), view));
}
