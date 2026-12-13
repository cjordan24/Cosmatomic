/**
 * Conventional current vs electron flow, and helpers to draw moving charge markers along a wire path.
 *
 * Conventional current is defined as the direction positive charge would move. In a metal the mobile carriers are
 * electrons (negative), so they drift the opposite way. The markers are a visual cue only: their on-screen speed is
 * proportional to the current but is not the physical drift velocity (that is far slower and depends on carrier
 * density and wire cross-section, neither of which is modelled here).
 */

export type FlowView = 'conventional' | 'electron';

/** +1 if markers move along the element's a→b direction, −1 if opposite, 0 if no current */
export function flowDirection(current: number, view: FlowView): -1 | 0 | 1 {
  if (current === 0) return 0;
  const s = current > 0 ? 1 : -1;
  return (view === 'conventional' ? s : -s) as -1 | 1;
}

export type Pt = [number, number];

export function pathLength(pts: Pt[]): number {
  let L = 0;
  for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
  return L;
}

/** point at arc length s (wrapped into [0, L)) along a polyline */
export function pointAt(pts: Pt[], s: number): Pt {
  const L = pathLength(pts);
  if (L === 0) return pts[0];
  let d = ((s % L) + L) % L;
  for (let k = 1; k < pts.length; k++) {
    const seg = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (d <= seg) { const f = seg === 0 ? 0 : d / seg; return [pts[k - 1][0] + f * (pts[k][0] - pts[k - 1][0]), pts[k - 1][1] + f * (pts[k][1] - pts[k - 1][1])]; }
    d -= seg;
  }
  return pts[pts.length - 1];
}

/**
 * Draw evenly spaced markers along a path, shifted by `offset` px (the caller integrates offset += dir·speed·dt).
 * Conventional view: filled "+" style dots; electron view: hollow "−" style dots, so the two are distinguishable
 * without colour.
 */
export function drawMarkers(ctx: CanvasRenderingContext2D, pts: Pt[], offset: number, view: FlowView, color: string, spacing = 22) {
  const L = pathLength(pts);
  if (L === 0) return;
  const n = Math.max(1, Math.floor(L / spacing));
  ctx.save();
  ctx.lineWidth = 1.5;
  for (let k = 0; k < n; k++) {
    const [x, y] = pointAt(pts, (k * L) / n + offset);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    if (view === 'conventional') { ctx.fillStyle = color; ctx.fill(); }
    else { ctx.strokeStyle = color; ctx.stroke(); }
    ctx.beginPath();
    ctx.strokeStyle = view === 'conventional' ? '#000' : color;
    ctx.moveTo(x - 2.2, y); ctx.lineTo(x + 2.2, y);
    if (view === 'conventional') { ctx.moveTo(x, y - 2.2); ctx.lineTo(x, y + 2.2); }
    ctx.stroke();
  }
  ctx.restore();
}

/** small arrowhead at (x, y) pointing along angle a (rad) */
export function arrowHead(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, size = 7) {
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(a) * size, y + Math.sin(a) * size);
  ctx.lineTo(x + Math.cos(a + 2.5) * size, y + Math.sin(a + 2.5) * size);
  ctx.lineTo(x + Math.cos(a - 2.5) * size, y + Math.sin(a - 2.5) * size);
  ctx.closePath();
  ctx.fill();
}
