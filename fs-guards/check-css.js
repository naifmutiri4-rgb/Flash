// Theme CSS policy on the PostCSS tree and on parsed values. See README.md for the codes.
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';
import { readFileSync } from 'node:fs';
import { lexCss } from './css-lex.js';
import { checkSelector } from './css-selector.js';
import { concealsPurchase, isPurchase } from './purchase.js';

const BUDGETS = JSON.parse(readFileSync(new URL('./budgets.json', import.meta.url), 'utf8'));
const L = BUDGETS.css;
const s = (t) => new Set(t.trim().split(/\s+/));

const CONDITIONAL = s('media supports container');
const FONT_FACE = s(`font-family src font-weight font-style font-display font-stretch unicode-range size-adjust
  ascent-override descent-override line-gap-override`);
const FUNCTIONS = s(`var calc min max clamp round mod rem abs sign rgb rgba hsl hsla hwb lab lch oklab oklch color color-mix
  light-dark linear-gradient radial-gradient conic-gradient repeating-linear-gradient repeating-radial-gradient
  repeating-conic-gradient url format translate translatex translatey translatez translate3d rotate rotatex rotatey rotatez
  rotate3d scale scalex scaley skew skewx skewy perspective cubic-bezier steps linear blur brightness contrast drop-shadow
  grayscale hue-rotate invert opacity saturate sepia circle ellipse inset polygon repeat minmax fit-content counter counters
  attr env view scroll`);
const MATH = new Set(['', ...s('calc min max clamp env round mod rem abs sign')]);
const BANNED_PROPS = new Map(Object.entries({
  behavior: 'legacy script binding', '-moz-binding': 'legacy script binding', zoom: 'not needed', all: 'resets platform styles',
  direction: 'direction comes from the dir attribute', overlay: 'top layer', 'position-anchor': 'anchors outside the theme',
  'anchor-name': 'anchors outside the theme', 'position-area': 'anchors outside the theme', 'inset-area': 'anchors outside the theme',
  'view-transition-name': 'names are page-wide', 'view-transition-class': 'names are page-wide', 'app-region': 'window control', interactivity: 'can disable controls', '-webkit-user-modify': 'makes text editable',
  '-webkit-app-region': 'window control', '-webkit-text-security': 'hides text', offset: 'moves elements along a path',
  'offset-path': 'moves elements along a path', 'offset-distance': 'moves elements along a path', 'offset-position': 'moves elements along a path',
}));
const PHYSICAL = /^(?:(?:margin|padding|border|scroll-margin|scroll-padding)-(?:left|right)(?:-(?:width|style|color))?|left|right|border-(?:top|bottom)-(?:left|right)-radius)$/;
const OFFSET = /^(?:top|bottom|inset(?:-(?:block|inline)(?:-(?:start|end))?)?)$/;
const MARGIN = /^margin(?:-|$)/;
const SIZE = /^(?:(?:min|max)-)?(?:width|height|inline-size|block-size)$/;
const CSS_WIDE = s('inherit initial unset revert revert-layer');
const ANIM_KEYWORDS = s(`none auto normal reverse alternate alternate-reverse infinite running paused forwards backwards both
  linear ease ease-in ease-out ease-in-out step-start step-end replace add accumulate`);

const PX = { px: 1, rem: 16, em: 16, ch: 10, ex: 10, lh: 24, rlh: 24, cm: 38, mm: 3.8, q: 1, in: 96, pt: 1.4, pc: 16, cap: 14, ic: 16 };
const NOT_LENGTH = s('deg rad grad turn s ms hz khz dpi dpcm dppx x fr');
// Largest [px, viewport %] a property may add to the size or the place of an element.
const CAPS = [
  [/^(?:padding|margin|gap|row-gap|column-gap|scroll-margin|scroll-padding)(?:-|$)/, L.spacingPx, 50],
  [/^font-size$/, 240, 40], [/^font$/, 240, 40], [/^line-height$/, 320, 40], [/^(?:letter|word)-spacing$/, 40, 5], [/^text-indent$/, 100, 0],
  [/^vertical-align$/, 64, 0], [/^text-(?:decoration|underline)/, 32, 0], [/^column-rule/, 32, 0], [/^(?:border-image|mask-border|-webkit-mask-box-image)/, 64, 0],
  [/^(?:transform|perspective)-origin$/, 1000, 100],
];
const UNCAPPED = /^(?:background|mask|-webkit-mask|clip|border(?:-[a-z]+)*-radius|max-|animation|transition|shape-|flex|grid|aspect-ratio|transform$|translate$|scale$|rotate$|filter$|will-change)/;
const VIEWPORT = /^[sld]?v(?:w|h|i|b|min|max)$|^cq(?:w|h|i|b|min|max)$/;
const unquote = (v) => v.replace(/\\([0-9a-f]{1,6})\s?|\\(.)/gi, (_, h, ch) => (h ? String.fromCodePoint(Math.min(parseInt(h, 16) || 0xfffd, 0x10ffff)) : ch));
const splitComma = (nodes) => nodes.reduce((a, n) => { if (n.type === 'div' && n.value === ',') a.push([]); else a.at(-1).push(n); return a; }, [[]]);

/**
 * @param {{file:string,text:string}[]} sheets every stylesheet of one theme (names are checked across all of them)
 * @param {{themeId:string, assets:Set<string>, fail:Function, warn:Function}} ctx fail(code, message, file, line)
 */
export function checkCss(sheets, { themeId, assets, fail, warn }) {
  const roots = [];
  for (const { file, text } of sheets) {
    const lex = lexCss(text);
    lex.forEach((e) => fail(e.code, e.message, file, e.line));
    try { roots.push({ file, root: postcss.parse(text, { from: file, map: false }) }); } catch (e) {
      fail('CSS_PARSE', e.reason ?? e.message, file, e.line);
    }
  }

  // Pass 1: names shared by the whole package.
  const vars = new Map(), keyframes = new Set(), families = new Set(), ownName = `${themeId}-`;
  for (const { root } of roots) {
    root.walkDecls((d) => {
      if (d.prop.startsWith('--')) vars.set(d.prop, [...(vars.get(d.prop) ?? []), d.value]);
      if (d.prop.toLowerCase() === 'font-family' && d.parent.type === 'atrule' && d.parent.name.toLowerCase() === 'font-face') {
        for (const n of valueParser(d.value).nodes) if (n.type === 'string') families.add(unquote(n.value).toLowerCase());
      }
    });
    root.walkAtRules((a) => { if (a.name.toLowerCase() === 'keyframes') keyframes.add(a.params.trim()); });
  }

  /** Upper bound of |value| per unit class, following var() inside the package. */
  const bound = (nodes, depth = 0) => {
    const r = { px: 0, pct: 0, view: 0, factor: 1, neg: false };
    if (depth > 8) return { px: Infinity, pct: Infinity, view: Infinity, factor: Infinity, neg: true };
    const inMath = nodes.math === true;
    let op = null;
    const add = (o) => { r.px += o.px; r.pct += o.pct; r.view += o.view; r.factor *= o.factor; r.neg ||= o.neg; };
    for (const n of nodes) {
      if (n.type === 'word' || (n.type === 'div' && n.value === '/')) {
        if (n.type === 'div' || /^[*/+-]$/.test(n.value)) { op = n.value; if (op === '-') r.neg = true; continue; }
        const u = valueParser.unit(n.value);
        if (u) {
          const v = Math.abs(Number(u.number)), unit = u.unit.toLowerCase();
          if (u.number.startsWith('-')) r.neg = true;
          if (unit === '') { if (inMath) r.factor *= op === '/' ? Math.max(1, 1 / v) : Math.max(1, v); }
          else if (unit === '%') r.pct += v;
          else if (VIEWPORT.test(unit)) r.view += v;
          else if (Object.hasOwn(PX, unit)) r.px += v * PX[unit];
          else if (!NOT_LENGTH.has(unit)) r.px += v * 24; // a length unit this list does not know yet
        } else if (/^[+-]?(?:infinity|nan)$/i.test(n.value)) { r.factor = Infinity; if (inMath) { r.px = Infinity; r.neg = true; } }
        op = null;
      } else if (n.type === 'function') {
        const name = n.value.toLowerCase();
        if (name === 'var') {
          const [ref, ...fallback] = splitComma(n.nodes);
          const key = ref.find((x) => x.type === 'word')?.value;
          const defs = vars.get(key) ?? [];
          const worst = { px: 0, pct: 0, view: 0, factor: 1, neg: false };
          for (const nodesOf of [...defs.map((v) => valueParser(v).nodes), ...fallback]) {
            const list = [...nodesOf]; list.math = inMath;
            const o = bound(list, depth + 1);
            for (const k of ['px', 'pct', 'view', 'factor']) worst[k] = Math.max(worst[k], o[k]);
            worst.neg ||= o.neg;
          }
          // `x / var(--tiny)` cannot be bounded by a maximum.
          if (op === '/') worst.factor = Infinity;
          add(worst);
        } else if (MATH.has(name)) { // colours, gradients and url() have no length of their own
          const list = [...n.nodes]; list.math = true;
          const o = bound(list, depth + 1);
          if (op === '/') o.factor = Infinity;
          add(o);
        }
        op = null;
      }
    }
    return r;
  };
  const scaled = (nodes) => { const b = bound(nodes); const f = (x) => (x === 0 ? 0 : x * b.factor); return { px: f(b.px), pct: f(b.pct), view: f(b.view), neg: b.neg, factor: b.factor }; };
  const functions = (nodes, out = []) => { for (const n of nodes) if (n.type === 'function') { out.push(n); functions(n.nodes, out); } return out; };
  const varsIn = (nodes) => functions(nodes).filter((f) => f.value.toLowerCase() === 'var').map((f) => f.nodes.find((x) => x.type === 'word')?.value ?? '');
  /** Values a keyword property can take once var() is followed; null when that is not known. */
  const literal = (value) => {
    const p = valueParser(value);
    return functions(p.nodes).length ? null : p.toString().trim().toLowerCase();
  };

  /** The value itself, or every value a lone var() can stand for. */
  const variants = (value, depth = 0) => {
    const nodes = valueParser(value.trim()).nodes;
    if (depth > 8 || nodes.length !== 1 || nodes[0].type !== 'function' || nodes[0].value.toLowerCase() !== 'var') return [value.trim()];
    const [ref, ...fallback] = splitComma(nodes[0].nodes);
    const defs = [...(vars.get(ref.find((x) => x.type === 'word')?.value) ?? [])];
    if (fallback.length) defs.push(valueParser.stringify(fallback.flat()));
    return defs.flatMap((v) => variants(v, depth + 1));
  };

  const checkUrls = (nodes, err, isFont) => {
    for (const f of functions(nodes)) {
      if (f.value.toLowerCase() !== 'url') continue;
      const arg = f.nodes.length === 1 && (f.nodes[0].type === 'string' || f.nodes[0].type === 'word') ? f.nodes[0].value : null;
      const path = arg?.replace(/^\.\//, '');
      if (arg === null || !/^assets\/[A-Za-z0-9._/-]+$/.test(path) || path.split('/').some((p) => p === '..' || p === '.' || p === '')) {
        err('URL_FORBIDDEN', `url(${String(arg).slice(0, 80)}): only files under assets/ of the package`);
      } else if (!assets.has(path)) err('URL_MISSING', `${path} is not listed in the manifest`);
      else if (isFont !== path.endsWith('.woff2')) err('URL_FORBIDDEN', `${path}: wrong kind of file here`);
    }
  };

  const contexts = new Map(); // conditions + root selector -> Map(token -> value), for contrast

  const checkDecl = (d, file, where) => {
    const line = d.source?.start?.line;
    const err = (code, m) => fail(code, m, file, line);
    const prop = d.prop.toLowerCase();
    const custom = d.prop.startsWith('--');
    if (d.important) err('IMPORTANT', `${d.prop}: !important is not allowed`);
    // A comment after the value is harmless; inside it, PostCSS and browsers read different tokens.
    const raw = d.raws.value?.raw;
    if (raw !== undefined && !(raw.startsWith(d.value) && valueParser(raw.slice(d.value.length)).nodes.every((n) => n.type === 'comment' || n.type === 'space'))) err('COMMENT_IN_TOKEN', `${d.prop}: comment inside a value`);
    if (/[^\s:]/.test(d.raws.between ?? ':') || /\S/.test(d.raws.before ?? '')) err('CSS_PARSE', `${d.prop}: unexpected text around the declaration`);
    if (!/^(?:--)?-?[a-zA-Z][a-zA-Z0-9-]*$/.test(d.prop)) return err('CSS_PARSE', `invalid property ${JSON.stringify(d.prop)}`);
    // PostCSS keeps the trailing space of custom properties.
    const nodes = valueParser(d.value.trim()).nodes;
    if (!d.value.trim()) return err('CSS_PARSE', `${d.prop}: empty value`);
    if (nodes.some((n) => n.type === 'word' && /[{};]/.test(n.value)) || /[{}]/.test(d.value.replace(/(["'])(?:\\.|(?!\1).)*\1/g, ''))) return err('CSS_PARSE', `${d.prop}: braces in a value`);

    for (const f of functions(nodes)) {
      const name = f.value.toLowerCase();
      if (name === '' ) continue;
      if (!FUNCTIONS.has(name)) err('FUNCTION_FORBIDDEN', `${d.prop}: ${f.value}() is not allowed`);
      if (name === 'var') {
        const ref = f.nodes[0]?.type === 'word' ? f.nodes[0].value : '';
        if (!/^--[a-zA-Z0-9_-]+$/.test(ref)) err('CSS_PARSE', `${d.prop}: invalid var()`);
        else if (/^--fs-/i.test(ref) && !ref.startsWith('--fs-custom-') && !ref.startsWith('--fs-core-')) err('VAR_FORBIDDEN', `${d.prop}: ${ref} is not a public token`);
      }
      if (name === 'attr' && !(f.nodes.length === 1 && /^data-[a-z0-9-]+$/.test(f.nodes[0].value))) err('FUNCTION_FORBIDDEN', `${d.prop}: attr() may only read one data-* attribute`);
    }
    checkUrls(nodes, err, where === 'font-face' && prop === 'src');

    if (custom) {
      if (prop.startsWith('--fs-core')) return err('CORE_TOKEN', `${d.prop} is locked`);
      if (!d.prop.startsWith('--fs-custom-') && !d.prop.startsWith(`--${ownName}`)) return err('TOKEN_NAME', `${d.prop}: use --fs-custom-* or --${ownName}*`);
      if (where === 'font-face') return err('FONT_FACE', `${d.prop} in @font-face`);
      if (d.prop.startsWith('--fs-custom-')) checkToken(d, nodes, err);
      return undefined;
    }
    if (where === 'font-face') {
      if (!FONT_FACE.has(prop)) err('FONT_FACE', `${prop} is not allowed in @font-face`);
      if (prop === 'font-family') {
        const ok = nodes.length === 1 && nodes[0].type === 'string' && /^[a-z0-9 -]+$/i.test(nodes[0].value) && nodes[0].value.toLowerCase().startsWith(ownName);
        if (!ok) err('FONT_NAME', `the family must be a string that starts with "${ownName}"`);
      }
      if (prop === 'src' && !splitComma(nodes).every((g) => g.some((n) => n.type === 'function' && n.value.toLowerCase() === 'url'))) err('FONT_FACE', 'src may only use url() of the package');
      return undefined;
    }

    if (BANNED_PROPS.has(prop)) err('PROPERTY_FORBIDDEN', `${prop}: ${BANNED_PROPS.get(prop)}`);
    if (PHYSICAL.test(prop)) err('PHYSICAL_PROPERTY', `${prop}: use the logical property so the theme works in rtl and ltr`);
    const lit = literal(d.value);
    if (/^(?:text-align|float|clear)$/.test(prop) && /^(?:left|right)$/.test(lit ?? '')) err('PHYSICAL_PROPERTY', `${prop}: ${lit}: use start/end`);
    if (/^(?:margin|padding|inset)$/.test(prop)) {
      const parts = nodes.filter((n) => n.type !== 'space');
      if (parts.length === 4 && valueParser.stringify(parts[1]) !== valueParser.stringify(parts[3])) err('PHYSICAL_PROPERTY', `${prop}: different left and right sides; use ${prop}-inline`);
    }
    if (prop === 'position' && !['static', 'relative', 'absolute'].includes(lit) && !CSS_WIDE.has(lit)) err('POSITION_FORBIDDEN', `position: ${d.value}`);
    if (prop === 'z-index' && !(lit === 'auto' || CSS_WIDE.has(lit) || (/^[+-]?\d+$/.test(lit ?? '') && Number(lit) <= L.zIndexMax && Number(lit) >= L.zIndexMin))) err('Z_INDEX', `z-index: ${d.value} (allowed ${L.zIndexMin} to ${L.zIndexMax})`);
    if (prop === 'unicode-bidi' && !['normal', 'isolate', 'plaintext', 'embed'].includes(lit) && !CSS_WIDE.has(lit)) err('PROPERTY_FORBIDDEN', 'unicode-bidi can reverse prices');
    if (prop === 'cursor' && (lit === null || lit.includes('none'))) err('PROPERTY_FORBIDDEN', 'cursor images and cursor: none are not allowed');

    const b = scaled(nodes);
    if (OFFSET.test(prop) && (b.px > L.offsetPx || b.pct > L.offsetPercent || b.view > 0)) err('OVERLAY', `${prop}: ${d.value} moves the element too far out of its block`);
    const cap = CAPS.find(([re]) => re.test(prop));
    if (cap && (b.px > cap[1] || b.view > cap[2])) err('OVERLAY', `${prop}: ${d.value} is out of range (${cap[1]}px, ${cap[2]}vw)`);
    else if (!cap && !UNCAPPED.test(prop) && !SIZE.test(prop) && !OFFSET.test(prop) && (b.px > L.sizePx || b.view > 100)) err('OVERLAY', `${prop}: ${d.value} is out of range`);
    if ((prop === 'line-height' || prop === 'font') && nodes.some((n) => n.type === 'word' && Number(n.value) > (prop === 'font' ? 1000 : 5))) err('OVERLAY', `${prop}: ${d.value} is out of range`);
    if (prop === 'perspective' && b.px > 0 && b.px < L.perspectiveMinPx) err('OVERLAY', `perspective: ${d.value} (at least ${L.perspectiveMinPx}px)`);
    if (MARGIN.test(prop) && b.neg) {
      const inline = prop.startsWith('margin-inline');
      if (b.px > L.marginNegativePx || (b.view > 0 && !inline) || b.view > 100 || b.pct > 100) err('OVERLAY', `${prop}: ${d.value} pulls the element over its neighbours`);
    }
    if (SIZE.test(prop) && !prop.startsWith('max-') && (b.view > L.viewportPercent || b.px > L.sizePx || b.pct > 400)) err('OVERLAY', `${prop}: ${d.value} is larger than the screen`);
    if (prop === 'aspect-ratio' && functions(nodes).length) warn('OVERLAY', 'computed aspect-ratio', file, line);
    if (/^(?:box-shadow|-webkit-box-shadow|text-shadow)$/.test(prop)) for (const layer of splitComma(nodes)) if (scaled(layer).px > L.shadowPx || scaled(layer).view > 0) err('OVERLAY', `${prop}: the shadow covers more than ${L.shadowPx}px`);
    if (/^outline(?:-|$)/.test(prop) && (b.px > L.outlinePx || b.view > 0)) err('OVERLAY', `${prop}: ${d.value} is too large`);
    if (/^border(?:-|$).*(?:width|border|start|end|top|bottom|block|inline)?$/.test(prop) && !/radius|spacing|image/.test(prop) && (b.px > 128 || b.view > 0)) err('OVERLAY', `${prop}: ${d.value} is too large`);
    if (prop === 'translate' && (b.px > L.translatePx || b.pct > L.translatePercent || b.view > 0)) err('OVERLAY', `translate: ${d.value}`);
    if (prop === 'scale' && nodes.some((n) => !withinScale(n))) err('OVERLAY', `scale: ${d.value}`);
    if (/^(?:transform|filter|-webkit-filter|backdrop-filter|-webkit-backdrop-filter)$/.test(prop)) {
      let transforms = nodes;
      if (prop === 'transform' && nodes.some((n) => n.type === 'function' && n.value.toLowerCase() === 'var')) {
        // The variable may hold whole transform functions.
        transforms = [...nodes, ...varsIn(nodes).flatMap((v) => (vars.get(v) ?? []).flatMap((x) => valueParser(x).nodes))];
        if (transforms.some((n) => n.type === 'function' && n.value.toLowerCase() === 'var' && !nodes.includes(n))) err('OVERLAY', 'transform: nested variables are not allowed');
      }
      let moveX = 0, moveY = 0, grow = 1;
      for (const f of functions(transforms)) {
        const name = f.value.toLowerCase(), args = splitComma(f.nodes);
        const far = () => err('OVERLAY', `${prop}: ${valueParser.stringify(f)} is out of range`);
        if (name.startsWith('translate')) {
          const a = args.map(scaled);
          if (a.some((x) => x.view > 0)) far();
          // Percent and px share one budget, so that chained functions add up.
          const part = (x) => (x ? x.px / L.translatePx + x.pct / L.translatePercent : 0);
          if (name === 'translatey') moveY += part(a[0]); else if (name === 'translatez') { if (a[0].px > 200) far(); } else { moveX += part(a[0]); moveY += part(a[1]); if (a[2]?.px > 200) far(); }
        }
        if (name.startsWith('scale')) {
          if (args.some((arg) => arg.some((n) => !withinScale(n)))) far();
          const n = args.flat().filter((x) => x.type === 'word').map((x) => Math.abs(parseFloat(x.value)) / (x.value.endsWith('%') ? 100 : 1));
          grow *= Math.max(1, ...n, ...(args.flat().some((x) => x.type === 'function') ? [L.scale] : []));
        }
        if (name === 'perspective' && !(scaled(f.nodes).px >= L.perspectiveMinPx)) far();
        if (name.startsWith('skew') && !args.flat().every((n) => n.type === 'space' || (n.type === 'word' && (n.value === '0' || (/deg$/i.test(n.value) && Math.abs(parseFloat(n.value)) <= L.skewDeg))))) far();
        if (name === 'drop-shadow' && scaled(f.nodes).px > L.shadowPx) far();
        if (name === 'blur' && scaled(f.nodes).px > L.blurPx) far();
      }
      if (moveX > 1.0001 || moveY > 1.0001) err('OVERLAY', `${prop}: ${d.value} moves the element too far`);
      if (grow > L.scale) err('OVERLAY', `${prop}: ${d.value} makes the element more than ${L.scale} times larger`);
    }
    if (/^animation(?:-name)?$/.test(prop)) for (const n of [...nodes, ...varsIn(nodes).flatMap((v) => [...(vars.get(v) ?? [])].flatMap((x) => variants(x)).flatMap((x) => valueParser(x).nodes))]) {
      if (n.type === 'string') err('KEYFRAMES_NAME', 'animation names must not be quoted');
      if (n.type !== 'word' || ANIM_KEYWORDS.has(n.value.toLowerCase()) || CSS_WIDE.has(n.value.toLowerCase()) || valueParser.unit(n.value)) continue;
      if (/^fs-custom-/.test(n.value)) continue;
      if (!n.value.startsWith(ownName)) err('KEYFRAMES_NAME', `animation "${n.value}" belongs to someone else; use ${ownName}*`);
      else if (!keyframes.has(n.value)) err('KEYFRAMES_NAME', `@keyframes ${n.value} does not exist in this theme`);
    }
    if (prop === 'content') {
      const texts = [];
      const collect = (value, depth) => valueParser(value).walk((n) => {
        if (n.type === 'string') texts.push(unquote(n.value));
        if (n.type === 'function' && n.value.toLowerCase() === 'var' && depth < 8) for (const v of vars.get(n.nodes[0]?.value) ?? []) collect(v, depth + 1);
      });
      collect(d.value, 0);
      if (texts.some((t) => /[\p{L}\p{N}\p{Sc}\p{Co}]/u.test(t) || t.length > 8)) err('CONTENT_TEXT', 'text belongs in the settings, where it can be translated, not in CSS');
    }
    return undefined;
  };
  const withinScale = (n) => {
    if (n.type === 'space' || (n.type === 'div')) return true;
    if (n.type === 'word') { const u = valueParser.unit(n.value); return !u || Math.abs(Number(u.number)) <= (u.unit === '%' ? 100 * L.scale : L.scale); }
    if (n.type === 'function' && n.value.toLowerCase() === 'var') {
      const defs = vars.get(n.nodes[0]?.value) ?? [];
      return defs.every((v) => valueParser(v).nodes.every((x) => x.type !== 'function' && withinScale(x))) && splitComma(n.nodes).slice(1).flat().every((x) => x.type !== 'function' && withinScale(x));
    }
    return false;
  };

  /** Values of the public tokens reach core components, so each kind has a range. */
  function checkToken(d, nodes, err) {
    const name = d.prop.slice('--fs-custom-'.length);
    const bad = (why) => err('TOKEN_VALUE', `${d.prop}: ${why}`);
    if (varsIn(nodes).some((v) => !v.startsWith('--fs-custom-'))) bad('may only reference other --fs-custom-* tokens');
    if (functions(nodes).some((f) => f.value.toLowerCase() === 'url')) bad('url() is not allowed in a shared token');
    for (const layer of splitComma(nodes)) {
      const family = unquote(layer.filter((n) => n.type === 'string' || n.type === 'word').map((n) => n.value).join(' ')).toLowerCase();
      if (families.has(family)) bad('a font shipped by the theme cannot be used for the whole store, because it could change how prices read');
    }
    if (name.startsWith('color-')) {
      const [n] = nodes;
      const isVar = nodes.length === 1 && n.type === 'function' && n.value.toLowerCase() === 'var';
      const hex = n.type === 'word' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(n.value);
      const fn = n.type === 'function' && /^(?:rgb|hsl|hwb|lab|lch|oklab|oklch)$/i.test(n.value) && !n.nodes.some((x) => (x.type === 'div' && x.value === '/')) && n.nodes.filter((x) => x.type === 'word').length === 3;
      if (nodes.length !== 1 || !(hex || isVar || fn)) bad('must be one opaque colour (#rgb, #rrggbb, rgb(), hsl(), oklch()...)');
      if (fn) warn('CONTRAST_UNKNOWN', `${d.prop}: contrast is only checked for hex colours`, d.source.input.from, d.source.start.line);
    } else if (name === 'font-scale') {
      const v = nodes.length === 1 && nodes[0].type === 'word' ? Number(nodes[0].value) : NaN;
      if (!(v >= L.fontScaleMin && v <= L.fontScaleMax)) bad(`must be between ${L.fontScaleMin} and ${L.fontScaleMax}`);
    } else if (/^(?:radius|space|container|shadow)-/.test(name)) {
      for (const layer of splitComma(nodes)) {
        const b = scaled(layer);
        const max = name.startsWith('shadow') ? L.shadowPx : name.startsWith('container') ? L.sizePx : 1000;
        if (b.px > max || b.view > 100 || b.pct > 100 || (b.neg && !name.startsWith('shadow') && !functions(layer).length)) bad(`${d.value} is out of range`);
      }
      if (name === 'container-width') {
        const u = nodes.length === 1 && nodes[0].type === 'word' ? valueParser.unit(nodes[0].value) : null;
        if (u && Number(u.number) * (PX[u.unit] ?? 1) < 320 && u.unit !== '%') bad('is narrower than 320px');
      }
    }
  }

  const hidden = (prop, v) => (prop === 'display' && v === 'none') || (prop === 'visibility' && /^(?:hidden|collapse)$/.test(v))
    || (prop === 'content-visibility' && v === 'hidden')
    || (/^(?:opacity|font-size|scale|max-height|max-width|max-inline-size|max-block-size|width|height|inline-size|block-size)$/.test(prop) && small(prop, v))
    || (/^(?:color|-webkit-text-fill-color)$/.test(prop) && alpha(v) < 0.4)
    || (/^(?:clip|clip-path)$/.test(prop) && !/^(?:none|auto)$/.test(v) && !CSS_WIDE.has(v))
    || (prop === 'text-indent' && scaled(valueParser(v).nodes).px > 100)
    || (prop === 'transform' && functions(valueParser(v).nodes).some((f) => /^scale/i.test(f.value) && f.nodes.some((n) => n.type === 'word' && Math.abs(Number(n.value)) < 0.4)))
    || (/^(?:-webkit-)?filter$/.test(prop) && functions(valueParser(v).nodes).some((f) => (f.value === 'opacity' && small('opacity', valueParser.stringify(f.nodes).trim())) || (f.value === 'blur' && scaled(f.nodes).px > 1)));
  const alpha = (v) => {
    if (v === 'transparent') return 0;
    const hex = /^#(?:[0-9a-f]{3}([0-9a-f])|[0-9a-f]{6}([0-9a-f]{2}))$/.exec(v);
    if (hex) return hex[1] ? parseInt(hex[1], 16) / 15 : parseInt(hex[2], 16) / 255;
    const m = (/^(?:rgba|hsla)\(/.test(v) || v.includes('/')) && /[,/]\s*([\d.]+)(%?)\s*\)$/.exec(v);
    return m ? Number(m[1]) / (m[2] ? 100 : 1) : 1;
  };
  const small = (prop, lit) => {
    const u = lit ? valueParser.unit(lit) : false;
    if (!u) return false;
    const v = Number(u.number);
    if (prop === 'opacity') return v < (u.unit === '%' ? 40 : 0.4);
    if (prop === 'font-size') return v * (PX[u.unit] ?? (u.unit === '%' ? 0.16 : 16)) < 8;
    return v * (PX[u.unit] ?? 1) < 4;
  };

  // Keyframes that hide something: in the first step only (an entrance), or later (it can stay hidden).
  const concealing = new Map();
  for (const { root } of roots) root.walkAtRules(/^keyframes$/i, (a) => a.walkDecls((d) => {
    const prop = d.prop.toLowerCase();
    if (!variants(d.value).some((v) => hidden(prop, v.toLowerCase()) || concealsPurchase(prop, v.toLowerCase(), scaled))) return;
    const entrance = d.parent.type === 'rule' && /^(?:from|0(?:\.0+)?%)$/i.test(d.parent.selector.trim());
    const id = a.params.trim();
    concealing.set(id, entrance && concealing.get(id) !== 'late' ? 'entrance' : 'late');
  }));
  /** Why an animation declaration can leave a protected element hidden. */
  const animationHides = (prop, v) => {
    if (!concealing.size || !prop.startsWith('animation')) return null;
    const words = [];
    valueParser(v).walk((n) => { if (n.type === 'word') words.push(...(n.value.startsWith('--') ? (vars.get(n.value) ?? []).flatMap((x) => variants(x)).flatMap((x) => x.split(/[\s,]+/)) : [n.value])); });
    if (words.some((w) => concealing.get(w) === 'late')) return 'ends or pauses hidden';
    const slow = words.some((w) => { const u = valueParser.unit(w); return u && /^m?s$/i.test(u.unit) && Math.abs(Number(u.number)) * (u.unit.toLowerCase() === 's' ? 1000 : 1) > 2000; });
    const named = prop !== 'animation' || words.some((w) => concealing.has(w));
    if (named && (slow || words.some((w) => /^(?:paused|reverse|alternate|alternate-reverse|infinite)$/i.test(w)))) return 'can stay hidden (over 2s, paused, reversed or repeated)';
    if (prop === 'animation-timeline' && v !== 'auto') return 'can stay hidden (bound to scrolling)';
    return null;
  };

  let selectors = 0, declarations = 0;
  const visit = (node, file, conditions) => {
    const line = node.source?.start?.line;
    const err = (code, m) => fail(code, m, file, line);
    if (node.type === 'comment') return;
    if (node.type === 'decl') { err('CSS_PARSE', `declaration ${node.prop} outside a rule`); return; }
    if (node.type === 'atrule') {
      const name = node.name.toLowerCase();
      if (node.raws.params || /\/\*/.test(node.raws.afterName ?? '') || /\/\*/.test(node.raws.between ?? '')) err('COMMENT_IN_TOKEN', `comment inside @${node.name}`);
      if (CONDITIONAL.has(name)) {
        if (!node.nodes) return err('AT_RULE', `@${name} without a block`);
        if (!node.params.trim()) return err('AT_RULE', `@${name} without a condition`);
        for (const f of functions(valueParser(node.params).nodes)) if (/^(?:url|src|image-set|expression)$/i.test(f.value)) err('URL_FORBIDDEN', `${f.value}() in @${name}`);
        return node.nodes.forEach((c) => visit(c, file, [...conditions, `@${name} ${node.params}`]));
      }
      if (name === 'font-face') {
        if (node.params.trim() || !node.nodes) return err('AT_RULE', 'invalid @font-face');
        const props = node.nodes.filter((n) => n.type === 'decl').map((n) => n.prop.toLowerCase());
        if (props.filter((p) => p === 'font-family').length !== 1 || !props.includes('src')) err('FONT_FACE', '@font-face needs one font-family and a src');
        return node.nodes.forEach((c) => { if (c.type === 'decl') { declarations++; checkDecl(c, file, 'font-face'); } else if (c.type !== 'comment') err('NESTING_FORBIDDEN', 'rule inside @font-face'); });
      }
      if (name === 'keyframes') {
        if (!node.nodes) return err('AT_RULE', '@keyframes without a block');
        const id = node.params.trim();
        if (!id.startsWith(ownName) || !/^[a-z][a-zA-Z0-9-]*$/.test(id)) err('KEYFRAMES_NAME', `@keyframes ${id}: the name must start with ${ownName}`);
        return node.nodes.forEach((step) => {
          if (step.type === 'comment') return;
          if (step.type !== 'rule' || !step.selector.split(',').every((x) => /^(?:from|to|\d+(?:\.\d+)?%)$/i.test(x.trim()))) return err('CSS_PARSE', `invalid step in @keyframes ${id}`);
          step.nodes.forEach((c) => { if (c.type === 'decl') { declarations++; checkDecl(c, file, 'keyframes'); } else if (c.type !== 'comment') err('NESTING_FORBIDDEN', 'rule inside a keyframe'); });
        });
      }
      return err('AT_RULE', `@${node.name} is not allowed`);
    }
    // rule
    if (node.raws.selector || /\/\*/.test(node.raws.between ?? '')) err('COMMENT_IN_TOKEN', 'comment inside a selector');
    if (node.selector.length > BUDGETS.theme.selectorLength * 5) return err('BUDGET', 'selector list is too long');
    const infos = checkSelector(node.selector, themeId, err);
    selectors += infos.length;
    const isRoot = infos.some((x) => x.isRoot);
    const price = infos.some((x) => x.subject.some((c) => /(?:^|[_-])(?:price|prices|total|totals|amount|compare-at|tax)(?:$|[_-])/.test(c)));
    for (const c of node.nodes) {
      if (c.type === 'comment') continue;
      if (c.type !== 'decl') { fail('NESTING_FORBIDDEN', 'nested rules are not allowed; write the full selector', file, c.source?.start?.line); continue; }
      declarations++;
      checkDecl(c, file, 'rule');
      const cerr = (code, m) => fail(code, m, file, c.source?.start?.line);
      const prop = c.prop.toLowerCase(), lit = literal(c.value);
      if (isRoot && !c.prop.startsWith('--')) cerr('ROOT_DECLARATION', `${prop}: the theme root may only hold variables`);
      const values = variants(c.value).map((v) => v.toLowerCase());
      const hides = values.some((v) => hidden(prop, v));
      if (hides && infos.some((x) => x.states)) cerr('STATE_HIDDEN', `${prop}: ${c.value} hides a loading, empty or error state`);
      if (price && !infos.every((x) => x.pseudoElement) && hides) cerr('PRICE_TAMPER', `${prop}: ${c.value} hides a price`);
      const purchase = infos.some((x) => !x.pseudoElement && !(x.whenEmpty && prop === 'display') && x.subject.some(isPurchase));
      if (purchase) {
        const why = hides && !['clip-path', 'transform'].includes(prop) ? 'hides it' : values.map((v) => concealsPurchase(prop, v, scaled) ?? animationHides(prop, v)).find(Boolean);
        if (why) cerr('PURCHASE_HIDDEN', `${prop}: ${c.value} ${why}; this element holds a price, options, delivery, availability or a purchase control`);
      }
      if (price && prop === 'content' && !['none', 'normal', '""', "''"].includes(lit)) cerr('PRICE_TAMPER', 'content next to a price could change how it reads');
      if (price && (prop === 'font-family' || (prop === 'font' && !CSS_WIDE.has(lit)))) cerr('PRICE_TAMPER', 'prices use the store font');
      if (/^outline(?:-style|-width|-color)?$/.test(prop) && !infos.every((x) => x.pseudoElement) && values.some((v) => /(?:^|\s)(?:none|0(?:px)?|transparent|hidden)(?:\s|$)/.test(v))) cerr('FOCUS_OUTLINE', `${prop}: ${c.value} removes the focus ring`);
      if (isRoot && c.prop.startsWith('--fs-custom-color-')) {
        const refinement = node.selector.trim();
        const key = [...conditions, refinement === `[data-fs-theme="${themeId}"]` ? '' : refinement].join('|');
        if (!contexts.has(key)) contexts.set(key, new Map());
        contexts.get(key).set(c.prop.slice(12), { value: c.value.trim().toLowerCase(), file, line: c.source.start.line });
      }
    }
    return undefined;
  };
  for (const { file, root } of roots) root.nodes.forEach((n) => visit(n, file, []));
  if (selectors > BUDGETS.theme.selectors) fail('BUDGET', `more than ${BUDGETS.theme.selectors} selectors`);
  if (declarations > BUDGETS.theme.declarations) fail('BUDGET', `more than ${BUDGETS.theme.declarations} declarations`);

  // Contrast of the shared colours in every condition the theme defines.
  const base = contexts.get('') ?? new Map();
  for (const [key, map] of contexts) {
    const get = (t, depth = 0) => {
      const e = map.get(t) ?? base.get(t);
      const ref = /^var\(\s*--fs-custom-(color-[a-z-]+)\s*\)$/.exec(e?.value ?? '');
      if (ref) return depth < 8 ? get(ref[1], depth + 1) : null;
      return e && /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/.test(e.value) ? e : null;
    };
    for (const [fg, bg] of [['color-text', 'color-background'], ['color-text', 'color-surface'], ['color-on-primary', 'color-primary'], ['color-on-secondary', 'color-secondary'], ['color-muted', 'color-background'], ['color-muted', 'color-surface']]) {
      const f = get(fg), b = get(bg);
      if (!f || !b) continue;
      const r = contrast(f.value, b.value);
      if (r < 4.5) fail('CONTRAST', `${fg} on ${bg} is ${r.toFixed(2)}:1${key ? ` in "${key}"` : ''}; 4.5:1 is required`, f.file, f.line);
    }
  }
}

const luminance = (hex) => {
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
