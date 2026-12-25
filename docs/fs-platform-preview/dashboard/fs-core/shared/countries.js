// ISO 3166-1 alpha-2 -> dialling code. Names come from Intl.DisplayNames, so no names are stored here.
export const DIAL = {
  SA: '966', AE: '971', KW: '965', QA: '974', BH: '973', OM: '968', YE: '967', JO: '962', IQ: '964', EG: '20', LB: '961', SY: '963',
  PS: '970', SD: '249', LY: '218', TN: '216', DZ: '213', MA: '212', MR: '222', TR: '90', US: '1', CA: '1', GB: '44', DE: '49', FR: '33',
  ES: '34', IT: '39', NL: '31', BE: '32', SE: '46', NO: '47', DK: '45', FI: '358', CH: '41', AT: '43', IE: '353', PT: '351', PL: '48',
  GR: '30', IN: '91', PK: '92', BD: '880', ID: '62', MY: '60', SG: '65', PH: '63', TH: '66', VN: '84', JP: '81', KR: '82', CN: '86',
  AU: '61', NZ: '64', ZA: '27', NG: '234', KE: '254', BR: '55', MX: '52', AR: '54',
};
export const COUNTRIES = Object.keys(DIAL);

const names = new Map();
export function countryName(code, locale = 'en') {
  if (!names.has(locale)) names.set(locale, new Intl.DisplayNames([locale], { type: 'region' }));
  try { return names.get(locale).of(code) ?? code; } catch { return code; }
}

const latinDigits = (text) => String(text ?? '')
  .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
  .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

export const normalizeDigits = (text) => latinDigits(text).replace(/\D/g, '');

/** National or international input -> E.164, or null when it cannot be a phone number. */
export function toE164(input, country = 'SA') {
  const text = latinDigits(input).trim();
  let digits = text.replace(/\D/g, '');
  const dial = DIAL[country] ?? '';
  if (text.startsWith('+')) { /* already international */ }
  else if (digits.startsWith('00')) digits = digits.slice(2);
  else if (dial && digits.startsWith(dial) && digits.length >= dial.length + 8) { /* typed with the country code */ }
  else digits = dial + digits.replace(/^0+/, '');
  return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
}

/** Split an E.164 number into { country, national } for the login form. */
export function splitPhone(phone, fallback = 'SA') {
  const digits = normalizeDigits(phone);
  if (!String(phone ?? '').startsWith('+')) return { country: fallback, national: digits };
  const order = [fallback, ...COUNTRIES].filter((c) => DIAL[c]).sort((a, b) => DIAL[b].length - DIAL[a].length);
  const country = order.find((c) => digits.startsWith(DIAL[c])) ?? fallback;
  return { country, national: digits.slice((DIAL[country] ?? '').length) };
}
