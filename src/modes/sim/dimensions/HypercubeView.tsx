/**
 * hypercube-projection: rotate the n-cube (n = 3, 4, 5) in coordinate planes, then either project it down ("shadow")
 * or cut it with the hyperplane last-coordinate = c ("slice"). Geometry: ./hypercubeModel.
 *
 * Phase 32: one model state drives two renderers. The 3D scene (./Hypercube3D, lazy) projects only as far as three
 * coordinates and lets the reader move the camera; the 2D drawing below is the same state seen through a fixed
 * camera, and is the fallback without WebGL. Moving the camera never changes a coordinate. Rotating through W does.
 *
 * Starts paused. Shareable state lives in the address (n, angles, projection, slice, selected vertices, entry).
 * Entries (`do=`): axes (lock axes and count directions), slice (cut and compare with the shadow), vector (two
 * vertices and the displacement between them).
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D, themeColor } from '@/shared/simulation/canvas';
import { encodeMap, useSimQuery } from '@/shared/simulation/useSimQuery';
import type { ControlDef, Preset, Readout, Stage } from '@/shared/simulation/contract';
import { use3DAvailable } from '@/rendering/Scene3D';
import { useRoute } from '@/shared/router';
import { lifeRoute } from '@/modes/sim/life/route';
import { SPECS } from './specs';
import {
  AXES, PLANES, cubeEdges, cubeVertices, crossSection, faceCount, incidentVertices, lockedFace, orthographicDrop, perspectiveDrop,
  project3, rotatePlane, transformVertices, type Vec,
} from './hypercubeModel';

const Hypercube3D = lazy(() => import('./Hypercube3D'));
const spec = SPECS.find((s) => s.slug === 'hypercube-projection')!;

/** planes turned by the clock while auto-rotate is on */
const SPIN: Record<number, string[]> = { 3: ['xz', 'yz'], 4: ['xw', 'zw'], 5: ['xw', 'zw', 'xv'] };
const SPIN_RATE = 20; // degrees per clock second
const W_STEP = 15;    // degrees per button press or arrow key in "Rotate through W"
const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;
const fmt = (v: Vec) => `(${v.map((x) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(2)).join(', ')})`;
type Entry = 'explore' | 'axes' | 'slice' | 'vector';
const ENTRIES: Entry[] = ['explore', 'axes', 'slice', 'vector'];

/** fixed view rotation for the final 3-D → 2-D step, so a 3-D object is seen at an angle */
const view3 = (p: Vec) => rotatePlane(rotatePlane(p, 0, 2, 0.55), 1, 2, 0.4);

/** 3-D points to the flat drawing (perspective or orthographic) through the fixed view */
function flat(pts: Vec[], perspective: boolean): Vec[] {
  if (!pts.length) return pts;
  if (pts[0].length === 2) return pts;
  const v = pts.map(view3);
  const R = Math.max(1, ...v.map((p) => Math.hypot(...p)));
  return v.map((p) => (perspective ? perspectiveDrop(p, 3 * R) : orthographicDrop(p)));
}

function depthColor(w: number, m: number): string {
  const u = Math.max(0, Math.min(1, (w / (m || 1) + 1) / 2));
  return `rgb(${Math.round(80 + 175 * u)},${Math.round(150 + 20 * (1 - Math.abs(2 * u - 1)))},${Math.round(255 - 180 * u)})`;
}

const DEMO: Stage[] = [
  { id: 'cube', label: 'An ordinary view', description: 'All angles are zero. With perspective along w, the cube nearer the viewpoint (w = +1) is drawn larger than the one further away (w = −1): a cube inside a cube.' },
  { id: 'camera', label: 'Move the camera', description: 'Turn the view with the arrows or by dragging. The picture changes, but the vertex coordinates in the readout do not: the camera is not part of the object.' },
  { id: 'xw', label: 'Rotate through W', description: 'Now the object itself turns in the x–w plane. The selected vertex’s x and w change, its y and z do not, and every edge keeps length 2. The inner and outer cubes trade places.' },
  { id: 'slice', label: 'Slice at w = 0', description: 'Cut the unrotated tesseract with the hyperplane w = 0. The cut is an ordinary cube: 8 points, 12 edges.' },
  { id: 'compare', label: 'Slice versus shadow', description: 'Turn 30° in xw and move the cut. The slice changes shape as it passes through the tilted tesseract, while the faint shadow shows the whole object at once.' },
];

export default function HypercubeView() {
  const q = useSimQuery();
  const { query } = useRoute();
  const [n, setN] = useState(() => q.num('n', 4, 3, 5));
  const [angles, setAngles] = useState<Record<string, number>>(() => q.map('a'));
  const [spin, setSpin] = useState(false);
  const [perspective, setPerspective] = useState(() => q.str('proj', 'persp', ['persp', 'ortho']) === 'persp');
  const [d, setD] = useState(() => q.num('d', 4, 2.5, 10));
  const [entry, setEntry] = useState<Entry>(() => q.str('do', 'explore', ENTRIES) as Entry);
  const [mode, setMode] = useState<'shadow' | 'slice'>(() => (q.str('mode', entry === 'slice' ? 'slice' : 'shadow', ['shadow', 'slice']) as 'shadow' | 'slice'));
  const [c, setC] = useState(() => q.num('c', 0, -2, 2));
  const [isolate, setIsolate] = useState(() => q.flag('iso'));
  const [vertex, setVertex] = useState<number | null>(() => { const v = q.num('v', -1); return v >= 0 ? v : null; });
  const [vertex2, setVertex2] = useState<number | null>(() => { const v = q.num('v2', -1); return v >= 0 ? v : null; });
  const [locked, setLocked] = useState<boolean[]>(() => { const s = query.get('lock') ?? ''; return Array.from({ length: 5 }, (_, b) => s.includes(AXES[b])); });
  const [rotateW, setRotateW] = useState(false);
  const [flatView, setFlatView] = useState(() => q.flag('flat'));
  const [demo, setDemo] = useState(-1);
  const has3D = use3DAvailable();

  useEffect(() => {
    q.write({
      n, a: encodeMap(angles), proj: perspective ? 'persp' : 'ortho', d, do: entry, mode, c: Math.round(c * 100) / 100, iso: isolate,
      v: vertex, v2: vertex2, lock: locked.slice(0, n).map((l, b) => (l ? AXES[b] : '')).join('') || null, flat: flatView,
    }, { n: 4, proj: 'persp', d: 4, do: 'explore', mode: 'shadow', c: 0, iso: false, flat: false });
  }, [n, angles, perspective, d, entry, mode, c, isolate, vertex, vertex2, locked, flatView]); // eslint-disable-line react-hooks/exhaustive-deps

  const clock = useSimClock({
    dt: 1 / 30, rate: 1, autoplay: false,
    onStep: (dt) => {
      if (!spin) return;
      setAngles((a) => { const b = { ...a }; for (const id of SPIN[n]) b[id] = wrap((b[id] ?? 0) + SPIN_RATE * dt); return b; });
    },
  });

  const planes = PLANES[n];
  const original = useMemo(() => cubeVertices(n), [n]);
  const verts = useMemo(() => transformVertices(n, angles), [n, angles]);
  const edges = useMemo(() => cubeEdges(n), [n]);
  const last = AXES[n - 1];
  const depthAxis = n >= 4 ? 3 : 2;
  const depthMax = Math.sqrt(n);
  const dMin = n >= 5 ? 4 : 2.5, dEff = Math.max(d, dMin);
  const section = useMemo(() => crossSection(verts, n, n - 1, c), [verts, n, c]);
  const pos3 = useMemo(() => verts.map((p) => project3(p, perspective, dEff)), [verts, perspective, dEff]);
  // the slice in the same 3-D space as the shadow: its points keep w = c, then project like everything else
  const slice3 = useMemo(() => ({ points: section.full.map((p) => project3(p, perspective, dEff)), segments: section.segments, faces: section.faces }), [section, perspective, dEff]);
  const shadow2 = useMemo(() => flat(pos3, perspective), [pos3, perspective]);
  const slice2 = useMemo(() => flat(slice3.points, perspective), [slice3, perspective]);
  const sel = vertex !== null && vertex < 1 << n ? vertex : null;
  const sel2 = vertex2 !== null && vertex2 < 1 << n ? vertex2 : null;
  const lockedN = locked.slice(0, n);
  const lockSet = useMemo(() => (entry === 'axes' && lockedN.some(Boolean) ? new Set(lockedFace(n, lockedN)) : new Set<number>()), [entry, n, lockedN.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const highlight = sel !== null && entry !== 'vector' ? new Set([sel, ...incidentVertices(n, sel)]) : lockSet;
  const showSlice = mode === 'slice';
  const showCube = !(showSlice && isolate);

  const canvasRef = useCanvas2D((ctx, { width, height }) => {
    const R = Math.max(1e-6, ...shadow2.map((p) => Math.hypot(p[0], p[1])));
    const s = (Math.min(width, height) / 2 - 14) / R;
    const X = (p: Vec) => width / 2 + p[0] * s, Y = (p: Vec) => height / 2 - p[1] * s;
    ctx.lineCap = 'round';
    if (showCube) {
      const order = edges.map((e, k) => ({ k, w: (verts[e[0]][depthAxis] + verts[e[1]][depthAxis]) / 2 })).sort((a, b) => a.w - b.w);
      for (const { k, w } of order) {
        const [i, j] = edges[k];
        const lit = sel !== null && (i === sel || j === sel);
        const dim = showSlice || (highlight.size > 0 && !(highlight.has(i) && highlight.has(j)));
        ctx.globalAlpha = dim && !lit ? 0.22 : 1;
        ctx.strokeStyle = lit ? '#ffffff' : depthColor(w, depthMax); ctx.lineWidth = lit ? 2.6 : 1.2 + 1.2 * ((w / depthMax + 1) / 2);
        ctx.beginPath(); ctx.moveTo(X(shadow2[i]), Y(shadow2[i])); ctx.lineTo(X(shadow2[j]), Y(shadow2[j])); ctx.stroke();
      }
      verts.forEach((v, i) => {
        const on = i === sel || i === sel2;
        ctx.globalAlpha = (showSlice || (highlight.size > 0 && !highlight.has(i))) && !on ? 0.25 : 1;
        ctx.fillStyle = on ? '#ffffff' : depthColor(v[depthAxis], depthMax);
        ctx.beginPath(); ctx.arc(X(shadow2[i]), Y(shadow2[i]), on ? 4.5 : 2.6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (sel !== null && sel2 !== null) {
        ctx.strokeStyle = '#5cf2a6'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(X(shadow2[sel]), Y(shadow2[sel])); ctx.lineTo(X(shadow2[sel2]), Y(shadow2[sel2])); ctx.stroke();
      }
    }
    if (showSlice) {
      const acc = themeColor('--accent', '#6fd3ff');
      ctx.fillStyle = 'rgba(111,211,255,0.10)';
      for (const f of section.faces) { ctx.beginPath(); f.forEach((k, m) => (m ? ctx.lineTo(X(slice2[k]), Y(slice2[k])) : ctx.moveTo(X(slice2[k]), Y(slice2[k])))); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = acc; ctx.fillStyle = acc; ctx.lineWidth = 2.2;
      for (const [i, j] of section.segments) { ctx.beginPath(); ctx.moveTo(X(slice2[i]), Y(slice2[i])); ctx.lineTo(X(slice2[j]), Y(slice2[j])); ctx.stroke(); }
      slice2.forEach((p) => { ctx.beginPath(); ctx.arc(X(p), Y(p), 2.4, 0, Math.PI * 2); ctx.fill(); });
    }
  }, [shadow2, slice2, section, showCube, showSlice, sel, sel2, highlight, verts, edges]);

  const resetAll = () => {
    setAngles({}); setSpin(false); setC(0); setVertex(null); setVertex2(null); setIsolate(false); setRotateW(false); setDemo(-1);
    setLocked([false, false, false, false, false]); setMode(entry === 'slice' ? 'slice' : 'shadow');
  };
  const turnW = (deg: number, plane = 'xw') => { if (n < 4) return; setAngles((a) => ({ ...a, [plane]: wrap((a[plane] ?? 0) + deg) })); };
  const pick = (i: number) => {
    if (entry === 'vector' && sel !== null && sel2 === null && i !== sel) { setVertex2(i); return; }
    if (entry === 'vector' && sel !== null && sel2 !== null) { setVertex(i); setVertex2(null); return; }
    setVertex(i === sel ? null : i);
  };
  const applyDemo = (k: number) => {
    setDemo(k); setSpin(false); setN(4); setPerspective(true);
    if (k === 0) { setAngles({}); setMode('shadow'); setVertex(null); setRotateW(false); }
    if (k === 1) { setAngles({}); setMode('shadow'); setVertex(13); setRotateW(false); }
    if (k === 2) { setAngles({ xw: 30 }); setMode('shadow'); setVertex(13); setRotateW(true); }
    if (k === 3) { setAngles({}); setMode('slice'); setC(0); setIsolate(false); setVertex(null); setRotateW(false); }
    if (k === 4) { setAngles({ xw: 30 }); setMode('slice'); setC(0.6); setIsolate(false); setVertex(null); setRotateW(false); }
  };

  const vertexOptions = [{ value: '', label: 'none' }, ...original.map((v, i) => ({ value: String(i), label: `#${i} ${fmt(v)}` }))];
  const controls: ControlDef[] = [
    { kind: 'select', id: 'entry', label: 'Activity', value: entry, options: [
      { value: 'explore', label: 'Explore freely' }, { value: 'axes', label: 'Lock axes and count directions' },
      { value: 'slice', label: 'Slice and compare with the shadow' }, { value: 'vector', label: 'Displacement between two vertices' },
    ], onChange: (v) => { const e = v as Entry; setEntry(e); if (e === 'slice') setMode('slice'); if (e === 'vector' || e === 'axes') setMode('shadow'); setVertex2(null); } },
    { kind: 'select', id: 'n', label: 'Dimension n', value: String(n), options: [3, 4, 5].map((k) => ({ value: String(k), label: `${k}-cube` })), onChange: (v) => { setN(Number(v)); setAngles({}); setC(0); setVertex(null); setVertex2(null); } },
    { kind: 'select', id: 'mode', label: 'View', value: mode, options: [{ value: 'shadow', label: 'Shadow (projection)' }, { value: 'slice', label: `Slice at ${last} = c` }], onChange: (v) => setMode(v as 'shadow' | 'slice') },
    ...(showSlice ? [
      { kind: 'slider', id: 'c', label: `Slice position c (${last} = c)`, min: -2, max: 2, step: 0.01, value: c, unit: 'edge half-lengths', onChange: setC } as ControlDef,
      { kind: 'toggle', id: 'iso', label: 'Isolate the slice (hide the shadow)', value: isolate, onChange: setIsolate } as ControlDef,
    ] : []),
    ...(entry === 'axes' ? AXES.slice(0, n).map((ax, b): ControlDef => ({ kind: 'toggle', id: `lock-${ax}`, label: `Lock ${ax} at +1`, value: !!locked[b], onChange: (on) => setLocked((l) => l.map((x, k) => (k === b ? on : x))) })) : []),
    { kind: 'select', id: 'vertex', label: entry === 'vector' ? 'From vertex' : 'Selected vertex', value: sel === null ? '' : String(sel), options: vertexOptions, onChange: (v) => setVertex(v === '' ? null : Number(v)) },
    ...(entry === 'vector' ? [{ kind: 'select', id: 'vertex2', label: 'To vertex', value: sel2 === null ? '' : String(sel2), options: vertexOptions, onChange: (v: string) => setVertex2(v === '' ? null : Number(v)) } as ControlDef] : []),
    { kind: 'toggle', id: 'spin', label: `Auto-rotate ${SPIN[n].join(' and ')} with the clock (${SPIN_RATE}°/s)`, value: spin, onChange: (v) => { setSpin(v); if (v) clock.play(); } },
    ...planes.map((pl): ControlDef => ({ kind: 'slider', id: pl.id, label: `Rotation in ${pl.id} plane`, min: -180, max: 180, step: 1, value: Math.round(angles[pl.id] ?? 0), unit: '°', onChange: (v) => setAngles((a) => ({ ...a, [pl.id]: v })) })),
    { kind: 'select', id: 'proj', label: 'Projection', value: perspective ? 'persp' : 'ortho', options: [{ value: 'persp', label: 'Perspective' }, { value: 'ortho', label: 'Orthographic' }], onChange: (v) => setPerspective(v === 'persp') },
    ...(perspective && n >= 4 ? [{ kind: 'slider', id: 'd', label: 'Viewpoint distance d', min: dMin, max: 10, step: 0.1, value: dEff, unit: 'edge half-lengths', onChange: setD, hint: 'Along the dropped axis; the cube’s vertices sit at ±1.' } as ControlDef] : []),
    ...(has3D ? [{ kind: 'toggle', id: 'flat', label: 'Show the flat 2D drawing instead of 3D', value: flatView, onChange: setFlatView } as ControlDef] : []),
  ];
  const presets: Preset[] = [
    { id: 'square-on', label: 'Square-on (all angles 0)', apply: () => { setSpin(false); setAngles({}); } },
    { id: 'tess-slice', label: '4-cube, slice through the middle', apply: () => { setN(4); setMode('slice'); setSpin(false); setC(0); setAngles({ xw: 30, zw: 20 }); } },
    { id: 'cell-on', label: '4-cube, slice exactly on a cell (w = 1)', apply: () => { setN(4); setMode('slice'); setSpin(false); setC(1); setAngles({}); } },
  ];

  const lockedCount = lockedN.filter(Boolean).length;
  const readouts: Readout[] = [
    { label: 'Vertices', value: String(faceCount(n, 0)) },
    { label: 'Edges', value: String(faceCount(n, 1)) },
    { label: 'Squares', value: String(faceCount(n, 2)) },
    { label: 'Cubes', value: String(faceCount(n, 3)) },
    ...(showSlice ? [
      { label: 'Slice points', value: String(section.points.length) },
      { label: 'Slice segments', value: String(section.segments.length) },
      { label: 'Slice faces', value: String(section.faces.length) },
    ] : []),
    ...(entry === 'axes' ? [
      { label: 'Free directions', value: String(n - lockedCount) },
      { label: 'Vertices left', value: String(2 ** (n - lockedCount)), hint: 'Locking an axis keeps only the vertices with that coordinate +1' },
    ] : []),
    ...(sel !== null ? [
      { label: `#${sel} original`, value: fmt(original[sel]) },
      { label: `#${sel} transformed`, value: fmt(verts[sel]), hint: 'After the plane rotations. Moving the camera never changes this.' },
      ...(entry !== 'vector' ? [{ label: 'Edges at this vertex', value: `${n} → #${incidentVertices(n, sel).join(', #')}` }] : []),
    ] : []),
    ...(sel !== null && sel2 !== null ? (() => {
      const dv = verts[sel2].map((x, k) => x - verts[sel][k]);
      return [{ label: `#${sel} → #${sel2} components`, value: fmt(dv) }, { label: 'Length', value: Math.hypot(...dv).toFixed(3), hint: 'Rotations keep lengths' }];
    })() : []),
  ];

  const aria = (showSlice
    ? `Slice of the ${n}-cube at ${last} = ${c.toFixed(2)}: ${section.points.length} points, ${section.segments.length} segments, ${section.faces.length} faces${section.points.length ? '' : ' (the hyperplane misses the cube)'}.`
    : `${perspective ? 'Perspective' : 'Orthographic'} shadow of the ${n}-cube: ${faceCount(n, 0)} vertices and ${faceCount(n, 1)} edges, rotated ${planes.map((pl) => `${Math.round(angles[pl.id] ?? 0)}° in ${pl.id}`).join(', ')}.`)
    + (sel !== null ? ` Vertex ${sel} at ${fmt(verts[sel])}.` : '');

  const flatCanvas = <canvas ref={canvasRef} className="sim-canvas" style={{ width: '100%', aspectRatio: '1 / 1', maxHeight: 520 }} role="img" aria-label={aria} />;
  const toolbar = n >= 4 ? (
    <>
      <button className={`chip ${rotateW ? '' : 'active'}`} aria-pressed={!rotateW} onClick={() => setRotateW(false)}>Move camera</button>
      <button className={`chip ${rotateW ? 'active' : ''}`} aria-pressed={rotateW} onClick={() => setRotateW(true)}>Rotate through W</button>
      <button className="chip" onClick={() => turnW(-W_STEP)} aria-label={`Rotate ${W_STEP}° backwards in the x–w plane`}>xw −{W_STEP}°</button>
      <button className="chip" onClick={() => turnW(W_STEP)} aria-label={`Rotate ${W_STEP}° in the x–w plane`}>xw +{W_STEP}°</button>
    </>
  ) : null;

  return (
    <SimShell spec={spec} clock={clock} onReset={resetAll} controls={controls} readouts={readouts} presets={presets}
      stages={demo >= 0 ? { list: DEMO, current: demo, onSelect: applyDemo } : undefined}
      annotations={[
        n >= 4 ? 'Edge colour shows w (the fourth coordinate): blue = negative w, orange = positive w.' : 'Edge colour shows z: blue = negative z, orange = positive z.',
        n >= 4 ? 'Move camera turns your view of the 3-D shadow; coordinates stay the same. Rotate through W (drag, the xw buttons, or ← → with the scene focused) turns the object itself: x and w change, edge lengths do not.' : 'A 3-cube has no w; use n = 4 to rotate through W.',
        showSlice ? `The bright solid is the set of points with ${last} = c, drawn where it sits inside the shadow. Exactly at c = ±1 the cut lies along a whole cubic cell.` : 'Pick a vertex (click it, or use the list) to trace its edges and compare its original and transformed coordinates.',
      ]}>
      <div className="hc-wrap" data-renderer={has3D && !flatView ? '3d' : '2d'}>
        {demo < 0 && <p className="note hc-start"><button className="chip" onClick={() => applyDemo(0)}>▶ Guided tour (5 steps)</button> or try <a href={lifeRoute('dimensions', 'dimensions-geometry')}>the Life experiment for this section</a>.</p>}
        {has3D && !flatView ? (
          <Suspense fallback={flatCanvas}>
            <Hypercube3D description={aria} fallback={flatCanvas} verts={pos3} edges={edges} depth={verts.map((v) => v[depthAxis])} depthMax={depthMax}
              showCube={showCube} faint={showSlice} slice={showSlice ? slice3 : null} selected={sel} second={sel2} highlight={highlight} onPick={pick}
              rotateMode={rotateW && n >= 4} onDragW={(dx, dy) => { turnW(dx * 0.5); if (n >= 4) turnW(-dy * 0.5, 'zw'); }}
              onKey={(k) => { if (k === 'ArrowLeft') turnW(-W_STEP); else if (k === 'ArrowRight') turnW(W_STEP); else if (k === 'ArrowUp') turnW(-W_STEP, 'zw'); else if (k === 'ArrowDown') turnW(W_STEP, 'zw'); else return false; return true; }}
              toolbar={toolbar} />
          </Suspense>
        ) : (
          <>{flatCanvas}{toolbar && <div className="scene3d-bar" role="group" aria-label="Rotate">{toolbar}</div>}</>
        )}
      </div>
    </SimShell>
  );
}
