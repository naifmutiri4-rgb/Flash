import { h } from '../core/dom.js';
import { t, tOr, ltr } from '../core/i18n.js';
import { app } from '../core/app.js';
import { page, button, linkButton, badge, asyncView, emptyState } from '../core/ui.js';
import { toast, confirmDialog } from '../core/overlay.js';
import { isPlatform, isPrivate, homeFor } from '../core/permissions.js';
import { createForm } from '../components/form.js';
import { showInvite } from '../components/invite.js';
import { asList } from '../components/table.js';

export const CURRENCIES = ['SAR', 'AED', 'KWD', 'BHD', 'QAR', 'OMR', 'EGP', 'JOD', 'USD', 'EUR', 'GBP', 'TRY', 'JPY'];
export const currencyOptions = () => CURRENCIES.map((c) => ({ value: c, label: { ar: `${c} — ${name(c, 'ar')}`, en: `${c} — ${name(c, 'en')}` } }));
const name = (c, l) => { try { return new Intl.DisplayNames([l], { type: 'currency' }).of(c); } catch { return c; } };

export function storesScreen() {
  /** Suspending closes the storefront and freezes changes; nothing is deleted. */
  const status = (s) => {
    const off = s.status !== 'suspended';
    const word = t(off ? 'stores.suspend' : 'stores.activate');
    return button(`${word} — ${s.name}`, { icon: off ? 'eyeoff' : 'check', iconOnly: true, kind: 'quiet', onClick: async () => {
      if (await confirmDialog({ title: `${word}: ${s.name}`, text: t(off ? 'stores.suspendText' : 'stores.activateText'), confirm: word, danger: off, action: () => app.api.patch(`stores/${encodeURIComponent(s.id)}/status`, { status: off ? 'suspended' : 'active' }) })) { toast(t('state.saved')); view.reload(); }
    } });
  };
  const create = isPlatform(app.session) && linkButton(t('stores.create'), '/stores/new', { kind: 'primary', icon: 'plus' });
  const view = asyncView({ kind: 'cards',
    load: async () => {
      await app.reloadSession();
      const mine = app.session?.stores || [];
      if (!isPlatform(app.session)) return mine;
      const all = asList(await app.api.get('stores', { pageSize: 100 })).items;
      return all.map((s) => ({ ...s, role: s.role || 'platform_owner' }));
    },
    empty: (d) => (d.length ? null : emptyState(t('stores.empty'), t(create ? 'stores.emptyText' : 'stores.askOwner'), null, 'store')),
    render: (list) => h('ul', { class: 'fs-admin-main__stores' }, list.map((s) => h('li', { class: 'fs-admin-main__store-item' }, h('a', { class: 'fs-admin-main__store', href: `/s/${encodeURIComponent(s.id)}${homeFor(s) && `/${homeFor(s)}`}` },
      h('strong', null, s.name), ltr(s.slug), h('span', { class: 'fs-admin-main__store-role' }, tOr(`role.${s.role}`, s.role), s.status === 'suspended' && [' ', badge('suspended')])), create && status(s))))
  });
  return page({ title: t('stores.title'), lead: t('stores.lead'), actions: [linkButton(t('nav.performance'), '/performance', { icon: 'trend' }), create] }, view);
}

const suggestSlug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

export function createStoreScreen() {
  let touched = false;
  let type = 'physical';
  const hostname = demoLocation.host.replace(/^admin\./, '');
  const form = createForm({
    submitLabel: t('stores.createSubmit'), values: { name: '', slug: '', defaultLocale: 'ar', merchantEmail: '', merchantName: '', baseCurrency: 'SAR', storeType: 'physical' }, env: { locales: ['ar'], onChange: (id, v, o, f) => {
      if (id === 'slug') touched = v !== '';
      if (id === 'name' && !touched) f.field('slug').set(suggestSlug(v));
    } },
    groups: [
      { title: t('stores.stepIdentity'), fields: [
        { id: 'name', type: 'text', label: t('stores.name'), required: true, maxLength: 120 },
        { id: 'slug', type: 'code', label: t('stores.slug'), hint: t('stores.slugHint', { host: hostname }), required: true, maxLength: 40 }] },
      { title: t('stores.stepLanguage'), fields: [
        { id: 'defaultLocale', type: 'select', label: t('stores.locale'), hint: t('stores.localeHint'), options: [{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }] },
        { id: 'baseCurrency', type: 'select', label: t('stores.currency'), hint: t('stores.currencyHint'), options: currencyOptions() }] },
      { title: t('stores.stepType'), hint: t('stores.typeHint'), fields: [
        { id: 'storeType', type: 'cards', label: t('stores.type'), options: ['physical', 'digital', 'service', 'booking', 'subscription'].map((v) => ({ value: v, label: t(`stores.type.${v}`), icon: { physical: 'products', digital: 'key', service: 'settings', booking: 'calendar', subscription: 'refresh' }[v] })) }] },
      { title: t('stores.stepOwner'), hint: t(isPrivate(app.session) ? 'stores.ownerHintPrivate' : 'stores.ownerHint'), fields: [{ id: 'merchantEmail', type: 'email', label: t('stores.ownerEmail'), maxLength: 200, width: 'half' }, { id: 'merchantName', type: 'text', label: t('stores.ownerName'), maxLength: 120, width: 'half' }] }
    ],
    onSubmit: async (v, f) => {
      if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(v.slug)) { f.field('slug').setError(t('stores.slugInvalid')); f.field('slug').focus(); return false; }
      type = v.storeType;
      return app.api.post('stores', { name: v.name.trim(), slug: v.slug, defaultLocale: v.defaultLocale, baseCurrency: v.baseCurrency, merchantEmail: v.merchantEmail.trim() || null, merchantName: v.merchantName.trim() });
    },
    onSaved: async (s) => { await app.reloadSession(); toast(t('stores.created'));
      // Without an invitation the person who created the store runs it, so open the first product form right away.
      if (!s.invite && app.session?.stores?.some((x) => x.id === s.id && x.role === 'merchant')) { app.router.go(`/s/${encodeURIComponent(s.id)}/products/new?type=${type}`); return; }
      await app.router.go('/stores'); setTimeout(() => showInvite(s.invite, type), 100); }
  });
  return page({ title: t('stores.create'), back: { href: '/stores', label: t('stores.title') } }, form.el);
}
