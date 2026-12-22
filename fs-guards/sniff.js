// Content sniffing by structure, never by name.
const at = (b, off, sig) => b.length >= off + sig.length && b.subarray(off, off + sig.length).equals(Buffer.from(sig, 'latin1'));

const ARCHIVES = [
  ['application/zip', 0, 'PK\x03\x04'], ['application/zip', 0, 'PK\x05\x06'], ['application/zip', 0, 'PK\x07\x08'],
  ['application/gzip', 0, '\x1f\x8b'], ['application/x-7z-compressed', 0, '7z\xbc\xaf\x27\x1c'],
  ['application/vnd.rar', 0, 'Rar!\x1a\x07'], ['application/x-xz', 0, '\xfd7zXZ\x00'],
  ['application/x-bzip2', 0, 'BZh'], ['application/zstd', 0, '\x28\xb5\x2f\xfd'], ['application/x-tar', 257, 'ustar'],
];
const BINARY = [
  ['application/x-msdownload', 0, 'MZ'], ['application/x-elf', 0, '\x7fELF'], ['application/pdf', 0, '%PDF-'],
  ['application/wasm', 0, '\x00asm'],
];
export const ARCHIVE_MIMES = new Set(ARCHIVES.map((a) => a[0]));

/** Strict UTF-8 without BOM, NUL or C0 controls other than tab/LF/CR; null if it is not such text. */
export function decodeText(buf) {
  let s;
  try { s = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buf); } catch { return null; }
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if ((c < 32 && c !== 9 && c !== 10 && c !== 13) || c === 127 || c === 0xfeff) return null;
  }
  return s;
}

/** @returns {string|null} MIME type, 'text/plain' for clean UTF-8 text, or null when unknown. */
export function sniffMime(input) {
  const b = Buffer.isBuffer(input) ? input : Buffer.from(input);
  if (!b.length) return null;
  if (at(b, 0, '\x89PNG\r\n\x1a\n')) return 'image/png';
  if (at(b, 0, '\xff\xd8\xff')) return 'image/jpeg';
  if (at(b, 0, 'GIF87a') || at(b, 0, 'GIF89a')) return 'image/gif';
  if (at(b, 0, 'RIFF') && at(b, 8, 'WEBP')) return 'image/webp';
  if (at(b, 0, 'wOF2')) return 'font/woff2';
  if (at(b, 4, 'ftyp')) {
    const size = b.readUInt32BE(0);
    const brands = [];
    for (let i = 8; i + 4 <= Math.min(size, b.length, 256); i += 4) if (i !== 12) brands.push(b.toString('latin1', i, i + 4));
    return brands.includes('avif') || brands.includes('avis') ? 'image/avif' : 'application/octet-stream';
  }
  for (const [mime, off, sig] of [...ARCHIVES, ...BINARY]) if (at(b, off, sig)) return mime;
  const text = decodeText(b);
  if (text === null) return null;
  // Skip whitespace, XML declaration, comments and doctype to find the first element.
  let s = text.trimStart();
  for (let n = 0; n < 50; n++) {
    let end = -1;
    if (s.startsWith('<?')) end = s.indexOf('?>') + 2;
    else if (s.startsWith('<!--')) end = s.indexOf('-->') + 3;
    else if (/^<!doctype\s+svg/i.test(s)) end = s.indexOf('>') + 1;
    else break;
    if (end < 3) break;
    s = s.slice(end).trimStart();
  }
  if (/^<([a-z][\w.-]*:)?svg[\s>/]/i.test(s)) return 'image/svg+xml';
  if (/^<(!doctype|html|head|body|script|iframe|meta|link|style|title)\b/i.test(s)) return 'text/html';
  if (/^[[{]/.test(s)) { try { JSON.parse(text); return 'application/json'; } catch { /* css or text */ } }
  return 'text/plain';
}
