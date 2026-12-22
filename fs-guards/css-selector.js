// Selector policy for theme CSS: `[data-fs-theme="<id>"]` first, then only registered custom classes.
import parser from 'postcss-selector-parser';
import { tierOf } from './registry.js';

const s = (t) => new Set(t.trim().split(/\s+/));
const PSEUDO_PLAIN = s(`:hover :focus :focus-visible :focus-within :active :visited :link :any-link :target :empty
  :first-child :last-child :only-child :first-of-type :last-of-type :only-of-type :checked :disabled :enabled
  :indeterminate :default :placeholder-shown :autofill :required :optional :valid :invalid :user-invalid :user-valid
  :in-range :out-of-range :read-only :read-write :open
  ::before ::after :before :after ::marker ::placeholder ::selection ::first-line ::first-letter
  ::file-selector-button ::details-content ::-webkit-details-marker ::-webkit-scrollbar ::-webkit-scrollbar-thumb
  ::-webkit-scrollbar-track`);
const PSEUDO_NTH = s(':nth-child :nth-last-child :nth-of-type :nth-last-of-type');
const PSEUDO_SELECTOR = s(':is :where :not :has');
const ATTRS = s(`dir lang data-fs-state data-fs-variant data-fs-layout data-fs-align data-fs-size data-fs-tone
  data-fs-columns data-fs-ratio data-fs-position data-fs-count data-fs-active data-fs-index data-fs-media data-fs-style
  data-fs-overlay data-fs-height data-fs-type aria-expanded aria-selected aria-current aria-pressed aria-disabled aria-busy open disabled`);
const ROOT_ATTRS = s('dir lang');

/** Splits a selector into [{combinator, nodes}] compounds. */
export function compounds(sel) {
  const out = [{ combinator: null, nodes: [] }];
  for (const n of sel.nodes) {
    if (n.type === 'comment') continue;
    if (n.type === 'combinator') out.push({ combinator: n.value.trim() || ' ', nodes: [] });
    else out.at(-1).nodes.push(n);
  }
  return out;
}

export function parseSelector(text) { return parser().astSync(text); }

const strip = (n) => { const c = n.clone(); c.spaces = { before: '', after: '' }; return c.toString().trim(); };

/** Classes the styled element itself can have, also when they are written inside :is() or :where(). */
function targets(nodes) {
  return nodes.flatMap((n) => {
    if (n.type === 'class') return [n.value];
    if (n.type === 'pseudo' && /^:(?:is|where)$/i.test(n.value)) return n.nodes.flatMap((sub) => targets(compounds(sub).at(-1).nodes));
    return [];
  });
}

/**
 * @returns {{isRoot:boolean, classes:string[], states:boolean, focus:boolean, pseudoElement:boolean}[]} one per selector;
 *          problems go to fail(code, message).
 */
export function checkSelector(text, themeId, fail) {
  let ast;
  try { ast = parseSelector(text); } catch (e) { fail('SELECTOR_PARSE', `${text}: ${e.message}`); return []; }
  const show = text.length > 100 ? `${text.slice(0, 100)}…` : text;

  // The parser drops an empty last selector; browsers drop the whole rule.
  if (text.trim().endsWith(',')) fail('SELECTOR_PARSE', `${show}: empty selector in the list`);
  ast.walkComments(() => fail('COMMENT_IN_TOKEN', `${show}: comment inside a selector`));

  const checkClass = (n) => {
    const tier = tierOf(n.value);
    if (tier === 'custom' || tier === 'custom-extension') return true;
    if (tier === 'admin') fail('ADMIN_CLASS', `${show}: .${n.value} belongs to the admin panel`);
    else if (tier === 'unknown') fail('UNKNOWN_CLASS', `${show}: .${n.value} is not registered, so it is treated as core`);
    else fail('CORE_CLASS', `${show}: .${n.value} is locked (${tier})`);
    return false;
  };

  /** Checks the simple selectors of one compound; returns true when it is tied to a custom class. */
  const checkCompound = (nodes, info) => {
    let tied = false;
    for (const n of nodes) {
      switch (n.type) {
        case 'class': if (checkClass(n)) info.classes.push(n.value); tied = true; break;
        case 'tag':
          if (n.value.includes('-')) fail('EXTERNAL_TAG', `${show}: <${n.value}> is not part of the platform`);
          else fail('TAG_SELECTOR', `${show}: tag selector "${n.toString().trim()}"`);
          break;
        case 'universal': fail('UNIVERSAL_SELECTOR', `${show}: universal selector`); break;
        case 'id': fail('ID_SELECTOR', `${show}: id selector #${n.value}`); break;
        case 'nesting': fail('NESTING_FORBIDDEN', `${show}: & is not allowed`); break;
        case 'attribute': {
          const name = n.attribute;
          if (n.namespace !== undefined && n.namespace !== null) { fail('ATTRIBUTE_SELECTOR', `${show}: namespaced attribute`); break; }
          if (name.toLowerCase() === 'data-fs-theme') { fail('ROOT_SCOPE', `${show}: the theme root may only appear first`); break; }
          if (!ATTRS.has(name)) { fail('ATTRIBUTE_SELECTOR', `${show}: [${name}] cannot be used in a theme`); break; }
          if (n.operator && n.operator !== '=') { fail('ATTRIBUTE_SELECTOR', `${show}: only [name] and [name="value"] are allowed`); break; }
          if (name === 'data-fs-state') info.states = true;
          break;
        }
        case 'pseudo': {
          const name = n.value.toLowerCase();
          if (PSEUDO_SELECTOR.has(name)) {
            if (!n.nodes.length || n.nodes.some((x) => !x.nodes.length)) { fail('SELECTOR_PARSE', `${show}: empty ${name}()`); break; }
            let all = true;
            for (const sub of n.nodes) {
              const list = compounds(sub);
              // A relative :has(> x) starts with a combinator and an empty first compound.
              if (!list[0].nodes.length && name === ':has') list.shift();
              for (const [i, cmp] of list.entries()) {
                const subInfo = { classes: [], states: false, focus: false };
                const ok = cmp.nodes.length > 0 && checkCompound(cmp.nodes, subInfo);
                if (subInfo.states) info.states = true;
                if (subInfo.focus) info.focus = true;
                info.classes.push(...subInfo.classes);
                if (!cmp.nodes.length || (cmp.combinator && !' >+~'.includes(cmp.combinator))) fail('SELECTOR_PARSE', `${show}: invalid selector in ${name}()`);
                if (!ok && (list.length > 1 || name === ':has')) fail('UNSCOPED_SELECTOR', `${show}: every part inside ${name}() needs a custom class`);
                if (i === list.length - 1 && !ok) all = false;
              }
            }
            if (all && (name === ':is' || name === ':where')) tied = true;
          } else if (PSEUDO_NTH.has(name)) {
            const arg = n.nodes.map(String).join(',').trim();
            if (!/^(?:odd|even|[+-]?\d*n?(?:\s*[+-]\s*\d+)?)$/i.test(arg) || arg === '') fail('PSEUDO_FORBIDDEN', `${show}: ${name}(${arg})`);
          } else if (name === ':dir' || name === ':lang') {
            const arg = n.nodes.map(String).join(',').trim();
            if (!/^[a-z]{2,3}(?:-[a-z0-9]+)*$/i.test(arg)) fail('PSEUDO_FORBIDDEN', `${show}: ${name}(${arg})`);
          } else if (!PSEUDO_PLAIN.has(name) || n.nodes.length) fail('PSEUDO_FORBIDDEN', `${show}: ${n.value} is not allowed`);
          else if (name.startsWith(':focus')) info.focus = true;
          break;
        }
        default: fail('SELECTOR_PARSE', `${show}: unexpected ${n.type}`);
      }
    }
    return tied;
  };

  const root = `[data-fs-theme="${themeId}"]`;
  return ast.nodes.map((sel) => {
    const list = compounds(sel);
    const info = { isRoot: list.length === 1, classes: [], states: false, focus: false, pseudoElement: false };
    const [first, ...rest] = list;
    const [anchor, ...extra] = first.nodes;
    if (!anchor || anchor.type !== 'attribute' || strip(anchor) !== root) {
      fail('ROOT_SCOPE', `${show}: must start with ${root}`);
      if (anchor) checkCompound(first.nodes, info);
    } else {
      for (const n of extra) {
        const dirAttr = n.type === 'attribute' && ROOT_ATTRS.has(n.attribute) && n.operator === '=' && !n.namespace;
        const dirPseudo = n.type === 'pseudo' && (n.value === ':dir' || n.value === ':lang');
        if (n.type === 'class') checkClass(n);
        if (!dirAttr && !dirPseudo) fail('ROOT_SCOPE', `${show}: only [dir], [lang], :dir() and :lang() may refine the theme root`);
        else checkCompound([n], info);
      }
    }
    rest.forEach((cmp, i) => {
      if (i === 0 && cmp.combinator !== ' ' && cmp.combinator !== '>') fail('ROOT_ESCAPE', `${show}: "${cmp.combinator}" leaves the theme root`);
      if (![' ', '>', '+', '~'].includes(cmp.combinator)) fail('SELECTOR_PARSE', `${show}: combinator "${cmp.combinator}"`);
      if (!cmp.nodes.length) return fail('SELECTOR_PARSE', `${show}: incomplete selector`);
      if (!checkCompound(cmp.nodes, info)) fail('UNSCOPED_SELECTOR', `${show}: every part needs a custom class`);
    });
    info.subject = targets(list.at(-1).nodes);
    info.whenEmpty = list.at(-1).nodes.some((n) => n.type === 'pseudo' && n.value.toLowerCase() === ':empty');
    info.pseudoElement = list.at(-1).nodes.some((n) => n.type === 'pseudo' && (n.value.startsWith('::') || /^:(before|after)$/i.test(n.value)));
    return info;
  });
}
