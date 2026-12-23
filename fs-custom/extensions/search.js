import { html, attrs, resolveState, view } from '../shared/kit.js';
import { icon } from '../components/icon.js';
import { buttonStyle } from '../components/button-style.js';

const KINDS = { physical: 'box', digital: 'download', service: 'headset', booking: 'calendar', subscription: 'refresh' };
/** The row and the key hints the browser copies for each answer, so their icons and words come from here. */
const parts = (ctx) => html`<template data-fs-search-row><li class="fs-search__row"><a class="fs-search__result"><span class="fs-search__tile" aria-hidden="true">${Object.entries(KINDS).map(([type, name]) => html`<span data-fs-kind="${type}">${icon({ name, size: 'sm' }, ctx)}</span>`)}</span><span class="fs-search__result-title"></span><bdi class="fs-search__result-price"></bdi><kbd class="fs-search__key fs-search__key--open" aria-hidden="true">${icon({ name: 'enter', size: 'sm' }, ctx)}</kbd></a></li></template>
<template data-fs-search-keys><p class="fs-search__keys" aria-hidden="true"><span><kbd class="fs-search__key">↑</kbd><kbd class="fs-search__key">↓</kbd> ${ctx.t('custom.search.key_move')}</span><span><kbd class="fs-search__key">${icon({ name: 'enter', size: 'sm' }, ctx)}</kbd> ${ctx.t('custom.search.key_open')}</span><span><kbd class="fs-search__key">esc</kbd> ${ctx.t('custom.search.key_close')}</span></p></template>`;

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
</form>${suggest ? parts(ctx) : ''}<div class="fs-search__results" data-fs-search-results hidden></div><p class="fs-app__sr" role="status" data-fs-search-status></p>`,
  });
}
