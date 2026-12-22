// Draws a product card picture on a canvas: six designs, any two colours, the merchant's own words and logo.
// The soft 3D shapes are grey pictures of our own (fs-assets/custom/cards); colour is laid under them, so one file serves every colour.
import { ratio } from '../../../fs-custom/schema/contrast.js';

/** The storefront knows a designed card by this exact size (CARD_ART_SIDE in fs-custom/products/product-image.js). */
export const SIDE = 1240;
const U = SIDE / 100; // every measure below is a percentage of the side, so a card looks the same at any size
const BASE = '/assets/fs-assets/custom/';
const PICTURES = ['arch', 'card', 'disc', 'fold', 'paper', 'prod', 'ribs', 'tile'];
const FONT = 'FS Card';
const HEART = 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z';
const STAR = 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z';
const EYE = 'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z';
const SHARE = 'M13 5l7 6-7 6v-4c-5 0-7.5 2-9 5 0-6 3.5-9 9-9.5z';

const hex = (parts) => `#${parts.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const parts = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
export const mix = (a, b, share) => { const [x, y] = [parts(a), parts(b)]; return hex(x.map((v, i) => v * (1 - share) + y[i] * share)); };
/** The wanted colour when it reads on the background; otherwise it moves toward dark or light until it does. */
export function readable(want, back, { white, ink }, min = 4.6) {
  if (ratio(want, back) >= min) return want;
  const end = ratio(white, back) > ratio(ink, back) ? white : ink;
  for (let k = 0.1; k < 1; k += 0.1) { const c = mix(want, end, k); if (ratio(c, back) >= min) return c; }
  return end;
}
/** Splits text in two lines at the space nearest the middle. */
export function halves(text) {
  const spaces = [...text.matchAll(/\s+/g)].map((m) => m.index); if (!spaces.length) return [text];
  const at = spaces.reduce((a, b) => (Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a));
  return [text.slice(0, at), text.slice(at).trim()];
}

export function loadImage(url) {
  return new Promise((done, fail) => { const img = new Image(); img.onload = () => done(img); img.onerror = () => fail(new Error('image')); img.src = url; });
}
let kit;
/** Pictures, fonts and the list of designs; loaded once, on first use. A failed load may be tried again. */
export function loadKit() {
  kit ??= (async () => {
    const faces = [['arabic', 'U+0600-06FF, U+0750-077F, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC'], ['latin', 'U+0000-00FF, U+2000-200B, U+2010-206F, U+20AC']]
      .map(([set, unicodeRange]) => new FontFace(FONT, `url(${BASE}fonts/alexandria-${set}-700.woff2)`, { weight: '700', unicodeRange }));
    const [data, ...pictures] = await Promise.all([fetch('/assets/fs-admin/data/card-templates.json').then((r) => { if (!r.ok) throw new Error('templates'); return r.json(); }),
      ...PICTURES.map((n) => loadImage(`${BASE}cards/${n}.webp`))]);
    for (const f of await Promise.all(faces.map((f) => f.load()))) document.fonts.add(f);
    return { ...data, pic: Object.fromEntries(PICTURES.map((n, i) => [n, pictures[i]])) };
  })().catch((e) => { kit = null; throw e; });
  return kit;
}

/** One grey picture in one colour, on its own canvas. */
function tint(img, color, w, height) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(height)); const p = c.getContext('2d');
  p.fillStyle = color; p.fillRect(0, 0, c.width, c.height);
  p.globalCompositeOperation = 'hard-light'; p.drawImage(img, 0, 0, c.width, c.height);
  p.globalCompositeOperation = 'destination-in'; p.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** state: {id, main, deep, line1, line2, badge, brand, logo: Image|null} */
export function drawCard(canvas, state, kitData) {
  const { pic, white, ink, paper, quiet } = kitData; const { main, deep, line1, line2, badge, brand, logo } = state;
  canvas.width = SIDE; canvas.height = SIDE;
  const g = canvas.getContext('2d'); g.scale(U, U); g.imageSmoothingQuality = 'high';
  const light = (k) => mix(main, white, k);

  const at = (x, y, w, hh, turn, paint) => { g.save(); g.translate(x + w / 2, y + hh / 2); g.rotate(turn * Math.PI / 180); g.translate(-w / 2, -hh / 2); paint(w, hh); g.restore(); };
  const wash = (color, alpha = 1) => { g.save(); g.globalAlpha = alpha; g.fillStyle = color; g.fillRect(0, 0, 100, 100); g.restore(); };
  const wall = (img, color, sx, sy, sw, sh) => { const c = tint(img, color, SIDE * 100 / sw, SIDE * 100 / sh); g.drawImage(c, sx / 100 * c.width, sy / 100 * c.height, c.width * sw / 100, c.height * sh / 100, 0, 0, 100, 100); };
  const paperOn = (alpha) => { g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = 'multiply'; g.drawImage(pic.paper, 0, 0, 100, 100); g.restore(); };
  const veil = (x, y, w, hh, turn, alpha = 0.14, r = 8) => at(x, y, w, hh, turn, () => { g.globalAlpha = alpha; g.fillStyle = main; g.beginPath(); g.roundRect(0, 0, w, hh, r); g.fill(); });
  const solid = (name, color, x, y, w, tall = 1, turn = 0, inner = null, shade = 0.42) => at(x, y, w, w * tall, turn, (ww, hh) => {
    g.save(); g.shadowColor = `${deep}${Math.round(shade * 255).toString(16).padStart(2, '0')}`; g.shadowBlur = 2.6 * U; g.shadowOffsetY = 2.2 * U;
    g.drawImage(tint(pic[name], color, ww * U, hh * U), 0, 0, ww, hh); g.restore(); inner?.(ww, hh);
  });
  const type = (text, size) => { g.font = `700 ${size}px "${FONT}"`; g.direction = /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; return g.measureText(text).width; };
  /** Centred text that always fits: smaller first, then two lines, then smaller again. */
  const words = (text, x, y, size, max, color, { two = false, shadow = false } = {}) => {
    if (!text) return;
    let lines = [text]; let s = size;
    const widest = () => Math.max(...lines.map((l) => type(l, s)));
    while (widest() > max && s > size * 0.66) s *= 0.96;
    if (widest() > max && two && halves(text).length > 1) { lines = halves(text); s = size * 0.74; }
    while (widest() > max && s > 1) s *= 0.96;
    g.save(); g.fillStyle = color; if (shadow) { g.shadowColor = `${deep}99`; g.shadowBlur = 2 * U; g.shadowOffsetY = 1.2 * U; }
    lines.forEach((l, i) => { type(l, s); g.fillText(l, x, y + (i - (lines.length - 1) / 2) * s * 1.18); }); g.restore();
  };
  const mark = (color, share = 0.62, lift = 0) => (w, hh) => {
    const box = w * share; const mid = hh / 2 - lift;
    if (!logo) return words(brand, w / 2, mid, w * 0.2, w * 0.76, color, { two: true });
    const k = Math.min(box / logo.width, box / logo.height); g.drawImage(logo, w / 2 - logo.width * k / 2, mid - logo.height * k / 2, logo.width * k, logo.height * k);
  };
  const glyph = (d) => (w) => { const k = w * 0.46 / 24; g.translate(w * 0.27, w * 0.27); g.scale(k, k); g.fillStyle = readable(white, main, kitData, 3); g.fill(new Path2D(d), 'evenodd'); };
  const wave = (d, color) => { g.save(); g.shadowColor = `${deep}4d`; g.shadowBlur = 1.8 * U; g.shadowOffsetY = -0.8 * U; g.fillStyle = color; g.fill(new Path2D(d)); g.restore(); };
  const onMain = readable(white, main, kitData); const onPaper = readable(deep, paper, kitData);
  let chip = [deep, readable(white, deep, kitData)];

  ({
    icon() {
      wash(paper); paperOn(0.55); veil(8, 22, 40, 34, -16); veil(52, 14, 38, 40, 14); veil(18, 44, 66, 20, -5, 0.09, 10);
      solid('tile', main, 30.5, 14.5, 39, 1, -8, mark(onMain));
      solid('disc', main, 16.5, 17, 13.5, 1, -6, glyph(HEART)); solid('disc', main, 70.5, 17.5, 13.5, 1, 6, glyph(STAR)); solid('disc', main, 18.5, 39, 12.5, 1, 0, glyph(EYE)); solid('disc', main, 69, 41, 13.5, 1, 4, glyph(SHARE));
      words(line1, 50, line2 ? 69 : 75, 13, 88, onPaper, { two: true }); words(line2, 50, 82.5, 6.6, 84, quiet);
    },
    pair() {
      wash(deep); g.save(); g.strokeStyle = white; g.globalAlpha = 0.035; g.lineWidth = 1.2; for (let i = -100; i < 200; i += 5) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 100, 100); g.moveTo(i + 100, 0); g.lineTo(i, 100); g.stroke(); } g.restore();
      const cut = g.createLinearGradient(0, 52, 0, 100); cut.addColorStop(0, main); cut.addColorStop(1, mix(main, deep, 0.24)); g.fillStyle = cut;
      g.fill(new Path2D('M0 57L16 65 30 55 62 71 100 52V100H0z'));
      solid('card', mix(deep, white, 0.13), 50, 13, 33, 1.5, 7); solid('card', light(0.1), 17, 7, 41, 1.5, -4, mark(readable(ink, light(0.1), kitData)), 0.6);
      // The words sit low, so the shop's own buttons in the upper corners never cover them.
      words(line1, 50, 85, 10, 88, readable(deep, mix(main, deep, 0.24), kitData), { two: true }); chip = [main, readable(deep, main, kitData)];
    },
    hills() {
      const sky = light(0.8); wash(sky); veil(4, 24, 48, 36, -14); veil(56, 18, 40, 44, 16); solid('disc', main, 27, 12.5, 46, 1, 0, mark(onMain, 0.56, 1));
      wave('M0 56C12 63 20 60 30 55S44 60 56 57 76 64 100 50V101H0z', light(0.9)); wave('M0 62C14 69 24 65 36 60S54 66 66 64 86 66 100 58V101H0z', paper);
      g.save(); g.clip(new Path2D('M0 62C14 69 24 65 36 60S54 66 66 64 86 66 100 58V100H0z')); paperOn(0.4); g.restore();
      words(line1, 50, line2 ? 77 : 81, 11, 88, onPaper, { two: true }); words(line2, 50, 89, 6.6, 84, quiet);
    },
    number() {
      wall(pic.fold, main, 0, 10, 100, 80); const dim = g.createRadialGradient(50, 52, 4, 50, 52, 72); dim.addColorStop(0, `${deep}d0`); dim.addColorStop(1, `${deep}8c`); g.fillStyle = dim; g.fillRect(0, 0, 100, 100);
      const back = mix(deep, main, 0.3); const c = readable(white, back, kitData);
      words(line1, 50, line2 ? 38 : 45, 37, 88, c, { shadow: true }); words(line2, 50, 67.5, 10, 88, c, { two: true }); solid('tile', main, 40, 78.5, 20, 1, -8, mark(onMain));
    },
    fan() {
      wall(pic.ribs, main, 10, 36, 80, 64); const dark = g.createRadialGradient(0, 0, 0, 0, 0, 60); dark.addColorStop(0, `${deep}d9`); dark.addColorStop(1, `${deep}00`); g.fillStyle = dark; g.fillRect(0, 0, 100, 75.4);
      g.fillStyle = main; g.fillRect(0, 75.4, 100, 24.6);
      solid('card', mix(main, deep, 0.4), 15, 18, 31, 1.5, -15); solid('card', light(0.32), 54, 18, 31, 1.5, 15); solid('card', deep, 33.5, 14, 33, 1.5, 0, mark(readable(white, deep, kitData)), 0.55);
      words(line1, 50, line2 ? 83 : 87.5, 8.4, 88, onMain, { two: !line2 }); words(line2, 50, 93, 6.2, 84, onMain);
    },
    stage() {
      wall(pic.arch, main, 0, 0, 100, 80); const floor = g.createLinearGradient(0, 58, 0, 80); floor.addColorStop(0, `${main}00`); floor.addColorStop(1, main); g.fillStyle = floor; g.fillRect(0, 58, 100, 42);
      if (logo) { const k = Math.min(56 / logo.width, 56 / logo.height); solid('disc', light(0.72), 22, 14, 56, 1); g.drawImage(logo, 50 - logo.width * k * 0.31, 42 - logo.height * k * 0.31, logo.width * k * 0.62, logo.height * k * 0.62); } else solid('prod', light(0.72), 10, 2, 80);
      words(line1, 50, 87.5, 9, 88, readable(deep, main, kitData), { two: true });
    }
  })[state.id]();

  if (badge) { const w = Math.min(46, type(badge, 4) + 7.2); g.fillStyle = chip[0]; g.beginPath(); g.roundRect(95.5 - w, 4.5, w, 8.4, 4.2); g.fill(); words(badge, 95.5 - w / 2, 8.9, 4, w - 6, chip[1]); }
}

export const cardFile = (canvas, name) => new Promise((done, fail) => {
  canvas.toBlob((b) => (b ? done(new File([b], `${name}.${b.type === 'image/webp' ? 'webp' : 'png'}`, { type: b.type })) : fail(new Error('canvas'))), 'image/webp', 0.9);
});
