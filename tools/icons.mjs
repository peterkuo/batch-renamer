// Minimal geometric icon for Batch Renamer: two stacked filename rows + rename arrow.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2)) : 0;
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function isRoundedRect(px, py, x, y, w, h, r) {
  const cx = Math.max(x + r, Math.min(x + w - r, px));
  const cy = Math.max(y + r, Math.min(y + h - r, py));
  return Math.hypot(px - cx, py - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      // Background: calm deep forest slate
      let color = 0x2f5444;
      // Top card bar (old filename)
      if (isRoundedRect(u, v, 0.21, 0.26, 0.44, 0.11, 0.035)) color = 0x8fb0a0;
      // Bottom card bar (new filename)
      if (isRoundedRect(u, v, 0.21, 0.63, 0.58, 0.11, 0.035)) color = 0xf5f3ec;
      // Middle rename arrow (horizontal stem + chevron)
      const stroke = 0.032;
      if (
        distToSegment(u, v, 0.22, 0.50, 0.66, 0.50) < stroke ||
        distToSegment(u, v, 0.54, 0.40, 0.67, 0.50) < stroke ||
        distToSegment(u, v, 0.54, 0.60, 0.67, 0.50) < stroke
      ) {
        color = 0xf5f3ec;
      }
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated icons/app-{180,192,512}.png');
