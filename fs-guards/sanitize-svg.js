// Strict SVG allowlist. The file is accepted or rejected as it is; nothing is rewritten.
import { SaxesParser } from 'saxes';
import valueParser from 'postcss-value-parser';
import { readFileSync } from 'node:fs';
import { decodeText } from './sniff.js';

const LIMITS = JSON.parse(readFileSync(new URL('./budgets.json', import.meta.url), 'utf8')).svg;
const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const set = (s) => new Set(s.trim().split(/\s+/));

// No script, style, foreignObject, image, a, animation, feImage, iframe, audio, video, handler...
const ELEMENTS = set(`svg g path rect circle ellipse line polyline polygon text tspan title desc defs symbol use
  linearGradient radialGradient stop clipPath mask pattern marker filter feBlend feColorMatrix feComponentTransfer
  feComposite feDropShadow feFlood feFuncA feFuncB feFuncG feFuncR feGaussianBlur feMerge feMergeNode feMorphology
  feOffset feTile feTurbulence`);
const STYLE_PROPS = set(`fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit
  stroke-dasharray stroke-dashoffset stroke-opacity opacity stop-color stop-opacity color clip-path clip-rule mask
  mask-type filter flood-color flood-opacity color-interpolation color-interpolation-filters paint-order vector-effect
  mix-blend-mode isolation enable-background font-family font-size font-weight font-style letter-spacing text-anchor
  dominant-baseline shape-rendering text-rendering image-rendering display visibility overflow transform
  transform-origin`);
const ATTRS = new Set([...STYLE_PROPS, ...set(`id class style width height viewBox preserveAspectRatio version baseProfile
  x y x1 x2 y1 y2 cx cy r rx ry fx fy fr d points pathLength dx dy rotate textLength lengthAdjust offset
  gradientUnits gradientTransform spreadMethod clipPathUnits maskUnits maskContentUnits patternUnits
  patternContentUnits patternTransform filterUnits primitiveUnits markerWidth markerHeight markerUnits refX refY orient
  marker-start marker-mid marker-end in in2 result mode operator k1 k2 k3 k4 type values tableValues slope intercept
  amplitude exponent stdDeviation radius baseFrequency numOctaves seed stitchTiles edgeMode href role focusable
  aria-hidden aria-label aria-labelledby aria-describedby tabindex lang data-name`)]);
const FUNCTIONS = set(`url rgb rgba hsl hsla matrix translate translatex translatey scale scalex scaley rotate skewx
  skewy blur drop-shadow var calc`);

function checkValue(value, fail, where) {
  if (/[\\]/.test(value)) return fail('SVG_VALUE', `${where}: backslash is not allowed`);
  if (/(?:java|vb|live)script\s*:|data\s*:|expression\s*\(/i.test(value.replace(/[\s\u0000-\u001f]+/g, ''))) fail('SVG_VALUE', `${where}: forbidden scheme`);
  valueParser(value).walk((n) => {
    if (n.type !== 'function') return;
    const name = n.value.toLowerCase();
    if (name === '') return;
    if (!FUNCTIONS.has(name)) return fail('SVG_VALUE', `${where}: function ${name}() is not allowed`);
    if (name === 'url') {
      const ref = n.nodes.length === 1 ? n.nodes[0].value : '';
      if (!/^#[\w.:-]+$/.test(ref)) fail('SVG_EXTERNAL_REF', `${where}: url() may only point to an element of the same file`);
    }
  });
}

/** @param {Buffer} buf @returns {{ok:boolean, errors:{code,message,line?}[], width:number|null, height:number|null}} */
export function checkSvg(buf) {
  const errors = [];
  let line;
  const fail = (code, message) => { if (errors.length < 50) errors.push({ code, message, ...(line ? { line } : {}) }); };
  const done = (width = null, height = null) => ({ ok: errors.length === 0, errors, width, height });
  if (buf.length > LIMITS.bytes) { fail('SVG_TOO_LARGE', `SVG is larger than ${LIMITS.bytes} bytes`); return done(); }
  const text = decodeText(buf);
  if (text === null) { fail('SVG_ENCODING', 'SVG must be UTF-8 text without BOM or control characters'); return done(); }

  const parser = new SaxesParser({ xmlns: true, position: true });
  const stack = [];
  const useIn = new Map(); // id -> true when the element with that id contains a reference
  const refs = [];
  let count = 0, uses = 0, root = null, fatal = false;
  parser.on('error', (e) => { line = parser.line; if (!fatal) fail('SVG_PARSE', e.message); fatal = true; });
  parser.on('doctype', () => { line = parser.line; fail('SVG_DOCTYPE', 'DOCTYPE and entities are not allowed'); });
  parser.on('processinginstruction', (p) => { line = parser.line; fail('SVG_PI', `processing instruction <?${p.target}?> is not allowed`); });
  parser.on('cdata', () => { line = parser.line; fail('SVG_CDATA', 'CDATA is not allowed'); });
  parser.on('xmldecl', (d) => {
    line = parser.line;
    if (d.encoding && !/^utf-?8$/i.test(d.encoding)) fail('SVG_ENCODING', `encoding ${d.encoding} is not allowed`);
  });
  parser.on('opentag', (tag) => {
    line = parser.line;
    if (++count > LIMITS.elements) { if (count === LIMITS.elements + 1) fail('SVG_TOO_COMPLEX', `more than ${LIMITS.elements} elements`); }
    if (tag.prefix || tag.uri !== SVG_NS || !ELEMENTS.has(tag.local)) fail('SVG_ELEMENT', `<${tag.name}> is not allowed`);
    if (!root) {
      root = tag;
      if (tag.local !== 'svg') fail('SVG_ELEMENT', 'root element must be <svg>');
    }
    let id = null;
    for (const a of Object.values(tag.attributes)) {
      const where = `<${tag.name} ${a.name}>`;
      if (a.name === 'xmlns' || a.prefix === 'xmlns') {
        if (a.value !== SVG_NS && a.value !== XLINK_NS) fail('SVG_ATTRIBUTE', `${where}: namespace is not allowed`);
        continue;
      }
      if (a.name === 'xml:space') continue;
      const isHref = a.local === 'href' && (a.uri === '' || a.uri === XLINK_NS);
      if (a.prefix && !isHref) { fail('SVG_ATTRIBUTE', `${where} is not allowed`); continue; }
      if (isHref) {
        if (!/^#[\w.:-]+$/.test(a.value)) fail('SVG_EXTERNAL_REF', `${where}: only #id references are allowed`);
        else { refs.push(a.value.slice(1)); }
        if (tag.local === 'use') uses++;
        for (const p of stack) if (p.id) useIn.set(p.id, true);
        continue;
      }
      if (!ATTRS.has(a.local)) { fail(/^on/i.test(a.local) ? 'SVG_EVENT_HANDLER' : 'SVG_ATTRIBUTE', `${where} is not allowed`); continue; }
      if (a.local === 'id') { id = a.value; continue; }
      if (a.local === 'style') {
        for (const decl of a.value.split(';')) {
          if (!decl.trim()) continue;
          const i = decl.indexOf(':');
          const prop = decl.slice(0, i).trim().toLowerCase();
          if (i < 1 || !STYLE_PROPS.has(prop)) fail('SVG_STYLE', `${where}: property "${prop}" is not allowed`);
          checkValue(decl.slice(i + 1), fail, where);
        }
        continue;
      }
      checkValue(a.value, fail, where);
    }
    stack.push({ id });
  });
  parser.on('closetag', () => stack.pop());
  try { parser.write(text).close(); } catch (e) { if (!fatal) fail('SVG_PARSE', e.message); }
  line = undefined;
  if (!root) { fail('SVG_PARSE', 'no root element'); return done(); }
  if (uses > LIMITS.useElements) fail('SVG_TOO_COMPLEX', `more than ${LIMITS.useElements} <use> elements`);
  // A reference to something that itself contains references grows exponentially.
  if (uses && refs.some((r) => useIn.get(r))) fail('SVG_TOO_COMPLEX', 'nested <use> references are not allowed');

  const num = (a) => { const m = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(root.attributes[a]?.value ?? ''); return m ? Number(m[1]) : null; };
  let width = num('width'), height = num('height');
  const box = (root.attributes.viewBox?.value ?? '').trim().split(/[\s,]+/).map(Number);
  if (box.length === 4 && box.every(Number.isFinite)) {
    // One missing side follows the aspect ratio, like browsers do.
    if (width === null && height === null) { width = box[2]; height = box[3]; }
    else if (width === null) width = box[3] ? (height * box[2]) / box[3] : null;
    else if (height === null) height = box[2] ? (width * box[3]) / box[2] : null;
  }
  if (!(width > 0 && height > 0)) fail('SVG_DIMENSIONS', 'width/height or a valid viewBox is required');
  else if (width > LIMITS.dimension || height > LIMITS.dimension) fail('SVG_DIMENSIONS', `larger than ${LIMITS.dimension}px`);
  return done(width, height);
}
