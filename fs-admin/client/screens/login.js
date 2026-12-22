import { h } from '../core/dom.js';
import { t, getLang } from '../core/i18n.js';
import { app } from '../core/app.js';
import { button, alertBox } from '../core/ui.js';
import { toast } from '../core/overlay.js';
import { createForm } from '../components/form.js';

/** Only same-site paths may be used as the return address. */
export const safeNext = (next) => (/^\/(?![/\\])[^\s\\]*$/.test(next || '') && !next.startsWith('/login') ? next : '/');

export function loginScreen(query) {
  const other = getLang() === 'ar' ? 'en' : 'ar';
  const form = createForm({
    guard: false, submitLabel: t('auth.login'), env: { locales: ['ar'] },
    fields: [{ id: 'email', type: 'email', label: t('auth.email'), required: true, autocomplete: 'username' }, { id: 'password', type: 'password', label: t('auth.password'), required: true, autocomplete: 'current-password' }],
    onSubmit: async (v) => { await app.api.post('auth/login', { email: v.email.trim(), password: v.password }); await app.reloadSession(); app.router.go(safeNext(query.next), { replace: true }); }
  });
  return h('div', { class: 'fs-admin-app__login-box' }, h('h1', { class: 'fs-admin-main__title' }, t('auth.title')), h('p', { class: 'fs-admin-main__lead' }, t('auth.lead')),
    query.expired && alertBox('warning', t('auth.expired')), form.el,
    button(other === 'ar' ? 'العربية' : 'English', { kind: 'quiet', lang: other, onClick: () => app.switchLang(other) }));
}

/** Opened from an invitation link: /invite#<token>. */
export function inviteScreen(query) {
  const token = decodeURIComponent(location.hash.slice(1));
  const form = createForm({
    guard: false, submitLabel: t('invite.submit'), env: { locales: ['ar'] },
    fields: [{ id: 'password', type: 'password', label: t('invite.password'), hint: t('invite.hint'), required: true, maxLength: 200, autocomplete: 'new-password' }],
    onSubmit: async (v, f) => {
      if (v.password.length < 10) { f.field('password').setError(t('invite.short')); f.field('password').focus(); return false; }
      return app.api.post('auth/accept-invite', { token, password: v.password });
    },
    onSaved: () => { toast(t('invite.done')); app.router.go(`/login${/^[a-z]+$/.test(query.start || '') ? `?next=${encodeURIComponent(`/?start=${query.start}`)}` : ''}`, { replace: true }); }
  });
  return h('div', { class: 'fs-admin-app__login-box' }, h('h1', { class: 'fs-admin-main__title' }, t('invite.title')), token ? [h('p', { class: 'fs-admin-main__lead' }, t('invite.lead')), form.el] : alertBox('danger', t('error.INVITE_INVALID')));
}
