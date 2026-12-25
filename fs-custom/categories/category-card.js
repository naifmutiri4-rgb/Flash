import { html, heading, href, resolveState, view } from '../shared/kit.js';
import { productImage } from '../products/product-image.js';
import { pieceLook } from '../looks/looks.js';

/** categoryCard({ category:{id,slug,title|name,image?,productCount?}, level?, eager? }) */
export function categoryCard(props = {}, ctx) {
  const { category, level = 3, eager = false } = props;
  const image = typeof category?.image === 'string' ? { url: category.image } : category?.image;
  return view({
    block: 'fs-category-card', tag: 'article', mods: [image?.url ? 'image' : 'text', ...pieceLook(ctx, 'category_template')], state: resolveState(props, !category), props, ctx, skeleton: { variant: 'cards', count: 1 },
    ready: () => html`${image?.url ? productImage({ image, alt: '', ratio: 'square', whole: true, eager, sizes: '(min-width: 768px) 33vw, 50vw' }, ctx) : ''}<div class="fs-category-card__body">
  ${heading(level, 'fs-category-card__title', html`<a class="fs-category-card__link" data-fs-cover href="${href(`/c/${encodeURIComponent(category.slug)}`, ctx)}">${category.title ?? category.name}</a>`)}
  ${Number.isInteger(category.productCount) ? html`<p class="fs-category-card__count">${ctx.t('custom.category.count', { count: category.productCount })}</p>` : ''}
</div>`,
  });
}
