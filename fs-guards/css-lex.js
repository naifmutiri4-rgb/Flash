// Lexical gate that runs before PostCSS. PostCSS is more forgiving than browsers (for example a string may
// span lines), so text on which the two could disagree about where a rule ends is rejected here.
const IDENT = /[-_a-zA-Z0-9]/;

/** @returns {{code:string,line:number,message:string}[]} */
export function lexCss(css) {
  const errors = [];
  const stack = [];
  let line = 1;
  const seen = new Set();
  const fail = (code, message) => { const k = `${code}:${line}`; if (!seen.has(k)) { seen.add(k); errors.push({ code, line, message }); } };
  const n = css.length;
  let i = 0;
  while (i < n) {
    const c = css[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end < 0) { fail('CSS_PARSE', 'unclosed comment'); return errors; }
      const body = css.slice(i, end);
      if (/[#@]\s*source(?:mapping)?url/i.test(body)) fail('SOURCE_MAP', 'source map comments are not allowed');
      line += body.split('\n').length - 1;
      i = end + 2;
      continue;
    }
    if (c === '"' || c === "'") {
      i++;
      for (;;) {
        if (i >= n) { fail('CSS_PARSE', 'unclosed string'); return errors; }
        if (css[i] === '\n' || css[i] === '\r') { fail('CSS_PARSE', 'line break inside a string'); return errors; }
        if (css[i] === '\\') {
          if (i + 1 >= n || css[i + 1] === '\n' || css[i + 1] === '\r') { fail('CSS_PARSE', 'line break inside a string'); return errors; }
          i += 2; continue;
        }
        if (css[i++] === c) break;
      }
      continue;
    }
    if (IDENT.test(c)) {
      let j = i;
      while (j < n && IDENT.test(css[j])) j++;
      const word = css.slice(i, j);
      i = j;
      if (word.toLowerCase() === 'url' && css[j] === '(' && css[j + 1] !== '"' && css[j + 1] !== "'") {
        let k = j + 1;
        while (k < n && /[A-Za-z0-9._/-]/.test(css[k])) k++;
        if (css[k] !== ')') { fail('URL_FORBIDDEN', 'unquoted url() may only hold a plain package path'); return errors; }
        i = k + 1;
      }
      continue;
    }
    if (c === '\\') fail('ESCAPE_FORBIDDEN', 'escapes are only allowed inside strings');
    else if (c === '!') fail('IMPORTANT', '!important is not allowed');
    else if (c === '<' && css.startsWith('<!--', i)) fail('CSS_PARSE', 'HTML comment');
    else if (c > '~') fail('CSS_PARSE', `character ${JSON.stringify(c)} is only allowed inside strings and comments`);
    else if (c === '(' || c === '[' || c === '{') stack.push(c);
    else if (c === ')' || c === ']' || c === '}') {
      const open = stack.pop();
      if (open !== { ')': '(', ']': '[', '}': '{' }[c]) { fail('CSS_PARSE', `unbalanced ${c}`); return errors; }
    }
    i++;
  }
  if (stack.length) fail('CSS_PARSE', `unclosed ${stack.pop()}`);
  return errors;
}
