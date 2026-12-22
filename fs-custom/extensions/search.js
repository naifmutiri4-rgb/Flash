import { html, attrs, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';
import { buttonStyle } from '../components/button-style.js';

/** search({ value?, id?, compact?, suggest? }) — a plain GET form; suggestions are added by the client. */
export function search(props = {}, ctx) {
  const { value = '', compact = false, suggest = true } = props;
  const id = props.id ?? (compact ? 'fs-search-compact' : 'fs-search');
  const usable = props.state === 'empty' ? 'empty' : resolveState(props);
  return view({
    block: 'fs-search', tag: 'search', mods: [compact && 'compact'], state: usable, props, ctx, skeleton: { count: 1 },
    attributes: { 'data-fs-search': suggest ? 'suggest' : 'plain' }, empty: { iconName: 'search', title: ctx.t('custom.search.empty', { q: value }), text: ctx.t('custom.search.empty_text') },
    ready: () => html`<form class="fs-search__form" action="${ctx.url('/search')}" method="get">
  <label class="fs-app__sr" for="${id}">${ctx.t('custom.search.label')}</label>
  <span class="fs-search__icon">${icon({ name: 'search' }, ctx)}</span>
  <input${attrs({ class: 'fs-search__input', id, name: 'q', type: 'search', value, placeholder: ctx.t('custom.search.placeholder'), maxlength: 100, autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search' })}>
  ${buttonStyle({ label: ctx.t('custom.search.submit'), type: 'submit' }, ctx)}
</form><div class="fs-search__results" data-fs-search-results hidden></div><p class="fs-app__sr" role="status" data-fs-search-status></p>`,
  });
}
