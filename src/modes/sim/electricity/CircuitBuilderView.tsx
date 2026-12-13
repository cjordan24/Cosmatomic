/**
 * #/sim/circuit-builder — DC resistor networks solved by modified nodal analysis (model: ./circuit.ts).
 */
import { useMemo, useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { buildTopology, equivalentResistance, solveNetwork, TOPOLOGY_RESISTORS, type Solution, type Topology } from './circuit';
import { drawMarkers, flowDirection, type FlowView, type Pt } from './flow';
import { BG, battery, fitFrame, label, midArrow, palette, polyline, resistor, si, symbolSegment } from './draw';
import { SPECS } from './specs';

const spec = SPECS.find((s) => s.slug === 'circuit-builder')!;

/** a drawn path (from terminal a to terminal b) and the current flowing along it in that direction */
interface Seg { pts: Pt[]; current: (s: Solution) => number; el?: string }

const sum = (...ids: string[]) => (s: Solution) => ids.reduce((a, id) => a + s.i[id], 0);
const neg = (f: (s: Solution) => number) => (s: Solution) => -f(s);

/** schematic layouts in the 640 × 360 virtual frame; node positions match buildTopology */
const LAYOUT: Record<Topology, { segs: Seg[]; nodes: Record<number, Pt> }> = {
  series: {
    nodes: { 1: [80, 60], 2: [560, 60], 3: [560, 300], 0: [80, 300] },
    segs: [
      { el: 'B', pts: [[80, 60], [80, 300]], current: (s) => s.i.B },
      { el: 'R1', pts: [[80, 60], [560, 60]], current: (s) => s.i.R1 },
      { el: 'R2', pts: [[560, 60], [560, 300]], current: (s) => s.i.R2 },
      { el: 'R3', pts: [[560, 300], [80, 300]], current: (s) => s.i.R3 },
    ],
  },
  parallel: {
    nodes: { 1: [80, 60], 0: [80, 300] },
    segs: [
      { el: 'B', pts: [[80, 60], [80, 300]], current: (s) => s.i.B },
      { pts: [[80, 60], [240, 60]], current: sum('R1', 'R2', 'R3') },
      { pts: [[240, 60], [400, 60]], current: sum('R2', 'R3') },
      { pts: [[400, 60], [560, 60]], current: sum('R3') },
      { el: 'R1', pts: [[240, 60], [240, 300]], current: (s) => s.i.R1 },
      { el: 'R2', pts: [[400, 60], [400, 300]], current: (s) => s.i.R2 },
      { el: 'R3', pts: [[560, 60], [560, 300]], current: (s) => s.i.R3 },
      { pts: [[560, 300], [400, 300]], current: sum('R3') },
      { pts: [[400, 300], [240, 300]], current: sum('R2', 'R3') },
      { pts: [[240, 300], [80, 300]], current: sum('R1', 'R2', 'R3') },
    ],
  },
  mixed: {
    nodes: { 1: [80, 60], 2: [320, 60], 0: [80, 300] },
    segs: [
      { el: 'B', pts: [[80, 60], [80, 300]], current: (s) => s.i.B },
      { el: 'R1', pts: [[80, 60], [320, 60]], current: (s) => s.i.R1 },
      { el: 'R2', pts: [[320, 60], [320, 300]], current: (s) => s.i.R2 },
      { el: 'R3', pts: [[320, 60], [560, 60], [560, 300]], current: (s) => s.i.R3 },
      { pts: [[560, 300], [320, 300]], current: sum('R3') },
      { pts: [[320, 300], [80, 300]], current: sum('R2', 'R3') },
    ],
  },
  bridge: {
    nodes: { 1: [320, 50], 2: [200, 180], 3: [440, 180], 0: [320, 310] },
    segs: [
      { el: 'B', pts: [[80, 50], [80, 310]], current: (s) => s.i.B },
      { pts: [[80, 50], [320, 50]], current: neg((s) => s.i.B) },
      { el: 'R1', pts: [[320, 50], [200, 180]], current: (s) => s.i.R1 },
      { el: 'R3', pts: [[320, 50], [440, 180]], current: (s) => s.i.R3 },
      { el: 'R5', pts: [[200, 180], [440, 180]], current: (s) => s.i.R5 },
      { el: 'R2', pts: [[200, 180], [320, 310]], current: (s) => s.i.R2 },
      { el: 'R4', pts: [[440, 180], [320, 310]], current: (s) => s.i.R4 },
      { pts: [[320, 310], [80, 310]], current: neg((s) => s.i.B) },
    ],
  },
};

const TOPO_LABEL: Record<Topology, string> = {
  series: 'Series (3 resistors)', parallel: 'Parallel (3 resistors)', mixed: 'R1 in series with R2 ∥ R3', bridge: 'Wheatstone bridge (5 resistors)',
};

/** marker speed in virtual px per real second for the largest current in the circuit */
const MAX_MARKER_SPEED = 70;

export default function CircuitBuilderView() {
  const [topo, setTopo] = useState<Topology>('series');
  const [V, setV] = useState(12);
  const [R, setR] = useState([100, 220, 330, 470, 1000]);
  const [view, setView] = useState<FlowView>('conventional');
  const [labels, setLabels] = useState(true);
  const offsets = useRef<number[]>([]);

  const net = useMemo(() => buildTopology(topo, V, R), [topo, V, R]);
  const sol = useMemo(() => solveNetwork(net), [net]);
  const layout = LAYOUT[topo];
  const currents = layout.segs.map((s) => s.current(sol));
  const iMax = Math.max(...currents.map(Math.abs), 1e-30);

  const clock = useSimClock({
    rate: 1, dt: 1 / 60,
    onStep: (dt) => {
      const o = offsets.current;
      layout.segs.forEach((_, k) => { o[k] = (o[k] ?? 0) + flowDirection(currents[k], view) * MAX_MARKER_SPEED * (Math.abs(currents[k]) / iMax) * dt; });
    },
  });

  const Req = equivalentResistance(net, sol);
  const Isup = -sol.i.B;
  const ids = TOPOLOGY_RESISTORS[topo];

  const ref = useCanvas2D((ctx, size) => {
    const c = palette();
    ctx.fillStyle = BG; ctx.fillRect(0, 0, size.width, size.height);
    fitFrame(ctx, size.width, size.height);
    const flowColor = view === 'conventional' ? c.warn : c.accent;
    layout.segs.forEach((s) => polyline(ctx, s.pts, c.wire));
    layout.segs.forEach((s) => {
      if (!s.el) return;
      const seg = symbolSegment(s.pts);
      if (s.el === 'B') battery(ctx, seg, c.text, BG); else resistor(ctx, seg, c.text, BG);
    });
    layout.segs.forEach((s, k) => {
      drawMarkers(ctx, s.pts, offsets.current[k] ?? 0, view, flowColor);
      midArrow(ctx, s.pts, flowDirection(currents[k], view), flowColor, s.el ? 0.25 : 0.5);
    });
    if (labels) {
      layout.segs.forEach((s) => {
        if (!s.el) return;
        const [p, q] = symbolSegment(s.pts);
        const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
        const vertical = Math.abs(q[0] - p[0]) < Math.abs(q[1] - p[1]);
        const dx = vertical ? 38 : 0, dy = vertical ? 0 : -22;
        const align: CanvasTextAlign = vertical ? 'left' : 'center';
        if (s.el === 'B') { label(ctx, `${V} V`, mx - 22, my, c.text, 'right'); return; }
        const r = R[Number(s.el.slice(1)) - 1];
        label(ctx, `${s.el} ${si(r, 'Ω')}`, mx + dx, my + dy - (vertical ? 8 : 6), c.text, align);
        label(ctx, `${si(Math.abs(sol.i[s.el]), 'A')}`, mx + dx, my + dy + (vertical ? 8 : 10), c.dim, align, 11);
      });
      Object.entries(layout.nodes).forEach(([n, [x, y]]) => {
        ctx.fillStyle = c.text; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
        label(ctx, `${si(sol.v[Number(n)], 'V')}`, x + (x < 300 ? -8 : 8), y + (y < 180 ? -14 : 14), c.accent3, x < 300 ? 'right' : 'left', 11);
      });
    }
    label(ctx, view === 'conventional' ? 'Conventional current (+ → −), filled markers' : 'Electron flow (− → +), hollow markers', 320, 348, flowColor, 'center', 12);
  }, [clock.t, topo, sol, view, labels, V, R]);

  const aria = `${TOPO_LABEL[topo]} with a ${V} V battery. Equivalent resistance ${si(Req, 'Ω')}, supply current ${si(Isup, 'A')}. `
    + ids.map((id) => `${id} ${si(R[Number(id.slice(1)) - 1], 'Ω')} carries ${si(Math.abs(sol.i[id]), 'A')}`).join('; ') + '. '
    + (view === 'conventional'
      ? 'Arrows show conventional current, leaving the battery’s + terminal and returning to −.'
      : 'Arrows show electron flow, leaving the battery’s − terminal and returning to +, opposite to conventional current.');

  const controls: ControlDef[] = [
    { kind: 'select', id: 'topo', label: 'Network', value: topo, options: (Object.keys(TOPO_LABEL) as Topology[]).map((t) => ({ value: t, label: TOPO_LABEL[t] })), onChange: (v) => setTopo(v as Topology) },
    { kind: 'slider', id: 'V', label: 'Battery', min: 1, max: 24, step: 0.5, value: V, unit: 'V', onChange: setV },
    ...ids.map((id, k): ControlDef => ({ kind: 'slider', id, label: id, min: 10, max: 2000, step: 10, value: R[k], unit: 'Ω', onChange: (v) => setR((old) => old.map((x, j) => (j === k ? v : x))) })),
    { kind: 'select', id: 'flow', label: 'Show', value: view, options: [{ value: 'conventional', label: 'Conventional current' }, { value: 'electron', label: 'Electron flow' }], onChange: (v) => setView(v as FlowView), hint: 'Electrons in a metal drift opposite to the conventional current direction.' },
  ];

  const readouts: Readout[] = [
    { label: 'Equivalent resistance', value: si(Req, 'Ω') },
    { label: 'Supply current', value: si(Isup, 'A') },
    { label: 'Power delivered', value: si(-sol.p.B, 'W') },
    ...ids.map((id): Readout => ({ label: `${id}`, value: `${si(Math.abs(sol.i[id]), 'A')}, ${si(Math.abs(sol.i[id] * R[Number(id.slice(1)) - 1]), 'V')}, ${si(sol.p[id], 'W')}`, hint: 'current, voltage across, power dissipated' })),
  ];

  const presets: Preset[] = [
    { id: 'equal-series', label: 'Equal series', description: 'Three 100 Ω in series: R_eq = 300 Ω', apply: () => { setTopo('series'); setR((r) => [100, 100, 100, r[3], r[4]]); } },
    { id: 'equal-parallel', label: 'Equal parallel', description: 'Three 300 Ω in parallel: R_eq = 100 Ω', apply: () => { setTopo('parallel'); setR((r) => [300, 300, 300, r[3], r[4]]); } },
    { id: 'balanced', label: 'Balanced bridge', description: 'R1/R2 = R3/R4, so no current in R5', apply: () => { setTopo('bridge'); setR([100, 200, 300, 600, 1000]); } },
    { id: 'unbalanced', label: 'Unbalanced bridge', description: 'Needs the nodal solve; series/parallel rules alone cannot reduce it', apply: () => { setTopo('bridge'); setR([100, 220, 330, 470, 1000]); } },
  ];

  const notes = [
    topo === 'series' ? 'Series: the same current flows through every resistor; the battery voltage divides in proportion to resistance.'
      : topo === 'parallel' ? 'Parallel: every resistor has the full battery voltage; the smallest resistor takes the largest current.'
        : topo === 'mixed' ? 'R1 carries the sum of the currents in R2 and R3 (Kirchhoff’s current law at their junction).'
          : Math.abs(sol.i.R5) < 1e-9 * iMax ? 'Balanced: both ends of R5 sit at the same voltage, so it carries no current.' : 'Unbalanced: the two midpoints differ in voltage, so current crosses R5.',
    'Switch to electron flow: every arrow reverses, but the current magnitudes and the power do not change.',
  ];

  return (
    <SimShell spec={spec} clock={clock} onReset={() => { offsets.current = []; }} controls={controls} readouts={readouts} presets={presets} labels={{ value: labels, onChange: setLabels }} annotations={notes}>
      <canvas ref={ref} className="sim-canvas" role="img" aria-label={aria} />
    </SimShell>
  );
}
