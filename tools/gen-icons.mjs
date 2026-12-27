#!/usr/bin/env node
// Generates the four app icon PNGs with no dependencies.
// Dark field #0D0E10 with one amber mark: three short ascending bars forming a step.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'icons');

const BG = [13, 14, 16];
const FG = [227, 162, 74];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(size, pixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter: none
    pixels.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function roundedRectTest(px, py, x0, y0, x1, y1, r) {
  if (px < x0 || px > x1 || py < y0 || py > y1) return false;
  const cx = Math.max(x0 + r, Math.min(x1 - r, px));
  const cy = Math.max(y0 + r, Math.min(y1 - r, py));
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= r * r;
}

function makeIcon(size, { maskable = false, apple = false } = {}) {
  const pixels = Buffer.alloc(size * size * 4);
  // Shape in a 0..1 unit square, scaled down for maskable safe zone.
  const scale = maskable ? 0.62 : 0.92;
  const offset = (1 - scale) / 2;
  const bars = [
    { x0: 0.2, x1: 0.34, top: 0.55 },
    { x0: 0.43, x1: 0.57, top: 0.42 },
    { x0: 0.66, x1: 0.8, top: 0.29 }
  ];
  const bottom = 0.73;
  const radius = 0.025;
  const samples = 3;

  const u = (v) => offset + v * scale;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let cover = 0;
      for (let sy = 0; sy < samples; sy += 1) {
        for (let sx = 0; sx < samples; sx += 1) {
          const px = (x + (sx + 0.5) / samples) / size;
          const py = (y + (sy + 0.5) / samples) / size;
          let inside = false;
          for (const bar of bars) {
            if (roundedRectTest(px, py, u(bar.x0), u(bar.top), u(bar.x1), u(bottom), radius * scale)) {
              inside = true;
              break;
            }
          }
          if (inside) cover += 1;
        }
      }
      cover /= samples * samples;
      const i = (y * size + x) * 4;
      pixels[i] = Math.round(BG[0] + (FG[0] - BG[0]) * cover);
      pixels[i + 1] = Math.round(BG[1] + (FG[1] - BG[1]) * cover);
      pixels[i + 2] = Math.round(BG[2] + (FG[2] - BG[2]) * cover);
      pixels[i + 3] = 255;
    }
  }
  // Apple touch icon: keep a simpler, slightly larger mark and full-bleed background.
  return encodePng(size, pixels);
}

fs.mkdirSync(OUT, { recursive: true });
const outputs = [
  { name: 'icon-192.png', size: 192, opts: {} },
  { name: 'icon-512.png', size: 512, opts: {} },
  { name: 'icon-maskable-512.png', size: 512, opts: { maskable: true } },
  { name: 'apple-touch-icon.png', size: 180, opts: { apple: true } }
];
for (const out of outputs) {
  const png = makeIcon(out.size, out.opts);
  fs.writeFileSync(path.join(OUT, out.name), png);
  console.log(out.name + ': ' + out.size + 'x' + out.size + ', ' + png.length + ' bytes');
}
