// Light or dark, decided by the store's own background colour, so native controls and browser chrome match the theme.
import { normalizeHex, ratio } from '../../fs-custom/schema/contrast.js';

const FIELD = 'color_background';

/** Settings (then the schema default) => { background, scheme }, or null when no usable colour is known. */
export function storeScheme(settings, schema) {
  const fields = (schema?.groups ?? []).flatMap((g) => g.fields ?? []);
  const background = normalizeHex(settings?.[FIELD]) ?? normalizeHex(fields.find((f) => f.id === FIELD)?.default);
  if (!background) return null;
  return { background, scheme: ratio('#ffffff', background) > ratio('#000000', background) ? 'dark' : 'light' };
}
