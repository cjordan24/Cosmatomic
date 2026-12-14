/**
 * cultural-transmission: 12 populations start at the same frequency p0 of variant A and copy with conformity
 * coefficient D (p′ = p + D·p(1 − p)(2p − 1)); finite N adds binomial drift. The dashed line is the N = ∞ path.
 */
import { useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { runPopulations } from './transmissionModel';
import { mean, sd } from '../time/perceptionStats';

const spec = SPECS.find((s) => s.slug === 'cultural-transmission')!;
const POPS = 12;

export default function TransmissionView() {
  const [D, setD] = useState(0);
  const [N, setN] = useState(100);
  const [infinite, setInfinite] = useState(false);
  const [p0, setP0] = useState(0.6);
  const [gens, setGens] = useState(60);
  const [seed, setSeed] = useState(1);
  const Neff = infinite ? Infinity : N;

  const runs = useMemo(() => runPopulations(p0, D, Neff, gens, POPS, seed), [p0, D, Neff, gens, seed]);
  const det = useMemo(() => runPopulations(p0, D, Infinity, gens, 1, seed)[0], [p0, D, gens, seed]);
  const finals = runs.map((r) => r[r.length - 1]);
  const fixed0 = finals.filter((p) => p === 0).length, fixed1 = finals.filter((p) => p === 1).length;
  const mp = mean(finals), spread = sd(finals);

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'D', label: 'Conformity coefficient D', min: -1.5, max: 0.9, step: 0.05, value: D, unit: '(dimensionless)', onChange: (v) => setD(Math.round(v * 100) / 100), hint: '0 unbiased, > 0 conformist, < 0 anti-conformist.' },
    { kind: 'slider', id: 'N', label: 'Learners per population N', min: 10, max: 1000, step: 10, value: N, unit: 'learners', onChange: setN, hint: infinite ? 'Ignored while “infinite population” is on.' : 'Smaller N, stronger drift.' },
    { kind: 'toggle', id: 'inf', label: 'Infinite population (no drift)', value: infinite, onChange: setInfinite },
    { kind: 'slider', id: 'p0', label: 'Starting frequency of A, p₀', min: 0.05, max: 0.95, step: 0.05, value: p0, unit: '(fraction)', onChange: (v) => setP0(Math.round(v * 100) / 100) },
    { kind: 'slider', id: 'g', label: 'Generations', min: 10, max: 200, step: 10, value: gens, unit: 'generations', onChange: setGens },
    { kind: 'slider', id: 'seed', label: 'Random seed', min: 1, max: 100, step: 1, value: seed, onChange: setSeed, hint: 'Same seed → same runs.' },
  ];
  const presets: Preset[] = [
    { id: 'unbiased', label: 'unbiased copying (D = 0)', description: 'Chance alone moves each population', apply: () => setD(0) },
    { id: 'conformist', label: 'conformist (D = 0.3)', description: 'Each population is pulled towards its own majority', apply: () => setD(0.3) },
    { id: 'anti', label: 'anti-conformist (D = −0.5)', description: 'The minority variant is favoured', apply: () => setD(-0.5) },
  ];
  const readouts: Readout[] = [
    { label: 'Populations fixed at p = 0', value: `${fixed0} of ${POPS}`, unit: `(${((fixed0 / POPS) * 100).toFixed(0)} %)` },
    { label: 'Populations fixed at p = 1', value: `${fixed1} of ${POPS}`, unit: `(${((fixed1 / POPS) * 100).toFixed(0)} %)` },
    { label: 'Mean p (final generation)', value: mp.toFixed(3), unit: '(fraction)' },
    { label: 'Between-population spread (sd)', value: Number.isFinite(spread) ? spread.toFixed(3) : '—', unit: '(fraction)' },
    { label: 'N = ∞ path, final p', value: det[det.length - 1].toFixed(3), unit: '(fraction)' },
  ];
  const kind = D > 0 ? 'conformist' : D < 0 ? 'anti-conformist' : 'unbiased';
  const aria = `Frequency of variant A over ${gens} generations for ${POPS} populations of ${infinite ? 'infinitely many' : N} learners with ${kind} copying, D = ${D}, starting at ${p0}: ${fixed1} reached 1, ${fixed0} reached 0, mean final frequency ${mp.toFixed(2)}, spread ${Number.isFinite(spread) ? spread.toFixed(2) : '0'}.`;

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Each thin line is one population; all start at the same p₀. The dashed line is the deterministic N = ∞ path.',
        'D = 0 is unbiased copying: each learner adopts A with probability equal to its frequency, so only chance (drift) moves p.',
        'D > 0 over-adopts the local majority; D < 0 favours the minority.',
        'With finite N each learner copies independently (binomial sampling); with N = ∞ the recursion is deterministic.',
      ]}>
      <LinePlot width={640} height={280} xLabel="generation" yLabel="frequency of variant A, p" ariaLabel={aria} xDomain={[0, gens]} yDomain={[0, 1]} legend="tr"
        hLines={[{ y: 0.5, label: 'p = 0.5', color: 'var(--text-dim)' }]}
        series={[
          ...runs.map((r, k) => ({ points: r.map((p, g) => [g, p] as [number, number]), color: 'var(--accent)', width: 0.9, label: k === 0 ? `${POPS} populations` : undefined })),
          { points: det.map((p, g) => [g, p] as [number, number]), color: 'var(--text)', dashed: true, width: 2, label: 'N = ∞' },
        ]} />
    </SimShell>
  );
}
