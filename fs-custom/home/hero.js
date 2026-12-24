import { html, heading, resolveState, view } from '../shared/kit.js';
import { buttonStyle } from '../components/button-style.js';
import { icon } from '../components/icon.js';
import { productImage } from '../products/product-image.js';
import { pieceLook } from '../looks/looks.js';

/** hero({ eyebrow?, title, text?, image?, layout:'split'|'full'|'center'|'numbers' (words only, leads into numbers), primary?:{label,url}, secondary?, points?:[string], level?, eager? }) */
export function hero(props = {}, ctx) {
  const { eyebrow, title, text, image, layout = 'split', primary, secondary, points = [], level = 1, eager = true } = props;
  const media = Boolean(image?.url);
  const looks = pieceLook(ctx, 'hero_template');
  // A template is drawn around a picture, so a store without one yet gets the picture its theme carries.
  const stand = looks.length > 0 && !media;
  return view({
    block: 'fs-hero', mods: [...(looks.length ? looks : [layout === 'numbers' ? (media ? 'split' : 'numbers') : media ? layout : layout === 'center' ? 'center' : 'plain']), (media || stand) && 'media'], state: resolveState(props, !title), props, ctx, skeleton: { count: 4 },
    ready: () => html`<div class="fs-hero__inner"><div class="fs-hero__content">
  ${eyebrow ? html`<p class="fs-hero__eyebrow">${eyebrow}</p>` : ''}${heading(level, 'fs-hero__title', title)}
  ${text ? html`<p class="fs-hero__text">${text}</p>` : ''}
  ${primary?.label || secondary?.label ? html`<div class="fs-hero__actions">${primary?.label ? buttonStyle({ label: primary.label, href: primary.url || '/', size: 'lg' }, ctx) : ''}${secondary?.label ? buttonStyle({ label: secondary.label, href: secondary.url || '/', variant: 'outline', size: 'lg' }, ctx) : ''}</div>` : ''}
  ${points.length ? html`<ul class="fs-hero__points">${points.map((p) => html`<li class="fs-hero__point">${icon({ name: 'check', size: 'sm' }, ctx)}<span>${p}</span></li>`)}</ul>` : ''}
</div>${media ? html`<div class="fs-hero__media">${productImage({ image: { width: 1200, height: 900, ...clean(image) }, ratio: 'natural', eager, sizes: layout === 'split' && !looks.length ? '(min-width: 768px) 50vw, 100vw' : '100vw' }, ctx)}</div>` : stand ? html`<div class="fs-hero__media" aria-hidden="true"><span class="fs-product-image fs-product-image--natural"><span class="fs-hero__stand"></span></span></div>` : ''}</div>`,
  });
}
const clean = (image) => Object.fromEntries(Object.entries(image).filter(([, v]) => v != null));
