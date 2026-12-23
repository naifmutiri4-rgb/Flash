/** Ready colour sets a merchant can start from (light values of the design library's 12 palettes, and Pulse, the default theme's own). Plain data: a palette only fills the theme's own
 *  colour settings, so the usual validation, contrast check and saving apply, and every colour can still be changed afterwards.
 *  `success` and `warning` are one shade deeper than the library's: they must reach 4.5:1 on their own light tint. */
const STATUS = { color_success: '#177246', color_warning: '#8c5309', color_danger: '#c2362b' };
const palette = (ar, en, page, text, quiet, line, brand, soft, light) => Object.freeze({
  label: { ar, en },
  settings: Object.freeze({
    color_primary: brand, color_on_primary: '#ffffff', color_secondary: soft, color_on_secondary: brand, color_background: page, color_surface: '#ffffff',
    color_text: text, color_muted: quiet, color_border: line, color_light: light, ...STATUS,
  }),
});

export const PALETTES = Object.freeze({
  pulse: palette('نبض', 'Pulse', '#fafafb', '#0b0b12', '#585a68', '#e6e6ec', '#5b2ee8', '#eee8fd', '#84cc16'),
  mono: palette('حبر', 'Ink', '#fafafa', '#0a0a0a', '#5c5c5c', '#e3e3e3', '#0a0a0a', '#efefef', '#7a7a7a'),
  lapis: palette('لازورد', 'Lapis', '#f3f3fa', '#0e1025', '#50536e', '#d7d8e7', '#2b3fe0', '#e8eafc', '#7c4dff'),
  dusk: palette('غروب', 'Dusk', '#f8f4f3', '#1d1010', '#625355', '#e2d9d9', '#c2410c', '#faf0ec', '#db2777'),
  oasis: palette('واحة', 'Oasis', '#f2f5f6', '#0b1619', '#4d5a61', '#d5dcdf', '#0f766e', '#e5f0ef', '#65a30d'),
  rose: palette('ورد الطائف', 'Taif Rose', '#f8f2f5', '#1d0c18', '#624f5f', '#e1d6de', '#be185d', '#f8e6ed', '#f97362'),
  plum: palette('برقوق', 'Plum', '#f5f3fa', '#150e24', '#58506e', '#dcd7e7', '#6d28d9', '#efe7fb', '#c026d3'),
  saffron: palette('زعفران', 'Saffron', '#f7f5f2', '#1a140f', '#5e5754', '#dfdbd8', '#8e5606', '#f3ece4', '#ea580c'),
  glacier: palette('جليد', 'Glacier', '#f1f5f8', '#0a141f', '#4b5867', '#d4dbe3', '#0369a1', '#e3eff5', '#0891b2'),
  ember: palette('جمر', 'Ember', '#f9f3f4', '#200e12', '#655058', '#e3d7da', '#c22121', '#f8e7e7', '#ea580c'),
  lavender: palette('خزامى', 'Lavender', '#f6f3fb', '#161026', '#5a5370', '#ddd8e8', '#7c3aed', '#f1e9fd', '#3b82f6'),
  sea: palette('رمل وبحر', 'Sand and Sea', '#f2f5f7', '#0b161d', '#4c5a65', '#d5dce2', '#0e7490', '#e4f0f3', '#c2853a'),
  midnight: palette('منتصف الليل', 'Midnight', '#f4f4fa', '#121125', '#54546f', '#dad9e8', '#4f46e5', '#ecebfc', '#0891b2'),
});

/** The settings with this palette's colours. Colours the theme has no field for are left out; everything else is kept. */
export function applyPalette(schema, settings, id) {
  if (!Object.hasOwn(PALETTES, id)) return settings;
  const known = new Set((schema.groups ?? []).flatMap((g) => g.fields ?? []).filter((f) => f.type === 'color').map((f) => f.id));
  return { ...settings, ...Object.fromEntries(Object.entries(PALETTES[id].settings).filter(([k]) => known.has(k))) };
}

/** The palette these settings show now, or null once a colour was changed by hand. */
export function activePalette(schema, settings) {
  const same = (id) => Object.entries(applyPalette(schema, {}, id)).every(([k, v]) => String(settings[k]).toLowerCase() === v);
  return Object.keys(PALETTES).find(same) ?? null;
}
