import { html, heading, resolveState, view } from '../shared/kit.js';
import { raw } from '../../fs-core/shared/html.js';
import { pieceLook } from '../looks/looks.js';

/** productDescription({ html: server-sanitised HTML string, title?, level? }) */
export function productDescription(props = {}, ctx) {
  const { html: content, title = ctx.t('custom.product.description'), level = 2 } = props;
  return view({
    block: 'fs-product-description', mods: pieceLook(ctx, 'description_template'), state: resolveState(props, !content), props, ctx, empty: { title: ctx.t('custom.product.no_description') },
    // The only raw() on content in fs-custom: Product.description is sanitised by the server (contract section 11).
    ready: () => html`${heading(level, 'fs-product-description__title', title)}<div class="fs-product-description__body">${raw(content)}</div>`,
  });
}
