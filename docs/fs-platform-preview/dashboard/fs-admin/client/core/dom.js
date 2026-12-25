// Tiny DOM builder. Text always goes through text nodes, so nothing here can inject markup.
const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['svg', 'path', 'g', 'rect', 'circle', 'line', 'text', 'polyline', 'title', 'desc']);
const PROPS = new Set(['value', 'checked', 'disabled', 'selected', 'indeterminate', 'multiple', 'hidden', 'readOnly']);

function append(el, child) {
  if (child == null || child === false || child === true) return;
  if (Array.isArray(child)) { for (const c of child) append(el, c); return; }
  el.append(child && child.nodeType ? child : document.createTextNode(String(child)));
}

export function h(tag, props, ...children) {
  const svg = SVG_TAGS.has(tag);
  const el = svg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  let late = null;
  for (const [key, val] of Object.entries(props || {})) {
    if (val == null || (val === false && !PROPS.has(key))) continue;
    if (key === 'class') el.setAttribute('class', Array.isArray(val) ? val.filter(Boolean).join(' ') : val);
    else if (key === 'on') { for (const [ev, fn] of Object.entries(val)) if (fn) el.addEventListener(ev, fn); }
    else if (key === 'style' || /^on/i.test(key)) throw new Error(`h(): "${key}" is not allowed`);
    else if (!svg && PROPS.has(key)) { if (key === 'value') late = val; else el[key] = val; }
    else el.setAttribute(key, val === true ? '' : String(val));
  }
  append(el, children);
  if (late !== null) el.value = late; // after children, so <select> has its options
  return el;
}

export function replace(el, ...children) { el.replaceChildren(); append(el, children); return el; }

let seq = 0;
export const uid = (p = 'f') => `fs-admin-${p}-${++seq}`;

/** CSSOM only: CSP forbids style attributes. */
export function setVar(el, name, value) { el.style.setProperty(name, value); return el; }

export const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
export function setPath(obj, path, value) {
  const keys = path.split('.');
  if (keys.some((k) => k === '__proto__' || k === 'constructor' || k === 'prototype')) throw new Error('bad path');
  let o = obj;
  for (const k of keys.slice(0, -1)) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }
  o[keys.at(-1)] = value;
  return obj;
}
export const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
export function debounce(fn, ms) {
  let id;
  const run = (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); };
  run.cancel = () => clearTimeout(id);
  return run;
}
