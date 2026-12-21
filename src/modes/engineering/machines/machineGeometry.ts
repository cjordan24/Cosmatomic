/**
 * Shared drawing geometry for the machine builder (2D SVG and 3D): positions in millimetres, y up.
 * Schematic: tooth outlines are simple trapezoids, belts are drawn as straight runs between rims.
 */
import { GRID_MM, ratioValue, type Analysis, type Assembly } from '@/core/engineering/assembly';

/** closed outline of a spur gear (trapezoid teeth) around (0, 0) */
export function gearOutline(teeth: number, module: number): [number, number][] {
  const r = (module * teeth) / 2, tip = r + module, root = r - 1.25 * module, pts: [number, number][] = [];
  for (let k = 0; k < teeth; k++) {
    const a0 = (2 * Math.PI * k) / teeth, w = (2 * Math.PI) / teeth;
    for (const [f, rr] of [[0, root], [0.15, root], [0.3, tip], [0.7, tip], [0.85, root]] as [number, number][]) pts.push([rr * Math.cos(a0 + f * w), rr * Math.sin(a0 + f * w)]);
  }
  return pts;
}

export const axleMm = (a: Assembly, id: string) => { const x = a.axles.find((q) => q.id === id)!; return [x.x * GRID_MM, x.y * GRID_MM] as [number, number]; };

/** clockwise turn of each shaft, in degrees, when the drive has turned `driveDeg` in its own direction */
export function shaftAngles(a: Assembly, an: Analysis, driveDeg: number): Map<string, number> {
  const m = new Map<string, number>();
  const d = a.drives[0];
  if (!d || an.jammedBy) return m;
  for (const r of an.rows) m.set(r.axle, driveDeg * d.dir * ratioValue(r.ratio));
  return m;
}

/** frame around everything, in mm: [minX, minY, maxX, maxY] */
export function bounds(a: Assembly): [number, number, number, number] {
  let x0 = -40, y0 = -40, x1 = 40, y1 = 40;
  const grow = (x: number, y: number, r: number) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  for (const x of a.axles) grow(x.x * GRID_MM, x.y * GRID_MM, 30);
  for (const p of a.parts) {
    if (p.kind === 'ramp') { grow(p.x * GRID_MM, p.y * GRID_MM, 0); grow(p.x * GRID_MM + p.length, p.y * GRID_MM + p.length * 0.9, 0); continue; }
    const [x, y] = axleMm(a, p.axle);
    const r = p.kind === 'gear' ? (p.module * p.teeth) / 2 + p.module : p.kind === 'lever' ? Math.max(p.effort, p.load) : p.kind === 'linkage' ? p.ground + p.rocker : p.radius;
    grow(x, y, r + 6);
    if (p.kind === 'drum') grow(x + p.radius, y - 90, 14);
  }
  return [x0, y0, x1, y1];
}
