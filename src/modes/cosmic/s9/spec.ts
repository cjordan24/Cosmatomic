/**
 * Phase 32, Stage 9 (cosmic): a tiny, renderer-neutral description of a 3D scene. Each route's pure model function
 * (models.ts) builds one of these from the route's existing data and physics; S9Scene3D draws it with React Three
 * Fiber and `flatSvg` draws the same spec as a 2D projection (the fallback without WebGL or with `gl=off`).
 * Scene axes: y is up; most scenes lie in the x–z plane, seen from above in the flat view.
 */
export type V3 = [number, number, number];
export interface SSphere { p: V3; r: number; color: string; wire?: boolean; opacity?: number; label?: string }
export interface SLine { pts: V3[]; color: string; dashed?: boolean; opacity?: number }
export interface SPoints { pts: V3[]; color: string; size: number }
export interface SceneSpec {
  spheres: SSphere[];
  lines: SLine[];
  points?: SPoints[];
  /** half-width of the region the scene occupies (scene units); sets the camera and the flat view's frame */
  extent: number;
  /** which plane the flat view shows: 'xz' (from above, default) or 'xy' (from the front) */
  flat?: 'xz' | 'xy';
  /** 3D camera position in units of `extent` (default: above for 'xz', in front for 'xy') */
  camera?: V3;
}
export interface S9Model {
  spec: SceneSpec;
  /** label → value, shown beside the scene (the linked readout) */
  readout: [string, string][];
  /** the scene in words (screen readers and the flat view's caption) */
  description: string;
}

/** circle of radius r in the x–z plane at height y */
export function ring(r: number, n = 96, y = 0, cx = 0, cz = 0): V3[] {
  return Array.from({ length: n + 1 }, (_, k) => { const t = (2 * Math.PI * k) / n; return [cx + r * Math.cos(t), y, cz + r * Math.sin(t)] as V3; });
}
/** circle of radius r in the x–y plane at depth z */
export function ringXY(r: number, n = 96, z = 0, cx = 0, cy = 0): V3[] {
  return Array.from({ length: n + 1 }, (_, k) => { const t = (2 * Math.PI * k) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t), z] as V3; });
}

/** project a point for the flat view: x right, the second axis up on the page */
export const flatOf = (p: V3, plane: 'xz' | 'xy' = 'xz'): [number, number] => (plane === 'xy' ? [p[0], -p[1]] : [p[0], p[2]]);

/** SVG path data for a polyline in the flat view, mapped into a (2·extent)² box centred on the origin */
export function flatPath(pts: V3[], plane: 'xz' | 'xy' = 'xz'): string {
  return pts.map((p, i) => { const [x, y] = flatOf(p, plane); return `${i ? 'L' : 'M'}${x.toFixed(3)} ${y.toFixed(3)}`; }).join(' ');
}

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** finite numbers only (a spec must never carry NaN into the renderer) */
export function specIsFinite(s: SceneSpec): boolean {
  const ok = (p: V3) => p.every(Number.isFinite);
  return Number.isFinite(s.extent) && s.spheres.every((x) => ok(x.p) && Number.isFinite(x.r)) && s.lines.every((l) => l.pts.every(ok)) && (s.points ?? []).every((g) => g.pts.every(ok));
}
