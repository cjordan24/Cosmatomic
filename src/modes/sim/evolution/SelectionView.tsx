/**
 * natural-selection: one locus, two alleles. Each clock step is one generation:
 * selection on genotype fitness, then (optionally) Wright–Fisher drift in a population of N diploids.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { mulberry32 } from '@/core/simulation/random';
import { SPECS } from './specs';
import { driftOnce, hardyWeinberg, meanFitness, selectOnce, type Fitness } from './selectionModel';

const spec = SPECS.find((s) => s.slug === 'natural-selection')!;
const MAX_GEN = 400;

export default function SelectionView() {
  const [p0, setP0] = useState(0.1);
  const [w, setW] = useState<Fitness>({ wAA: 1, wAa: 1, waa: 0.8 });
  const [popN, setPopN] = useState<string>('inf');
  const [seed, setSeed] = useState(1);
  const [labels, setLabels] = useState(true);

  const p = useRef(p0);
  const hist = useRef<[number, number][]>([[0, p0]]);
  const gen = useRef(0);
  const rand = useRef(mulberry32(seed));
  const [, bump] = useState(0);

  const restart = (np = p0, s = seed) => {
    p.current = np; hist.current = [[0, np]]; gen.current = 0; rand.current = mulberry32(s); bump((b) => b + 1);
  };

  const onStep = () => {
    let np = selectOnce(p.current, w);
    if (popN !== 'inf') np = driftOnce(np, Number(popN), rand.current);
    p.current = np;
    gen.current += 1;
    hist.current.push([gen.current, np]);
    if (hist.current.length > MAX_GEN + 1) hist.current.shift();
  };
  const clock = useSimClock({ dt: 1, rate: 8, onStep });
  const resetAll = (np = p0, s = seed) => { clock.reset(); restart(np, s); };

  const pc = p.current, q = 1 - pc, g = hardyWeinberg(pc), wbar = meanFitness(pc, w);
  const fixed = pc <= 0 ? 'a fixed (A lost)' : pc >= 1 ? 'A fixed (a lost)' : null;

  const setFit = (k: keyof Fitness) => (v: number) => setW((o) => ({ ...o, [k]: v }));
  const controls: ControlDef[] = [
    { kind: 'slider', id: 'p0', label: 'Starting freq. of A', min: 0.01, max: 0.99, step: 0.01, value: p0, onChange: (v) => { setP0(v); resetAll(v); }, hint: 'Applied immediately (restarts the run).' },
    { kind: 'slider', id: 'wAA', label: 'Fitness w_AA', min: 0, max: 1.5, step: 0.01, value: w.wAA, unit: '(relative)', onChange: setFit('wAA') },
    { kind: 'slider', id: 'wAa', label: 'Fitness w_Aa', min: 0, max: 1.5, step: 0.01, value: w.wAa, unit: '(relative)', onChange: setFit('wAa') },
    { kind: 'slider', id: 'waa', label: 'Fitness w_aa', min: 0, max: 1.5, step: 0.01, value: w.waa, unit: '(relative)', onChange: setFit('waa') },
    { kind: 'select', id: 'N', label: 'Population size N', value: popN, onChange: (v) => { setPopN(v); resetAll(); },
      options: [{ value: 'inf', label: 'Infinite (no drift)' }, { value: '1000', label: '1000 diploids' }, { value: '100', label: '100 diploids' }, { value: '20', label: '20 diploids' }],
      hint: 'Finite N adds random genetic drift (Wright–Fisher sampling).' },
    { kind: 'slider', id: 'seed', label: 'Random seed', min: 1, max: 50, step: 1, value: seed, onChange: (v) => { setSeed(v); resetAll(p0, v); }, hint: 'Only matters with finite N; same seed → same history.' },
  ];

  const presets: Preset[] = [
    { id: 'neutral', label: 'Neutral (Hardy–Weinberg)', description: 'All fitnesses 1, infinite population: p never changes', apply: () => { setW({ wAA: 1, wAa: 1, waa: 1 }); setPopN('inf'); resetAll(0.3); setP0(0.3); } },
    { id: 'dominant', label: 'Favoured dominant allele', description: 'aa has lower fitness; A spreads quickly at first, then slowly', apply: () => { setW({ wAA: 1, wAa: 1, waa: 0.8 }); setPopN('inf'); setP0(0.01); resetAll(0.01); } },
    { id: 'lethal', label: 'Lethal recessive', description: 'w_aa = 0: q falls as q₀/(1 + t·q₀), never quite reaching 0', apply: () => { setW({ wAA: 1, wAa: 1, waa: 0 }); setPopN('inf'); setP0(0.5); resetAll(0.5); } },
    { id: 'het', label: 'Heterozygote advantage', description: 'Aa fittest: a stable polymorphism at p* = t/(s+t)', apply: () => { setW({ wAA: 0.8, wAa: 1, waa: 0.9 }); setPopN('inf'); setP0(0.05); resetAll(0.05); } },
    { id: 'drift', label: 'Drift only (N = 20)', description: 'No selection; p wanders and eventually one allele is lost', apply: () => { setW({ wAA: 1, wAa: 1, waa: 1 }); setPopN('20'); setP0(0.5); resetAll(0.5); } },
  ];

  const readouts: Readout[] = [
    { label: 'Generation', value: String(gen.current) },
    { label: 'p (A)', value: pc.toFixed(4) }, { label: 'q (a)', value: q.toFixed(4) },
    { label: 'AA : Aa : aa (HW)', value: `${g.AA.toFixed(3)} : ${g.Aa.toFixed(3)} : ${g.aa.toFixed(3)}`, hint: 'Genotype frequencies in newborns under random mating' },
    { label: 'Mean fitness w̄', value: wbar.toFixed(4) },
    ...(fixed ? [{ label: 'Status', value: fixed }] : []),
  ];

  const aria = `Generation ${gen.current}: allele A at frequency ${pc.toFixed(3)}, genotypes AA ${(g.AA * 100).toFixed(0)} %, Aa ${(g.Aa * 100).toFixed(0)} %, aa ${(g.aa * 100).toFixed(0)} %${fixed ? `; ${fixed}` : ''}.`;
  const bars: { k: string; v: number; c: string }[] = [{ k: 'AA', v: g.AA, c: 'var(--accent)' }, { k: 'Aa', v: g.Aa, c: '#b18cff' }, { k: 'aa', v: g.aa, c: '#ff8a65' }];
  const g0 = hist.current[0][0];

  return (
    <SimShell spec={spec} clock={clock} timeUnit="generations" onReset={() => restart()} controls={controls} readouts={readouts} presets={presets} labels={{ value: labels, onChange: setLabels }}
      annotations={[
        'With equal fitness and no drift, allele and genotype frequencies stay fixed: the Hardy–Weinberg equilibrium.',
        'Selection against a recessive allele slows as it becomes rare, because most copies hide in heterozygotes.',
        'In small populations drift can fix or lose an allele regardless of fitness.',
      ]}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' }}>
        <LinePlot width={460} height={260} xLabel="generation" yLabel="frequency of allele A (p)" ariaLabel={aria} yDomain={[0, 1]} xDomain={[g0, Math.max(gen.current, g0 + 10)]}
          series={[{ points: hist.current, color: 'var(--accent)', label: 'p' }]} />
        <svg viewBox="0 0 200 260" width={200} height={260} role="img" aria-label={`Genotype frequencies: AA ${g.AA.toFixed(2)}, Aa ${g.Aa.toFixed(2)}, aa ${g.aa.toFixed(2)}.`}>
          {bars.map((b, i) => {
            const hgt = b.v * 200;
            return (
              <g key={b.k}>
                <rect x={20 + i * 60} y={220 - hgt} width={40} height={hgt} fill={b.c} opacity={0.85} />
                <text x={40 + i * 60} y={240} textAnchor="middle" fontSize={12} fill="var(--text)">{b.k}</text>
                {labels && <text x={40 + i * 60} y={214 - hgt} textAnchor="middle" fontSize={11} fill="var(--text-dim)">{b.v.toFixed(2)}</text>}
              </g>
            );
          })}
          <line x1={10} x2={190} y1={220} y2={220} stroke="var(--line)" />
        </svg>
      </div>
    </SimShell>
  );
}
