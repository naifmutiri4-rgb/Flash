import { html, resolveState, view } from '../shared/kit.js';
import { categoryCard } from './category-card.js';

/** categoryGrid({ categories, columns: 2-5 }) */
export function categoryGrid(props = {}, ctx) {
  const { categories = [], columns = 3, level = 3 } = props;
  return view({
    block: 'fs-category-grid', tag: 'div', mods: [`cols-${columns}`], state: resolveState(props, categories.length === 0), props, ctx, skeleton: { variant: 'cards', count: columns },
    empty: { title: ctx.t('custom.category.empty') },
    ready: () => html`<ul class="fs-category-grid__list">${categories.map((category) => html`<li class="fs-category-grid__item">${categoryCard({ category, level }, ctx)}</li>`)}</ul>`,
  });
}
