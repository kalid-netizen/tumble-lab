// Draws the Tumble Lab icons (red ball rolling on a track, sky background) as PNGs.
// No dependencies: run `node tools/make-icons.js` from the app folder.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SKY = [212, 235, 255], INK = [28, 40, 72], TOMATO = [255, 90, 69], WHITE = [255, 255, 255], LEAF = [52, 184, 102];

// Colour of one point in a 0..1 unit square. `inset` shrinks the art for maskable icons.
function shade(x, y, inset, rounded) {
  if (rounded) { // rounded-square tile for the "any" icons
    const r = 0.22, cx = Math.min(Math.max(x, r), 1 - r), cy = Math.min(Math.max(y, r), 1 - r);
    if (Math.hypot(x - cx, y - cy) > r) return null; // transparent corner
  }
  const s = 1 - 2 * inset, u = (x - inset) / s, v = (y - inset) / s; // art space
  // track
  const ty0 = 0.74, ty1 = 0.84;
  if (u > 0.1 && u < 0.9 && v > ty0 - 0.025 && v < ty1 + 0.025) {
    if (v > ty0 && v < ty1 && u > 0.125 && u < 0.875) return LEAF;
    return INK;
  }
  // ball
  const bx = 0.5, by = 0.45, br = 0.26, d = Math.hypot(u - bx, v - by);
  if (d < br) {
    if (d > br - 0.045) return INK;
    // curved seam (an arc of a bigger circle) and a shine spot
    if (Math.abs(Math.hypot(u - (bx + 0.3), v - (by - 0.3)) - 0.4) < 0.026) return WHITE;
    if (Math.hypot(u - (bx - 0.11), v - (by - 0.11)) < 0.045) return WHITE;
    return TOMATO;
  }
  // speed lines
  for (const [ly, lx0] of [[0.36, 0.08], [0.45, 0.04], [0.54, 0.08]]) {
    if (Math.abs(v - ly) < 0.02 && u > lx0 && u < 0.19) return INK;
  }
  return SKY;
}

function render(size, { inset = 0, rounded = false } = {}) {
  const SS = 4, px = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const c = shade((x + (sx + 0.5) / SS) / size, (y + (sy + 0.5) / SS) / size, inset, rounded);
      if (c) { r += c[0]; g += c[1]; b += c[2]; a++; }
    }
    const i = (y * size + x) * 4, n = SS * SS;
    if (a) { px[i] = r / a; px[i + 1] = g / a; px[i + 2] = b / a; }
    px[i + 3] = Math.round(255 * a / n);
  }
  return png(size, px);
}

function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const out = path.join(__dirname, '..', 'icons');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'icon-192.png'), render(192, { rounded: true }));
fs.writeFileSync(path.join(out, 'icon-512.png'), render(512, { rounded: true }));
fs.writeFileSync(path.join(out, 'maskable-512.png'), render(512, { inset: 0.12 }));
fs.writeFileSync(path.join(out, 'apple-touch-icon.png'), render(180)); // iOS rounds corners itself
console.log('icons written to', out);
