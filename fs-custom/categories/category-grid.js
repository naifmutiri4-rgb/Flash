import { html, href, resolveState, sr, view } from '../shared/kit.js';
import { categoryCard } from './category-card.js';
import { pieceLook } from '../looks/looks.js';

/** categoryGrid({ categories, columns: 2-5, layout: 'grid'|'chips', eagerAt?: (index) => eager }) — chips are one rail of links with their product counts. */
export function categoryGrid(props = {}, ctx) {
  const { categories = [], columns = 3, level = 3, eagerAt = () => false } = props;
  const looks = pieceLook(ctx, 'category_template');
  const layout = looks.length ? 'grid' : props.layout;
  return view({
    block: 'fs-category-grid', tag: 'div', mods: [layout === 'chips' ? 'chips' : `cols-${columns}`, ...looks], state: resolveState(props, categories.length === 0), props, ctx, skeleton: { variant: 'cards', count: columns },
    empty: { title: ctx.t('custom.category.empty') },
    ready: () => (layout === 'chips' ? html`<ul class="fs-category-grid__rail">${categories.map((c) => html`<li class="fs-category-grid__entry"><a class="fs-category-grid__chip" href="${href(`/c/${encodeURIComponent(c.slug)}`, ctx)}">${c.title ?? c.name}${Number.isInteger(c.productCount) ? html`<span class="fs-category-grid__count" aria-hidden="true">${c.productCount}</span>${sr(` ${ctx.t('custom.category.count', { count: c.productCount })}`)}` : ''}</a></li>`)}</ul>` : html`<ul class="fs-category-grid__list">${categories.map((category, i) => html`<li class="fs-category-grid__item">${categoryCard({ category, level, eager: eagerAt(i) }, ctx)}</li>`)}</ul>`),
  });
}
