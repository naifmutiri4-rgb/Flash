// Reads a theme package from a ZIP or a directory into Map<path, Buffer>, and hashes it.
import { createHash } from 'node:crypto';
import { crc32 } from 'node:zlib';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fromBufferPromise } from 'yauzl';
import { GuardError } from './errors.js';
import { sniffMime, ARCHIVE_MIMES } from './sniff.js';

const LIMITS = JSON.parse(readFileSync(new URL('./budgets.json', import.meta.url), 'utf8')).theme;
export { GuardError };

/** Rejects every name that is not a plain relative path. Returns the path without a trailing slash. */
export function safePath(name) {
  const shown = JSON.stringify(name.slice(0, 120));
  const bad = (code, why) => { throw new GuardError(code, `${shown}: ${why}`, name); };
  if (name.includes('\0')) bad('ZIP_BAD_NAME', 'NUL in the name');
  if (name.includes('\\')) bad('ZIP_BAD_NAME', 'backslash in the name');
  if (/[\u0000-\u001f\u007f]/.test(name)) bad('ZIP_BAD_NAME', 'control character in the name');
  if (name.startsWith('/') || /^[a-z]:/i.test(name)) bad('ZIP_SLIP', 'absolute path');
  const path = name.endsWith('/') ? name.slice(0, -1) : name;
  const parts = path.split('/');
  if (parts.includes('..')) bad('ZIP_SLIP', 'path leaves the package');
  if (!path || parts.some((p) => p === '' || p === '.')) bad('ZIP_BAD_NAME', 'empty or dot segment');
  if (parts.some((p) => /[. ]$/.test(p) || p.includes(':'))) bad('ZIP_BAD_NAME', 'name is ambiguous on some systems');
  if (name.length > 180 || parts.length > 8) bad('ZIP_BAD_NAME', 'path too long or too deep');
  return path;
}

// Names that some file system would treat as one: case, Unicode composition, compatibility forms.
const fold = (p) => p.normalize('NFKC').toLowerCase().normalize('NFKC');
const junk = (p) => p.split('/').some((s) => s === '__MACOSX' || s === '.DS_Store');

class Collector {
  constructor() { this.names = new Map(); this.files = new Map(); this.total = 0; this.entries = 0; }
  entry(name, isDir) {
    if (++this.entries > LIMITS.files * 2) throw new GuardError('PACKAGE_TOO_MANY_FILES', `more than ${LIMITS.files} files`);
    const path = safePath(name);
    const key = fold(path);
    const prev = this.names.get(key);
    if (prev && !(prev.isDir && isDir && prev.path === path)) throw new GuardError('ZIP_DUPLICATE_NAME', `${path} collides with ${prev.path}`, path);
    // Each parent directory must be spelled one way, and must not also be a file.
    const parts = path.split('/');
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join('/');
      const seen = this.names.get(fold(dir));
      if (seen && (!seen.isDir || seen.path !== dir)) throw new GuardError('ZIP_DUPLICATE_NAME', `${dir} collides with ${seen.path}`, path);
      if (!seen) this.names.set(fold(dir), { path: dir, isDir: true });
    }
    this.names.set(key, { path, isDir });
    return path;
  }
  bytes(n, path) {
    this.total += n;
    if (this.total > LIMITS.packageBytes) throw new GuardError('PACKAGE_TOO_LARGE', `package is larger than ${LIMITS.packageBytes} bytes`, path);
  }
  add(path, buf) {
    if (junk(path)) return;
    if (this.files.size >= LIMITS.files) throw new GuardError('PACKAGE_TOO_MANY_FILES', `more than ${LIMITS.files} files`);
    if (ARCHIVE_MIMES.has(sniffMime(buf)) || /\.(zip|jar|gz|tgz|tar|7z|rar|bz2|xz|zst)$/i.test(path)) throw new GuardError('ZIP_NESTED_ARCHIVE', `${path} is an archive`, path);
    this.files.set(path, buf);
  }
}

function stripTopFolder(files) {
  if (files.has('manifest.json')) return files;
  const tops = new Set([...files.keys()].map((p) => (p.includes('/') ? p.slice(0, p.indexOf('/')) : null)));
  const [top] = tops;
  if (tops.size !== 1 || top === null || !files.has(`${top}/manifest.json`)) return files;
  return new Map([...files].map(([p, b]) => [p.slice(top.length + 1), b]));
}

/** @returns {Promise<Map<string,Buffer>>} throws GuardError(code) */
export async function readThemeZip(buffer) {
  if (!Buffer.isBuffer(buffer)) buffer = Buffer.from(buffer ?? []);
  if (buffer.length > LIMITS.packageBytes) throw new GuardError('PACKAGE_TOO_LARGE', `archive is larger than ${LIMITS.packageBytes} bytes`);
  const c = new Collector();
  try {
    const zip = await fromBufferPromise(buffer, { decodeStrings: false, validateEntrySizes: false });
    if (zip.entryCount > LIMITS.files * 2) throw new GuardError('PACKAGE_TOO_MANY_FILES', `more than ${LIMITS.files} files`);
    for await (const entry of zip.eachEntry()) {
      let name;
      try { name = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(entry.fileName); } catch { throw new GuardError('ZIP_BAD_NAME', 'name is not UTF-8'); }
      // Info-ZIP "Unicode path" can give other tools another name than the one checked here.
      if (entry.extraFields.some((f) => f.id === 0x7075)) throw new GuardError('ZIP_BAD_NAME', `${name}: alternative Unicode name`, name);
      const type = (entry.externalFileAttributes >>> 16) & 0xf000;
      if (type === 0xa000) throw new GuardError('ZIP_SYMLINK', `${name} is a symbolic link`, name);
      if (type !== 0 && type !== 0x8000 && type !== 0x4000) throw new GuardError('ZIP_SPECIAL_FILE', `${name} is not a regular file`, name);
      if (entry.generalPurposeBitFlag & 0x2041) throw new GuardError('ZIP_ENCRYPTED', `${name} is encrypted`, name);
      if (entry.compressionMethod !== 0 && entry.compressionMethod !== 8) throw new GuardError('ZIP_METHOD', `${name}: compression method ${entry.compressionMethod}`, name);
      const isDir = name.endsWith('/');
      if (!isDir && type === 0x4000) throw new GuardError('ZIP_SPECIAL_FILE', `${name}: directory without a trailing slash`, name);
      const path = c.entry(name, isDir);
      if (isDir) {
        if (entry.uncompressedSize || entry.compressedSize > 2) throw new GuardError('ZIP_SPECIAL_FILE', `${name}: directory with content`, name);
        continue;
      }
      const stream = await new Promise((res, rej) => zip.openReadStream(entry, (e, s) => (e ? rej(e) : res(s))));
      const chunks = [];
      let size = 0;
      try {
        // Count what is really produced; the declared sizes are only compared at the end.
        for await (const chunk of stream) {
          size += chunk.length;
          c.bytes(chunk.length, path);
          if (size > LIMITS.fileBytes) throw new GuardError('FILE_TOO_LARGE', `${path} is larger than ${LIMITS.fileBytes} bytes`, path);
          if (size > LIMITS.zipRatioMinBytes && size > Math.max(1, entry.compressedSize) * LIMITS.zipRatio) throw new GuardError('ZIP_BOMB', `${path}: compression ratio above ${LIMITS.zipRatio}`, path);
          chunks.push(chunk);
        }
      } finally { stream.destroy(); }
      const buf = Buffer.concat(chunks);
      if (buf.length !== entry.uncompressedSize) throw new GuardError('ZIP_SIZE_MISMATCH', `${path}: declared ${entry.uncompressedSize} bytes, found ${buf.length}`, path);
      if (crc32(buf) !== entry.crc32) throw new GuardError('ZIP_CORRUPT', `${path}: CRC mismatch`, path);
      c.add(path, buf);
    }
  } catch (e) {
    if (e instanceof GuardError) throw e;
    if (/encrypt/i.test(e.message)) throw new GuardError('ZIP_ENCRYPTED', e.message);
    throw new GuardError('ZIP_INVALID', e.message);
  }
  if (!c.files.size) throw new GuardError('PACKAGE_EMPTY', 'the archive has no files');
  return stripTopFolder(c.files);
}

/** @returns {Map<string,Buffer>} throws GuardError(code) */
export function readThemeDir(dir) {
  const c = new Collector();
  let st;
  try { st = lstatSync(dir); } catch { throw new GuardError('PACKAGE_NOT_FOUND', `${dir} does not exist`); }
  if (!st.isDirectory()) throw new GuardError('PACKAGE_NOT_FOUND', `${dir} is not a directory`);
  const walk = (rel) => {
    for (const name of readdirSync(join(dir, rel)).sort()) {
      const path = rel ? `${rel}/${name}` : name;
      const s = lstatSync(join(dir, path));
      if (s.isSymbolicLink()) throw new GuardError('ZIP_SYMLINK', `${path} is a symbolic link`, path);
      if (!s.isDirectory() && !s.isFile()) throw new GuardError('ZIP_SPECIAL_FILE', `${path} is not a regular file`, path);
      c.entry(path, s.isDirectory());
      if (s.isDirectory()) { walk(path); continue; }
      if (s.size > LIMITS.fileBytes) throw new GuardError('FILE_TOO_LARGE', `${path} is larger than ${LIMITS.fileBytes} bytes`, path);
      c.bytes(s.size, path);
      c.add(path, readFileSync(join(dir, path)));
    }
  };
  walk('');
  if (!c.files.size) throw new GuardError('PACKAGE_EMPTY', `${dir} has no files`);
  return c.files;
}

/** sha256 over `path\0length\0bytes` of every file, sorted by the bytes of the path. */
export function hashFiles(files) {
  const h = createHash('sha256');
  const list = [...files].map(([p, b]) => [Buffer.from(p, 'utf8'), Buffer.from(b)]).sort((a, b) => Buffer.compare(a[0], b[0]));
  for (const [p, b] of list) { h.update(p); h.update(`\0${b.length}\0`); h.update(b); }
  return h.digest('hex');
}
