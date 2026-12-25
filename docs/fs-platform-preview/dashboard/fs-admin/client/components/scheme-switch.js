import { h, replace } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { icon } from '../core/icons.js';
import { SCHEMES, getScheme, bindScheme } from '../scheme.js';

/** An icon with a native select over it; `text` also shows the current choice. */
export function schemeSwitch({ text = false } = {}) {
  const face = h('span', { class: 'fs-admin-app__scheme-face', 'aria-hidden': 'true' });
  const select = h('select', { class: 'fs-admin-app__scheme-select', 'aria-label': t('scheme.label'), title: t('scheme.label') }, SCHEMES.map((s) => h('option', { value: s }, t(`scheme.${s}`))));
  const draw = (s) => replace(face, icon(s), text && t(`scheme.${s}`));
  bindScheme(select, draw); draw(getScheme());
  return h('span', { class: ['fs-admin-app__scheme', text && 'fs-admin-app__scheme--text'] }, face, select);
}
