import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { bundleModules } from '../lib/bundle-js.js';
import { getBuild, serveAsset } from '../assets.js';

const from = (files) => (f) => { if (!(f in files)) throw new Error(`missing ${f}`); return files[f]; };
const run = (code, out = []) => { vm.runInNewContext(code, { out }); return out; };

test('imports, renames, re-exports, namespaces and cycles behave as separate modules do', async () => {
  const code = await bundleModules('a/main.js', from({
    'a/main.js': "import { x as y, up } from '../b/x.js';\nimport * as all from '../b/index.js';\nimport { ping } from '../b/ping.js';\nout.push(y, up(), Object.keys(all).sort().join(), all.z, new all.K().k, ping(2));",
    'b/x.js': "export const x = 1;\nlet n = 0;\nexport function up() { return ++n; }",
    'b/index.js': "export { x as z } from './x.js';\nexport class K { k = 'k'; }\nconst own = 5;\nexport { own, own as same };",
    'b/ping.js': "import { pong } from './pong.js';\nexport function ping(n) { return n ? pong(n - 1) : 'end'; }",
    'b/pong.js': "import { ping } from './ping.js';\nexport function pong(n) { return ping(n); }"
  }));
  assert.deepEqual(run(code), [1, 1, 'K,own,same,z', 1, 'k', 'end']);
});

test('comments on their own lines are left out, code and text beside or like them stay', async () => {
  const code = await bundleModules('a.js', from({ 'a.js': "// secret one\n/**\n * secret two\n */\nconst url = 'https://x.test/*'; // kept\n  /* secret three */\nconst re = /\\/\\*a/;\n/* secret four */ out.push(url, re.source);\n" }));
  assert.doesNotMatch(code, /secret (one|two|three)/);
  assert.match(code, /secret four \*\/ out/); assert.match(code, /\/\/ kept/);
  assert.deepEqual(run(code), ['https://x.test/*', '\\/\\*a']);
});

test('the browser gets only what it draws or wires itself, not the sections and forms of the dashboard', async () => {
  const read = (f) => readFile(new URL(`../../${f}`, import.meta.url), 'utf8');
  const code = await bundleModules('fs-storefront/client/main.js', read);
  assert.match(code, /^\/\/ fs-custom\/loading\/skeletons\.js$/m);
  assert.doesNotMatch(code, /^\/\/ fs-(?:custom\/(?:schema|home|marketing|plans|sections|index)|admin|server)/m);
  assert.doesNotThrow(() => new vm.Script(code));
});

test('syntax it does not know is refused, never guessed', async () => {
  for (const src of ["export default 1;", "export * from './b.js';", "import x from './b.js';", "const m = import('./b.js');", "console.log(import.meta.url);", "import './b.js';"]) {
    await assert.rejects(bundleModules('a.js', from({ 'a.js': src, 'b.js': '' })), /cannot be bundled/, src);
  }
});

test('the real storefront script is one file and exports the same names as the modules', async () => {
  const build = await getBuild();
  assert.match(build.main, /^\/assets\/bundle\/storefront\.[0-9a-f]{12}\.js$/);
  assert.deepEqual(build.preload, [build.main]);
  const res = await serveAsset(build.main, { host: 'store' });
  assert.equal(res.status, 200); assert.match(res.headers['cache-control'], /immutable/); assert.match(res.headers['content-type'], /javascript/);
  assert.equal(await serveAsset(build.main, { host: 'platform' }), null);
  assert.equal(await serveAsset('/assets/bundle/storefront.000000000000.js', { host: 'store' }), null);
  const read = (f) => readFile(new URL(`../../${f}`, import.meta.url), 'utf8');
  for (const index of ['fs-core/index.js', 'fs-custom/index.js', 'fs-core/client/index.js', 'fs-custom/client/index.js']) {
    const code = await bundleModules(index, read); const real = await import(`../../${index}`);
    const M = vm.runInNewContext(`${code};M`, { URL, URLSearchParams, Intl, console, setTimeout, clearTimeout });
    assert.deepEqual(Object.keys(M.at(-1)).sort(), Object.keys(real).sort(), index);
    for (const k of Object.keys(real)) assert.equal(typeof M.at(-1)[k], typeof real[k], `${index}: ${k}`);
  }
});
