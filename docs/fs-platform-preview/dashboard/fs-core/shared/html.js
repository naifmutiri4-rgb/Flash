// Isomorphic, auto-escaping HTML templates. No DOM access.
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"'`]/g, (c) => ESCAPES[c]);
}

export class SafeHtml {
  #value;
  constructor(value) { this.#value = String(value); }
  toString() { return this.#value; }
}

/** Mark a string as trusted HTML. Only for sanitised server content or constants. */
export function raw(trusted) {
  return trusted instanceof SafeHtml ? trusted : new SafeHtml(trusted ?? '');
}

function render(value) {
  if (value === null || value === undefined || value === false || value === true) return '';
  if (value instanceof SafeHtml) return value.toString();
  if (Array.isArray(value)) return value.map(render).join('');
  return escapeHtml(value);
}

export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i += 1) out += render(values[i]) + strings[i + 1];
  return new SafeHtml(out);
}

/** http, https, mailto, tel or same-site relative URLs only; everything else becomes '#'. */
export function safeUrl(url) {
  // Browsers drop control characters and leading spaces before parsing the scheme, so remove them first.
  const value = String(url ?? '').replace(/[\u0000-\u0020\u007f-\u009f\u2028\u2029]/g, (c) => (c === ' ' ? ' ' : '')).trim();
  if (!value) return '#';
  if (value.includes('\\') || value.startsWith('//')) return '#';
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(value);
  if (scheme) return /^(https?|mailto|tel)$/i.test(scheme[1]) ? value : '#';
  // A colon before any / ? # would be read as a scheme.
  return /^[^/?#]*:/.test(value) ? '#' : value;
}

/** Same-origin path or the fallback. For redirects taken from user input. */
export function localPath(path, fallback = '/') {
  const value = safeUrl(path);
  return value.startsWith('/') ? value : fallback;
}

/** Attribute object to markup. null/undefined/false are dropped; true is a bare attribute. */
export function attrs(map) {
  let out = '';
  for (const [name, value] of Object.entries(map)) {
    if (value === null || value === undefined || value === false) continue;
    if (!/^[a-z][a-z0-9:-]*$/i.test(name) || /^on/i.test(name) || /^(style|srcdoc)$/i.test(name)) {
      throw new TypeError(`Attribute not allowed: ${name}`);
    }
    out += value === true ? ` ${name}` : ` ${name}="${escapeHtml(value)}"`;
  }
  return new SafeHtml(out);
}

export function cx(...names) {
  return names.flat().filter(Boolean).join(' ');
}

/** Inert JSON data block; safe against `</script>` and `<!--`. */
export function jsonScript(id, data) {
  const json = JSON.stringify(data)
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return new SafeHtml(`<script type="application/json" id="${escapeHtml(id)}">${json}</script>`);
}
