// Joins the browser modules into one file, so a page asks for one script instead of about 130.
// It understands only the import and export forms this project uses and refuses anything else; the caller then serves the separate modules.
import path from 'node:path';

const LIST = String.raw`\{([^{}]*)\}`;
const FROM = String.raw`\s*from\s*(['"])(\.{1,2}/[^'"]+)\2\s*;?[ \t]*$`;
const IMPORT = new RegExp(String.raw`^import\s*${LIST}${FROM}`, 'gm');
const IMPORT_ALL = /^import\s*\*\s*as\s+([\w$]+)\s*from\s*(['"])(\.{1,2}\/[^'"]+)\2\s*;?[ \t]*$/gm;
const REEXPORT = new RegExp(String.raw`^export\s*${LIST}${FROM}`, 'gm');
const EXPORT_LIST = new RegExp(String.raw`^export\s*${LIST}\s*;?[ \t]*$`, 'gm');
const EXPORT_NAME = /^export\s+((?:async\s+)?function\s*\*?|class|const|let)\s+([\w$]+)/gm;
/** What must not be left once the known forms are gone. */
const LEFT = /^[ \t]*(?:import|export)\b(?!\s*[:=(])|\bimport\s*\(|\bimport\.meta\b|^await\b/m;

/** Comments that have their lines to themselves are for whoever edits the modules, so shoppers do not download them. Any other text stays as it was written. */
const NOTES = /^[ \t]*(?:\/\/.*|\/\*(?:(?!\*\/)[^])*\*\/[ \t]*)\n/gm;

const names = (list) => list.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
  const m = /^([\w$]+)(?:\s+as\s+([\w$]+))?$/.exec(s);
  if (!m) throw new Error(`unknown name "${s}"`);
  return [m[1], m[2] ?? m[1]];
});

/** `read(path)` returns the source of a module; `entry` and every path are relative to one root. */
export async function bundleModules(entry, read) {
  const order = []; const state = new Map(); const id = new Map(); const sources = new Map();
  const target = (from, spec) => path.posix.join(path.posix.dirname(from), spec);
  const uses = (file, src) => [...src.matchAll(IMPORT), ...src.matchAll(REEXPORT)].map((m) => [m.index, m[3]])
    .concat([...src.matchAll(IMPORT_ALL)].map((m) => [m.index, m[3]])).sort((a, b) => a[0] - b[0]).map(([, spec]) => target(file, spec));

  // Same order as the browser: every module after the ones it imports.
  async function visit(file) {
    if (state.has(file)) return;
    state.set(file, 'open');
    const src = String(await read(file)); sources.set(file, src);
    for (const dep of uses(file, src)) await visit(dep);
    id.set(file, order.length); order.push(file); state.set(file, 'done');
  }
  await visit(entry);

  const parts = order.map((file, n) => {
    const early = []; const exported = [];
    const ref = (spec) => id.get(target(file, spec));
    const bind = (list, spec) => {
      const from = ref(spec);
      // Two modules that import each other: the later one is not ready yet, so its functions are looked up when they are called.
      if (from >= n) for (const [name, local] of names(list)) early.push(`const ${local}=(...a)=>M[${from}].${name}(...a);`);
      else early.push(`const {${names(list).map(([name, local]) => (name === local ? name : `${name}:${local}`)).join(',')}}=M[${from}];`);
      return '';
    };
    const src = sources.get(file).replace(NOTES, '')
      .replace(IMPORT, (_, list, q, spec) => bind(list, spec))
      .replace(IMPORT_ALL, (_, local, q, spec) => { if (ref(spec) >= n) throw new Error(`${file}: a namespace import inside a cycle`); early.push(`const ${local}=M[${ref(spec)}];`); return ''; })
      .replace(REEXPORT, (_, list, q, spec) => { for (const [name, as] of names(list)) exported.push([as, `M[${ref(spec)}].${name}`]); return ''; })
      .replace(EXPORT_LIST, (_, list) => { for (const [name, as] of names(list)) exported.push([as, name]); return ''; })
      .replace(EXPORT_NAME, (_, kind, name) => { exported.push([name, name]); return `${kind} ${name}`; });
    const left = LEFT.exec(src);
    if (left) throw new Error(`${file}: "${src.slice(left.index, left.index + 60).trim()}" cannot be bundled`);
    return `// ${file}\n(()=>{Object.defineProperties(M[${n}],{${exported.map(([as, value]) => `${as}:{enumerable:true,get:()=>${value}}`).join(',')}});${early.join('')}\n${src.trim()}\n})();`;
  });
  return `const M=Array.from({length:${order.length}},()=>({}));\n${parts.join('\n')}\n`;
}
