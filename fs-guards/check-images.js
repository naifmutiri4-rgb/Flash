// Structural checks for uploaded images: real type, dimensions before decoding, polyglots.
import { crc32 } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { sniffMime } from './sniff.js';
import { checkSvg } from './sanitize-svg.js';

const LIMITS = JSON.parse(readFileSync(new URL('./budgets.json', import.meta.url), 'utf8')).image;
export const IMAGE_EXT = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif', 'image/svg+xml': 'svg',
};
class Bad extends Error { constructor(code, message) { super(message); this.code = code; } }
const bad = (code, message) => { throw new Bad(code, message); };

function png(b) {
  let i = 8, dim = null, sawData = false;
  while (i < b.length) {
    if (i + 12 > b.length) bad('IMAGE_CORRUPT', 'truncated PNG');
    const len = b.readUInt32BE(i), type = b.toString('latin1', i + 4, i + 8), end = i + 12 + len;
    if (end > b.length) bad('IMAGE_CORRUPT', 'truncated PNG chunk');
    if (crc32(b.subarray(i + 4, end - 4)) !== b.readUInt32BE(end - 4)) bad('IMAGE_CORRUPT', `bad CRC in PNG chunk ${type}`);
    if (!dim) { if (type !== 'IHDR' || len !== 13) bad('IMAGE_CORRUPT', 'PNG without IHDR'); dim = [b.readUInt32BE(i + 8), b.readUInt32BE(i + 12)]; }
    if (type === 'IDAT') sawData = true;
    if (type === 'IEND') {
      if (end !== b.length) bad('IMAGE_TRAILING_DATA', 'data after the end of the PNG');
      if (!sawData) bad('IMAGE_CORRUPT', 'PNG without image data');
      return dim;
    }
    i = end;
  }
  return bad('IMAGE_CORRUPT', 'PNG without IEND');
}

function jpeg(b) {
  let i = 2, dim = null;
  while (i < b.length) {
    if (b[i] !== 0xff) bad('IMAGE_CORRUPT', 'invalid JPEG marker');
    while (b[i] === 0xff) i++;
    const m = b[i++];
    if (m === undefined) break;
    if (m === 0xd9) {
      if (!dim) bad('IMAGE_CORRUPT', 'JPEG without frame');
      // Cameras append further JPEGs (multi-picture format) or zero padding. Anything else is a polyglot.
      const rest = b.subarray(i);
      if (rest.length && !(rest[0] === 0xff && rest[1] === 0xd8) && !rest.every((x) => x === 0)) bad('IMAGE_TRAILING_DATA', 'data after the end of the JPEG');
      return dim;
    }
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) continue;
    if (i + 2 > b.length) break;
    const len = b.readUInt16BE(i);
    if (len < 2 || i + len > b.length) break;
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) {
      if (len < 8) break;
      const d = [b.readUInt16BE(i + 5), b.readUInt16BE(i + 3)];
      if (dim) bad('IMAGE_CORRUPT', 'JPEG with several frames');
      dim = d;
    }
    i += len;
    if (m === 0xda) while (i < b.length && !(b[i] === 0xff && b[i + 1] !== 0 && !(b[i + 1] >= 0xd0 && b[i + 1] <= 0xd7))) i++;
  }
  return bad('IMAGE_CORRUPT', 'truncated JPEG');
}

function gif(b) {
  if (b.length < 14) bad('IMAGE_CORRUPT', 'truncated GIF');
  const dim = [b.readUInt16LE(6), b.readUInt16LE(8)];
  let i = 13 + (b[10] & 0x80 ? 3 * 2 ** ((b[10] & 7) + 1) : 0);
  const blocks = () => { while (i < b.length && b[i] !== 0) i += b[i] + 1; i++; };
  while (i < b.length) {
    const t = b[i++];
    if (t === 0x3b) { if (i !== b.length) bad('IMAGE_TRAILING_DATA', 'data after the end of the GIF'); return dim; }
    if (t === 0x21) { i++; blocks(); }
    else if (t === 0x2c) {
      if (i + 9 > b.length) break;
      const w = b.readUInt16LE(i) + b.readUInt16LE(i + 4), h = b.readUInt16LE(i + 2) + b.readUInt16LE(i + 6);
      dim[0] = Math.max(dim[0], w); dim[1] = Math.max(dim[1], h);
      const f = b[i + 8];
      i += 9 + (f & 0x80 ? 3 * 2 ** ((f & 7) + 1) : 0) + 1;
      blocks();
    } else bad('IMAGE_CORRUPT', 'invalid GIF block');
  }
  return bad('IMAGE_CORRUPT', 'truncated GIF');
}

function webp(b) {
  const size = b.readUInt32LE(4) + 8;
  if (size > b.length) bad('IMAGE_CORRUPT', 'truncated WebP');
  if (size + (size & 1) < b.length) bad('IMAGE_TRAILING_DATA', 'data after the end of the WebP');
  const dims = [];
  let sawData = false;
  for (let i = 12; i < size;) {
    if (i + 8 > size) bad('IMAGE_CORRUPT', 'truncated WebP chunk');
    const type = b.toString('latin1', i, i + 4), len = b.readUInt32LE(i + 4), d = i + 8;
    if (d + len > size) bad('IMAGE_CORRUPT', 'truncated WebP chunk');
    const u24 = (o) => b.readUIntLE(o, 3);
    if (type === 'VP8X' && len >= 10) dims.push([u24(d + 4) + 1, u24(d + 7) + 1]);
    else if (type === 'VP8 ' && len >= 10) {
      if (b[d + 3] !== 0x9d || b[d + 4] !== 0x01 || b[d + 5] !== 0x2a) bad('IMAGE_CORRUPT', 'invalid VP8 frame');
      dims.push([b.readUInt16LE(d + 6) & 0x3fff, b.readUInt16LE(d + 8) & 0x3fff]); sawData = true;
    } else if (type === 'VP8L' && len >= 5) {
      if (b[d] !== 0x2f) bad('IMAGE_CORRUPT', 'invalid VP8L frame');
      const bits = b.readUInt32LE(d + 1);
      dims.push([(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]); sawData = true;
    } else if (type === 'ANMF' && len >= 16) { dims.push([u24(d + 6) + 1, u24(d + 9) + 1]); sawData = true; }
    i = d + len + (len & 1);
  }
  if (!sawData) bad('IMAGE_CORRUPT', 'WebP without image data');
  return [Math.max(...dims.map((x) => x[0])), Math.max(...dims.map((x) => x[1]))];
}

function avif(b) {
  const dims = [];
  let sawData = false;
  const walk = (start, end, depth) => {
    for (let i = start; i < end;) {
      if (i + 8 > end) bad('IMAGE_CORRUPT', 'truncated AVIF box');
      let len = b.readUInt32BE(i), head = 8;
      const type = b.toString('latin1', i + 4, i + 8);
      if (len === 1) { if (i + 16 > end) bad('IMAGE_CORRUPT', 'truncated AVIF box'); len = Number(b.readBigUInt64BE(i + 8)); head = 16; }
      else if (len === 0) len = end - i;
      if (len < head || i + len > end) bad('IMAGE_CORRUPT', 'invalid AVIF box');
      if (depth === 0 && !['ftyp', 'meta', 'mdat', 'moov', 'free', 'skip', 'styp', 'sidx', 'moof'].includes(type)) bad('IMAGE_TRAILING_DATA', 'unknown data in the AVIF file');
      if (type === 'mdat') sawData = true;
      if (type === 'meta') walk(i + head + 4, i + len, depth + 1);
      if (type === 'iprp' || type === 'ipco') walk(i + head, i + len, depth + 1);
      if (type === 'ispe' && len >= head + 12) dims.push([b.readUInt32BE(i + head + 4), b.readUInt32BE(i + head + 8)]);
      i += len;
    }
  };
  walk(0, b.length, 0);
  if (!dims.length || !sawData) bad('IMAGE_CORRUPT', 'AVIF without image data');
  return [Math.max(...dims.map((x) => x[0])), Math.max(...dims.map((x) => x[1]))];
}

const PARSERS = { 'image/png': png, 'image/jpeg': jpeg, 'image/gif': gif, 'image/webp': webp, 'image/avif': avif };

function embedded(b) {
  const s = b.toString('latin1').toLowerCase();
  for (const sig of ['<script', '<?php', '<!doctype html', '<html', '%pdf-', '<svg']) if (s.includes(sig)) return sig;
  // ZIP readers look for the end record from the back of the file.
  for (let i = b.lastIndexOf('PK\x05\x06', undefined, 'latin1'); i >= 0; i = i ? b.lastIndexOf('PK\x05\x06', i - 1, 'latin1') : -1) {
    if (i + 22 <= b.length && i + 22 + b.readUInt16LE(i + 20) === b.length) return 'zip';
  }
  return null;
}

/** Checks one image whatever its source. `declaredName` only has to agree on the extension. */
export function checkUpload(input, declaredName) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input ?? []);
  const out = { ok: false, mime: null, ext: null, width: null, height: null, errors: [] };
  const fail = (code, message) => out.errors.push({ code, message });
  if (!buf.length) { fail('IMAGE_EMPTY', 'empty file'); return out; }
  if (buf.length > LIMITS.bytes) { fail('IMAGE_TOO_LARGE', `larger than ${LIMITS.bytes} bytes`); return out; }
  const mime = sniffMime(buf);
  if (!Object.hasOwn(IMAGE_EXT, mime ?? '')) { fail('IMAGE_TYPE', `${mime ?? 'unknown content'} is not an accepted image`); return out; }
  out.mime = mime;
  out.ext = IMAGE_EXT[mime];
  if (declaredName !== undefined && declaredName !== null && declaredName !== '') {
    const name = String(declaredName);
    const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase();
    if (/[\u0000-\u001f\u007f/\\]/.test(name)) fail('IMAGE_NAME', 'invalid file name');
    if ((ext === 'jpeg' ? 'jpg' : ext) !== out.ext) fail('IMAGE_EXT_MISMATCH', `the content is ${out.ext}, the name says ${ext ?? 'nothing'}`);
  }
  if (mime === 'image/svg+xml') {
    const r = checkSvg(buf);
    out.width = r.width; out.height = r.height;
    out.errors.push(...r.errors);
  } else {
    try {
      const [w, h] = PARSERS[mime](buf);
      out.width = w; out.height = h;
      if (w < LIMITS.minDimension || h < LIMITS.minDimension || w > LIMITS.maxDimension || h > LIMITS.maxDimension || w * h > LIMITS.maxPixels) {
        fail('IMAGE_DIMENSIONS', `${w}x${h} is outside the limits (${LIMITS.maxDimension}px per side, ${LIMITS.maxPixels} pixels)`);
      }
    } catch (e) { fail(e instanceof Bad ? e.code : 'IMAGE_CORRUPT', e.message); }
    const sig = embedded(buf);
    if (sig) fail('IMAGE_POLYGLOT', `embedded ${sig} content`);
  }
  out.ok = out.errors.length === 0;
  return out;
}
