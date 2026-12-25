import { h } from '../core/dom.js';
import { t, tOr } from '../core/i18n.js';
import { announce } from '../core/overlay.js';

const nameOf = (l) => tOr(`lang.${l}`, l);
/**
 * One switch for the language that a form's texts are edited in. Every language stays in the form and is saved; only one is on screen.
 * Pass it as `env.languages`: each localized field follows it, and opens the right language when it has a problem.
 */
export function languageSwitch({ locales, start, onChange }) {
  const followers = [];
  let now = locales.includes(start) ? start : locales[0];
  const radios = locales.map((l) => h('input', { type: 'radio', name: 'form-language', value: l, checked: l === now, on: { change: () => api.open(l) } }));
  const api = {
    get current() { return now; },
    follow(fn) { followers.push(fn); fn(now); },
    /** `tell` is for a change the person did not make: it is spoken. */
    open(l, { tell = false } = {}) {
      if (l === now || !locales.includes(l)) return;
      now = l; for (const r of radios) r.checked = r.value === l;
      for (const fn of followers) fn(l);
      onChange?.(l); if (tell) announce(t('languages.opened', { lang: nameOf(l) }));
    },
    el: h('fieldset', { class: 'fs-admin-toolbar__segment' }, h('legend', { class: 'fs-admin-app__sr' }, t('languages.label')), locales.map((l, i) => h('label', { class: 'fs-admin-toolbar__option' }, radios[i], h('span', null, nameOf(l)))))
  };
  return api;
}
