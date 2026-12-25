/** WCAG 2.x contrast helpers. Pure and isomorphic. */
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** '#abc' / '#AABBCC' => '#aabbcc'; anything else => null. */
export function normalizeHex(value) {
  if (typeof value !== 'string' || !HEX.test(value)) return null;
  const hex = value.slice(1).toLowerCase();
  return `#${hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex}`;
}

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function luminance(color) {
  const hex = normalizeHex(color);
  if (!hex) throw new TypeError('luminance expects a #rgb or #rrggbb colour');
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio, 1 to 21 (not rounded). */
export function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Checks each declared pair. An unparsable colour is reported as ratio 0, never skipped. */
export function checkContrast(schema, values = {}) {
  const fallback = {};
  for (const group of schema.groups ?? []) for (const f of group.fields ?? []) fallback[f.id] = f.default;
  const pick = (id) => normalizeHex(values[id]) ?? normalizeHex(fallback[id]);
  return (schema.contrastPairs ?? []).map(({ fg, bg, min = 4.5 }) => {
    const a = pick(fg);
    const b = pick(bg);
    const exact = a && b ? ratio(a, b) : 0;
    // Floor, so that 4.499 is never displayed as a passing 4.5.
    return { fg, bg, ratio: Math.floor(exact * 100) / 100, min, ok: exact >= min };
  });
}

/** Best readable text colour for a background. Mid greys need pure black to reach 4.5. */
export function readableOn(background, { dark = '#111111', light = '#ffffff' } = {}) {
  const best = ratio(dark, background) >= ratio(light, background) ? dark : light;
  return ratio(best, background) >= 4.5 ? best : '#000000';
}

/** Nearest colour to `fg` (moved toward black or white) that reaches `min` on `bg`; null if impossible. */
export function suggestColor(fg, bg, min = 4.5) {
  const from = normalizeHex(fg);
  const base = normalizeHex(bg);
  if (!from || !base) return null;
  if (ratio(from, base) >= min) return from;
  const start = channels(from);
  for (let step = 1; step <= 100; step += 1) {
    for (const target of [0, 255]) {
      const hex = `#${start.map((c) => Math.round(c + ((target - c) * step) / 100).toString(16).padStart(2, '0')).join('')}`;
      if (ratio(hex, base) >= min) return hex;
    }
  }
  return null;
}
