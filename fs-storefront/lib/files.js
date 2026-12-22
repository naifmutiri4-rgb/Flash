// Safe static file access: allow-list by prefix + extension, then realpath containment.
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const MIME = {
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};
export const IMAGE_EXT = ['.svg', '.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.ico'];

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/** Decode a URL path once; returns null for anything that is not a plain, normalised, forward-slash path. */
export function cleanPath(pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch { return null; }
  if (!p.startsWith('/') || /[\0-\x1f\x7f\\%]/.test(p) || p.includes('//')) return null;
  if (p.split('/').some((s) => s === '..' || (s.startsWith('.') && s !== ''))) return null;
  return p;
}

/** Resolve rel inside base; follow symlinks and require the real target to stay inside the real base. */
export async function resolveInside(base, rel) {
  const full = path.resolve(base, rel);
  try {
    const [realBase, real] = await Promise.all([fs.realpath(base), fs.realpath(full)]);
    if (!real.startsWith(realBase + path.sep)) return null;
    // A symlink that lands on a sibling directory inside the base (e.g. tests/) is refused as well.
    if (path.relative(realBase, real) !== path.relative(path.resolve(base), full)) return null;
    return (await fs.stat(real)).isFile() ? real : null;
  } catch { return null; }
}

export async function walk(dir, filter) {
  const out = [];
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries.sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (e.name === 'tests' || e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(full, filter));
    else if (e.isFile() && filter(full)) out.push(full);
  }
  return out;
}
