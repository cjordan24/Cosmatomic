/**
 * decoherence-qubit: a two-path interferometer described by a 2×2 density matrix. Phase φ moves the fringes, the Born
 * rule samples outcomes, and illustrative dephasing (time constant τ) shrinks the coherence |c|. Model: ./qubitModel.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { coherence, dephase, fringeVisibility, pBright, purity, sampleOutcomes, superposed, type Qubit } from './qubitModel';

const spec = SPECS.find((s) => s.slug === 'decoherence-qubit')!;
const DT = 0.05;
const rad = (deg: number) => (deg * Math.PI) / 180;

export default function DecoherenceView() {
  const [q, setQ] = useState<Qubit>(() => superposed(0.5, 0));
  const [phiDeg, setPhiDeg] = useState(0);
  const [tau, setTau] = useState(5);
  const [seed, setSeed] = useState(1);
  const [counts, setCounts] = useState<{ bright: number; n: number; phi: number } | null>(null);

  const clock = useSimClock({ dt: DT, rate: 1, autoplay: false, onStep: (dt) => setQ((s) => dephase(s, dt, tau)) });
  const resetPure = () => { clock.reset(); setQ(superposed(0.5, 0)); setCounts(null); };

  const phi = rad(phiDeg);
  const pb = pBright(q, phi), cAbs = coherence(q), vis = fringeVisibility(q), pur = purity(q);
  const measure = () => { setCounts({ bright: sampleOutcomes(q, phi, 100, seed), n: 100, phi: phiDeg }); setSeed((s) => s + 1); };

  const curve = (st: Qubit): [number, number][] => Array.from({ length: 121 }, (_, i) => { const d = -180 + 3 * i; return [d, pBright(st, rad(d))]; });

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'phi', label: 'Relative phase φ', min: -180, max: 180, step: 1, value: phiDeg, unit: '°', onChange: setPhiDeg },
    { kind: 'slider', id: 'tau', label: 'Decoherence time τ (illustrative)', min: 0.5, max: 20, step: 0.5, value: tau, unit: 'time units', onChange: setTau, hint: 'Press play: |c| shrinks as e^(−t/τ); populations stay ½ and ½.' },
  ];
  const presets: Preset[] = [
    { id: 'pure', label: 'Reset to pure superposition', apply: resetPure },
    { id: 'mixed', label: 'Fully decohered (|c| = 0)', apply: () => { clock.pause(); setQ({ p: q.p, re: 0, im: 0 }); setCounts(null); } },
  ];
  const readouts: Readout[] = [
    { label: 'Coherence |c|', value: cAbs.toFixed(3) },
    { label: 'Visibility 2|c|', value: vis.toFixed(3) },
    { label: 'Purity Tr ρ²', value: pur.toFixed(3), hint: '1 = pure state, ½ = fully mixed (for p = ½)' },
    { label: 'P(bright) at φ', value: pb.toFixed(3) },
  ];
  const aria = `Interferometer at phase ${phiDeg}°: coherence ${cAbs.toFixed(2)}, visibility ${vis.toFixed(2)}, probability of the bright detector ${pb.toFixed(2)}, dark ${(1 - pb).toFixed(2)}.`;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="time units" onReset={resetPure} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'The two paths recombine at the second beam splitter; φ shifts the phase of the upper path.',
        'With full coherence, P(bright) swings between 0 and 1 as φ changes. As |c| shrinks the curve flattens toward ½: the interference is washed out.',
        'Each measurement gives one detector click; the 100-shot counts scatter around P(bright) × 100.',
        'Decoherence removes the interference but does not pick the outcome of a single run.',
      ]}>
      <Interferometer pb={pb} phiDeg={phiDeg} cAbs={cAbs} aria={aria} />
      <LinePlot width={640} height={220} xLabel="relative phase φ (°)" yLabel="P(bright)" xDomain={[-180, 180]} yDomain={[0, 1]} legend="br"
        ariaLabel={`P(bright) versus phase: fringe visibility ${vis.toFixed(2)}`}
        markers={[{ x: phiDeg, y: pb, label: `φ = ${phiDeg}°` }]}
        series={[
          { points: curve(superposed(0.5, 0)), color: 'var(--text-dim)', dashed: true, label: 'pure superposition', width: 1 },
          { points: curve(q), color: 'var(--accent)', label: 'current state' },
        ]} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 8 }}>
        <button className="chip" onClick={measure}>Measure 100 times</button>
        {counts ? <CountBars {...counts} /> : <span className="note">No measurements yet.</span>}
      </div>
    </SimShell>
  );
}

function Interferometer({ pb, phiDeg, cAbs, aria }: { pb: number; phiDeg: number; cAbs: number; aria: string }) {
  const beam = 'var(--accent)';
  return (
    <svg viewBox="0 0 360 170" style={{ width: '100%', maxWidth: 560, height: 'auto' }} role="img" aria-label={aria}>
      <rect x={8} y={122} width={34} height={20} rx={3} fill="none" stroke="var(--text-dim)" />
      <text x={25} y={158} textAnchor="middle" fontSize={9} fill="var(--text-dim)">source</text>
      <path d="M42 132 H90 L90 40 H250 V132 M90 132 H250" fill="none" stroke={beam} strokeWidth={1.6} opacity={0.9} />
      <line x1={80} y1={142} x2={100} y2={122} stroke="var(--text)" strokeWidth={2} />
      <text x={90} y={158} textAnchor="middle" fontSize={9} fill="var(--text-dim)">beam splitter</text>
      <line x1={80} y1={50} x2={100} y2={30} stroke="var(--text-dim)" strokeWidth={3} />
      <line x1={240} y1={142} x2={260} y2={122} stroke="var(--text-dim)" strokeWidth={3} />
      <text x={250} y={158} textAnchor="middle" fontSize={9} fill="var(--text-dim)">mirror</text>
      <rect x={155} y={31} width={26} height={18} rx={2} fill="var(--bg, #0b1020)" stroke="var(--warn)" />
      <text x={168} y={43} textAnchor="middle" fontSize={9} fill="var(--warn)">φ</text>
      <text x={168} y={24} textAnchor="middle" fontSize={9} fill="var(--text-dim)">phase shifter {phiDeg}°</text>
      <line x1={240} y1={50} x2={260} y2={30} stroke="var(--text)" strokeWidth={2} />
      <path d="M250 40 H300 M250 40 V10" fill="none" stroke={beam} strokeWidth={1.6} />
      <circle cx={312} cy={40} r={11} fill="var(--accent)" fillOpacity={0.1 + 0.8 * pb} stroke="var(--text)" />
      <text x={312} y={64} textAnchor="middle" fontSize={9} fill="var(--text)">bright {(100 * pb).toFixed(0)}%</text>
      <rect x={278} y={2} width={22} height={14} rx={3} fill="var(--accent)" fillOpacity={0.1 + 0.8 * (1 - pb)} stroke="var(--text)" />
      <text x={306} y={13} fontSize={9} fill="var(--text)">dark {(100 * (1 - pb)).toFixed(0)}%</text>
      <path d="M250 10 H278" fill="none" stroke={beam} strokeWidth={1.6} />
      <text x={170} y={95} textAnchor="middle" fontSize={9} fill="var(--text-dim)">two paths, coherence |c| = {cAbs.toFixed(2)}</text>
    </svg>
  );
}

function CountBars({ bright, n, phi }: { bright: number; n: number; phi: number }) {
  const W = 220;
  return (
    <svg viewBox={`0 0 ${W + 90} 44`} style={{ width: '100%', maxWidth: 340, height: 'auto' }} role="img" aria-label={`${n} measurements at φ = ${phi}°: ${bright} bright, ${n - bright} dark`}>
      {[['bright', bright, 4], ['dark', n - bright, 24]].map(([lab, v, y]) => (
        <g key={lab as string}>
          <text x={0} y={(y as number) + 11} fontSize={10} fill="var(--text)">{lab}</text>
          <rect x={44} y={y as number} width={(W * (v as number)) / n} height={14} fill="var(--accent)" opacity={lab === 'bright' ? 0.9 : 0.45} />
          <text x={48 + (W * (v as number)) / n} y={(y as number) + 11} fontSize={10} fill="var(--text-dim)">{v} counts</text>
        </g>
      ))}
    </svg>
  );
}
