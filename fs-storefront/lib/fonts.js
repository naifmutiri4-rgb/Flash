// The font files a page is sure to need. Asked for together with the styles, they are there for the first paint,
// so the text does not change its width (and push the page around) a moment later.
import { FONTS } from '../../fs-custom/schema/fonts.js';

const ARABIC = new Set(['ar', 'ur', 'fa']);

/** Published settings are complete, so the theme's schema is not read here: without a setting nothing is preloaded.
 *  A licensed family has no file here, so none is asked for.
 *  Prices and numbers are Latin in every language, so an Arabic page needs both alphabets. */
export function fontFiles(settings, locale) {
  const pick = (id) => (Object.hasOwn(FONTS, settings?.[id] ?? '') && !FONTS[settings[id]].licensed ? settings[id] : null);
  const heading = pick('font_heading'); const body = pick('font_body');
  const alphabets = ARABIC.has(locale) ? ['arabic', 'latin'] : ['latin'];
  const files = (id, weights) => (FONTS[id].files ? alphabets.map((a) => FONTS[id].files[a]).filter(Boolean) : weights.flatMap((w) => alphabets.map((a) => `${id}-${a}-${w}`)));
  const names = [...(body ? files(body, [400, 700]) : []), ...(heading ? files(heading, [700]) : [])];
  return [...new Set(names)].map((f) => `/assets/fs-assets/custom/fonts/${f}.woff2`);
}
