import { html, heading, resolveState, view } from '../shared/kit.js';
import { buttonStyle } from '../components/button-style.js';
import { icon } from '../components/icon.js';
import { productCard } from '../products/product-card.js';
import { productImage } from '../products/product-image.js';

/** landing({ title, text?, points?:[string], image?, action?:{label,url}, products?, note?, level?, eager? }) — one campaign, one goal. */
export function landing(props = {}, ctx) {
  const { title, text, points = [], image, action, products = [], note, level = 2, eager = false } = props;
  const media = Boolean(image?.url);
  return view({
    block: 'fs-landing', tag: 'div', mods: [media && 'media'], state: resolveState(props, !title), props, ctx, skeleton: { count: 5 },
    ready: () => html`<div class="fs-landing__intro"><div class="fs-landing__content">${heading(level, 'fs-landing__title', title)}${text ? html`<p class="fs-landing__text">${text}</p>` : ''}
${points.length ? html`<ul class="fs-landing__points">${points.map((p) => html`<li>${icon({ name: 'check', size: 'sm' }, ctx)}<span>${p}</span></li>`)}</ul>` : ''}
${action?.label && action?.url ? buttonStyle({ label: action.label, href: action.url, size: 'lg' }, ctx) : ''}${note ? html`<p class="fs-landing__note">${note}</p>` : ''}</div>
${media ? html`<div class="fs-landing__media">${productImage({ image, ratio: 'natural', eager, sizes: '(min-width: 768px) 45vw, 100vw' }, ctx)}</div>` : ''}</div>
${products.length ? html`<ul class="fs-landing__products">${products.map((product) => html`<li>${productCard({ product, level: level + 1 }, ctx)}</li>`)}</ul>` : ''}`,
  });
}
