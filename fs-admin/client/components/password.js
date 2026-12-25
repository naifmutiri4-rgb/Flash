// The two places that ask a signed-in person for their password: before a sensitive action, and to choose a new one.
import { h, uid } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { app } from '../core/app.js';
import { button } from '../core/ui.js';
import { openModal, toast } from '../core/overlay.js';
import { createForm } from './form.js';

/** Resolves true once the server accepted the form, false when it was closed. What was typed is gone with the dialog. */
function passwordDialog({ title, text, fields, submitLabel, send, wrong, check }) {
  return new Promise((resolve) => {
    const id = uid('password');
    const form = createForm({ guard: false, track: false, footer: false, submitLabel, fields, env: { locales: ['ar'] },
      onSubmit: async (v, f) => {
        const bad = check?.(v); if (bad) { f.field('password').setError(bad); f.field('password').focus(); return false; }
        try { await send(v); } catch (e) {
          if (e.code !== 'WRONG_PASSWORD') throw e;
          f.field(wrong).setError(t('error.WRONG_PASSWORD')); f.field(wrong).focus(); return false;
        }
        m.close(true); return true;
      } });
    form.el.id = id; form.submit.setAttribute('form', id);
    const m = openModal({ title, size: 'sm', mark: 'key', body: [h('p', { class: 'fs-admin-modal__text' }, text), form.el], footer: [button(t('action.cancel'), { onClick: () => { m.close(); } }), form.submit], initialFocus: 'input', onClose: (ok) => resolve(ok === true) });
  });
}
const current = (id) => ({ id, type: 'password', label: t('password.current'), required: true, maxLength: 200, autocomplete: 'current-password' });

let asking = null;
/** Two requests refused at once share one dialog. */
export function askPassword() {
  asking ??= passwordDialog({ title: t('password.confirmTitle'), text: t('password.confirmText'), submitLabel: t('password.confirm'), wrong: 'password', fields: [current('password')],
    send: (v) => app.api.post('auth/confirm', { password: v.password }) }).finally(() => { asking = null; });
  return asking;
}
export async function changePassword() {
  const ok = await passwordDialog({ title: t('password.change'), text: t('password.changeText'), submitLabel: t('password.save'), wrong: 'current',
    fields: [current('current'), { id: 'password', type: 'password', label: t('password.new'), hint: t('invite.hint'), required: true, maxLength: 200, autocomplete: 'new-password' }],
    check: (v) => (v.password.length < 10 ? t('invite.short') : v.password === v.current ? t('password.same') : ''),
    send: (v) => app.api.post('auth/password', { current: v.current, password: v.password }) });
  if (ok) toast(t('password.changed'));
}
