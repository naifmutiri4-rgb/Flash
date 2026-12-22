// createI18n({ locale, dictionaries, fallback }) -> { t, has, locale, dir }
const RTL = new Set(['ar', 'fa', 'he', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

export function dirOf(locale) {
  return RTL.has(String(locale).toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

const PLURALS = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);
const isPlural = (v) => v && typeof v === 'object' && Object.keys(v).every((k) => PLURALS.has(k));

function flatten(dictionary, prefix, out) {
  for (const [key, value] of Object.entries(dictionary ?? {})) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !isPlural(value)) flatten(value, path, out);
    else out.set(path, value);
  }
  return out;
}

export function createI18n({ locale = 'en', dictionaries = [], fallback = [] } = {}) {
  const entries = new Map();
  for (const dictionary of [].concat(fallback)) flatten(dictionary, '', entries);
  for (const dictionary of [].concat(dictionaries)) flatten(dictionary, '', entries);
  const plural = new Intl.PluralRules(locale);

  function t(key, vars = {}) {
    let value = entries.get(key);
    if (value === undefined) return key;
    if (typeof value === 'object') {
      const count = Number(vars.count ?? 0);
      value = (count === 0 && value.zero) || value[plural.select(count)] || value.other || '';
    }
    return value.replace(/\{(\w+)\}/g, (match, name) => (vars[name] === undefined ? match : String(vars[name])));
  }
  return { t, has: (key) => entries.has(key), locale, dir: dirOf(locale) };
}
