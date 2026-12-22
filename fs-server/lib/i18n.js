/** Pick a localised value: requested locale, then store default, then anything available. */
export const pick = (o, locale, fallback) => {
  if (o === null || o === undefined) return '';
  if (typeof o === 'string') return o;
  return o[locale] || o[fallback] || Object.values(o).find(Boolean) || '';
};
/** Arabic-aware search normalisation, applied to both the stored text and the query. */
export const normalizeSearch = (s) => String(s || '').normalize('NFKC').toLowerCase()
  .replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
