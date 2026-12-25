/**
 * What the next page shows while it is on its way. Every shape is the store's own markup with bars in place of words and
 * pictures, so its edges, templates and colours come from the theme by themselves and nothing is drawn twice.
 * Decoration only: the caller hides it from screen readers and says "loading" once.
 */
import { html, cx } from '../shared/kit.js';
import { lazyOn } from './option.js';
import { cardLook, isClassic, pieceLook } from '../looks/looks.js';

const bone = (size) => html`<span class="${cx('fs-animation__bone', size && `fs-animation__bone--${size}`)}"></span>`;
const times = (count, draw) => Array.from({ length: count }, (_, i) => draw(i));
const pic = (ratio = 'square') => html`<span class="fs-product-image fs-product-image--${ratio}">${bone('fill')}</span>`;
const button = (variant = 'primary') => html`<span class="fs-button-style fs-button-style--${variant}"><span class="fs-button-style__label"></span><span class="fs-icon fs-icon--sm"></span></span>`;
const block = (name, mods, body) => html`<div class="${cx(name, ...mods.filter(Boolean).map((m) => `${name}--${m}`))}" data-fs-state="ready">${body}</div>`;
/** `body` stands in a band of the page; without a title the bars start at once. */
const band = (body, { title = true, mods = [] } = {}) => block('fs-section', ['plain', ...mods], html`<div class="fs-section__inner">${title ? html`<div class="fs-section-title"><div class="fs-section-title__copy"><p class="fs-section-title__heading">${bone('mid')}</p></div></div>` : ''}<div class="fs-section__body">${body}</div></div>`);

const card = (ctx) => block('fs-product-card', cardLook(ctx) ?? [isClassic(ctx) ? 'classic' : 'open'], html`<div class="fs-product-card__media">${pic()}<span class="fs-product-card__badges"><span class="fs-badge">${bone('short')}</span></span></div>
<div class="fs-product-card__body"><p class="fs-product-card__type">${bone('short')}</p><p class="fs-product-card__title">${bone('long')}${bone('mid')}</p><p class="fs-product-card__price"><span class="fs-product-card__price-now">${bone('mid')}</span></p></div>
<div class="fs-product-card__actions">${button()}</div>`);
const cards = (ctx, count = 4, columns = 4) => html`<div class="fs-section__grid fs-section__grid--cols-${columns}">${times(count, () => html`<div class="fs-section__item">${card(ctx)}</div>`)}</div>`;
const tiles = (ctx, { layout, columns = 3 } = {}) => {
  const looks = pieceLook(ctx, 'category_template');
  if (layout === 'chips' && !looks.length) return html`<div class="fs-animation__chips">${times(5, () => html`<span class="fs-animation__chip"></span>`)}</div>`;
  return block('fs-category-grid', [`cols-${columns}`, ...looks], html`<div class="fs-category-grid__list">${times(Math.max(columns, 2), () => html`<div class="fs-category-grid__item">${block('fs-category-card', ['image', ...looks], html`${pic()}<div class="fs-category-card__body"><p class="fs-category-card__title">${bone('mid')}</p></div>`)}</div>`)}</div>`);
};

/** The merchant's own layout counts only where the theme has no template, as in home/hero.js. */
const hero = (ctx, { layout = 'split', image = true } = {}) => {
  const looks = pieceLook(ctx, 'hero_template');
  const media = image || looks.length > 0;
  const plain = layout === 'numbers' ? (media ? 'split' : 'numbers') : media ? layout : layout === 'center' ? 'center' : 'plain';
  return block('fs-hero', [...(looks.length ? looks : [plain]), media && 'media'], html`<div class="fs-hero__inner"><div class="fs-hero__content"><p class="fs-hero__title">${bone('long')}${bone('mid')}</p><p class="fs-hero__text">${bone()}${bone('mid')}</p><div class="fs-hero__actions">${button()}</div></div>${media ? html`<div class="fs-hero__media">${pic('natural')}</div>` : ''}</div>`);
};
const wide = (ctx) => block('fs-banner', ['md', ...pieceLook(ctx, 'banner_template')], html`<div class="fs-banner__content"><p class="fs-banner__title">${bone('long')}</p><p class="fs-banner__text">${bone('mid')}</p>${button()}</div>`);
const small = (count) => html`<div class="fs-animation__row">${times(count, () => html`<div class="fs-animation__cell"><span class="fs-animation__dot"></span>${bone('mid')}</div>`)}</div>`;
const lines = (count = 4) => html`<div class="fs-animation__lines">${times(count, (i) => bone(i === count - 1 ? 'mid' : ''))}</div>`;
const rows = (count = 3) => html`<div class="fs-animation__list">${times(count, () => html`<div class="fs-animation__item"><span class="fs-animation__dot fs-animation__dot--box"></span><div class="fs-animation__lines">${bone('long')}${bone('short')}</div></div>`)}</div>`;

/** A home page follows the sections its merchant placed first; `ctx.outline` holds their type, layout and columns. */
const goods = (ctx, { columns } = {}) => band(cards(ctx, columns ?? 4, columns ?? 4));
const strip = (ctx) => band(wide(ctx), { title: false });
const row = (count, title = true) => () => band(small(count), { title });
const SECTION = {
  hero, landing: (ctx) => hero(ctx), slider: strip, banner: strip, 'custom-section': strip, 'booking-cta': strip,
  'product-grid': goods, 'product-carousel': (ctx) => goods(ctx), services: goods, 'category-grid': (ctx, s) => band(tiles(ctx, s)),
  features: row(4), 'trust-bar': row(4, false), stats: row(3), steps: row(3),
};
const FIRST = [{ type: 'hero' }, { type: 'product-grid' }]; // from a page that does not know the home page
const home = (ctx) => (ctx.outline?.length ? ctx.outline : FIRST).slice(0, 3).map((s) => (SECTION[s.type] ?? (() => band(lines())))(ctx, s));

const product = (ctx) => band(block('fs-product-layout', [], html`<div class="fs-product-layout__main">
<div class="fs-product-layout__media"><div class="fs-product-gallery"><div class="fs-product-gallery__viewport"><div class="fs-product-gallery__item">${pic()}</div></div></div></div>
<div class="fs-product-layout__side"><div class="fs-product-layout__details"><p class="fs-product-layout__type">${bone('short')}</p><p class="fs-product-layout__title">${bone('long')}</p><div class="fs-product-layout__price-row"><p class="fs-product-layout__price">${bone('mid')}</p></div>${lines(2)}<div class="fs-product-layout__purchase">${button()}</div></div></div></div>
${block('fs-product-description', pieceLook(ctx, 'description_template'), html`<p class="fs-product-description__title">${bone('mid')}</p><div class="fs-product-description__body">${lines(3)}</div>`)}`), { title: false });

const article = () => band(html`<div class="fs-section__article"><div class="fs-section__article-head"><p class="fs-section__article-title">${bone('long')}${bone('mid')}</p></div>${lines(6)}</div>`, { title: false, mods: ['narrow'] });
const posts = () => band(html`<div class="fs-section__posts">${times(3, () => html`<div class="fs-card fs-card--post"><span class="fs-animation__cover">${bone('fill')}</span><p class="fs-card__title">${bone('long')}</p>${lines(2)}</div>`)}</div>`);

/** The listing stands in the page's own column, under its path, its name and the filters' bar. */
const list = (ctx) => html`<div class="fs-animation__page"><span class="fs-animation__chip"></span><p class="fs-animation__name">${bone('mid')}</p><div class="fs-animation__chips">${times(3, () => html`<span class="fs-animation__chip"></span>`)}</div>${cards(ctx, 8)}</div>`;

const SHAPES = { home, list, product, article, posts, rows: () => band(rows()) };
/** Address without its language, to shape. Forms (sign in, checkout) have none: they keep the spinner. */
const PATHS = [
  [/^\/?$/, 'home'], [/^\/(products|search|wishlist)$|^\/c\/[^/]+$/, 'list'], [/^\/p\/[^/]+$/, 'product'], [/^\/blog$/, 'posts'], [/^\/(blog|pages)\/[^/]+$/, 'article'],
  [/^\/(cart|orders|subscriptions|wallet|account|account\/addresses)$|^\/order\/[^/]+$/, 'rows'],
];
export const shapeOf = (path) => PATHS.find(([at]) => at.test(path.length > 1 ? path.replace(/\/+$/, '') : path))?.[1] ?? null;

/** pageSkeleton(path, ctx) — SafeHtml in the shape of that page, or null when none is known or the merchant left lazy loading off: the caller then waits the usual way. */
export function pageSkeleton(path, ctx) {
  const shape = lazyOn(ctx) ? shapeOf(path) : null;
  return shape && html`<div class="fs-animation fs-animation--skeleton">${SHAPES[shape](ctx)}</div>`;
}
