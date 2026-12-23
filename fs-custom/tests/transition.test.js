import test from 'node:test';
import assert from 'node:assert/strict';
import { glob, readFile } from 'node:fs/promises';

test('nothing turns on browser transitions between pages: the browser drops them on slow or quick navigations before any of our scripts runs, and each one is a page error', async () => {
  const root = new URL('../../', import.meta.url);
  let seen = 0;
  for (const dir of ['fs-custom', 'fs-core', 'fs-tokens', 'fs-themes', 'fs-storefront']) {
    for await (const file of glob(`${dir}/**/*.{css,js}`, { cwd: root, exclude: (name) => /^(tests|node_modules)$/.test(name) })) {
      seen += 1;
      assert.doesNotMatch(await readFile(new URL(file, root), 'utf8'), /@view-transition/, file);
    }
  }
  assert.ok(seen > 50, `${seen} files read`);
});
