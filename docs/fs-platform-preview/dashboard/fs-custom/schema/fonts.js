/** The only fonts a store can use: self-hosted in fs-assets/custom/fonts.
 *  `files` names one variable file per alphabet (every weight in it); without it a family has `<id>-<alphabet>-400|700`.
 *  Geist and Instrument Sans are Latin only: their Arabic is Alyamama, inside the same choice. `serif` takes the reader's own device serif for Latin.
 *  `licensed` families (Thmanyah) belong to the platform owner, not to everyone with a store here: only the stores the owner runs get them, any other shows the free font its theme had before.
 *  Their files are not in this repository but in a private folder of the server (fs-storefront/lib/licensed-fonts.js); while they are missing, every store shows the free font.
 *  Their files hold both alphabets, one file per weight (`weights`), and stay as their maker sent them. */
const thmanyah = (family) => ({ 400: `thmanyah/${family}-Regular`, 700: `thmanyah/${family}-Bold` });
export const FONTS = Object.freeze({
  'ibm-plex-sans-arabic': { label: { ar: 'آي بي إم بلكس العربي', en: 'IBM Plex Sans Arabic' }, stack: '"IBM Plex Sans Arabic", system-ui, sans-serif' },
  tajawal: { label: { ar: 'تجوال', en: 'Tajawal' }, stack: '"Tajawal", system-ui, sans-serif' },
  cairo: { label: { ar: 'القاهرة', en: 'Cairo' }, stack: '"Cairo", system-ui, sans-serif' },
  'readex-pro': { label: { ar: 'ريدكس برو', en: 'Readex Pro' }, stack: '"Readex Pro", system-ui, sans-serif' },
  'noto-kufi-arabic': { label: { ar: 'نوتو كوفي', en: 'Noto Kufi Arabic' }, stack: '"Noto Kufi Arabic", system-ui, sans-serif' },
  'el-messiri': { label: { ar: 'المسيري', en: 'El Messiri' }, stack: '"El Messiri", system-ui, sans-serif' },
  alexandria: { label: { ar: 'الإسكندرية', en: 'Alexandria' }, stack: '"Alexandria", system-ui, sans-serif' },
  'baloo-bhaijaan-2': { label: { ar: 'بالو بهيجان', en: 'Baloo Bhaijaan 2' }, stack: '"Baloo Bhaijaan 2", system-ui, sans-serif' },
  alyamama: { label: { ar: 'اليمامة', en: 'Alyamama' }, stack: '"Alyamama", system-ui, sans-serif', files: { arabic: 'alyamama-arabic-wght-normal', latin: 'alyamama-latin-wght-normal' } },
  geist: { label: { ar: 'جيست مع اليمامة', en: 'Geist with Alyamama' }, stack: '"Geist", "Alyamama", system-ui, sans-serif', files: { arabic: 'alyamama-arabic-wght-normal', latin: 'geist-latin-wght-normal' } },
  'instrument-sans': { label: { ar: 'إنسترومنت سانس مع اليمامة', en: 'Instrument Sans with Alyamama' }, stack: '"Instrument Sans", "Alyamama", system-ui, sans-serif', files: { arabic: 'alyamama-arabic-wght-normal', latin: 'instrument-sans-latin-wght-normal' } },
  serif: { label: { ar: 'خط بذيول مع اليمامة', en: 'Serif with Alyamama' }, stack: 'ui-serif, "New York", Georgia, "Alyamama", serif', files: { arabic: 'alyamama-arabic-wght-normal' } },
  thmanyahsans: { label: { ar: 'ثمانية', en: 'Thmanyah Sans' }, licensed: true, weights: thmanyah('thmanyahsans'), stack: '"thmanyahsans", "IBM Plex Sans Arabic", system-ui, sans-serif' },
  thmanyahseriftext: { label: { ar: 'ثمانية للقراءة', en: 'Thmanyah Serif Text' }, licensed: true, weights: thmanyah('thmanyahseriftext'), stack: '"thmanyahseriftext", "IBM Plex Sans Arabic", system-ui, sans-serif' },
  thmanyahserifdisplay: { label: { ar: 'ثمانية للعناوين', en: 'Thmanyah Serif Display' }, licensed: true, weights: thmanyah('thmanyahserifdisplay'), stack: '"thmanyahserifdisplay", "IBM Plex Sans Arabic", system-ui, sans-serif' },
});

/** The free pair (heading, body) that stands in for a licensed family, so the built-in themes stay different from each other in every store. Any other theme gets the base font. */
const FREE = {
  aurora: ['cairo', 'cairo'], cloud: ['instrument-sans', 'geist'], dukhoon: ['el-messiri', 'ibm-plex-sans-arabic'], ink: ['serif', 'geist'], lapis: ['instrument-sans', 'geist'], metal: ['geist', 'geist'], oasis: ['readex-pro', 'tajawal'],
  pulse: ['geist', 'geist'], ramz: ['readex-pro', 'readex-pro'], sofra: ['baloo-bhaijaan-2', 'tajawal'], souq: ['instrument-sans', 'geist'], tayya: ['alexandria', 'alexandria'],
};
const BASE = ['ibm-plex-sans-arabic', 'ibm-plex-sans-arabic'];
const CHOICES = ['font_heading', 'font_body'];
const isReserved = (id) => typeof id === 'string' && Object.hasOwn(FONTS, id) && FONTS[id].licensed === true;
export const usesReservedFont = (settings) => CHOICES.some((k) => isReserved(settings?.[k]));
const freePair = (themeId) => (Object.hasOwn(FREE, themeId ?? '') ? FREE[themeId] : BASE);
/** The settings as this store may show them. */
export function permittedFonts(settings, licensed, themeId) {
  if (licensed === true || !usesReservedFont(settings)) return settings;
  const free = freePair(themeId);
  return { ...settings, ...Object.fromEntries(CHOICES.map((k, i) => [k, free[i]]).filter(([k]) => isReserved(settings[k]))) };
}
/** The same for a theme package: its stylesheets with the free pair in place of a licensed family. */
export function freeFontCss(files, themeId) {
  const pair = freePair(themeId), names = Object.values(FONTS).filter((f) => f.licensed).map((f) => f.stack.split(',')[0]);
  return new Map([...files].map(([name, body]) => {
    const css = name.endsWith('.css') ? body.toString('utf8') : '';
    if (!names.some((n) => css.includes(n))) return [name, body];
    return [name, css.replace(/(--fs-custom-font-(heading|body)\s*:)([^;}]*)/g, (all, key, which, value) => (names.some((n) => value.includes(n)) ? `${key} ${FONTS[pair[which === 'heading' ? 0 : 1]].stack}` : all))];
  }));
}
/** The one font of the dashboard and the platform's public page: which of the two stylesheets draws it, and what is asked for early. `credit` marks the pages that owe its maker a line. */
export function uiFont(lang, licensed = false) {
  const files = licensed ? [FONTS.thmanyahsans.weights[400]] : [lang === 'ar' && FONTS.geist.files.arabic, FONTS.geist.files.latin].filter(Boolean);
  return { credit: licensed, css: `${FSB}fs-admin/styles/font-${licensed ? 'thmanyah' : 'free'}.css`, preload: files.map((f) => `${FSB}fs-assets/custom/fonts/${f}.woff2`) };
}
