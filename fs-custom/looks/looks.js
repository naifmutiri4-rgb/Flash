/**
 * Ready templates for the pieces of a store. A merchant picks them under "قوالب القطع" (theme settings group "templates");
 * "theme" keeps the drawing of the theme itself. A template only adds classes to the same markup, so words, links, prices
 * and buttons stay where a screen reader and a keyboard already find them.
 */
export const LOOKS = Object.freeze({
  card_shape: ['soft', 'square', 'ticket', 'scallop', 'stamp', 'cut', 'arch', 'leaf', 'tab', 'double', 'zigzag', 'beam', 'metal', 'stack', 'lamp'],
  card_template: ['glass', 'poster', 'side', 'tag', 'shelf', 'stub', 'calm', 'panel', 'offer', 'magazine', 'receipt', 'window', 'number', 'row'],
  hero_template: ['spotlight', 'arch', 'bento', 'poster', 'frame', 'diagonal', 'ticket', 'stage', 'band', 'phone', 'window', 'deck'],
  banner_template: ['coupon', 'split', 'ribbon', 'poster', 'sticker', 'double', 'corner', 'glow', 'float'],
  note_template: ['overlap', 'side', 'quote', 'plate', 'wave', 'edge', 'highlight', 'reply'],
  description_template: ['tiles', 'columns', 'timeline', 'sheet', 'magazine', 'note', 'marker', 'checks', 'bento', 'summary'],
  header_template: ['line', 'centered', 'pill', 'brand', 'capsule'],
  footer_template: ['name', 'brand', 'raised', 'centered', 'ticket', 'bar'],
  promo_template: ['plain', 'chips', 'capsule', 'stripes', 'lamp'],
  category_template: ['circles', 'overlay', 'rows', 'tags', 'rail', 'strip'],
  trust_template: ['plates', 'line', 'circles', 'stamp', 'strip', 'lamp'],
  reviews_template: ['bubble', 'pinned', 'quote', 'stars'],
  faq_template: ['panel', 'lines'],
  steps_template: ['path', 'bars', 'large'],
  news_template: ['split', 'ticket', 'band', 'line'],
});

/** The chosen template of one piece, or null when the theme draws it. Unknown values count as the theme's own. */
export function look(ctx, field) {
  const value = ctx.theme?.settings?.[field];
  return LOOKS[field]?.includes(value) ? value : null;
}

/** Edges a template needs to read as itself when no edge was chosen. */
const EDGE = { stub: 'ticket', tag: 'soft', offer: 'soft', panel: 'soft', receipt: 'zigzag' };
/** Templates that stand without paper, or fill it to the edge, when no edge was chosen. */
const GROUND = { side: 'bare', shelf: 'bare', calm: 'bare', magazine: 'bare', poster: 'flush' };
const BUTTON = { glass: 'glass', poster: 'bar', side: 'bar', tag: 'bar', panel: 'bar', offer: 'bar', receipt: 'bar', window: 'bar', number: 'bar', shelf: 'round', stub: 'round', magazine: 'round', row: 'round', calm: 'quiet' };

/** Modifiers of a product card, or null when the theme draws the card. */
export function cardLook(ctx) {
  const shape = look(ctx, 'card_shape');
  const template = look(ctx, 'card_template') ?? (shape ? 'glass' : null);
  if (!template) return null;
  const edge = shape ?? EDGE[template];
  return ['look', `tpl-${template}`, edge ? `edge-${edge}` : GROUND[template], `act-${BUTTON[template]}`];
}

/** Themes drawn before the library look: each places the button, the frame and its own lines on the card, so they keep the plain card. */
const CLASSIC = new Set(['aurora', 'dukhoon', 'fihris', 'mono', 'oasis', 'ramz', 'sofra', 'tayya']);
export const isClassic = (ctx) => CLASSIC.has(ctx.theme?.id);

/** Modifiers of any other piece: ["look", "tpl-x"], or an empty list. */
export function pieceLook(ctx, field) {
  const value = look(ctx, field);
  return value ? ['look', `tpl-${value}`] : [];
}
