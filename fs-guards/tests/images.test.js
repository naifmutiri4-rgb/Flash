import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSvg } from '../sanitize-svg.js';
import { checkUpload } from '../check-images.js';
import { sniffMime } from '../sniff.js';
import { makePng, makeZip, SVG } from './helpers.js';

const wrap = (inner, attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10" ${attrs}>${inner}</svg>`;
const svg = (s) => checkSvg(Buffer.from(s));

for (const [name, s] of Object.entries({
  plain: SVG, declaration: `<?xml version="1.0" encoding="UTF-8"?>\n<!-- logo -->${SVG}`,
  gradient: wrap('<defs><linearGradient id="g"><stop offset="0" stop-color="#fff"/></linearGradient></defs><rect fill="url(#g)" width="10" height="10"/>'),
  use: wrap('<defs><path id="p" d="M0 0"/></defs><use href="#p"/><use xlink:href="#p"/>'),
  style: wrap('<g style="mask-type:luminance;fill:#fff"><title>شعار</title></g>'),
})) test(`svg: accepts ${name}`, () => assert.deepEqual(svg(s).errors, []));

const bad = {
  script: ['SVG_ELEMENT', wrap('<script>alert(1)</script>')], 'prefixed script': ['SVG_ELEMENT', `<s:svg xmlns:s="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><s:script/></s:svg>`],
  'upper case script': ['SVG_ELEMENT', wrap('<SCRIPT/>')], 'html namespace': ['SVG_ELEMENT', wrap('<g xmlns="http://www.w3.org/1999/xhtml"/>')],
  foreignObject: ['SVG_ELEMENT', wrap('<foreignObject/>')], image: ['SVG_ELEMENT', wrap('<image href="#a"/>')], link: ['SVG_ELEMENT', wrap('<a href="#x"/>')],
  'style element': ['SVG_ELEMENT', wrap('<style>*{}</style>')], 'animated href': ['SVG_ELEMENT', wrap('<use href="#a"><animate attributeName="href" to="javascript:alert(1)"/></use>')], set: ['SVG_ELEMENT', wrap('<set attributeName="onload" to="x"/>')],
  feImage: ['SVG_ELEMENT', wrap('<filter id="f"><feImage href="#x"/></filter>')],
  onload: ['SVG_EVENT_HANDLER', wrap('', 'onload="alert(1)"')], onclick: ['SVG_EVENT_HANDLER', wrap('<path onclick="x"/>')],
  'external use': ['SVG_EXTERNAL_REF', wrap('<use href="https://evil.test/x.svg#a"/>')], 'xlink data': ['SVG_EXTERNAL_REF', wrap('<use xlink:href="data:image/svg+xml,x#a"/>')],
  'javascript with entity': ['SVG_EXTERNAL_REF', wrap('<use href="java&#115;cript:alert(1)"/>')], 'other prefix for xlink': ['SVG_EXTERNAL_REF', wrap('<use xmlns:q="http://www.w3.org/1999/xlink" q:href="//evil.test/x"/>')],
  'style url': ['SVG_EXTERNAL_REF', wrap('<g style="fill:url(https://evil.test/x)"/>')], 'attribute url': ['SVG_EXTERNAL_REF', wrap('<g filter="url(//evil.test/x#a)"/>')],
  'escaped style url': ['SVG_VALUE', wrap('<g style="fill:u\\72l(//evil.test/x)"/>')], 'style property': ['SVG_STYLE', wrap('<g style="position:fixed"/>')], 'style image-set': ['SVG_VALUE', wrap(`<g style="fill:image-set('//evil.test/x' 1x)"/>`)],
  doctype: ['SVG_DOCTYPE', `<!DOCTYPE svg>${SVG}`], 'entity bomb': [['SVG_DOCTYPE', 'SVG_PARSE'], `<!DOCTYPE svg [<!ENTITY a "aaaa"><!ENTITY b "&a;&a;">]>${wrap('<text>&b;</text>')}`],
  stylesheet: ['SVG_PI', `<?xml-stylesheet href="https://evil.test/x.css"?>${SVG}`], cdata: ['SVG_CDATA', wrap('<text><![CDATA[<script>]]></text>')],
  'xml:base': ['SVG_ATTRIBUTE', wrap('<g xml:base="https://evil.test/"/>')], 'foreign namespace': ['SVG_ATTRIBUTE', wrap('<g xmlns:x="urn:x"/>')], 'unknown attribute': ['SVG_ATTRIBUTE', wrap('<g formaction="x"/>')],
  'not closed': ['SVG_PARSE', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><g></svg>'], 'no namespace': ['SVG_ELEMENT', '<svg viewBox="0 0 1 1"/>'], 'no size': ['SVG_DIMENSIONS', '<svg xmlns="http://www.w3.org/2000/svg"/>'], 'huge size': ['SVG_DIMENSIONS', wrap('').replace('0 0 10 10', '0 0 99999 1')],
  'use bomb': ['SVG_TOO_COMPLEX', wrap('<g id="a"><path d="M0 0"/></g><g id="b"><use href="#a"/><use href="#a"/></g><g id="c"><use href="#b"/><use href="#b"/></g>')],
  'other encoding': ['SVG_ENCODING', `<?xml version="1.0" encoding="utf-7"?>${SVG}`],
};
for (const [name, [code, s]] of Object.entries(bad)) test(`svg: rejects ${name}`, () => { const r = svg(s); assert.equal(r.ok, false); assert.ok(r.errors.some((e) => [code].flat().includes(e.code)), JSON.stringify(r.errors)); });
test('svg: rejects UTF-16', () => assert.equal(checkSvg(Buffer.from(`\ufeff${SVG}`, 'utf16le')).ok, false));

const jpeg = (w = 4, h = 3) => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 0x11, 0, 0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0, 1, 2, 0xff, 0, 3, 0xff, 0xd9])]);
const gif = () => Buffer.from([...Buffer.from('GIF89a'), 5, 0, 6, 0, 0, 0, 0, 0x2c, 0, 0, 0, 0, 5, 0, 6, 0, 0, 2, 1, 0, 0, 0x3b]);
const riff = (type, data) => { const c = Buffer.alloc(8 + data.length + (data.length & 1)); c.write(type, 0, 'latin1'); c.writeUInt32LE(data.length, 4); data.copy(c, 8); const h = Buffer.alloc(12); h.write('RIFF', 0); h.writeUInt32LE(4 + c.length, 4); h.write('WEBP', 8); return Buffer.concat([h, c]); };
const webp = () => riff('VP8L', Buffer.from([0x2f, 6, 0x40, 1, 0, 0]));
const box = (type, ...d) => { const b = Buffer.concat(d), h = Buffer.alloc(8); h.writeUInt32BE(b.length + 8, 0); h.write(type, 4, 'latin1'); return Buffer.concat([h, b]); };
const avif = () => { const ispe = Buffer.alloc(12); ispe.writeUInt32BE(9, 4); ispe.writeUInt32BE(8, 8); return Buffer.concat([box('ftyp', Buffer.from('avif\0\0\0\0mif1avif')), box('meta', Buffer.alloc(4), box('iprp', box('ipco', box('ispe', ispe)))), box('mdat', Buffer.from('data'))]); };

test('images: reads type and dimensions', () => {
  const dims = (b, n) => { const r = checkUpload(b, n); assert.deepEqual(r.errors, [], n); return [r.ext, r.width, r.height]; };
  assert.deepEqual(dims(makePng(20, 10), 'a.png'), ['png', 20, 10]);
  assert.deepEqual(dims(jpeg(), 'صورة.JPEG'), ['jpg', 4, 3]);
  assert.deepEqual(dims(gif(), 'a.gif'), ['gif', 5, 6]);
  assert.deepEqual(dims(webp(), 'a.webp'), ['webp', 7, 6]);
  assert.deepEqual(dims(avif(), 'a.avif'), ['avif', 9, 8]);
  assert.deepEqual(dims(Buffer.from(SVG), 'a.svg'), ['svg', 10, 10]);
  assert.deepEqual(dims(makePng(), undefined), ['png', 2, 2]);
});
const cat = (a, b) => Buffer.concat([a, Buffer.from(b)]);
const badImages = {
  'huge dimensions': ['IMAGE_DIMENSIONS', makePng(60000, 60000), 'a.png'], 'too many pixels': ['IMAGE_DIMENSIONS', makePng(7999, 7999), 'a.png'], 'zero size': ['IMAGE_DIMENSIONS', makePng(0, 5), 'a.png'],
  'huge SVG': ['SVG_DIMENSIONS', Buffer.from(SVG.replace('0 0 10 10', '0 0 1e9 1')), 'a.svg'],
  'png + zip': ['IMAGE_TRAILING_DATA', cat(makePng(), makeZip([{ name: 'a', data: 'b' }])), 'a.png'], 'png + html': ['IMAGE_TRAILING_DATA', cat(makePng(), '<script>'), 'a.png'],
  'script in PNG text': ['IMAGE_POLYGLOT', makePng(2, 2, [['tEXt', 'Comment\0<ScRiPt>alert(1)</script>']]), 'a.png'],
  'jpeg + zip': ['IMAGE_POLYGLOT', cat(jpeg(), makeZip([{ name: 'a', data: 'b' }])), 'a.jpg'], 'jpeg + php': ['IMAGE_TRAILING_DATA', cat(jpeg(), '<?php'), 'a.jpg'],
  'gif + js': ['IMAGE_TRAILING_DATA', cat(gif(), '/*x*/=1'), 'a.gif'], 'webp + data': ['IMAGE_TRAILING_DATA', cat(webp(), 'zzzz'), 'a.webp'], 'avif + data': ['IMAGE_CORRUPT', cat(avif(), 'zzzz'), 'a.avif'],
  'gif/js polyglot': ['IMAGE_CORRUPT', Buffer.from('GIF89a/*\0\0\0\0\0*/=1;alert(1)'), 'a.gif'],
  'truncated PNG': ['IMAGE_CORRUPT', makePng().subarray(0, 40), 'a.png'], 'truncated JPEG': ['IMAGE_CORRUPT', jpeg().subarray(0, 20), 'a.jpg'], 'magic only': ['IMAGE_CORRUPT', Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), 'a.png'],
  'wrong extension': ['IMAGE_EXT_MISMATCH', makePng(), 'a.jpg'], 'no extension': ['IMAGE_EXT_MISMATCH', makePng(), 'a'], 'php name': ['IMAGE_EXT_MISMATCH', makePng(), 'a.png.php'], 'NUL name': ['IMAGE_NAME', makePng(), 'a\0.png'],
  html: ['IMAGE_TYPE', Buffer.from('<!doctype html>'), 'a.png'], pdf: ['IMAGE_TYPE', Buffer.from('%PDF-1.7'), 'a.png'], heic: ['IMAGE_TYPE', box('ftyp', Buffer.from('heic\0\0\0\0mif1heic')), 'a.png'], empty: ['IMAGE_EMPTY', Buffer.alloc(0), 'a.png'], big: ['IMAGE_TOO_LARGE', Buffer.alloc(5242881), 'a.png'],
};
for (const [name, [code, b, n]] of Object.entries(badImages)) test(`images: rejects ${name}`, () => { const r = checkUpload(b, n); assert.equal(r.ok, false); assert.ok(r.errors.some((e) => e.code === code), JSON.stringify(r.errors)); });
test('images: every truncation of every format is handled without a crash', () => {
  for (const b of [makePng(), jpeg(), gif(), webp(), avif()]) for (let i = 1; i < b.length; i++) assert.equal(checkUpload(b.subarray(0, i)).ok, false, `${i}/${b.length}`);
});
test('sniff: types', () => {
  assert.equal(sniffMime(Buffer.from('{"a":1}')), 'application/json'); assert.equal(sniffMime(Buffer.from('a{b:c}')), 'text/plain');
  assert.equal(sniffMime(Buffer.from(`<?xml version="1.0"?><!-- x --><svg/>`)), 'image/svg+xml'); assert.equal(sniffMime(Buffer.from([1, 2, 3])), null);
  assert.equal(sniffMime(Buffer.from('MZ')), 'application/x-msdownload');
});
