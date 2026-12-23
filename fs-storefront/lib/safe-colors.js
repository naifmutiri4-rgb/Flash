// Login, cart, checkout and order pages stay readable whatever palette the merchant saved.
// A pair that already passes is left exactly as chosen; only a failing one is replaced, and only in the core tokens.
import { normalizeHex, ratio, readableOn, suggestColor } from '../../fs-custom/schema/contrast.js';

const AA = 4.5;
/** Room for the tinted rows and buttons that core mixes from the text and surface colours. */
const ROOM = 6;

const mix = (a, b, share) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * share + parseInt(b.slice(i, i + 2), 16) * (1 - share)).toString(16).padStart(2, '0')).join('')}`;
const passes = (color, grounds, min = AA) => grounds.every((g) => ratio(color, g) >= min);

/** settings + merged schema => { token: '#rrggbb' } with only the replacements the palette needs. */
export function safeCoreColors(settings, schema) {
  const fields = new Map((schema?.groups ?? []).flatMap((g) => g.fields ?? []).map((f) => [f.id, f.default]));
  const pick = (id) => normalizeHex(settings?.[`color_${id}`]) ?? normalizeHex(fields.get(`color_${id}`));
  const [background, chosenSurface, chosenText, muted, accent, onAccent] = ['background', 'surface', 'text', 'muted', 'primary', 'on_primary'].map(pick);
  if (!background || !chosenSurface || !chosenText) return {};
  const out = {};

  let surface = chosenSurface;
  let text = chosenText;
  if (!passes(text, [background, surface])) {
    const near = (grounds) => [suggestColor(text, background, ROOM), suggestColor(text, surface, ROOM), readableOn(background), '#000000', '#ffffff']
      .find((c) => c && passes(c, grounds));
    text = near([background, surface]);
    // A dark page with light panels (or the reverse) has no single readable colour, so the panels take the page's ground.
    if (!text) { surface = background; out.surface = surface; text = near([background]); }
    out.text = text;
  }
  const grounds = [background, surface];
  // Small grey text also sits on the tint of a chosen row (7% of the accent, --fs-core-color-selected).
  const rows = accent ? [...grounds, mix(accent, surface, 0.07)] : grounds;
  if (muted && !passes(muted, rows)) {
    out.muted = [suggestColor(muted, background, AA), suggestColor(muted, surface, AA), suggestColor(muted, background, ROOM), suggestColor(muted, surface, ROOM)].find((c) => c && passes(c, rows)) ?? text;
  }
  if (accent && onAccent && ratio(onAccent, accent) < AA) out['on-accent'] = readableOn(accent);
  // Same shares as fs-tokens/core.css: status text is mixed with the text colour and sits on a tint of its own colour.
  for (const [name, share, tint] of [['success', 0.7, 0.11], ['danger', 0.7, 0.09], ['warning', 0.65, 0.12]]) {
    const tone = pick(name);
    if (tone && !passes(mix(tone, text, share), [...grounds, mix(tone, surface, tint)])) out[`${name}-text`] = text;
  }
  return out;
}

/** Pages of the purchase itself. Product cards suggested there read the custom tokens, so those follow too. */
const PURCHASE = ['cart', 'checkout', 'login', 'register', 'orders', 'order', 'account', 'addresses', 'wallet', 'subscriptions', 'wishlist'];
const TWIN = { text: 'text', muted: 'muted', surface: 'surface', 'on-accent': 'on-primary' };

/** The replacements as rules for the store layer; '' when the palette is readable. */
export function safeCoreCss(settings, schema, themeId) {
  const found = Object.entries(safeCoreColors(settings, schema));
  if (!found.length) return '';
  const root = `[data-fs-theme="${themeId}"]`;
  const cards = found.filter(([name]) => TWIN[name]).map(([name, hex]) => `--fs-custom-color-${TWIN[name]}:${hex}`);
  return `${root}{${found.map(([name, hex]) => `--fs-core-color-${name}:${hex}`).join(';')}}`
    + (cards.length ? `${root}:is(${PURCHASE.map((page) => `[data-fs-page="${page}"]`).join(',')}){${cards.join(';')}}` : '');
}
