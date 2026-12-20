/**
 * hypercube-projection: rotate the n-cube (n = 3, 4, 5) in coordinate planes, then either project it down to the screen
 * ("shadow") or cut it with the hyperplane last-coordinate = c and project the slice ("slice"). Geometry: ./hypercubeModel.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D, themeColor } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { cubeEdges, cubeVertices, crossSection, faceCount, orthographicDrop, perspectiveDrop, rotatePlane, type Vec } from './hypercubeModel';

const spec = SPECS.find((s) => s.slug === 'hypercube-projection')!;
const AXES = ['x', 'y', 'z', 'w', 'v'];
type Plane = { id: string; i: number; j: number };
const P = (i: number, j: number): Plane => ({ id: AXES[i] + AXES[j], i, j });
const PLANES: Record<number, Plane[]> = {
  3: [P(0, 1), P(0, 2), P(1, 2)],
  4: [P(0, 1), P(0, 3), P(1, 3), P(2, 3)],
  5: [P(0, 1), P(0, 3), P(1, 3), P(2, 3), P(0, 4)],
};
/** planes turned by the clock while auto-rotate is on */
const SPIN: Record<number, string[]> = { 3: ['xz', 'yz'], 4: ['xw', 'zw'], 5: ['xw', 'zw', 'xv'] };
const SPIN_RATE = 20; // degrees per clock second
const rad = (deg: number) => (deg * Math.PI) / 180;
const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

/** fixed view rotation for the final 3-D → 2-D step, so a 3-D object is seen at an angle */
const view3 = (p: Vec) => rotatePlane(rotatePlane(p, 0, 2, 0.55), 1, 2, 0.4);

/** project m-D points down to 2-D: perspective (distance d) or orthographic for every step above 3-D, then the fixed 3-D view */
function toScreen(pts: Vec[], perspective: boolean, d: number): Vec[] {
  let cur = pts;
  while (cur.length && cur[0].length > 3) cur = cur.map((p) => (perspective ? perspectiveDrop(p, d) : orthographicDrop(p)));
  if (!cur.length) return cur;
  if (cur[0].length === 2) return cur;
  const v = cur.map(view3);
  const R = Math.max(1, ...v.map((p) => Math.hypot(...p)));
  return v.map((p) => (perspective ? perspectiveDrop(p, 3 * R) : orthographicDrop(p)));
}

/** blue (negative) → orange (positive) for a depth value in [−m, m] */
function depthColor(w: number, m: number): string {
  const u = Math.max(0, Math.min(1, (w / (m || 1) + 1) / 2));
  return `rgb(${Math.round(80 + 175 * u)},${Math.round(150 + 20 * (1 - Math.abs(2 * u - 1)))},${Math.round(255 - 180 * u)})`;
}

export default function HypercubeView() {
  const [n, setN] = useState(4);
  const [angles, setAngles] = useState<Record<string, number>>({});
  const [spin, setSpin] = useState(true);
  const [perspective, setPerspective] = useState(true);
  const [d, setD] = useState(4);
  const [mode, setMode] = useState<'shadow' | 'slice'>('shadow');
  const [c, setC] = useState(0);

  const clock = useSimClock({
    dt: 1 / 30, rate: 1,
    onStep: (dt) => {
      if (!spin) return;
      setAngles((a) => { const b = { ...a }; for (const id of SPIN[n]) b[id] = wrap((b[id] ?? 0) + SPIN_RATE * dt); return b; });
    },
  });

  const planes = PLANES[n];
  const verts = cubeVertices(n).map((p) => planes.reduce((q, pl) => rotatePlane(q, pl.i, pl.j, rad(angles[pl.id] ?? 0)), p));
  const edges = cubeEdges(n);
  const last = AXES[n - 1];
  const depthAxis = n >= 4 ? 3 : 2; // colour by w when it exists, else by z
  const depthMax = Math.sqrt(n);
  const dMin = n >= 5 ? 4 : 2.5, dEff = Math.max(d, dMin);
  const section = crossSection(verts, n, n - 1, c);
  const shadow = toScreen(verts, perspective, dEff);
  const slicePts = toScreen(section.points, perspective, dEff);

  const canvasRef = useCanvas2D((ctx, { width, height }) => {
    const pts = mode === 'shadow' ? shadow : slicePts;
    const R = Math.max(1e-6, ...shadow.map((p) => Math.hypot(p[0], p[1])));
    const s = (Math.min(width, height) / 2 - 14) / R;
    const X = (p: Vec) => width / 2 + p[0] * s, Y = (p: Vec) => height / 2 - p[1] * s;
    ctx.lineCap = 'round';
    if (mode === 'shadow') {
      const order = edges.map((e, k) => ({ k, w: (verts[e[0]][depthAxis] + verts[e[1]][depthAxis]) / 2 })).sort((a, b) => a.w - b.w);
      for (const { k, w } of order) {
        const [i, j] = edges[k];
        ctx.strokeStyle = depthColor(w, depthMax); ctx.lineWidth = 1.2 + 1.2 * ((w / depthMax + 1) / 2);
        ctx.beginPath(); ctx.moveTo(X(pts[i]), Y(pts[i])); ctx.lineTo(X(pts[j]), Y(pts[j])); ctx.stroke();
      }
      verts.forEach((v, i) => { ctx.fillStyle = depthColor(v[depthAxis], depthMax); ctx.beginPath(); ctx.arc(X(pts[i]), Y(pts[i]), 2.6, 0, Math.PI * 2); ctx.fill(); });
    } else {
      ctx.strokeStyle = 'rgba(160,160,170,0.18)'; ctx.lineWidth = 1;
      if (n >= 4) for (const [i, j] of edges) { ctx.beginPath(); ctx.moveTo(X(shadow[i]), Y(shadow[i])); ctx.lineTo(X(shadow[j]), Y(shadow[j])); ctx.stroke(); }
      const acc = themeColor('--accent', '#6fd3ff');
      ctx.strokeStyle = acc; ctx.fillStyle = acc; ctx.lineWidth = 2.2;
      for (const [i, j] of section.segments) { ctx.beginPath(); ctx.moveTo(X(pts[i]), Y(pts[i])); ctx.lineTo(X(pts[j]), Y(pts[j])); ctx.stroke(); }
      pts.forEach((p) => { ctx.beginPath(); ctx.arc(X(p), Y(p), 2.4, 0, Math.PI * 2); ctx.fill(); });
    }
  }, [n, angles, perspective, d, mode, c]);

  const resetAngles = () => setAngles({});
  const controls: ControlDef[] = [
    { kind: 'select', id: 'n', label: 'Dimension n', value: String(n), options: [3, 4, 5].map((k) => ({ value: String(k), label: `${k}-cube` })), onChange: (v) => { setN(Number(v)); resetAngles(); setC(0); } },
    { kind: 'select', id: 'mode', label: 'View', value: mode, options: [{ value: 'shadow', label: 'Shadow (projection)' }, { value: 'slice', label: `Slice at ${last} = c` }], onChange: (v) => setMode(v as 'shadow' | 'slice') },
    { kind: 'toggle', id: 'spin', label: `Auto-rotate ${SPIN[n].join(' and ')} with the clock (${SPIN_RATE}°/s)`, value: spin, onChange: setSpin },
    ...planes.map((pl): ControlDef => ({ kind: 'slider', id: pl.id, label: `Rotation in ${pl.id} plane`, min: -180, max: 180, step: 1, value: Math.round(angles[pl.id] ?? 0), unit: '°', onChange: (v) => setAngles((a) => ({ ...a, [pl.id]: v })) })),
    { kind: 'select', id: 'proj', label: 'Projection', value: perspective ? 'persp' : 'ortho', options: [{ value: 'persp', label: 'Perspective' }, { value: 'ortho', label: 'Orthographic' }], onChange: (v) => setPerspective(v === 'persp') },
    ...(perspective && n >= 4 ? [{ kind: 'slider', id: 'd', label: 'Viewpoint distance d', min: dMin, max: 10, step: 0.1, value: dEff, unit: 'edge half-lengths', onChange: setD, hint: 'Along the dropped axis; the cube’s vertices sit at ±1.' } as ControlDef] : []),
    ...(mode === 'slice' ? [{ kind: 'slider', id: 'c', label: `Slice position c (${last} = c)`, min: -2, max: 2, step: 0.01, value: c, unit: 'edge half-lengths', onChange: setC } as ControlDef] : []),
  ];
  const presets: Preset[] = [
    { id: 'square-on', label: 'Square-on (all angles 0)', apply: () => { setSpin(false); resetAngles(); } },
    { id: 'tess-slice', label: '4-cube, slice through the middle', apply: () => { setN(4); setMode('slice'); setSpin(false); setC(0); setAngles({ xw: 30, zw: 20 }); } },
  ];
  const readouts: Readout[] = [
    { label: 'Vertices', value: String(faceCount(n, 0)) },
    { label: 'Edges', value: String(faceCount(n, 1)) },
    { label: 'Squares', value: String(faceCount(n, 2)) },
    { label: 'Cubes', value: String(faceCount(n, 3)) },
    ...(mode === 'slice' ? [{ label: 'Slice points', value: String(section.points.length) }, { label: 'Slice segments', value: String(section.segments.length) }] : []),
  ];
  const aria = mode === 'shadow'
    ? `${perspective ? 'Perspective' : 'Orthographic'} shadow of the ${n}-cube: ${faceCount(n, 0)} vertices and ${faceCount(n, 1)} edges, rotated ${planes.map((pl) => `${Math.round(angles[pl.id] ?? 0)}° in ${pl.id}`).join(', ')}.`
    : `Slice of the ${n}-cube at ${last} = ${c.toFixed(2)}: ${section.points.length} points joined by ${section.segments.length} segments${section.points.length ? '' : ' (the hyperplane misses the cube)'}.`;

  return (
    <SimShell spec={spec} clock={clock} onReset={resetAngles} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        n >= 4 ? 'Edge colour shows w (the fourth coordinate): blue = negative w, orange = positive w. Thicker edges have larger w.' : 'Edge colour shows z: blue = negative z, orange = positive z.',
        mode === 'shadow'
          ? (n >= 4 ? 'With perspective, the part of the cube nearer the viewpoint along w is drawn larger, so the shadow looks like a cube inside a cube; rotating in xw or zw turns it inside out.' : 'This is an ordinary cube seen at an angle.')
          : `The bright outline is the set of points with ${last} = c${n >= 4 ? '; the faint lines are the shadow for reference' : ', drawn flat'}.`,
        'A 2-D being sees a cube only as slices. Slice mode does the same one dimension up.',
      ]}>
      <canvas ref={canvasRef} className="sim-canvas" style={{ width: '100%', aspectRatio: '1 / 1', maxHeight: 520 }} role="img" aria-label={aria} />
    </SimShell>
  );
}
