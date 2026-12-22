import { crc32, deflateRawSync, deflateSync } from 'node:zlib';

/** Writes a ZIP byte by byte, so every field can lie. */
export function makeZip(entries, { comment = '' } = {}) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.isBuffer(e.name) ? e.name : Buffer.from(e.name, 'utf8');
    const data = Buffer.from(e.data ?? '');
    const method = e.method ?? 8;
    const body = e.body ?? (method === 8 ? deflateRawSync(data) : data);
    const flags = e.flags ?? 0x800, crc = e.crc ?? crc32(data), size = e.size ?? data.length, csize = e.csize ?? body.length;
    const extra = e.extra ?? Buffer.alloc(0);
    const l = Buffer.alloc(30);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt16LE(flags, 6); l.writeUInt16LE(method, 8);
    l.writeUInt32LE(crc, 14); l.writeUInt32LE(csize, 18); l.writeUInt32LE(size >>> 0, 22); l.writeUInt16LE(name.length, 26);
    locals.push(l, name, body);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(0x0314, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(flags, 8); c.writeUInt16LE(method, 10);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(csize, 20); c.writeUInt32LE(size >>> 0, 24); c.writeUInt16LE(name.length, 28); c.writeUInt16LE(extra.length, 30);
    c.writeUInt32LE(((e.mode ?? 0o100644) << 16) >>> 0, 38); c.writeUInt32LE(offset, 42);
    centrals.push(c, name, extra);
    offset += 30 + name.length + body.length;
  }
  const cd = Buffer.concat(centrals), end = Buffer.alloc(22), text = Buffer.from(comment);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16); end.writeUInt16LE(text.length, 20);
  return Buffer.concat([...locals, cd, end, text]);
}

export function makePng(width = 2, height = 2, extra = []) {
  const chunk = (type, data) => {
    const b = Buffer.concat([Buffer.from(type, 'latin1'), data]), out = Buffer.alloc(b.length + 8);
    out.writeUInt32BE(data.length, 0); b.copy(out, 4); out.writeUInt32BE(crc32(b), b.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 0;
  const raw = Buffer.alloc(Math.min(height, 64) * (Math.min(width, 64) + 1));
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', head), ...extra.map(([t, d]) => chunk(t, Buffer.from(d))), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

export const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path fill="#123456" d="M0 0h10v10z"/></svg>';
export const ROOT = '[data-fs-theme="nova"]';

export function manifest(over = {}) {
  return {
    id: 'nova', version: '1.0.0', name: { ar: 'نوفا', en: 'Nova' }, description: { ar: 'وصف', en: 'Description' },
    author: 'FS', license: 'MIT', contract: '^1.0.0', pages: ['home', 'product'], css: ['tokens.css', 'styles.css'],
    schema: 'theme.schema.json', assets: ['assets/preview.svg'], preview: 'assets/preview.svg', supports: { rtl: true, ltr: true }, ...over,
  };
}

/** A valid package; `over` replaces, adds or (with null) removes files. */
export function theme(over = {}, m = {}) {
  const files = {
    'manifest.json': JSON.stringify(manifest(m)),
    'tokens.css': `${ROOT} { --fs-custom-color-primary: #1f4bd8; --fs-custom-color-on-primary: #ffffff; }`,
    'styles.css': `${ROOT} .fs-hero { padding-block: 2rem; }`,
    'theme.schema.json': JSON.stringify({ $version: '1.0.0', groups: [] }),
    'assets/preview.svg': SVG, ...over,
  };
  return new Map(Object.entries(files).filter(([, v]) => v !== null).map(([k, v]) => [k, Buffer.from(v)]));
}
