import { h, replace } from '../core/dom.js';
import { t, tOr, ltr } from '../core/i18n.js';
import { app, seg } from '../core/app.js';
import { button, linkButton, alertBox, errorState } from '../core/ui.js';
import { toast, toastError } from '../core/overlay.js';
import { createForm } from '../components/form.js';
import { brand, prefs } from './login.js';

/** The token stays in the fragment, also while signing in, so no server log or Referer header ever holds it. */
export const inviteToken = () => { try { return decodeURIComponent(demoLocation.hash.slice(1)); } catch { return ''; } };
const STALE = ['INVITE_SIGN_IN', 'INVITE_WRONG_ACCOUNT'];

/** Opened from an invitation link: /invite#<token>. The server says what this person has to do next. */
export function inviteScreen(query) {
  const token = inviteToken();
  const box = h('div', { 'aria-busy': 'true' }, h('p', { class: 'fs-admin-main__lead', role: 'status' }, t('state.loading')));
  const start = /^[a-z]+$/.test(query.start || '') ? query.start : '';
  const bad = () => [alertBox('danger', t('error.INVITE_INVALID')), linkButton(t('auth.login'), '/login', { kind: 'plain' })];
  // Trying again helps only when the network or the server failed; a refused link stays refused.
  const fail = (e) => (e.status >= 400 && e.status < 500 && e.status !== 429 ? bad() : errorState(e, check));
  const focus = () => { const f = box.querySelector('input:not([readonly])') || box.querySelector('button'); if (f && matchMedia('(pointer: fine)').matches) f.focus(); };
  const done = async (r) => {
    await app.reloadSession();
    toast(t(app.session ? 'invite.done' : 'invite.doneLogin'));
    const home = start ? `/?start=${start}` : r?.storeId ? `/s/${seg(r.storeId)}` : '/';
    // A new account may still have to log in; an accepted one goes straight to its store.
    app.router.go(app.session ? home : `/login?next=${encodeURIComponent(home)}`, { replace: true });
  };
  const accept = (body) => app.api.post('auth/accept-invite', { token, ...body });
  const views = {
    set_password: (i) => createForm({
      guard: false, track: false, submitLabel: t('invite.submit'), env: { locales: ['ar'] }, values: { email: i.email },
      fields: [{ id: 'email', type: 'email', label: t('auth.email'), readOnly: true, autocomplete: 'username' }, { id: 'password', type: 'password', label: t('invite.password'), hint: t('invite.hint'), required: true, maxLength: 200, autocomplete: 'new-password' }],
      onSubmit: async (v, f) => {
        if (v.password.length < 10) { f.field('password').setError(t('invite.short')); f.field('password').focus(); return false; }
        try { return await accept({ password: v.password }); } catch (e) { if (!STALE.includes(e.code)) throw e; check(); return false; }
      },
      onSaved: done
    }).el,
    accept: () => button(t('invite.accept'), { kind: 'primary', onClick: async () => { try { await done(await accept()); } catch (e) { if (STALE.includes(e.code)) check(); else if (e.code === 'INVITE_INVALID') replace(box, fail(e)); else toastError(e); } } }),
    sign_in: () => [h('p', { class: 'fs-admin-main__lead' }, t('invite.signIn')), button(t('auth.login'), { kind: 'primary', onClick: () => app.router.go(`/login${start ? `?start=${start}` : ''}#${encodeURIComponent(token)}`) })],
    switch_account: () => [alertBox('warning', t('invite.wrongAccount', { email: app.session?.user.email || '' })), button(t('invite.switch'), { kind: 'primary', onClick: async () => { try { await app.logout({ stay: true }); check(); } catch (e) { toastError(e); } } })]
  };
  async function check() {
    try {
      const i = await app.api.post('auth/invite', { token });
      if (!Object.hasOwn(views, i.action)) throw new Error('invite action');
      replace(box, h('p', { class: 'fs-admin-main__lead' }, i.storeName ? t('invite.to', { store: i.storeName, role: tOr(`role.${i.role}`, i.role) }) : t('invite.toPlatform')), i.action !== 'set_password' && h('p', null, t('invite.for'), ' ', h('strong', null, ltr(i.email))), views[i.action](i));
    } catch (e) { replace(box, fail(e)); }
    box.removeAttribute('aria-busy'); focus();
  }
  if (token) check(); else { box.removeAttribute('aria-busy'); replace(box, bad()); }
  return h('div', { class: 'fs-admin-app__login-box' }, brand(), h('h1', { class: 'fs-admin-main__title' }, t('invite.title')), box, prefs());
}
