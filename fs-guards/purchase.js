// Elements that hold a price, options, delivery, availability or a purchase control, and everything around them.
// Inside these blocks each element is protected unless it is listed as decoration.
import valueParser from 'postcss-value-parser';

const list = (t) => new Set(t.trim().split(/\s+/));
const BLOCKS = list(`fs-product-card fs-product-layout fs-product-options fs-plan-card fs-plan-comparison fs-button-style fs-wishlist fs-search
  fs-section fs-landing fs-carousel fs-custom-section fs-card fs-shadow fs-border fs-hover fs-animation fs-transition fs-background fs-gradient`);
const DECORATION = list(`fs-product-card__media fs-product-card__badges fs-product-card__type
  fs-product-layout__media fs-product-layout__type fs-product-layout__rating fs-product-options__swatch
  fs-landing__media fs-landing__text fs-landing__note fs-landing__points fs-custom-section__media fs-card__text
  fs-carousel__controls fs-carousel__button fs-search__icon fs-section__facts fs-section__fact-link`);

const base = (cls) => cls.replace(/(?<=[a-z0-9])--.*$/, '');
/** An element is protected as soon as one of its possible classes is. */
export const isPurchase = (cls) => { const b = base(cls); return BLOCKS.has(b.split('__', 1)[0]) && !DECORATION.has(b); };

const PX = { '': 1, px: 1, rem: 16, em: 16, ch: 8, lh: 24, '%': 4, vw: 4, vh: 7, svh: 7, dvh: 7, lvh: 7, vi: 4, vb: 7, cqw: 4, cqi: 4, cm: 38, mm: 3.8, in: 96, pt: 1.33, pc: 16 };
/** Rough value of one length or number on a 400px wide parent; null when it cannot be known here. */
function evaluate(nodes, unit = PX) {
  const items = nodes.filter((n) => n.type !== 'space' && n.type !== 'comment');
  const one = (n) => {
    if (n.type === 'word') { const u = valueParser.unit(n.value); return u && Object.hasOwn(unit, u.unit.toLowerCase()) ? Number(u.number) * unit[u.unit.toLowerCase()] : null; }
    if (n.type !== 'function') return null;
    const name = n.value.toLowerCase();
    const args = n.nodes.reduce((a, x) => { if (x.type === 'div' && x.value === ',') a.push([]); else a.at(-1).push(x); return a; }, [[]]).map((x) => evaluate(x, unit));
    if (args.includes(null)) return null;
    if (name === '' || name === 'calc') return args[0];
    if (name === 'min') return Math.min(...args);
    if (name === 'max') return Math.max(...args);
    if (name === 'clamp') return Math.max(args[0], Math.min(args[1], args[2]));
    return name === 'abs' ? Math.abs(args[0]) : null;
  };
  const values = [], ops = [];
  for (const n of items) {
    if ((n.type === 'word' || n.type === 'div') && /^[-+*/]$/.test(n.value)) { ops.push(n.value); continue; }
    const v = one(n);
    if (v === null || !Number.isFinite(v)) return null;
    values.push(v);
  }
  if (!values.length || values.length !== ops.length + 1) return null;
  for (let i = 0; i < ops.length;) {
    if (ops[i] === '*' || ops[i] === '/') { values.splice(i, 2, ops[i] === '*' ? values[i] * values[i + 1] : values[i] / values[i + 1]); ops.splice(i, 1); } else i++;
  }
  return ops.reduce((sum, op, i) => (op === '+' ? sum + values[i + 1] : sum - values[i + 1]), values[0]);
}

const SMALL = { opacity: 0.4, scale: 0.4, 'font-size': 8 };
const NUMBER = { '': 1, '%': 0.01 };
const SIZE = /^(?:max-)?(?:width|height|inline-size|block-size)$/;
const each = (nodes) => nodes.filter((n) => n.type !== 'space');
const steep = (n) => { const u = n.type === 'word' && valueParser.unit(n.value); return !(u && (Number(u.number) === 0 || (u.unit.toLowerCase() === 'deg' && Math.abs(Number(u.number)) <= 60))); };

/** Why `prop: value` (lower case, var() already followed) hides or disables a protected element; null when it does not. */
export function concealsPurchase(prop, value, bound) {
  const nodes = valueParser(value).nodes;
  const far = (arg, px, pct) => { const b = bound(arg); return b.px > px || b.pct > pct || b.view > 0; };
  if (prop === 'display' && /^(?:none|table-column(?:-group)?)$/.test(value)) return 'hides it';
  if (prop === 'pointer-events' && value === 'none') return 'makes it unusable';
  if (prop === 'content' && !/^(?:none|normal)$/.test(value)) return 'replaces it';
  if (/^(?:-webkit-)?mask(?:-image)?$/.test(prop) && value !== 'none') return 'can erase it';
  if (/^(?:color|-webkit-text-fill-color)$/.test(prop) && value.includes('transparent')) return 'makes it transparent';
  if (prop === 'z-index' && value.startsWith('-')) return 'puts it behind other elements';
  if (Object.hasOwn(SMALL, prop)) for (const n of each(nodes)) { const v = evaluate([n], prop === 'font-size' ? { ...PX, '%': 0.16 } : NUMBER); if (v !== null && v < SMALL[prop]) return 'makes it too small or too faint'; }
  if (prop === 'font') for (const n of each(nodes)) { const v = n.type === 'word' && !/[a-z%]/i.test(n.value) && n.value !== '0' ? null : evaluate([n], { ...PX, '%': 0.16 }); if (v !== null && v < 8) return 'makes the text too small'; }
  if (prop === 'line-height') { const v = evaluate(nodes, { ...PX, '': 16, '%': 0.16 }); if (v !== null && v < 12) return 'squeezes the text'; }
  if (SIZE.test(prop)) { const v = evaluate(nodes); if (v !== null && v < 16) return 'makes it too small'; }
  if (prop === 'text-indent' && far(nodes, 32, 20)) return 'moves the text out';
  if (/^(?:top|bottom|inset(?:-(?:block|inline)(?:-(?:start|end))?)?)$/.test(prop) && (far(nodes, bound(nodes).neg ? 64 : 240, bound(nodes).neg ? 25 : 60))) return 'moves it out of its block';
  if (/^margin/.test(prop) && bound(nodes).neg && !(prop.startsWith('margin-inline') && bound(nodes).view > 0) && far(nodes, 96, 25)) return 'moves it out of its block';
  if (prop === 'translate' && far(nodes, 64, 60)) return 'moves it out of its block';
  if (prop === 'rotate' && /(?:^|\s)[xy](?:\s|$)/.test(value) && each(nodes).some((n) => !/^[xy]$/.test(n.value) && steep(n))) return 'turns it edge-on';
  if (prop === 'rotate' && nodes.filter((n) => n.type === 'word').length === 4) return 'turns it edge-on';
  if (prop === 'transform') for (const f of nodes.filter((n) => n.type === 'function')) {
    const name = f.value.toLowerCase(), args = f.nodes.filter((n) => n.type !== 'div' && n.type !== 'space');
    if (/^rotate(?:x|y)$/.test(name) && args.some(steep)) return 'turns it edge-on';
    if (name === 'rotate3d') return 'turns it edge-on';
    if (name.startsWith('translate') && args.some((a) => far([a], 64, 60))) return 'moves it out of its block';
    if (name.startsWith('scale') && args.some((a) => { const v = evaluate([a], NUMBER); return v !== null && v < 0.4; })) return 'makes it too small';
  }
  if (prop === 'clip') return value === 'auto' ? null : 'clips it';
  if (prop === 'clip-path' && value !== 'none') return clips(nodes) ? 'clips it' : null;
  return null;
}

/** Notches and rounded corners are fine; shapes that leave less than about two thirds visible are not. */
function clips(nodes) {
  const [f] = nodes;
  if (nodes.length !== 1 || f.type !== 'function') return true;
  const args = each(f.nodes), name = f.value.toLowerCase();
  if (name === 'inset') { const cut = args.findIndex((n) => n.value === 'round'); return (cut < 0 ? args : args.slice(0, cut)).some((n) => { const v = evaluate([n]); return v === null || v > 64; }); }
  if (name === 'polygon') {
    const points = f.nodes.reduce((a, x) => { if (x.type === 'div' && x.value === ',') a.push([]); else if (x.type !== 'space') a.at(-1).push(x); return a; }, [[]]).filter((p) => !(p.length === 1 && /^(?:evenodd|nonzero)$/.test(p[0].value))).map((p) => p.map((x) => evaluate([x])));
    if (points.some((p) => p.length !== 2 || p.includes(null))) return true;
    // Shoelace area against the 400 by 400 box that evaluate() assumes.
    const area = Math.abs(points.reduce((sum, [x, y], i) => { const [u, v] = points[(i + 1) % points.length]; return sum + x * v - u * y; }, 0)) / 2;
    return area < 0.66 * 400 * 400;
  }
  return true;
}
