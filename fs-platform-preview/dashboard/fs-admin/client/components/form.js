import { h, replace, clone } from '../core/dom.js';
import { t, has, getLang } from '../core/i18n.js';
import { app } from '../core/app.js';
import { button, setBusy, alertBox, errorText } from '../core/ui.js';
import { confirmLeave, openModal, toast } from '../core/overlay.js';
import { createFieldset } from './fields.js';
import { fieldEnv } from './env.js';

/**
 * Form from field specs. `groups: [{title, hint, fields, node, side}]` or `fields`. Groups marked `side` stand beside the others on wide screens.
 * `track: false` is for forms that change nothing, such as logging in: they never speak of unsaved changes.
 * Handles inline client and server errors, focus on the first problem, double submit and dirty state.
 */
export function createForm({ groups, fields, values = {}, submitLabel, onSubmit, onSaved, extra, footExtra, submitKind = 'primary', guard = true, track = true, env, footer = true }) {
  const list = groups || [{ fields }];
  let saved;
  const e = fieldEnv({ ...env, onChange: (id, v, o) => { if (sets) { const all = get(); for (const s of sets) s.sync(all); } env?.onChange?.(id, v, o, form); state(); } });
  let sets = null;
  sets = list.map((g) => createFieldset(g.fields, values, e));
  const summary = h('div', { class: 'fs-admin-form__summary' });
  const submit = button(submitLabel || t('action.save'), { kind: submitKind, type: 'submit' });
  const note = h('span', { class: 'fs-admin-form__note', role: 'status' });
  const raw = () => sets.map((s) => s.fields.map((f) => [f.id, f.get()]));
  const get = () => {
    const out = clone(values) || {};
    for (const s of sets) { const v = s.get(); for (const f of s.fields) { const root = f.id.split('.')[0]; if (f.id.includes('.')) out[root] = mergeAt(out[root], v[root], f.id.split('.').slice(1)); else out[root] = v[root]; } }
    return out;
  };
  const dirty = () => JSON.stringify(raw()) !== saved || Boolean(form.extraDirty?.());
  function state() { note.textContent = track && dirty() ? t('unsaved.badge') : ''; }
  function showErrors(map, e2) {
    if (form.extraErrors) map = form.extraErrors(map);
    let left = Object.fromEntries(Object.entries(map).map(([k, m]) => [k, fieldText(m)]));
    for (const s of sets) left = s.setErrors(left);
    const rest = Object.entries(left).map(([k, m]) => (m ? `${m}` : k)).filter(Boolean);
    replace(summary, alertBox('danger', h('p', null, e2 ? errorText(e2) : t('form.fix')), rest.length > 0 && h('ul', { class: 'fs-admin-form__errors' }, rest.map((r) => h('li', null, r)))));
    if (!sets.some((s) => s.focusError())) { summary.scrollIntoView({ block: 'center' }); }
  }
  const section = (g, i) => h('section', { class: 'fs-admin-form__group' }, g.title && h('h2', { class: 'fs-admin-form__title' }, g.title), g.hint && h('p', { class: 'fs-admin-form__hint' }, g.hint), sets[i].el, g.node);
  const split = list.some((g) => g.side);
  const el = h('form', { class: ['fs-admin-form', split && 'fs-admin-form--split'], novalidate: true, on: { submit: async (ev) => {
    ev.preventDefault();
    if (submit.disabled) return;
    replace(summary);
    const okFields = sets.map((s) => s.validate()).every(Boolean);
    const okExtra = form.extraCheck ? form.extraCheck() : true;
    if (!okFields || !okExtra) { showErrorsClient(); return; }
    setBusy(submit, true);
    const before = JSON.stringify(raw());
    try {
      const result = await onSubmit(get(), form);
      if (result === false) return;
      saved = before; form.extraSaved?.(); state();
      onSaved?.(result);
    } catch (err) { if (!err.status && err.status !== 0) console.error(err); showErrors(err.fields || {}, err); } finally { setBusy(submit, false); }
  } } }, summary, split ? h('div', { class: 'fs-admin-form__columns' }, [false, true].map((side) => h('div', { class: 'fs-admin-form__column' }, list.map((g, i) => Boolean(g.side) === side && section(g, i))))) : list.map(section), extra,
  footer && h('div', { class: 'fs-admin-form__foot' }, submit, note, footExtra));
  function showErrorsClient() { replace(summary, alertBox('danger', t('form.fix'))); sets.some((s) => s.focusError()); }
  const form = { el, submit, get, sets, field: (id) => sets.map((s) => s.field(id)).find(Boolean), dirty, state, markSaved: () => { saved = JSON.stringify(raw()); state(); }, extraDirty: null, extraCheck: null, extraErrors: null, extraSaved: null };
  form.markSaved();
  if (guard) app.router?.setGuard({ dirty, confirm: confirmLeave });
  return form;
}
function mergeAt(target, source, path) {
  const out = target && typeof target === 'object' ? { ...target } : {};
  let a = out; let b = source;
  path.forEach((k, i) => { if (i === path.length - 1) a[k] = b?.[k]; else { a[k] = { ...(a[k] || {}) }; a = a[k]; b = b?.[k]; } });
  return out;
}

/** Create/edit dialog. The dialog's own unsaved guard asks before closing. */
export function formModal({ title, size, savedText, undo, onDone, ...opts }) {
  let done = false;
  const form = createForm({ ...opts, guard: false, footer: false, onSaved: (r) => { done = true; m.close(undefined, true); toast(savedText || t('state.saved'), 'success', undo); onDone?.(r); } });
  const id = 'fs-admin-modal-form';
  form.el.id = id;
  form.submit.setAttribute('form', id);
  const stay = (e) => { if (!done && form.dirty()) e.preventDefault(); }; // closing the tab asks first, as it does on a page form
  addEventListener('beforeunload', stay);
  const m = openModal({ title, size, body: form.el, onClose: () => removeEventListener('beforeunload', stay), footer: [button(t('action.cancel'), { onClick: () => { m.close(); } }), form.submit], beforeClose: async () => done || !form.dirty() || confirmLeave() });
  return { ...form, close: m.close };
}

/** The server's field messages are short English phrases; known ones are shown in the interface language. */
export function fieldText(message) {
  const m = String(message || '');
  const n = /(\d+)/.exec(m)?.[1];
  const known = [[/^required$/i, 'required'], [/^at most \d+ characters$/, 'tooLong'], [/^at least \d+ characters$/, 'tooShort'], [/^must start with https/, 'https'], [/^only ports/, 'port'], [/public internet/, 'publicUrl'], [/valid mobile number/, 'phone'], [/URL|file path/i, 'url'], [/^invalid format$/, 'format'], [/^invalid date$/, 'date']].find(([re]) => re.test(m));
  if (known && has(`field.server.${known[1]}`)) return t(`field.server.${known[1]}`, { n });
  return getLang() === 'ar' && /^[\x00-\x7f]*$/.test(m) ? t('field.invalid') : m;
}
