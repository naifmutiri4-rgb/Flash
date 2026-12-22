// Makes photos small enough for a shop page before they are uploaded: longest side 1600px, WebP. Uses only the browser's own decoder and canvas.
export const MAX_SIDE = 1600;
const KINDS = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
/** Logos and icons this small gain nothing and would only lose sharpness. */
const SMALL = 100 * 1024;
export const canShrink = (file) => KINDS.includes(file.type);

/** True for animated PNG, WebP and AVIF: a canvas would keep only their first frame. */
export function isAnimated(bytes) {
  const text = (at, n) => String.fromCharCode(...bytes.subarray(at, at + n));
  if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') return text(12, 4) === 'VP8X' && (bytes[20] & 2) !== 0;
  if (text(1, 3) === 'PNG') {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let at = 8; at + 8 <= bytes.length;) { const kind = text(at + 4, 4); if (kind === 'acTL') return true; if (kind === 'IDAT') return false; at += 12 + view.getUint32(at); }
    return false;
  }
  if (text(4, 4) === 'ftyp') return text(8, Math.min(bytes.length, 64) - 8).includes('avis');
  return false;
}
export function fit(width, height, max = MAX_SIDE) {
  const k = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}

/** Returns the smaller file, or the original whenever shrinking is impossible or does not help. Never throws. */
export async function shrinkImage(file) {
  if (!canShrink(file) || file.size < SMALL) return file;
  let bitmap; const canvas = document.createElement('canvas');
  try {
    if (file.type !== 'image/jpeg' && isAnimated(new Uint8Array(await file.arrayBuffer()))) return file;
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); // turns the pixels the way the camera was held
    Object.assign(canvas, fit(bitmap.width, bitmap.height));
    const pen = canvas.getContext('2d'); pen.imageSmoothingQuality = 'high'; pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done) => { canvas.toBlob(done, 'image/webp', 0.85); });
    // A browser that cannot write WebP answers with PNG.
    if (blob?.type !== 'image/webp' || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '') || 'image'}.webp`, { type: 'image/webp' });
  } catch { return file; } finally { bitmap?.close(); canvas.width = 0; }
}
