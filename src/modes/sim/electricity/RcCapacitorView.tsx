/**
 * #/sim/rc-capacitor — charging and discharging a capacitor through a resistor (model: ./rc.ts).
 * The clock runs at τ/2 simulated seconds per real second, so one time constant takes two real seconds at speed 1.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { current, curve, energy, stepRC, tau, type RCMode, type RCParams, type RCState } from './rc';
import { drawMarkers, flowDirection, type FlowView, type Pt } from './flow';
import { BG, battery, capacitor, fitFrame, label, midArrow, palette, polyline, resistor, si } from './draw';
import { SPECS } from './specs';

const spec = SPECS.find((s) => s.slug === 'rc-capacitor')!;

/** loop path in the direction of charging current: battery + → switch → R → C → battery − */
const CHARGE_LOOP: Pt[] = [[100, 70], [330, 70], [540, 70], [540, 290], [100, 290], [100, 70]];
/** discharge loop, drawn in the same sense as charging through R and C (discharge current is negative along it) */
const DISCHARGE_LOOP: Pt[] = [[330, 120], [360, 70], [540, 70], [540, 290], [330, 290], [330, 120]];
const MAX_MARKER_SPEED = 80; // virtual px per real second at the largest current
const MAX_HISTORY = 800;

export default function RcCapacitorView() {
  const [Rk, setRk] = useState(10); // kΩ
  const [CuF, setCuF] = useState(100); // µF
  const [Vs, setVs] = useState(9);
  const [mode, setMode] = useState<RCMode>('charge');
  const [view, setView] = useState<FlowView>('conventional');
  const [labels, setLabels] = useState(true);
  const p: RCParams = { R: Rk * 1e3, C: CuF * 1e-6, Vs };
  const T = tau(p.R, p.C);

  const state = useRef<RCState>({ t: 0, vC: 0, mode: 'charge' });
  const since = useRef({ t0: 0, v0: 0 });
  const history = useRef<[number, number][]>([[0, 0]]);
  const markerOffset = useRef(0);

  const clock = useSimClock({
    rate: T / 2, dt: T / 200,
    onStep: (dt) => {
      const s = stepRC(p, { ...state.current, mode }, dt);
      state.current = s;
      const i = current(p, mode, s.vC);
      // both loops are drawn in the charging sense, so the signed current i is the current along the path
      markerOffset.current += flowDirection(i, view) * MAX_MARKER_SPEED * Math.min(1, Math.abs(i) / (Vs / p.R)) * (dt / (T / 2));
      const h = history.current;
      h.push([s.t, s.vC]);
      if (h.length > MAX_HISTORY) h.splice(0, h.length - MAX_HISTORY);
    },
  });

  const s = state.current;
  const i = current(p, mode, s.vC);
  const elapsed = s.t - since.current.t0;

  const flip = (m: RCMode) => {
    if (m === mode) return;
    since.current = { t0: state.current.t, v0: state.current.vC };
    state.current = { ...state.current, mode: m };
    setMode(m);
  };
  const reset = () => {
    state.current = { t: 0, vC: 0, mode: 'charge' };
    since.current = { t0: 0, v0: 0 };
    history.current = [[0, 0]];
    markerOffset.current = 0;
    setMode('charge');
  };

  const ref = useCanvas2D((ctx, size) => {
    const c = palette();
    ctx.fillStyle = BG; ctx.fillRect(0, 0, size.width, size.height);
    fitFrame(ctx, size.width, size.height);
    const flowColor = view === 'conventional' ? c.warn : c.accent;
    // wires
    polyline(ctx, [[100, 70], [300, 70]], c.wire);
    polyline(ctx, [[360, 70], [540, 70], [540, 290], [100, 290], [100, 70]], c.wire);
    polyline(ctx, [[330, 290], [330, 120]], c.wire);
    // switch: pivot at (360,70); contact A (300,70) charge, contact B (330,120) discharge
    ctx.fillStyle = c.text;
    for (const [x, y] of [[360, 70], [300, 70], [330, 120]] as Pt[]) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); }
    polyline(ctx, [[360, 70], mode === 'charge' ? [303, 70] : [332, 116]], c.text, 2.5);
    battery(ctx, [[100, 70], [100, 290]], c.text, BG);
    resistor(ctx, [[540, 70], [540, 180]], c.text, BG);
    capacitor(ctx, [[540, 180], [540, 290]], c.text, BG, Vs > 0 ? s.vC / Vs : 0, c.warn, c.accent);
    const loop = mode === 'charge' ? CHARGE_LOOP : DISCHARGE_LOOP;
    if (Math.abs(i) > 1e-3 * (Vs / p.R)) {
      drawMarkers(ctx, loop, markerOffset.current, view, flowColor, 26);
      midArrow(ctx, [[540, 70], [540, 290]], flowDirection(i, view), flowColor, 0.15);
      midArrow(ctx, loop, flowDirection(i, view), flowColor, 0.75);
    }
    if (labels) {
      label(ctx, `${Vs} V`, 76, 180, c.text, 'right');
      label(ctx, `R = ${si(p.R, 'Ω')}`, 566, 125, c.text, 'left');
      label(ctx, `C = ${si(p.C, 'F')}`, 566, 235, c.text, 'left');
      label(ctx, `v_C = ${si(s.vC, 'V')}`, 566, 255, c.accent3, 'left', 11);
      label(ctx, mode === 'charge' ? 'Switch: charge (battery connected)' : 'Switch: discharge (battery bypassed)', 330, 30, c.text, 'center');
      label(ctx, `τ = RC = ${si(T, 's')}   ·   ${Number((elapsed / T).toFixed(2))} τ since switching`, 330, 330, c.dim, 'center', 12);
      label(ctx, `i = ${si(Math.abs(i), 'A')}`, 420, 180, flowColor, 'center', 12);
    }
  }, [clock.t, mode, Rk, CuF, Vs, view, labels]);

  const analytic = curve(p, mode, since.current.v0, 5 * T).map(([tt, vv]) => [since.current.t0 + tt, vv] as [number, number]);
  const xMin = Math.max(0, s.t - 6 * T);
  const shownHistory = history.current.filter(([tt]) => tt >= xMin);

  const aria = `${mode === 'charge' ? 'Charging' : 'Discharging'} a ${si(p.C, 'F')} capacitor through ${si(p.R, 'Ω')} (τ = ${si(T, 's')}). `
    + `Capacitor voltage ${si(s.vC, 'V')} (${Math.round((100 * s.vC) / Vs)} % of the ${Vs} V battery), current ${si(Math.abs(i), 'A')}, ${(elapsed / T).toFixed(1)} time constants after switching.`
    + (view === 'electron' ? ' Markers show electron flow, opposite to conventional current.' : '');

  const controls: ControlDef[] = [
    { kind: 'select', id: 'switch', label: 'Switch', value: mode, options: [{ value: 'charge', label: 'Charge (battery in)' }, { value: 'discharge', label: 'Discharge (battery out)' }], onChange: (v) => flip(v as RCMode) },
    { kind: 'slider', id: 'R', label: 'Resistance', min: 1, max: 100, step: 1, value: Rk, unit: 'kΩ', onChange: setRk },
    { kind: 'slider', id: 'C', label: 'Capacitance', min: 10, max: 1000, step: 10, value: CuF, unit: 'µF', onChange: setCuF },
    { kind: 'slider', id: 'Vs', label: 'Battery', min: 1, max: 12, step: 0.5, value: Vs, unit: 'V', onChange: setVs },
    { kind: 'select', id: 'flow', label: 'Show', value: view, options: [{ value: 'conventional', label: 'Conventional current' }, { value: 'electron', label: 'Electron flow' }], onChange: (v) => setView(v as FlowView) },
  ];

  const readouts: Readout[] = [
    { label: 'Time constant τ = RC', value: si(T, 's') },
    { label: 'Capacitor voltage', value: si(s.vC, 'V') },
    { label: 'Fraction of battery', value: `${(100 * s.vC / Vs).toFixed(1)} %` },
    { label: 'Current', value: si(Math.abs(i), 'A') },
    { label: 'Charge Q = CV', value: si(p.C * s.vC, 'C') },
    { label: 'Stored energy ½CV²', value: si(energy(p.C, s.vC), 'J') },
  ];

  const presets: Preset[] = [
    { id: 'charge', label: 'Charge', description: 'Connect the battery', apply: () => flip('charge') },
    { id: 'discharge', label: 'Discharge', description: 'Bypass the battery', apply: () => flip('discharge') },
    { id: 'double-r', label: 'Double R', description: 'τ doubles', apply: () => setRk((r) => Math.min(100, r * 2)) },
  ];

  const notes = [
    mode === 'charge' ? 'After one time constant the capacitor reaches 1 − e⁻¹ ≈ 63 % of the battery voltage; after 5τ it is within 1 %.' : 'Discharging, the voltage falls to e⁻¹ ≈ 37 % of its starting value after each further time constant.',
    'The current is largest at the moment of switching and decays with the same time constant as the voltage.',
    'Changing R or C mid-run changes τ from that moment on; the dashed analytic curve assumes the values now on the sliders.',
  ];

  return (
    <SimShell spec={spec} clock={clock} onReset={reset} controls={controls} readouts={readouts} presets={presets} labels={{ value: labels, onChange: setLabels }} annotations={notes}>
      <canvas ref={ref} className="sim-canvas" role="img" aria-label={aria} />
      <LinePlot
        series={[
          { points: shownHistory.length > 1 ? shownHistory : [[0, 0], [T * 1e-3, 0]], color: 'var(--accent-3)', label: 'simulated v_C' },
          { points: analytic, color: 'var(--text-dim)', label: 'analytic', dashed: true },
        ]}
        hLines={[{ y: Vs, label: 'battery V' }, ...(mode === 'charge' ? [{ y: since.current.v0 + (Vs - since.current.v0) * (1 - Math.exp(-1)), label: '63 % (t = τ)', color: 'var(--accent)' }] : [{ y: since.current.v0 * Math.exp(-1), label: '37 % (t = τ)', color: 'var(--accent)' }])]}
        vLines={[{ x: since.current.t0 + T, label: 'τ' }]}
        xDomain={[xMin, Math.max(xMin + 6 * T, s.t)]} yDomain={[0, Vs * 1.05]}
        xLabel="time t (s)" yLabel="capacitor voltage v_C (V)" width={640} height={200} legend="br"
        ariaLabel={`Capacitor voltage against time: ${mode === 'charge' ? 'rising' : 'falling'} exponentially with time constant ${si(T, 's')}; now ${si(s.vC, 'V')}.`}
      />
    </SimShell>
  );
}
