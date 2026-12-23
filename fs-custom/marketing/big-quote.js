import { html, resolveState, view } from '../shared/kit.js';
import { productImage } from '../products/product-image.js';

const MARK = html`<svg class="fs-testimonials__mark" viewBox="0 0 48 36" width="48" height="36" fill="currentColor" aria-hidden="true"><path d="M0 36V22C0 9.5 6.500 2 19 0l2 5.500C13.500 7.500 10 12 10 18h9v18zm27 0V22C27 9.500 33.500 2 46 0l2 5.500C40.500 7.500 37 12 37 18h9v18z"/></svg>`;
const initials = (name) => {
  const all = String(name).trim().split(/\s+/).map((w) => [...w.replace(/^ال(?=\p{L}{2})/u, '')].find((c) => /\p{L}/u.test(c))).filter(Boolean);
  return [all[0], all.length > 1 ? all.at(-1) : ''].filter(Boolean).join(' ');
};
/** Marks the first place where the phrase stands in the quote; a phrase that is not there marks nothing. */
function marked(quote, phrase) {
  const at = phrase ? quote.indexOf(phrase) : -1;
  return at < 0 ? quote : html`${quote.slice(0, at)}<mark class="fs-testimonials__phrase">${phrase}</mark>${quote.slice(at + phrase.length)}`;
}

/** bigQuote({ quote, phrase?, name, role?, photo?, facts?:[{value,label}] }) — one customer, large, with up to three figures under it. */
export function bigQuote(props = {}, ctx) {
  const { quote = '', phrase, name = '', role, photo, facts = [] } = props;
  return view({
    block: 'fs-testimonials', tag: 'div', mods: ['quote', 'single', 'big'], state: resolveState(props, !quote || !name), props, ctx, skeleton: { count: 3 },
    ready: () => html`<figure class="fs-testimonials__figure">${MARK}<blockquote class="fs-testimonials__quote" dir="auto"><p>${marked(quote, phrase)}</p></blockquote><figcaption class="fs-testimonials__author"><span class="fs-testimonials__avatar" aria-hidden="true">${photo?.url ? productImage({ image: { ...photo, alt: '' }, sizes: '64px' }, ctx) : initials(name)}</span><span class="fs-testimonials__name">${name}</span>${role ? html`<span class="fs-testimonials__role">${role}</span>` : ''}</figcaption></figure>
${facts.length ? html`<dl class="fs-testimonials__facts">${facts.map((f) => html`<div class="fs-testimonials__fact"><dt><bdi>${f.value}</bdi></dt><dd>${f.label}</dd></div>`)}</dl>` : ''}`,
  });
}
