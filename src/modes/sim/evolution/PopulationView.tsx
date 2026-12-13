/**
 * population-dynamics: logistic growth (with the exact curve overlaid) and Lotka–Volterra predator–prey.
 * Time is in arbitrary model time units; 1 unit of model time = 1 clock second.
 */
import { useCallback, useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { logisticDeriv, logisticExact, lvDeriv, lvEquilibrium, lvInvariant, rk4Step, type LVParams } from './populationModel';

const spec = SPECS.find((s) => s.slug === 'population-dynamics')!;
type Mode = 'logistic' | 'lv';
const DT = 0.01;
const RECORD_EVERY = 5;
const MAX_POINTS = 3000;

const fmt = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');

export default function PopulationView() {
  const [mode, setMode] = useState<Mode>('logistic');
  const [r, setR] = useState(0.5);
  const [K, setK] = useState(1000);
  const [N0, setN0] = useState(10);
  const [lv, setLv] = useState<LVParams>({ alpha: 1.0, beta: 0.1, gamma: 1.5, delta: 0.075 });
  const [x0, setX0] = useState(10);
  const [y0, setY0] = useState(5);

  const state = useRef<number[]>([N0]);
  const hist = useRef<{ t: number; y: number[] }[]>([{ t: 0, y: [N0] }]);
  const stepCount = useRef(0);
  const [, bump] = useState(0);

  const initial = useCallback((m: Mode, n0 = N0, xx = x0, yy = y0) => (m === 'logistic' ? [n0] : [xx, yy]), [N0, x0, y0]);
  const restart = useCallback((y: number[]) => {
    state.current = y.slice();
    hist.current = [{ t: 0, y: y.slice() }];
    stepCount.current = 0;
    bump((b) => b + 1);
  }, []);

  const onStep = (dt: number, t: number) => {
    const f = mode === 'logistic' ? logisticDeriv({ r, K }) : lvDeriv(lv);
    state.current = rk4Step(f, t - dt, state.current, dt).map((v) => Math.max(v, 0));
    if (++stepCount.current % RECORD_EVERY === 0) {
      hist.current.push({ t, y: state.current.slice() });
      if (hist.current.length > MAX_POINTS) hist.current.splice(0, hist.current.length - MAX_POINTS);
    }
  };
  const clock = useSimClock({ dt: DT, rate: 2, onStep });
  const resetAll = (y: number[]) => { clock.reset(); restart(y); };

  const cur = state.current;
  const t = clock.t;
  const h = hist.current;

  const controls: ControlDef[] = [
    { kind: 'select', id: 'mode', label: 'Model', value: mode, options: [{ value: 'logistic', label: 'Logistic (one species)' }, { value: 'lv', label: 'Lotka–Volterra (predator–prey)' }],
      onChange: (v) => { const m = v as Mode; setMode(m); resetAll(initial(m)); } },
  ];
  if (mode === 'logistic') {
    controls.push(
      { kind: 'slider', id: 'r', label: 'Growth rate r', min: 0.05, max: 2, step: 0.05, value: r, unit: 'per time unit', onChange: (v) => setR(v) },
      { kind: 'slider', id: 'K', label: 'Carrying capacity K', min: 100, max: 2000, step: 50, value: K, unit: 'individuals', onChange: (v) => setK(v) },
      { kind: 'slider', id: 'N0', label: 'Starting size N₀', min: 1, max: 2500, step: 1, value: N0, unit: 'individuals', hint: 'Applied on reset; try N₀ above K.', onChange: (v) => { setN0(v); resetAll([v]); } },
    );
  } else {
    const set = (k: keyof LVParams) => (v: number) => setLv((p) => ({ ...p, [k]: v }));
    controls.push(
      { kind: 'slider', id: 'alpha', label: 'Prey growth α', min: 0.1, max: 2, step: 0.05, value: lv.alpha, unit: 'per time unit', onChange: set('alpha') },
      { kind: 'slider', id: 'beta', label: 'Predation β', min: 0.01, max: 0.3, step: 0.005, value: lv.beta, unit: 'per predator per time unit', onChange: set('beta') },
      { kind: 'slider', id: 'gamma', label: 'Predator death γ', min: 0.1, max: 2, step: 0.05, value: lv.gamma, unit: 'per time unit', onChange: set('gamma') },
      { kind: 'slider', id: 'delta', label: 'Predator gain δ', min: 0.005, max: 0.2, step: 0.005, value: lv.delta, unit: 'per prey per time unit', onChange: set('delta') },
      { kind: 'slider', id: 'x0', label: 'Starting prey', min: 1, max: 100, step: 1, value: x0, unit: 'individuals', onChange: (v) => { setX0(v); resetAll([v, y0]); } },
      { kind: 'slider', id: 'y0', label: 'Starting predators', min: 1, max: 50, step: 1, value: y0, unit: 'individuals', onChange: (v) => { setY0(v); resetAll([x0, v]); } },
    );
  }

  const presets: Preset[] = mode === 'logistic'
    ? [
        { id: 'below', label: 'Start small', description: 'N₀ = 10: near-exponential start, then levelling off at K', apply: () => { setN0(10); resetAll([10]); } },
        { id: 'above', label: 'Start above K', description: 'N₀ = 1.5·K: the population declines to K', apply: () => { const n = Math.round(1.5 * K); setN0(n); resetAll([n]); } },
      ]
    : [
        { id: 'eq', label: 'Start at equilibrium', description: 'x = γ/δ, y = α/β: nothing changes', apply: () => { const [ex, ey] = lvEquilibrium(lv); setX0(ex); setY0(ey); resetAll([ex, ey]); } },
        { id: 'cycle', label: 'Wide cycle', description: 'Prey 10, predators 5', apply: () => { setX0(10); setY0(5); resetAll([10, 5]); } },
      ];

  let readouts: Readout[];
  let plots;
  let aria: string;
  if (mode === 'logistic') {
    const N = cur[0];
    const exact = logisticExact(h[0].y[0], { r, K }, t);
    readouts = [
      { label: 'Time', value: fmt(t, 2), unit: 'time units' },
      { label: 'N (numerical, RK4)', value: fmt(N), unit: 'individuals' },
      { label: 'N (exact formula)', value: fmt(exact), unit: 'individuals', hint: 'Valid while r and K have not been changed since the last reset' },
      { label: 'Growth rate dN/dt', value: fmt(r * N * (1 - N / K), 2), unit: 'per time unit' },
      { label: 'N / K', value: fmt(N / K, 3) },
    ];
    const tMax = Math.max(t, 1);
    const exactPts: [number, number][] = Array.from({ length: 101 }, (_, i) => { const tt = (i / 100) * tMax; return [tt, logisticExact(h[0].y[0], { r, K }, tt)]; });
    aria = `Logistic growth: at time ${fmt(t, 1)} the population is ${fmt(N, 0)} of a carrying capacity of ${K}, ${N < K ? 'still rising' : N > K ? 'falling' : 'steady'}.`;
    plots = (
      <LinePlot width={640} height={300} xLabel="time t (model time units)" yLabel="population N (individuals)" ariaLabel={aria}
        xDomain={[0, tMax]} yDomain={[0, Math.max(K, h[0].y[0]) * 1.1]}
        hLines={[{ y: K, label: 'K' }, { y: K / 2, label: 'K/2 (fastest growth)', color: 'var(--text-dim)' }]}
        series={[
          { points: exactPts, color: 'var(--text-dim)', dashed: true, label: 'exact logistic' },
          { points: [...h.map((p) => [p.t, p.y[0]] as [number, number]), [t, N]], color: 'var(--accent)', label: 'RK4 numerical' },
        ]} />
    );
  } else {
    const [x, y] = cur;
    const [ex, ey] = lvEquilibrium(lv);
    const V0 = lvInvariant(lv, h[0].y[0], h[0].y[1]);
    const V = lvInvariant(lv, x, y);
    readouts = [
      { label: 'Time', value: fmt(t, 2), unit: 'time units' },
      { label: 'Prey x', value: fmt(x) }, { label: 'Predators y', value: fmt(y) },
      { label: 'Equilibrium (γ/δ, α/β)', value: `${fmt(ex)}, ${fmt(ey)}` },
      { label: 'Conserved V drift', value: Number.isFinite(V0) && V0 !== 0 ? ((V - V0) / Math.abs(V0)).toExponential(1) : '—', hint: 'Relative change of V = δx − γ ln x + βy − α ln y since reset (should stay near 0 if parameters are unchanged)' },
    ];
    aria = `Predator–prey cycle at time ${fmt(t, 1)}: ${fmt(x, 0)} prey and ${fmt(y, 0)} predators; the equilibrium is ${fmt(ex, 0)} prey and ${fmt(ey, 0)} predators.`;
    const tMin = h.length ? h[0].t : 0;
    plots = (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <LinePlot width={420} height={260} xLabel="time t (model time units)" yLabel="population (individuals)" ariaLabel={aria} xDomain={[tMin, Math.max(t, tMin + 1)]}
          series={[
            { points: [...h.map((p) => [p.t, p.y[0]] as [number, number]), [t, x]], color: 'var(--accent)', label: 'prey x' },
            { points: [...h.map((p) => [p.t, p.y[1]] as [number, number]), [t, y]], color: '#ff8a65', label: 'predators y' },
          ]} />
        <LinePlot width={260} height={260} xLabel="prey x" yLabel="predators y" ariaLabel={`Phase portrait: orbit around the equilibrium at ${fmt(ex, 0)} prey, ${fmt(ey, 0)} predators.`} legend="tr"
          markers={[{ x: ex, y: ey, label: 'equilibrium' }, { x, y, color: 'var(--accent)' }]}
          series={[{ points: h.map((p) => [p.y[0], p.y[1]] as [number, number]), color: 'var(--accent)' }]} />
      </div>
    );
  }

  return (
    <SimShell spec={spec} clock={clock} timeUnit="time units" onReset={() => restart(initial(mode))} controls={controls} readouts={readouts} presets={presets}
      annotations={mode === 'logistic'
        ? ['Growth is fastest at N = K/2 and slows to zero as N approaches K.', 'The solid curve is integrated step by step; the dashed curve is the exact solution. They overlap if the method is accurate.', 'Changing r or K mid-run continues from the current N; the dashed exact curve then no longer applies.']
        : ['Predator peaks lag behind prey peaks.', 'Orbits are closed: the conserved quantity V stays constant, so the cycle neither grows nor decays.', 'Starting exactly at the equilibrium gives no oscillation at all.']}>
      {plots}
    </SimShell>
  );
}
