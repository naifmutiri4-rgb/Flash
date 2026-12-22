// Decoder for the PNG files Playwright makes (8 bit RGB or RGBA, not interlaced). Avoids a dependency.
import zlib from 'node:zlib';

export function decode(buffer) {
  let at = 8; let width; let height; let channels; const parts = [];
  while (at < buffer.length) {
    const length = buffer.readUInt32BE(at); const type = buffer.toString('latin1', at + 4, at + 8); const data = buffer.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4); channels = { 2: 3, 6: 4 }[data[9]];
      if (data[8] !== 8 || !channels || data[12]) throw new Error('unsupported PNG');
    } else if (type === 'IDAT') parts.push(data);
    at += length + 12;
  }
  const raw = zlib.inflateSync(Buffer.concat(parts)); const stride = width * channels; const out = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)]; const from = y * (stride + 1) + 1; const to = y * stride;
    for (let i = 0; i < stride; i += 1) {
      const a = i >= channels ? out[to + i - channels] : 0; const b = y ? out[to + i - stride] : 0; const c = y && i >= channels ? out[to + i - stride - channels] : 0;
      let add = 0;
      if (filter === 1) add = a; else if (filter === 2) add = b; else if (filter === 3) add = (a + b) >> 1;
      else if (filter === 4) { const p = a + b - c; const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - c); add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[to + i] = (raw[from + i] + add) & 255;
    }
  }
  return { width, height, at: (x, y) => { const i = y * stride + x * channels; return [out[i], out[i + 1], out[i + 2]]; } };
}
const linear = Array.from({ length: 256 }, (_, i) => { const s = i / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
export const luminance = ([r, g, b]) => 0.2126 * linear[r] + 0.7152 * linear[g] + 0.0722 * linear[b];
export const ratio = (a, b) => { const x = luminance(a); const y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const difference = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
