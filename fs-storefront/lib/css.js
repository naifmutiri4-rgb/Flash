// CSS helpers: layer wrapping that is provably closed, url() rewriting, conservative minification.
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';

export const LAYERS = ['fs-reset', 'fs-tokens', 'fs-custom', 'fs-theme', 'fs-store', 'fs-core'];
export const LAYER_DECL = `@layer ${LAYERS.join(', ')};`;

export class CssError extends Error {
  constructor(code, message) { super(message || code); this.code = code; }
}

const CLOSE = { '{': '}', '(': ')', '[': ']' };
const NEWLINE = /[\n\r\f]/;

/**
 * Independent CSS-Syntax-level scan (does not trust postcss): every bracket must be balanced and correctly
 * nested, and strings, comments and url() tokens must be closed. Text that passes cannot close a block that was
 * opened before it, nor swallow the brace that follows it.
 */
export function assertBalanced(css) {
  const stack = [];
  const fail = (what, i) => { throw new CssError('CSS_UNBALANCED', `${what} at offset ${i}`); };
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '\\') {
      if (i + 1 >= css.length || NEWLINE.test(css[i + 1])) fail('dangling escape', i);
      i++;
    } else if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end < 0) fail('unclosed comment', i);
      i = end + 1;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      for (; j < css.length && css[j] !== c; j++) {
        if (css[j] === '\\') j++;
        else if (NEWLINE.test(css[j])) fail('newline in string', j);
      }
      if (j >= css.length) fail('unclosed string', i);
      i = j;
    } else if (c === '(' && /(^|[^\w-])url$/i.test(css.slice(Math.max(0, i - 4), i))) {
      let j = i + 1;
      while (/\s/.test(css[j] || '')) j++;
      if (css[j] === '"' || css[j] === "'") { stack.push(')'); continue; }
      for (; j < css.length && css[j] !== ')'; j++) {
        if (css[j] === '\\') { j++; continue; }
        if (/["'({}]/.test(css[j])) fail('bad url token', j);
      }
      if (j >= css.length) fail('unclosed url', i);
      i = j;
    } else if (CLOSE[c]) stack.push(CLOSE[c]);
    else if (c === '}' || c === ')' || c === ']') {
      if (stack.pop() !== c) fail(`unexpected ${c}`, i);
    }
  }
  if (stack.length) fail(`missing ${stack.at(-1)}`, css.length);
  return css;
}

/** Drop comments and insignificant whitespace. Values are left untouched apart from trimming. */
export function minify(root) {
  root.walkComments((c) => { c.remove(); });
  root.walk((node) => {
    node.raws.before = '';
    if (node.type === 'decl') {
      node.raws.between = ':';
      if (!node.prop.startsWith('--')) { node.raws.value = undefined; node.value = node.value.trim(); }
    } else {
      node.raws.between = '';
      node.raws.after = '';
      node.raws.semicolon = false;
      if (node.type === 'rule') { node.raws.selector = undefined; node.selector = node.selector.replace(/\s*\n\s*/g, ' ').trim(); }
      if (node.type === 'atrule') { node.raws.afterName = node.params ? ' ' : ''; node.raws.params = undefined; }
    }
  });
  root.raws.after = '';
  root.raws.semicolon = root.last?.type === 'atrule' && !root.last.nodes;
  return root;
}

/** rewrite(url) returns the new URL, or null to drop the declaration. */
export function rewriteUrls(root, rewrite) {
  root.walkDecls((decl) => {
    if (!/url\(|image-set\(|src\(/i.test(decl.value) && !decl.value.includes('\\')) return;
    const parsed = valueParser(decl.value);
    let drop = false;
    parsed.walk((node) => {
      if (node.type !== 'function') return undefined;
      const name = node.value.toLowerCase();
      if (name.includes('\\')) drop = true; // u\72l( ... ) style obfuscation
      if (name === 'url' || name === 'src') {
        const inner = node.nodes.filter((n) => n.type === 'word' || n.type === 'string');
        const next = inner.length === 1 ? rewrite(inner[0].value) : null;
        if (next == null) drop = true;
        else node.nodes = [{ type: 'string', quote: '"', value: next.replace(/["\\\n\r\f]/g, encodeURIComponent) }];
        return false;
      }
      if (name.endsWith('image-set')) {
        for (const n of node.nodes) if (n.type === 'string') {
          const next = rewrite(n.value);
          if (next == null) drop = true; else n.value = next;
        }
      }
      return undefined;
    });
    if (drop) decl.remove(); else decl.value = parsed.toString();
  });
  return root;
}

/**
 * Parse untrusted CSS and return `@layer <name>{...}` that nothing inside can escape.
 * At-rules are allow-listed, so a nested or escaped @layer/@import can never reach the browser.
 */
const THEME_AT_RULES = new Set(['media', 'supports', 'container', 'keyframes', 'font-face']);
export function wrapInLayer(layer, sources, { rewrite, atRules = THEME_AT_RULES } = {}) {
  if (!LAYERS.includes(layer)) throw new CssError('CSS_LAYER', layer);
  const wrapper = postcss.atRule({ name: 'layer', params: layer, nodes: [] });
  for (const css of [].concat(sources)) {
    let root;
    try { root = postcss.parse(String(css), { map: false }); } catch (e) { throw new CssError('CSS_PARSE', e.reason || e.message); }
    if (atRules) root.walkAtRules((r) => {
      if (!atRules.has(r.name.toLowerCase())) throw new CssError('CSS_AT_RULE', `@${r.name} is not allowed`);
    });
    if (rewrite) rewriteUrls(root, rewrite);
    minify(root);
    assertBalanced(root.toString());
    wrapper.append(root.nodes.slice());
  }
  wrapper.walk((n) => { n.raws.before = ''; });
  wrapper.raws = { before: '', between: '', after: '', afterName: ' ', semicolon: false };
  return assertBalanced(wrapper.toString());
}
