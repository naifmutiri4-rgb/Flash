import { h } from '../core/dom.js';
import { t, getLang } from '../core/i18n.js';
import { app } from '../core/app.js';
import { button, alertBox } from '../core/ui.js';
import { schemeSwitch } from '../components/scheme-switch.js';
import { createForm } from '../components/form.js';

/** Only same-site paths may be used as the return address. */
export const safeNext = (next) => (/^\/(?![/\\])[^\s\\]*$/.test(next || '') && !next.startsWith('/login') ? next : '/');

/** Language and colour scheme, before anyone has signed in. */
export function prefs() {
  const other = getLang() === 'ar' ? 'en' : 'ar';
  return h('div', { class: 'fs-admin-app__prefs' }, button(other === 'ar' ? 'العربية' : 'English', { kind: 'quiet', lang: other, onClick: () => app.switchLang(other) }), schemeSwitch({ text: true }));
}

/** The platform's own mark and name above the form. */
export const brand = () => h('p', { class: 'fs-admin-app__brand' }, h('span', { class: 'fs-admin-app__brand-mark', 'aria-hidden': 'true' }, 'FS'), t('app.name'));

export function loginScreen(query) {
  // Sent here by an invitation: its token waits in the fragment and goes back the same way.
  const invited = demoLocation.hash.length > 1 && `/invite${/^[a-z]+$/.test(query.start || '') ? `?start=${query.start}` : ''}${demoLocation.hash}`;
  const form = createForm({
    guard: false, track: false, submitLabel: t('auth.login'), env: { locales: ['ar'] },
    fields: [{ id: 'email', type: 'email', label: t('auth.email'), required: true, autocomplete: 'username' }, { id: 'password', type: 'password', label: t('auth.password'), required: true, autocomplete: 'current-password' }],
    onSubmit: async (v) => { await app.api.post('auth/login', { email: v.email.trim(), password: v.password }); await app.reloadSession(); app.router.go(invited || safeNext(query.next), { replace: true }); }
  });
  return h('div', { class: 'fs-admin-app__entry' }, h('div', { class: 'fs-admin-app__login-box' }, brand(), h('h1', { class: 'fs-admin-main__title' }, t('auth.title')), h('p', { class: 'fs-admin-main__lead' }, t('auth.lead')),
    invited && alertBox('info', t('auth.invited')), query.expired && alertBox('warning', t('auth.expired')), form.el), prefs());
}
