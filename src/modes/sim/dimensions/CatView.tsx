/**
 * schrodingers-cat: a stage-driven walk through the thought experiment. The only computed quantity is the decay
 * probability 1 − e^(−t ln2 / T½) for an illustrative half-life; interpretation texts come from the concept registry.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Preset, Readout, Stage } from '@/shared/simulation/contract';
import { getConcept } from '@/shared/knowledge';
import { StatusBadge } from '@/ui/KnowledgeStatus';
import { SPECS } from './specs';

const spec = SPECS.find((s) => s.slug === 'schrodingers-cat')!;
const CARDS = ['interpretations-of-quantum-mechanics', 'everett-many-worlds', 'quantum-measurement-problem', 'quantum-decoherence', 'schrodingers-cat'];

const STAGES: Stage[] = [
  { id: 'setup', label: 'Setup', description: 'A sealed box holds a cat, one radioactive atom and a detector wired to a mechanism. If the atom decays, the detector fires.' },
  { id: 'waiting', label: 'Waiting', description: 'Time passes with the box closed. Move the time slider: the probability that the atom has decayed grows with time.' },
  { id: 'open', label: 'Open the box', description: 'Opening the box shows one outcome. The two possible outcomes and their probabilities at the chosen time are listed.' },
  { id: 'interpretations', label: 'How interpretations describe this', description: 'Each card shows the summary from its concept page. Follow a link for the full page and its sources.' },
];

const decayProbability = (t: number, half: number) => 1 - Math.exp((-t * Math.LN2) / half);

export default function CatView() {
  const [stage, setStage] = useState(0);
  const [half, setHalf] = useState(60);
  const [t, setT] = useState(60);
  const P = decayProbability(t, half);
  const id = STAGES[stage].id;

  const controls: ControlDef[] = stage >= 1 && stage <= 2 ? [
    { kind: 'slider', id: 'half', label: 'Half-life T½ (illustrative)', min: 5, max: 120, step: 5, value: half, unit: 'min', onChange: setHalf },
    { kind: 'slider', id: 't', label: 'Time since the box was closed', min: 0, max: 300, step: 1, value: t, unit: 'min', onChange: setT },
  ] : [];
  const readouts: Readout[] = [
    { label: 'P(decayed by t) = 1 − e^(−t ln2/T½)', value: P.toFixed(3) },
    { label: 'Elapsed half-lives', value: (t / half).toFixed(2) },
  ];
  const presets: Preset[] = [
    { id: 'one-half', label: 'One half-life (P = ½)', apply: () => { setT(half); if (stage === 0) setStage(1); } },
    { id: 'start', label: 'Back to the start', apply: () => { setStage(0); setT(0); } },
  ];
  const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
  const aria = id === 'setup' ? 'A closed box containing a cat, a radioactive atom and a detector.'
    : id === 'waiting' ? `Closed box after ${t} min with an illustrative half-life of ${half} min: probability the atom has decayed ${pct(P)}.`
    : `Open box. Possible outcomes at ${t} min: alive with probability ${pct(1 - P)}, dead with probability ${pct(P)}.`;

  return (
    <SimShell spec={spec} controls={controls} readouts={stage >= 1 ? readouts : []} presets={presets}
      stages={{ list: STAGES, current: stage, onSelect: setStage }}
      annotations={[
        'A thought experiment, never performed with a cat.',
        stage >= 1 ? `The half-life is illustrative. After ${(t / half).toFixed(2)} half-lives the decay probability is ${P.toFixed(3)}.` : 'Step through the stages with Next ▸.',
      ]}>
      {id !== 'interpretations' && <Box open={id === 'open'} P={P} aria={aria} />}
      {id === 'interpretations' && (
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))' }}>
          {CARDS.map((slug) => {
            const c = getConcept(slug);
            return (
              <article key={slug} className="panel" style={{ padding: '10px 12px' }}>
                <h3 style={{ margin: '0 0 6px', fontSize: 15 }}>
                  <a href={`#/index/concept/${slug}`}>{c?.title ?? slug}</a> {c?.status && <StatusBadge status={c.status} />}
                </h3>
                <p className="note" style={{ margin: 0 }}>{c?.summary ?? 'Concept page not available.'}</p>
              </article>
            );
          })}
        </div>
      )}
    </SimShell>
  );
}

function Box({ open, P, aria }: { open: boolean; P: number; aria: string }) {
  const line = 'var(--text-dim)';
  return (
    <svg viewBox="0 0 360 200" style={{ width: '100%', maxWidth: 560, height: 'auto' }} role="img" aria-label={aria}>
      {/* box */}
      <rect x={30} y={60} width={300} height={120} fill="rgba(255,255,255,0.03)" stroke={line} strokeWidth={2} />
      {open
        ? <line x1={30} y1={60} x2={60} y2={8} stroke={line} strokeWidth={2} />
        : <rect x={26} y={52} width={308} height={10} fill="rgba(255,255,255,0.06)" stroke={line} strokeWidth={2} />}
      {!open && <>
        {/* atom */}
        <circle cx={80} cy={120} r={5} fill="var(--warn)" />
        <ellipse cx={80} cy={120} rx={18} ry={7} fill="none" stroke="var(--warn)" opacity={0.7} />
        <ellipse cx={80} cy={120} rx={18} ry={7} fill="none" stroke="var(--warn)" opacity={0.7} transform="rotate(60 80 120)" />
        <ellipse cx={80} cy={120} rx={18} ry={7} fill="none" stroke="var(--warn)" opacity={0.7} transform="rotate(-60 80 120)" />
        <text x={80} y={160} textAnchor="middle" fontSize={10} fill={line}>atom</text>
        {/* detector */}
        <rect x={115} y={108} width={46} height={24} rx={4} fill="none" stroke="var(--accent)" />
        <line x1={161} y1={120} x2={180} y2={120} stroke="var(--accent)" />
        <text x={138} y={160} textAnchor="middle" fontSize={10} fill={line}>detector</text>
        {/* cat silhouette */}
        <g fill="var(--text)" opacity={0.75}>
          <ellipse cx={255} cy={150} rx={34} ry={18} />
          <circle cx={224} cy={124} r={14} />
          <path d="M213 116 L215 101 L224 111 Z M235 116 L233 101 L224 111 Z" />
          <path d="M288 152 C305 150 310 132 300 122" fill="none" stroke="var(--text)" strokeWidth={4} strokeLinecap="round" />
        </g>
        <text x={255} y={192} textAnchor="middle" fontSize={10} fill={line}>cat</text>
        <text x={180} y={84} textAnchor="middle" fontSize={11} fill="var(--text)">P(atom decayed) = {(100 * P).toFixed(1)}%</text>
      </>}
      {open && <>
        <text x={180} y={88} textAnchor="middle" fontSize={11} fill={line}>One of two outcomes is found:</text>
        <rect x={50} y={100} width={120} height={56} rx={6} fill="none" stroke="var(--accent)" />
        <text x={110} y={124} textAnchor="middle" fontSize={13} fill="var(--text)">alive</text>
        <text x={110} y={144} textAnchor="middle" fontSize={12} fill="var(--accent)">{(100 * (1 - P)).toFixed(1)}%</text>
        <rect x={190} y={100} width={120} height={56} rx={6} fill="none" stroke="var(--warn)" />
        <text x={250} y={124} textAnchor="middle" fontSize={13} fill="var(--text)">dead</text>
        <text x={250} y={144} textAnchor="middle" fontSize={12} fill="var(--warn)">{(100 * P).toFixed(1)}%</text>
      </>}
    </svg>
  );
}
