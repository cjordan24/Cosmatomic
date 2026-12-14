/**
 * Phase 31 landing scenes for the four environments. Plain SVG (no 3D, no data files), each one computed from the
 * geometry stated in the landing caption, so nothing decorative is passed off as data.
 */
import type { ReactElement } from 'react';

const W = 600, H = 300;

/** TIME — a spacetime diagram (c = 1, light-cone lines at 45°). A clock at rest and a clock moving at v = 0.6c;
 *  ticks mark each unit of proper time, which on the moving worldline falls at coordinate time γτ (γ = 1.25). The
 *  dashed line is the moving clock's line of simultaneity through its second tick (slope v). */
export function TimePortalScene(): ReactElement {
  const v = 0.6, g = 1 / Math.sqrt(1 - v * v), s = 48, ox = 380, oy = 270;
  const X = (x: number) => ox + x * s, Y = (t: number) => oy - t * s;
  const ticks = [1, 2, 3, 4];
  const t2 = 2 * g, x2 = v * t2;
  return (
    <svg className="portal-canvas" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
      <line x1={X(-5)} x2={X(5)} y1={Y(0)} y2={Y(0)} stroke="#d4e157" strokeOpacity={0.25} />
      <line x1={X(-5)} y1={Y(5)} x2={X(0)} y2={Y(0)} stroke="#d4e157" strokeOpacity={0.35} strokeDasharray="2 4" />
      <line x1={X(5)} y1={Y(5)} x2={X(0)} y2={Y(0)} stroke="#d4e157" strokeOpacity={0.35} strokeDasharray="2 4" />
      <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(5.4)} stroke="#d4e157" strokeWidth={2} strokeOpacity={0.7} />
      <line x1={X(0)} y1={Y(0)} x2={X(v * 5.4)} y2={Y(5.4)} stroke="#d4e157" strokeWidth={2} />
      {ticks.map((k) => <circle key={`a${k}`} cx={X(0)} cy={Y(k)} r={3.5} fill="#d4e157" fillOpacity={0.7} />)}
      {ticks.map((k) => <circle key={`b${k}`} cx={X(v * g * k)} cy={Y(g * k)} r={4} fill="#d4e157" />)}
      <line x1={X(x2 - 3)} y1={Y(t2 - 3 * v)} x2={X(x2 + 1.6)} y2={Y(t2 + 1.6 * v)} stroke="#d4e157" strokeOpacity={0.5} strokeDasharray="6 5" />
      <text x={X(-4.6)} y={Y(4.2)} fontSize={11} fill="#d4e157" opacity={0.5}>light cone</text>
    </svg>
  );
}

/** DIMENSIONS — the 16 vertices and 32 edges of a 4-cube (vertices at ±1), rotated 30° in the x–w plane and 20° in
 *  the y–w plane, perspective-projected from w = 3 into 3-D, then drawn in orthographic view. */
export function DimensionsPortalScene(): ReactElement {
  const verts: number[][] = [];
  for (let i = 0; i < 16; i++) verts.push([0, 1, 2, 3].map((b) => ((i >> b) & 1 ? 1 : -1)));
  const rot = (p: number[], a: number, i: number, j: number) => { const q = [...p], c = Math.cos(a), s = Math.sin(a); q[i] = c * p[i] - s * p[j]; q[j] = s * p[i] + c * p[j]; return q; };
  const pts = verts.map((p) => {
    let q = rot(p, (30 * Math.PI) / 180, 0, 3); q = rot(q, (20 * Math.PI) / 180, 1, 3);
    const k = 1 / (3 - q[3]);
    let r = [q[0] * k, q[1] * k, q[2] * k];
    const ay = (25 * Math.PI) / 180, ax = (15 * Math.PI) / 180;
    r = [r[0] * Math.cos(ay) + r[2] * Math.sin(ay), r[1], -r[0] * Math.sin(ay) + r[2] * Math.cos(ay)];
    r = [r[0], r[1] * Math.cos(ax) - r[2] * Math.sin(ax), r[1] * Math.sin(ax) + r[2] * Math.cos(ax)];
    return [420 + r[0] * 190, 140 - r[1] * 190, q[3]];
  });
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (j > i) edges.push([i, j]); }
  return (
    <svg className="portal-canvas" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
      {edges.map(([i, j]) => <line key={`${i}-${j}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} stroke="#ea80fc" strokeOpacity={0.35 + 0.25 * ((pts[i][2] + pts[j][2]) / 2 + 1)} strokeWidth={1.6} />)}
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3} fill="#ea80fc" />)}
    </svg>
  );
}

/** PERCEPTION — the Müller-Lyer figure: both shafts are drawn exactly 220 units long; only the fins differ. */
export function PerceptionPortalScene(): ReactElement {
  const L = 220, x0 = 300, fin = 26;
  const shaft = (y: number, outward: boolean) => {
    const d = outward ? -1 : 1;
    return (
      <g stroke="#ff8a80" strokeWidth={2.5} strokeLinecap="round">
        <line x1={x0} x2={x0 + L} y1={y} y2={y} />
        <line x1={x0} y1={y} x2={x0 + d * fin} y2={y - fin} /><line x1={x0} y1={y} x2={x0 + d * fin} y2={y + fin} />
        <line x1={x0 + L} y1={y} x2={x0 + L - d * fin} y2={y - fin} /><line x1={x0 + L} y1={y} x2={x0 + L - d * fin} y2={y + fin} />
      </g>
    );
  };
  return (
    <svg className="portal-canvas" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
      {shaft(70, true)}
      {shaft(170, false)}
    </svg>
  );
}

/** TRADITIONS — a circle divided into twelve equal 30° sectors, with a second circle tilted by 23.4° drawn as an ellipse. */
export function TraditionsPortalScene(): ReactElement {
  const cx = 430, cy = 140, r = 110;
  return (
    <svg className="portal-canvas" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#d2b48c" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={r * 0.78} fill="none" stroke="#d2b48c" strokeOpacity={0.35} strokeDasharray="3 5" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <line key={i} x1={cx + r * 0.78 * Math.cos(a)} y1={cy + r * 0.78 * Math.sin(a)} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} stroke="#d2b48c" strokeOpacity={0.6} />;
      })}
      <ellipse cx={cx} cy={cy} rx={r} ry={r * Math.sin((23.4 * Math.PI) / 180)} fill="none" stroke="#d2b48c" strokeOpacity={0.45} transform={`rotate(-12 ${cx} ${cy})`} />
    </svg>
  );
}
