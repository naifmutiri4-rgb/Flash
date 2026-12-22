// E.164 normalisation. Accepts Arabic/Persian digits, separators, 00 prefix and national format for the store country.
import { DIAL } from '../../fs-core/shared/countries.js';
const MOBILE = { 966: /^5\d{8}$/, 971: /^5\d{8}$/, 965: /^[4569]\d{7}$/, 973: /^3\d{7}$/, 974: /^[3567]\d{7}$/, 968: /^[79]\d{7}$/ };
export function normalizePhone(input, country = 'SA') {
  if (typeof input !== 'string' || input.length > 32) return null;
  let s = input.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0)
    .replace(/[\s().\-\u200e\u200f\u202a-\u202e]/g, '');
  const dial = DIAL[country];
  if (s.startsWith('00')) s = `+${s.slice(2)}`;
  if (!s.startsWith('+')) {
    if (!dial) return null;
    if (s.startsWith('0')) s = `+${dial}${s.slice(1)}`;
    else if (s.startsWith(dial) && s.length > 9 && dial !== '1') s = `+${s}`;
    else s = `+${dial}${s}`;
  }
  if (!/^\+[1-9]\d{7,14}$/.test(s)) return null;
  for (const [code, re] of Object.entries(MOBILE)) if (s.startsWith(`+${code}`)) {
    const national = s.slice(code.length + 1).replace(/^0/, '');   // +966 05x is a common typo
    return re.test(national) ? `+${code}${national}` : null;
  }
  return s;
}
