// Dibuja los iconos PNG de la app (sin dependencias).  Uso: node scripts/generate-icons.mjs
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BG = [hex('#2e2486'), hex('#6a4fd8'), hex('#ff8f6b')];
const MOON = hex('#ffe27a'), MOON_SHADE = hex('#ffc94a'), WHITE = [255, 255, 255];

// Color de un punto (x, y en 0..1). `pad` encoge el dibujo para la zona segura.
function shade(x, y, pad) {
  // Fondo: degradado diagonal
  const g = Math.min(1, Math.max(0, (x * 0.45 + y * 0.75) / 1.2));
  let c = g < 0.6 ? mix(BG[0], BG[1], g / 0.6) : mix(BG[1], BG[2], (g - 0.6) / 0.4);

  // Coordenadas del dibujo
  const u = (x - 0.5) / (1 - pad) + 0.5, v = (y - 0.5) / (1 - pad) + 0.5;

  // Halo suave detrás de la luna
  const dh = Math.hypot(u - 0.47, v - 0.52);
  c = mix(c, [255, 236, 180], Math.max(0, 0.32 - dh) * 0.9);

  // Luna creciente: círculo grande menos círculo desplazado
  const d1 = Math.hypot(u - 0.46, v - 0.53), d2 = Math.hypot(u - 0.6, v - 0.43);
  if (d1 < 0.3 && d2 > 0.25) c = mix(MOON, MOON_SHADE, Math.min(1, Math.max(0, (u - 0.25) * 1.6 + (v - 0.4))));

  // Estrellas de cuatro puntas
  for (const [sx, sy, s] of [[0.76, 0.27, 0.085], [0.8, 0.62, 0.045], [0.27, 0.23, 0.04]]) {
    const dx = Math.abs(u - sx) / s, dy = Math.abs(v - sy) / s;
    if (Math.sqrt(dx) + Math.sqrt(dy) < 1) c = WHITE;
  }
  // Puntitos
  for (const [px, py, r] of [[0.66, 0.8, 0.014], [0.2, 0.7, 0.012], [0.88, 0.45, 0.01]]) {
    if (Math.hypot(u - px, v - py) < r) c = mix(c, WHITE, 0.85);
  }
  return c;
}

function render(size, { pad = 0, radius = 0 } = {}) {
  const S = 4, px = Buffer.alloc(size * size * 4);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sj = 0; sj < S; sj++) for (let si = 0; si < S; si++) {
      const x = (i + (si + 0.5) / S) / size, y = (j + (sj + 0.5) / S) / size;
      if (radius) { // esquinas redondeadas
        const qx = Math.max(radius - x, x - (1 - radius), 0), qy = Math.max(radius - y, y - (1 - radius), 0);
        if (Math.hypot(qx, qy) > radius) continue;
      }
      const c = shade(x, y, pad); r += c[0]; g += c[1]; b += c[2]; a++;
    }
    const o = (j * size + i) * 4;
    if (a) { px[o] = r / a; px[o + 1] = g / a; px[o + 2] = b / a; }
    px[o + 3] = Math.round((a / (S * S)) * 255);
  }
  return png(size, px);
}

// ── Codificador PNG mínimo ──
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const out = n => new URL(`../icons/${n}`, import.meta.url);
writeFileSync(out('icon-192.png'), render(192, { radius: 0.22 }));
writeFileSync(out('icon-512.png'), render(512, { radius: 0.22 }));
writeFileSync(out('icon-maskable-512.png'), render(512, { pad: 0.2 }));   // Android recorta en círculo/forma
writeFileSync(out('apple-touch-icon.png'), render(180, { pad: 0.06 }));   // iPhone redondea solo
writeFileSync(out('favicon-32.png'), render(32, { radius: 0.22 }));
console.log('Iconos generados en /icons');
