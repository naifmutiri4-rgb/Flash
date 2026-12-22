#!/usr/bin/env node
// Repository gate. Without arguments: registry, source, dependencies. With --diff <base>: protected paths.
// The --diff mode uses only Node, because CI runs the copy of the base branch without node_modules.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const COUNTS = { core: 37, 'core-extension': 4, custom: 36, 'custom-extension': 5, admin: 30 };
/** sha256 of "tier:class" lines, sorted. Adding or moving a class is a contract change and has to change this too. */
export const REGISTRY_LOCK = '44ff2851d96e42e04639c79f836925d8851905dfe917173f2aca20a4c0d85f86';
const RUNTIME_DEPS = ['pg', 'postcss', 'postcss-selector-parser', 'postcss-value-parser', 'sanitize-html', 'saxes', 'yauzl'];
const DEV_DEPS = ['@axe-core/playwright', '@playwright/test'];
const INSTALL_SCRIPTS = ['fsevents'];
const AREAS = {
  'fs-core': ['core', 'core-extension'], 'fs-custom': ['custom', 'custom-extension'], 'fs-admin': ['admin'], 'fs-storefront': null, 'fs-tokens': null,
};

const globToRe = (g) => new RegExp(`^${g.split(/(\*\*|\*)/).map((p) => (p === '**' ? '.*' : p === '*' ? '[^/]*' : p.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))).join('')}$`, 's');
export function protectedMatcher(config) {
  const yes = config.protected.map(globToRe), no = (config.exclude ?? []).map(globToRe);
  return (path) => yes.some((r) => r.test(path)) && !no.some((r) => r.test(path));
}

/** Protected files changed between the merge base of `base` and HEAD. A rename counts as both paths. */
export function protectedChanges({ base, root, config = json(join(HERE, 'protected-paths.json')) }) {
  if (!/^[A-Za-z0-9][\w./-]*$/.test(base ?? '') || base.includes('..')) throw new Error(`invalid base revision ${JSON.stringify(base)}`);
  const out = execFileSync('git', ['-C', root, 'diff', '--name-only', '--no-renames', '--no-ext-diff', '-z', `${base}...HEAD`, '--'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  return out.split('\0').filter(Boolean).filter(protectedMatcher(config));
}

function walk(root, dir, out = []) {
  if (!existsSync(join(root, dir))) return out;
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) { if (e.name !== 'tests' && e.name !== 'node_modules') walk(root, p, out); } else out.push(p);
  }
  return out;
}

export const registryHash = (registry) => createHash('sha256').update(Object.entries(registry.tiers).flatMap(([t, d]) => Object.values(d.groups).flat().map((c) => `${t}:${c}`)).sort().join('\n')).digest('hex');

const lineAt = (text, i) => text.slice(0, i).split('\n').length;
/** Blanks comments so that documentation is not read as markup; keeps offsets. */
const noComments = (js) => js.replace(/\/\*[\s\S]*?\*\/|(^|[\s;{}(,])\/\/[^\n]*/g, (m, pre = '') => pre + m.slice(pre.length).replace(/[^\n]/g, ' '));

/** Class names a JS source puts in markup, classList calls or selectors. */
export function classesInJs(source) {
  const js = noComments(source), found = [];
  const add = (text, at) => {
    for (const m of text.matchAll(/(?<![\w-])fs-[a-z0-9_-]*/g)) {
      const name = m[0].replace(/[-_]+$/, '');
      if (name !== 'fs') found.push({ name, line: lineAt(js, at + m.index) });
    }
  };
  for (const m of js.matchAll(/\b(?:class(?:Name)?|block)\s*[=:]\s*(["'`])([\s\S]*?)\1/g)) add(m[2], m.index);
  for (const m of js.matchAll(/\bclass(?:Name)?\s*:\s*\[([^\]]*)\]/g)) add(m[1], m.index);
  for (const m of js.matchAll(/\bclassList\s*\.\s*\w+\(([^)]*)\)/g)) add(m[1], m.index);
  for (const m of js.matchAll(/\b(?:querySelector(?:All)?|closest|matches|\$\$?)\(\s*(["'`])([^"'`\n]*)\1/g)) for (const c of m[2].matchAll(/\.(fs-[a-z0-9_-]+)/g)) add(c[1], m.index);
  return found;
}

export async function checkCore(root) {
  const errors = [], warnings = [];
  const fail = (code, message, file, line) => errors.push({ code, message, file, line });
  const warn = (code, message, file, line) => warnings.push({ code, message, file, line });
  const { default: postcss } = await import('postcss');
  const { default: valueParser } = await import('postcss-value-parser');
  const { registry, tierOf, blockOf, classesOf } = await import('./registry.js');
  const { parseSelector, compounds } = await import('./css-selector.js');
  const { CONTRACT_VERSION } = await import('./check-theme.js');

  // --- registry ----------------------------------------------------------
  const all = Object.keys(registry.tiers).flatMap(classesOf);
  for (const [tier, n] of Object.entries(COUNTS)) if ((registry.tiers[tier] ? classesOf(tier).length : 0) !== n || registry.tiers[tier]?.count !== n) fail('REGISTRY', `${tier} must have ${n} classes`, 'fs-guards/class-registry.json');
  if (new Set(all).size !== all.length) fail('REGISTRY', 'a class is registered twice', 'fs-guards/class-registry.json');
  if (Object.keys(registry.tiers).length !== 5 || registryHash(registry) !== REGISTRY_LOCK) fail('REGISTRY', 'the class list changed; this is a contract change (update REGISTRY_LOCK and CONTRACT.md together)', 'fs-guards/class-registry.json');

  // --- source --------------------------------------------------------------
  const used = Object.fromEntries(Object.keys(AREAS).map((a) => [a, { js: new Set(), css: new Set() }]));
  for (const [area, tiers] of Object.entries(AREAS)) {
    const files = walk(root, area);
    if (!files.length) { fail('AREA_MISSING', `${area}/ has no files yet`, area); continue; }
    for (const file of files) {
      const kind = file.slice(file.lastIndexOf('.') + 1);
      if (kind !== 'js' && kind !== 'css') continue;
      const text = readFileSync(join(root, file), 'utf8');
      const cls = (name, line, how) => {
        const tier = tierOf(name), block = blockOf(name);
        if (tier === 'unknown') { fail('UNKNOWN_CLASS', `.${name}: ${classesOfBlock(block) ? 'malformed BEM name' : `block .${block} is not registered`}`, file, line); return; }
        used[area][kind].add(block);
        const isAdmin = tier === 'admin';
        if (isAdmin !== (area === 'fs-admin')) fail('ADMIN_ISOLATION', `.${name} crosses the admin/storefront border`, file, line);
        else if (tiers && !tiers.includes(tier) && !(area === 'fs-custom' && block === 'fs-app')) {
          const m = `.${name} (${tier}) is used by ${area}`;
          if (area === 'fs-core') fail('CORE_USES_CUSTOM', `${m}; a theme could restyle locked markup`, file, line);
          else if (how === 'subject') fail('CUSTOM_TARGETS_CORE', m, file, line);
          else warn('CUSTOM_USES_CORE', m, file, line);
        }
      };
      if (kind === 'css') checkSourceCss(text, file, area, cls);
      else {
        for (const c of classesInJs(text)) cls(c.name, c.line, 'markup');
        const code = noComments(text);
        // Helpers take the class as a plain argument: wrapper('fs-shadow'). Ids and layer names are not registered, so they are skipped.
        for (const m of code.matchAll(/(["'`])(fs-[a-z0-9_-]+)\1/g)) if (tierOf(m[2]) !== 'unknown') cls(m[2], lineAt(code, m.index), 'markup');
        for (const m of code.matchAll(/<[a-z][a-z0-9-]*\s(?:[^<>]*?\s)?(style|on[a-z]+)\s*=\s*["'$]/g)) fail('INLINE_CODE', `inline ${m[1]}= is blocked by the content security policy`, file, lineAt(code, m.index));
        for (const m of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)(["'])([^"'\n]+)\1/g)) checkImport(area, file, m[2], lineAt(code, m.index));
      }
    }
  }
  function classesOfBlock(block) { return all.includes(block); }
  function checkImport(area, file, spec, line) {
    const target = spec.startsWith('.') ? posix.normalize(posix.join(posix.dirname(file), spec)) : spec.replace(/^\/assets\//, '');
    const to = target.split('/')[0];
    const bad = (area === 'fs-core' && ['fs-custom', 'fs-storefront', 'fs-server', 'fs-admin'].includes(to))
      || (area === 'fs-custom' && ['fs-storefront', 'fs-server', 'fs-admin'].includes(to))
      || (area === 'fs-storefront' && to === 'fs-admin')
      || (area === 'fs-admin' && (to === 'fs-storefront' || (to === 'fs-core' && !target.startsWith('fs-core/shared/')) || (to === 'fs-custom' && !target.startsWith('fs-custom/schema/'))));
    if (bad) fail('IMPORT_BOUNDARY', `${area} must not import ${target}`, file, line);
  }
  function checkSourceCss(text, file, area, cls) {
    let ast;
    try { ast = postcss.parse(text, { from: file, map: false }); } catch (e) { fail('CSS_PARSE', e.reason ?? e.message, file, e.line); return; }
    const prefix = { 'fs-core': 'fs-core-', 'fs-custom': 'fs-custom-', 'fs-admin': 'fs-admin-', 'fs-storefront': 'fs-custom-', 'fs-tokens': 'fs-core-' }[area];
    ast.walkAtRules((a) => {
      const name = a.name.toLowerCase(), line = a.source.start.line;
      if (name === 'import' || name === 'layer') fail('AT_RULE', `@${name}: the bundler adds layers and joins files`, file, line);
      if (name === 'keyframes' && !a.params.startsWith(prefix)) fail('KEYFRAMES_NAME', `@keyframes ${a.params} must start with ${prefix}`, file, line);
    });
    ast.walkDecls((d) => {
      const line = d.source.start.line, prop = d.prop.toLowerCase();
      if (prop.startsWith('--fs-core') && !(area === 'fs-core' || file === 'fs-tokens/core.css')) fail('CORE_TOKEN', `${d.prop} may only be set in fs-tokens/core.css and fs-core`, file, line);
      if (d.important) {
        let reduced = false;
        for (let p = d.parent; p; p = p.parent) if (p.type === 'atrule' && p.name === 'media' && /prefers-reduced-motion\s*:\s*reduce/.test(p.params)) reduced = true;
        if (!(reduced && area === 'fs-core')) fail('IMPORTANT', `${d.prop}: !important is only allowed in the reduced-motion block of fs-core`, file, line);
      }
      if (/^(?:(?:margin|padding|border)-(?:left|right)(?:-\w+)?|left|right|border-(?:top|bottom)-(?:left|right)-radius)$/.test(prop) || (/^(?:text-align|float|clear)$/.test(prop) && /^(?:left|right)$/.test(d.value))) fail('PHYSICAL_PROPERTY', `${prop}: use the logical property`, file, line);
      valueParser(d.value).walk((n) => {
        if (n.type === 'function' && n.value.toLowerCase() === 'url' && /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(n.nodes[0]?.value ?? '')) fail('EXTERNAL_URL', `${d.prop}: ${n.nodes[0].value.slice(0, 60)}`, file, line);
      });
    });
    ast.walkRules((rule) => {
      if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
      const line = rule.source.start.line;
      let sel;
      try { sel = parseSelector(rule.selector); } catch (e) { fail('CSS_PARSE', `${rule.selector}: ${e.message}`, file, line); return; }
      for (const one of sel.nodes) {
        const last = compounds(one).at(-1).nodes;
        one.walkClasses((c) => {
          if (area === 'fs-tokens' && c.value === 'fs-app') return;
          if (c.value.startsWith('fs-')) cls(c.value, line, last.includes(c) ? 'subject' : 'context');
          else fail('UNKNOWN_CLASS', `.${c.value} has no fs- prefix`, file, line);
        });
      }
      if (area === 'fs-tokens') rule.walkDecls((d) => { if (!d.prop.startsWith(file.endsWith('/core.css') ? '--fs-core-' : '--fs-custom-')) fail('TOKEN_NAME', `${d.prop} does not belong in this file`, file, d.source.start.line); });
    });
  }
  for (const [area, tiers] of Object.entries(AREAS)) for (const c of (tiers ?? []).flatMap((t) => (registry.tiers[t] ? classesOf(t) : []))) {
    if (!used[area].js.has(c)) fail('CLASS_NOT_IMPLEMENTED', `.${c} has no component in ${area}/`, area);
    if (!used[area].css.has(c)) warn('CLASS_WITHOUT_CSS', `.${c} has no style in ${area}/`, area);
  }

  // --- themes ----------------------------------------------------------------
  const themes = existsSync(join(root, 'fs-themes')) ? readdirSync(join(root, 'fs-themes'), { withFileTypes: true }).filter((e) => e.isDirectory()) : [];
  if (!themes.length) fail('AREA_MISSING', 'fs-themes/ has no theme yet', 'fs-themes');
  for (const t of themes) {
    const m = join(root, 'fs-themes', t.name, 'manifest.json');
    let id;
    try { id = json(m).id; } catch { /* reported below */ }
    if (id !== t.name) fail('THEME_ID', `the folder is "${t.name}" but the manifest id is "${id}"`, `fs-themes/${t.name}`);
  }
  const sections = join(root, 'fs-custom/schema/sections.js');
  if (!existsSync(sections)) fail('SECTION_SYNC', 'fs-custom/schema/sections.js is missing', 'fs-custom');
  else {
    const have = json(join(HERE, 'section-types.json')), mod = await import(pathToFileURL(sections).href);
    const same = (a, b) => [...a].sort().join() === [...b].sort().join();
    if (!same(have.types, Object.keys(mod.sectionSchemas ?? {}))) fail('SECTION_SYNC', `section types differ: ${[...new Set([...have.types, ...Object.keys(mod.sectionSchemas ?? {})])].filter((x) => have.types.includes(x) !== Object.hasOwn(mod.sectionSchemas ?? {}, x)).join(', ')}`, 'fs-guards/section-types.json');
    if (!same(have.slots, mod.SLOTS ?? [])) fail('SECTION_SYNC', 'slots differ', 'fs-guards/section-types.json');
  }

  // --- dependencies and contract -----------------------------------------------
  const pkgFile = join(root, 'package.json');
  if (!existsSync(pkgFile)) fail('DEPENDENCY', 'package.json is missing', 'package.json');
  else {
    const pkg = json(pkgFile);
    for (const [key, allow] of [['dependencies', RUNTIME_DEPS], ['devDependencies', DEV_DEPS], ['optionalDependencies', []], ['peerDependencies', []], ['bundleDependencies', []], ['overrides', []]]) {
      for (const [name, spec] of Object.entries(pkg[key] ?? {})) {
        if (!allow.includes(name)) fail('DEPENDENCY', `${key}: ${name} is not on the allowlist`, 'package.json');
        else if (!/^[\^~]?\d+\.\d+\.\d+$/.test(spec)) fail('DEPENDENCY', `${name}: "${spec}" must be a registry version`, 'package.json');
      }
    }
    for (const s of ['preinstall', 'install', 'postinstall', 'prepare']) if (pkg.scripts?.[s]) fail('DEPENDENCY', `script "${s}" runs during installation`, 'package.json');
  }
  const lockFile = join(root, 'package-lock.json');
  if (!existsSync(lockFile)) fail('DEPENDENCY', 'package-lock.json is missing', 'package-lock.json');
  else for (const [name, p] of Object.entries(json(lockFile).packages ?? {})) {
    if (name === '') continue;
    if (!p.resolved?.startsWith('https://registry.npmjs.org/') || !p.integrity?.startsWith('sha512-')) fail('DEPENDENCY', `${name}: not from the npm registry or without integrity`, 'package-lock.json');
    if (p.hasInstallScript && !INSTALL_SCRIPTS.includes(name.replace(/^.*node_modules\//, ''))) fail('DEPENDENCY', `${name} runs an install script`, 'package-lock.json');
  }
  const contract = join(root, 'fs-docs/CONTRACT.md');
  if (!existsSync(contract)) fail('CONTRACT', 'fs-docs/CONTRACT.md is missing', 'fs-docs/CONTRACT.md');
  else if (!readFileSync(contract, 'utf8').split('\n', 1)[0].includes(`v${CONTRACT_VERSION}`)) fail('CONTRACT', `the title must carry v${CONTRACT_VERSION}, the version the guard checks themes against`, 'fs-docs/CONTRACT.md');
  const owners = join(root, '.github/CODEOWNERS');
  if (!existsSync(owners)) fail('CODEOWNERS', '.github/CODEOWNERS is missing', '.github/CODEOWNERS');
  else {
    const owned = readFileSync(owners, 'utf8').split('\n').map((l) => l.trim().split(/\s+/)).filter((l) => l[0]?.startsWith('/') && l[1]?.startsWith('@')).map((l) => l[0].slice(1));
    for (const g of json(join(HERE, 'protected-paths.json')).protected) if (!owned.includes(g.replace(/\*\*$/, ''))) fail('CODEOWNERS', `no owner for ${g}`, '.github/CODEOWNERS');
  }
  return { ok: errors.length === 0, errors, warnings };
}

export async function main(argv, env = process.env) {
  const value = (flag) => { const i = argv.indexOf(flag); return i < 0 ? undefined : argv[i + 1] ?? ''; };
  const root = resolve(value('--repo') ?? join(HERE, '..'));
  if (argv.includes('--diff')) {
    const files = protectedChanges({ base: value('--diff'), root });
    if (!files.length) { console.log('PASS no protected path was changed'); return 0; }
    console.log(`Protected paths changed (${files.length}):\n${files.map((f) => `  ${JSON.stringify(f)}`).join('\n')}`);
    if (env.CORE_APPROVED === 'true') { console.log('PASS core-approved is set. A CODEOWNERS review is still required by branch protection.'); return 0; }
    console.error('FAIL PROTECTED_PATH these files are locked. A maintainer has to add the label "core-approved" and a code owner has to approve the review.');
    return 1;
  }
  const r = await checkCore(root);
  const show = (k, x) => `${k} ${x.code} ${x.file ?? ''}${x.line ? `:${x.line}` : ''} ${x.message}`;
  if (!argv.includes('--quiet')) r.warnings.forEach((w) => console.log(show('warn ', w)));
  r.errors.forEach((e) => console.error(show('ERROR', e)));
  console.log(r.ok ? `PASS ${basename(root)} core checks (${r.warnings.length} warnings)` : `FAIL ${r.errors.length} error(s), ${r.warnings.length} warning(s)`);
  return r.ok ? 0 : 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2)).catch((e) => { console.error(`ERROR INTERNAL ${e.stack}`); return 1; });
}
