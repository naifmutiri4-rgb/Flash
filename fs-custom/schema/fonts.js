/** The only fonts a store can use: self-hosted in fs-assets/custom/fonts.
 *  `files` names one variable file per alphabet (every weight in it); without it a family has `<id>-<alphabet>-400|700`.
 *  Geist and Instrument Sans are Latin only: their Arabic is Alyamama, inside the same choice. `serif` takes the reader's own device serif for Latin.
 *  `licensed`: the Thmanyah families. Their licence keeps the files out of this public repository, so only the names are here: the platform
 *  serves them (weights 400 and 700) to the stores that may use them, and every other store reads the next name in the stack. */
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
  thmanyahsans: { label: { ar: 'ثمانية', en: 'Thmanyah Sans' }, licensed: true, stack: '"thmanyahsans", "IBM Plex Sans Arabic", system-ui, sans-serif' },
  thmanyahseriftext: { label: { ar: 'ثمانية للقراءة', en: 'Thmanyah Serif Text' }, licensed: true, stack: '"thmanyahseriftext", "IBM Plex Sans Arabic", system-ui, sans-serif' },
  thmanyahserifdisplay: { label: { ar: 'ثمانية للعناوين', en: 'Thmanyah Serif Display' }, licensed: true, stack: '"thmanyahserifdisplay", "IBM Plex Sans Arabic", system-ui, sans-serif' },
});
