/**
 * Flat views (Phase 34): the arithmetic behind the 2D drawings shown when WebGL is missing or `gl=off`.
 * Pure TypeScript: an orthographic camera that turns about the origin, and a small depth-buffered triangle
 * rasteriser, so a model can be drawn from its real geometry without a graphics card.
 */
export type V3 = readonly [number, number, number];
/** azimuth and elevation in radians (0, 0 = from the front, +z towards the viewer), and a zoom factor */
export interface FlatCamera { az: number; el: number; zoom: number }

/** [right, up, towards the viewer] of a scene point (y up, as in three.js) */
export type Projector = (x: number, y: number, z: number) => [number, number, number];
export function projector({ az, el }: Pick<FlatCamera, 'az' | 'el'>): Projector {
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  return (x, y, z) => [x * ca - z * sa, -x * se * sa + y * ce - z * se * ca, x * ce * sa + y * se + z * ce * ca];
}

/** the azimuth and elevation of a camera at `p` looking at the origin (to start where the 3D camera starts) */
export const cameraFrom = (p: V3): { az: number; el: number } => ({ az: Math.atan2(p[0], p[2]), el: Math.atan2(p[1], Math.hypot(p[0], p[2])) });

export interface Bounds { min: [number, number, number]; max: [number, number, number] }
export function boundsOf(meshes: { pos: ArrayLike<number> }[]): Bounds | null {
  const min: Bounds['min'] = [Infinity, Infinity, Infinity], max: Bounds['max'] = [-Infinity, -Infinity, -Infinity];
  for (const { pos } of meshes) for (let i = 0; i < pos.length; i++) { const k = i % 3, v = pos[i]; if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v; }
  return Number.isFinite(min[0]) ? { min, max } : null;
}

/** pixels per unit at which a box, turned to any azimuth at this elevation, stays inside w × h (so turning never rescales) */
export function fitScale(b: Bounds, w: number, h: number, el: number, margin = 1.08): number {
  const flat = Math.hypot(b.max[0] - b.min[0], b.max[2] - b.min[2]) / 2, tall = (b.max[1] - b.min[1]) / 2;
  const v = tall * Math.abs(Math.cos(el)) + flat * Math.abs(Math.sin(el));
  return Math.min(w / 2 / (flat * margin || 1), h / 2 / (v * margin || 1));
}

export interface FlatTriangles {
  id: string;
  /** xyz per vertex, scene units */
  pos: ArrayLike<number>;
  /** three vertex indices per triangle; without it the vertices are taken in threes */
  idx?: ArrayLike<number>;
  /** 0–255 */
  color: V3;
  /** optional 0–255 rgb per vertex, used in place of `color` */
  vertexColor?: ArrayLike<number>;
  /** below 1 the mesh is blended over the solid ones (its nearest surface only) */
  opacity?: number;
}
export interface Raster { rgba: Uint8ClampedArray; /** index into `meshes`, −1 = background */ hit: Int16Array }

/**
 * Draws triangles with a depth buffer and one lamp (two-sided flat shading). `light` points from the scene to the
 * lamp in view axes. `wire` keeps only the pixels within about a pixel of a triangle's edge.
 */
export function rasterise(meshes: FlatTriangles[], cam: FlatCamera, w: number, h: number, opts: { centre: V3; scale: number; light?: V3; ambient?: number; wire?: boolean }): Raster {
  const n = w * h, rgba = new Uint8ClampedArray(n * 4), hit = new Int16Array(n).fill(-1), depth = new Float32Array(n).fill(-Infinity);
  let glassDepth: Float32Array | null = null, glass: Float32Array | null = null;
  const P = projector(cam), [cx, cy, cz] = opts.centre, s = opts.scale * cam.zoom, ambient = opts.ambient ?? 0.35;
  const L = opts.light ?? [0.35, 0.5, 0.8], ln = Math.hypot(...L) || 1;
  const order = meshes.map((_, i) => i).sort((a, b) => Number((meshes[a].opacity ?? 1) < 1) - Number((meshes[b].opacity ?? 1) < 1));
  for (const mi of order) {
    const m = meshes[mi], see = (m.opacity ?? 1) < 1, nv = m.pos.length / 3, q = new Float32Array(nv * 3);
    if (see && !glass) { glass = new Float32Array(n * 4); glassDepth = new Float32Array(n).fill(-Infinity); }
    for (let i = 0; i < nv; i++) {
      const [x, y, z] = P(m.pos[3 * i] - cx, m.pos[3 * i + 1] - cy, m.pos[3 * i + 2] - cz);
      q[3 * i] = w / 2 + x * s; q[3 * i + 1] = h / 2 - y * s; q[3 * i + 2] = z * s;
    }
    const nt = Math.floor((m.idx ? m.idx.length : nv) / 3);
    for (let t = 0; t < nt; t++) {
      const a = m.idx ? m.idx[3 * t] : 3 * t, b = m.idx ? m.idx[3 * t + 1] : 3 * t + 1, c = m.idx ? m.idx[3 * t + 2] : 3 * t + 2;
      const ax = q[3 * a], ay = q[3 * a + 1], az = q[3 * a + 2], bx = q[3 * b], by = q[3 * b + 1], bz = q[3 * b + 2], dx = q[3 * c], dy = q[3 * c + 1], dz = q[3 * c + 2];
      const area = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
      if (!area) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, dx))), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, dx)));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, dy))), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, dy)));
      if (x0 > x1 || y0 > y1) continue;
      // face normal in view axes (screen y runs down, so flip it)
      const ux = bx - ax, uy = ay - by, uz = bz - az, vx = dx - ax, vy = ay - dy, vz = dz - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nn = Math.hypot(nx, ny, nz) || 1;
      const face = nz < 0 ? -1 : 1; // two-sided: use the side that faces the viewer
      const lit = ambient + (1 - ambient) * Math.max(0, (face * (nx * L[0] + ny * L[1] + nz * L[2])) / (nn * ln));
      let r = m.color[0], g = m.color[1], bl = m.color[2];
      if (m.vertexColor) { const k = m.vertexColor; r = (k[3 * a] + k[3 * b] + k[3 * c]) / 3; g = (k[3 * a + 1] + k[3 * b + 1] + k[3 * c + 1]) / 3; bl = (k[3 * a + 2] + k[3 * b + 2] + k[3 * c + 2]) / 3; }
      r *= lit; g *= lit; bl *= lit;
      const la = Math.hypot(dx - bx, dy - by), lb = Math.hypot(ax - dx, ay - dy), lc = Math.hypot(bx - ax, by - ay), abs = Math.abs(area);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const wa = ((dx - bx) * (py - by) - (dy - by) * (px - bx)) / area, wb = ((ax - dx) * (py - dy) - (ay - dy) * (px - dx)) / area, wc = 1 - wa - wb;
        if (wa < 0 || wb < 0 || wc < 0) continue;
        if (opts.wire && (wa * abs) / la > 0.8 && (wb * abs) / lb > 0.8 && (wc * abs) / lc > 0.8) continue;
        const z = wa * az + wb * bz + wc * dz, k = y * w + x;
        if (z <= depth[k]) continue;
        if (see) {
          if (z <= glassDepth![k]) continue;
          glassDepth![k] = z; glass![4 * k] = r; glass![4 * k + 1] = g; glass![4 * k + 2] = bl; glass![4 * k + 3] = m.opacity!;
          if (hit[k] < 0 || (meshes[hit[k]].opacity ?? 1) < 1) hit[k] = mi;
        } else { depth[k] = z; hit[k] = mi; rgba[4 * k] = r; rgba[4 * k + 1] = g; rgba[4 * k + 2] = bl; rgba[4 * k + 3] = 255; }
      }
    }
  }
  if (glass) for (let k = 0; k < n; k++) {
    const o = glass[4 * k + 3];
    if (!o) continue;
    const under = rgba[4 * k + 3] / 255, out = o + under * (1 - o);
    for (let c = 0; c < 3; c++) rgba[4 * k + c] = (glass[4 * k + c] * o + rgba[4 * k + c] * under * (1 - o)) / out;
    rgba[4 * k + 3] = out * 255;
  }
  return { rgba, hit };
}
