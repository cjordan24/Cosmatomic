/**
 * radioactive-decay: N nuclei, each decaying at random with probability 1 − e^(−λ·dt) per step (seeded PRNG).
 * Time is in arbitrary units; 1 time unit = 1 clock second.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D, themeColor } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { createDecay, decayConstant, expectedRemaining, remainingStdDev, stepDecay, type DecayState } from './decayModel';

const spec = SPECS.find((s) => s.slug === 'radioactive-decay')!;
const DT = 0.05;

export default function DecayView() {
  const [N0, setN0] = useState(400);
  const [halfLife, setHalfLife] = useState(5);
  const [seed, setSeed] = useState(1);
  const sim = useRef<DecayState>(createDecay(N0, seed));
  const hist = useRef<[number, number][]>([[0, N0]]);
  const [, bump] = useState(0);
  const lambda = decayConstant(halfLife);

  const restart = (n = N0, s = seed) => { sim.current = createDecay(n, s); hist.current = [[0, n]]; bump((b) => b + 1); };
  const clock = useSimClock({
    dt: DT, rate: 1,
    onStep: () => {
      stepDecay(sim.current, lambda, DT);
      const k = Math.round(sim.current.t / DT);
      if (k % 4 === 0) hist.current.push([sim.current.t, sim.current.remaining]);
    },
  });
  const resetAll = (n = N0, s = seed) => { clock.reset(); restart(n, s); };

  const s = sim.current, t = s.t, n0 = s.alive.length;
  const expN = expectedRemaining(n0, lambda, t), sd = remainingStdDev(n0, lambda, t);

  const canvasRef = useCanvas2D((ctx, { width, height }) => {
    const cols = Math.ceil(Math.sqrt((n0 * width) / height));
    const rows = Math.ceil(n0 / cols);
    const cell = Math.min(width / cols, height / rows);
    const ox = (width - cols * cell) / 2, oy = (height - rows * cell) / 2;
    const live = themeColor('--accent', '#6fd3ff');
    for (let i = 0; i < n0; i++) {
      const cx = ox + (i % cols) * cell + cell / 2, cy = oy + Math.floor(i / cols) * cell + cell / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.36, 0, Math.PI * 2);
      if (s.alive[i]) { ctx.fillStyle = live; ctx.fill(); } else { ctx.strokeStyle = 'rgba(160,160,170,0.45)'; ctx.lineWidth = 1; ctx.stroke(); }
    }
  }, [t, n0, s]);

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'N0', label: 'Nuclei N₀', min: 50, max: 2000, step: 50, value: N0, onChange: (v) => { setN0(v); resetAll(v); }, hint: 'Restarts the run.' },
    { kind: 'slider', id: 'half', label: 'Half-life T½', min: 1, max: 20, step: 0.5, value: halfLife, unit: 'time units', onChange: setHalfLife },
    { kind: 'slider', id: 'seed', label: 'Random seed', min: 1, max: 100, step: 1, value: seed, onChange: (v) => { setSeed(v); resetAll(N0, v); }, hint: 'Same seed → same sequence of decays.' },
  ];
  const presets: Preset[] = [
    { id: 'few', label: 'Few nuclei (50)', description: 'Large relative fluctuations', apply: () => { setN0(50); resetAll(50); } },
    { id: 'many', label: 'Many nuclei (2000)', description: 'The count hugs the exponential curve', apply: () => { setN0(2000); resetAll(2000); } },
  ];
  const readouts: Readout[] = [
    { label: 'Time', value: t.toFixed(2), unit: 'time units' },
    { label: 'Elapsed half-lives', value: (t / halfLife).toFixed(2) },
    { label: 'Remaining (this run)', value: String(s.remaining) },
    { label: 'Expected N₀e^(−λt)', value: expN.toFixed(1) },
    { label: 'Expected spread σ', value: sd.toFixed(1), hint: 'Binomial standard deviation √(N₀·s·(1 − s)), s = e^(−λt)' },
    { label: 'Decay constant λ', value: lambda.toFixed(4), unit: 'per time unit' },
  ];

  const tMax = Math.max(t, halfLife * 4);
  const curve = (k: number): [number, number][] => Array.from({ length: 81 }, (_, i) => { const tt = (i / 80) * tMax; return [tt, expectedRemaining(n0, lambda, tt) + k * remainingStdDev(n0, lambda, tt)]; });
  const aria = `Decay at time ${t.toFixed(1)}: ${s.remaining} of ${n0} nuclei remain; ${expN.toFixed(0)} expected from the half-life of ${halfLife}.`;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="time units" onReset={() => restart()} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'No nucleus "knows" its age: each step, every remaining nucleus has the same chance to decay.',
        'After each half-life about half of the remaining nuclei are left, but the exact number varies from run to run.',
        'The relative scatter is larger when there are few nuclei.',
        'Changing the half-life mid-run changes λ from then on; the dashed curves use the current value from t = 0.',
      ]}>
      <canvas ref={canvasRef} className="sim-canvas" style={{ aspectRatio: '2 / 1', minHeight: 180 }} role="img" aria-label={aria} />
      <LinePlot width={640} height={240} xLabel="time t (time units)" yLabel="undecayed nuclei N" ariaLabel={`Decay curve: ${aria}`} xDomain={[0, tMax]} yDomain={[0, n0]} legend="tr"
        vLines={Array.from({ length: Math.floor(tMax / halfLife) }, (_, i) => ({ x: (i + 1) * halfLife, label: `${i + 1} T½`, color: 'var(--text-dim)' }))}
        series={[
          { points: curve(0), color: 'var(--text-dim)', dashed: true, label: 'N₀e^(−λt)' },
          { points: curve(2), color: 'var(--text-dim)', dashed: true, width: 0.6, label: '±2σ' },
          { points: curve(-2).map(([a, b]) => [a, Math.max(b, 0)] as [number, number]), color: 'var(--text-dim)', dashed: true, width: 0.6 },
          { points: [...hist.current, [t, s.remaining]], color: 'var(--accent)', label: 'this run' },
        ]} />
    </SimShell>
  );
}
