import { inline, resolveState } from '../shared/kit.js';
import { productImage } from '../products/product-image.js';
import { icon } from '../components/icon.js';

/** platformLogo({ name, logo?:{url,alt,width,height}, iconName? }) — decorative: the name is printed beside it. */
export function platformLogo(props = {}, ctx) {
  const { name, logo, iconName = 'screen' } = props;
  return inline({
    block: 'fs-platform-logo', state: resolveState(props, !name && !logo && !props.iconName),
    ready: () => (logo?.url ? productImage({ image: { width: 96, height: 96, ...logo }, alt: '', ratio: 'square', fit: 'contain' }, ctx) : icon({ name: iconName, size: 'lg' }, ctx)),
  });
}
