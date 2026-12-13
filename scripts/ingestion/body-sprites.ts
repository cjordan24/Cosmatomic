/**
 * Phase 29: front-view pictures of the BodyParts3D organs → public/models/sprites/<organ>.png + datasets/biology/body-sprites.json
 *
 *   node --experimental-strip-types scripts/ingestion/body-sprites.ts
 *
 * Input: public/models/body-organs.glb (11 meshes in metres, glTF +Y up, +Z toward the front of the body). Each mesh is
 * drawn orthographically from the front with a z-buffer and smooth Lambert shading from the model's own normals, 2× supersampled,
 * on a transparent background. Nothing is invented: the pictures are the model, at the model's size and position; the
 * metadata records each picture's bounds in metres in the model's frame so the zoom can place it exactly.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { ROOT } from './lib/ingest.ts';

const buf = readFileSync(join(ROOT, 'public/models/body-organs.glb'));
const jsonLen = buf.readUInt32LE(12);
const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8')) as { nodes: { name: string; mesh: number }[]; meshes: { primitives: { attributes: { POSITION: number; NORMAL: number }; indices: number }[] }[]; accessors: { bufferView: number; byteOffset?: number; count: number; componentType: number }[]; bufferViews: { byteOffset?: number }[] };
const binStart = 20 + jsonLen + 8;
const view = (acc: number) => { const a = gltf.accessors[acc]; return binStart + (gltf.bufferViews[a.bufferView].byteOffset ?? 0) + (a.byteOffset ?? 0); };
const f32 = (acc: number, n: number) => { const o = view(acc); const out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = buf.readFloatLE(o + i * 4); return out; };
const idx = (acc: number) => { const a = gltf.accessors[acc], o = view(acc), out = new Uint32Array(a.count); for (let i = 0; i < a.count; i++) out[i] = a.componentType === 5123 ? buf.readUInt16LE(o + i * 2) : buf.readUInt32LE(o + i * 4); return out; };

/** Tint by organ system (same hues as the 3D Body view's system colours, softened for a flat picture). */
const TINT: Record<string, [number, number, number]> = {
  heart: [214, 78, 86], stomach: [232, 160, 120], liver: [160, 90, 70], 'small-intestine': [236, 170, 150], 'large-intestine': [200, 130, 110],
  'right-kidney': [170, 90, 110], 'left-kidney': [170, 90, 110], 'right-lung': [240, 168, 178], 'left-lung': [240, 168, 178], skeleton: [232, 226, 208], brain: [214, 190, 226],
};
const PPM: Record<string, number> = { skeleton: 700 };   // pixels per metre (default 2,800 for organs)
const L = (() => { const v = [-0.35, 0.55, 0.75], n = Math.hypot(...v); return v.map((x) => x / n); })();
const SS = 2;

const crc = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
function png(w: number, h: number, rgba: Uint8Array): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const chunk = (type: string, data: Buffer) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync(join(ROOT, 'public/models/sprites'), { recursive: true });
const meta: Record<string, { file: string; bounds: [number, number, number, number]; pad: number; px: [number, number]; bytes: number }> = {};
for (const node of gltf.nodes) {
  const prim = gltf.meshes[node.mesh].primitives[0];
  const nv = gltf.accessors[prim.attributes.POSITION].count;
  const P = f32(prim.attributes.POSITION, nv * 3), N = f32(prim.attributes.NORMAL, nv * 3), I = idx(prim.indices);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < nv; i++) { minX = Math.min(minX, P[i * 3]); maxX = Math.max(maxX, P[i * 3]); minY = Math.min(minY, P[i * 3 + 1]); maxY = Math.max(maxY, P[i * 3 + 1]); }
  const ppm = (PPM[node.name] ?? 2800) * SS, pad = 2 * SS;
  const W = Math.ceil((maxX - minX) * ppm) + pad * 2, H = Math.ceil((maxY - minY) * ppm) + pad * 2;
  const z = new Float32Array(W * H).fill(-Infinity), shade = new Float32Array(W * H);
  const sx = (x: number) => (x - minX) * ppm + pad, sy = (y: number) => (maxY - y) * ppm + pad;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2];
    const ax = sx(P[a * 3]), ay = sy(P[a * 3 + 1]), bx = sx(P[b * 3]), by = sy(P[b * 3 + 1]), cx = sx(P[c * 3]), cy = sy(P[c * 3 + 1]);
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-9) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den, l3 = 1 - l1 - l2;
      if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      const zz = l1 * P[a * 3 + 2] + l2 * P[b * 3 + 2] + l3 * P[c * 3 + 2];
      const o = y * W + x;
      if (zz <= z[o]) continue;
      z[o] = zz;
      const nx = l1 * N[a * 3] + l2 * N[b * 3] + l3 * N[c * 3], ny = l1 * N[a * 3 + 1] + l2 * N[b * 3 + 1] + l3 * N[c * 3 + 1], nz = l1 * N[a * 3 + 2] + l2 * N[b * 3 + 2] + l3 * N[c * 3 + 2];
      const len = Math.hypot(nx, ny, nz) || 1;
      shade[o] = Math.abs((nx * L[0] + ny * L[1] + nz * L[2]) / len);
    }
  }
  const w = Math.ceil(W / SS), h = Math.ceil(H / SS), out = new Uint8Array(w * h * 4), tint = TINT[node.name] ?? [200, 200, 200];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let cov = 0, sh = 0;
    for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) { const X = x * SS + dx, Y = y * SS + dy; if (X < W && Y < H && z[Y * W + X] > -Infinity) { cov++; sh += shade[Y * W + X]; } }
    if (!cov) continue;
    const s = 0.32 + 0.78 * (sh / cov), o = (y * w + x) * 4;
    out[o] = Math.min(255, tint[0] * s); out[o + 1] = Math.min(255, tint[1] * s); out[o + 2] = Math.min(255, tint[2] * s); out[o + 3] = Math.round((255 * cov) / (SS * SS));
  }
  const file = `${node.name}.png`, data = png(w, h, out);
  writeFileSync(join(ROOT, 'public/models/sprites', file), data);
  // tight bounds [minX, minY, maxX, maxY] in metres, glTF frame (x to the viewer's right = the body's left; y up); the picture extends `pad` beyond them on every side
  meta[node.name] = { file, bounds: [+minX.toFixed(5), +minY.toFixed(5), +maxX.toFixed(5), +maxY.toFixed(5)], pad: +(pad / ppm).toFixed(6), px: [w, h], bytes: data.length };
  console.log(`${node.name}: ${w}×${h} px, ${(data.length / 1024).toFixed(0)} KiB`);
}
writeFileSync(join(ROOT, 'datasets/biology/body-sprites.json'), JSON.stringify({
  version: '1.0.0', note: 'Front-view renders of the BodyParts3D organ meshes (public/models/sprites). Tight bounds [minX, minY, maxX, maxY] in metres in the model frame (+x = the viewer’s right = the body’s left; +y up); each picture extends `pad` metres beyond them.', sprites: meta,
}) + '\n');
console.log('total', (Object.values(meta).reduce((t, m) => t + m.bytes, 0) / 1024).toFixed(0), 'KiB');
