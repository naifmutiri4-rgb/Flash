import { html, attrs, cx, inline, resolveState, safeUrl } from '../shared/kit.js';
import { icon } from '../components/icon.js';

/** The dashboard's card designer saves its pictures at this exact size. They carry words up to the edges, so they are always shown whole. */
export const CARD_ART_SIDE = 1240;
const isCardArt = (image) => image?.width === CARD_ART_SIDE && image?.height === CARD_ART_SIDE;
/** On a product card any square picture gets a square box of its own: nothing is cut and no strip is left beside it. */
const isSquare = (image) => image?.width > 0 && image.width === image.height;

const TYPE_ICON = { digital: 'download', service: 'headset', booking: 'calendar', subscription: 'refresh', physical: 'box' };

/**
 * productImage({ image:{url,alt,width,height}, type?, ratio: 'card'|'square'|'wide'|'natural', eager?: true|'soon' ('soon' = no high priority), sizes?, alt?, whole? })
 * No image => neutral placeholder with the product type icon.
 */
export function productImage(props = {}, ctx) {
  const { image, type, ratio = 'card', eager = false, sizes, alt, fit, whole = false } = props;
  const state = resolveState(props, !image?.url || safeUrl(image.url) === '#');
  // Empty and error keep their box, so a missing picture never shifts the layout.
  if (state === 'empty' || state === 'error') {
    return html`<span${attrs({ class: cx('fs-product-image', `fs-product-image--${ratio}`, 'fs-product-image--placeholder', fit && `fs-product-image--${fit}`), 'data-fs-state': state })}>${icon({ name: TYPE_ICON[type] ?? 'box', size: 'lg' }, ctx)}</span>`;
  }
  const art = (isCardArt(image) || (whole && isSquare(image))) && (ratio === 'card' || ratio === 'square');
  return inline({
    block: 'fs-product-image', mods: art ? ['art'] : [ratio, fit], state,
    ready: () => html`<img${attrs({
        class: art ? 'fs-product-image__art' : 'fs-product-image__img', src: safeUrl(image.url), alt: alt ?? image.alt ?? '', width: image.width || 800, height: image.height || (ratio === 'wide' ? 450 : 800),
        sizes, loading: eager ? 'eager' : 'lazy', fetchpriority: eager === true ? 'high' : null, decoding: 'async',
      })}>`,
  });
}
