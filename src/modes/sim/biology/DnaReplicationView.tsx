/**
 * DNA replication: forks, Okazaki fragments and Meselson–Stahl (qualitative). Model: ./replicationModel.ts.
 * Fork speed and fragment length are user inputs; the fork close-up is a schematic.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import {
  bubbles, completionTimeEven, evenOrigins, fractionReplicated, meselsonStahl, okazakiFragments, primers, type ReplicationModel,
} from './replicationModel';
import { svgTextProps } from './glyphs';
import { SPECS } from './specs';

const SPEC = SPECS.find((s) => s.slug === 'dna-replication')!;
const OLD = '#9aa6c8';
const NEW = '#7df9ff';
const PRIMER = '#ff8fa3';
/** real seconds the whole run takes at speed 1 */
const RUN_SECONDS = 12;

export default function DnaReplicationView() {
  const [Lkb, setLkb] = useState(120);
  const [k, setK] = useState(3);
  const [v, setV] = useState(50);
  const [F, setF] = useState(200);
  const [model, setModel] = useState<ReplicationModel>('semiconservative');
  const [gen, setGen] = useState(2);
  const [labels, setLabels] = useState(true);
  const [t, setT] = useState(0);
  const tRef = useRef(0);

  const L = Lkb * 1000; // nt
  const Tdone = completionTimeEven(L, k, v);
  const origins = evenOrigins(L, k);
  const clockRef = useRef<{ pause(): void } | null>(null);
  const clock = useSimClock({
    rate: Tdone / RUN_SECONDS,
    dt: Tdone / RUN_SECONDS / 30,
    autoplay: true,
    onStep: (dt) => {
      tRef.current = Math.min(Tdone, tRef.current + dt);
      if (tRef.current >= Tdone) clockRef.current?.pause();
      setT(tRef.current);
    },
  });
  clockRef.current = clock;
  const reset = () => { tRef.current = 0; setT(0); };
  const change = <T,>(set: (x: T) => void) => (x: T) => { set(x); reset(); };

  const tt = Math.min(t, Tdone);
  const bub = bubbles(L, origins, v, tt);
  const frac = fractionReplicated(L, origins, v, tt);
  const pr = primers(L, origins, v, tt, F);
  const activeForks = bub.reduce((a, b) => a + (b.leftDone ? 0 : 1) + (b.rightDone ? 0 : 1), 0);
  const bands = meselsonStahl(model, gen);

  // ---- molecule overview geometry
  const X0 = 30;
  const XW = 560;
  const sx = (pos: number) => X0 + (pos / L) * XW;

  // ---- fork close-up: the rightward fork of the first origin
  const s = bub[0] ? bub[0].right - bub[0].origin : 0;
  const nFrag = okazakiFragments(s, F);
  const fragsShown = Math.min(nFrag, 6);
  const fragW = 60;

  const aria = `Replication of a ${Lkb} kb molecule from ${k} origin${k > 1 ? 's' : ''} at ${v} nucleotides per second: ${(frac * 100).toFixed(0)}% copied after ${tt.toFixed(0)} s, ${activeForks} forks still moving. Meselson–Stahl tube for the ${model} model after ${gen} generation${gen === 1 ? '' : 's'}.`;

  return (
    <SimShell
      spec={SPEC}
      clock={clock}
      onReset={reset}
      labels={{ value: labels, onChange: setLabels }}
      controls={[
        { kind: 'slider', id: 'L', label: 'Molecule length', min: 10, max: 500, step: 10, value: Lkb, unit: 'kb', onChange: change(setLkb) },
        { kind: 'slider', id: 'k', label: 'Origins (evenly spaced)', min: 1, max: 10, step: 1, value: k, onChange: change(setK) },
        { kind: 'slider', id: 'v', label: 'Fork speed', min: 10, max: 1000, step: 10, value: v, unit: 'nt/s', onChange: change(setV), hint: 'A user input; the default is illustrative, not a measured value.' },
        { kind: 'slider', id: 'F', label: 'Okazaki fragment length', min: 100, max: 2000, step: 50, value: F, unit: 'nt', onChange: setF, hint: 'A user input; illustrative.' },
        { kind: 'select', id: 'model', label: 'Replication model (Meselson–Stahl tube)', value: model, onChange: (x) => setModel(x as ReplicationModel),
          options: [{ value: 'semiconservative', label: 'semiconservative (what DNA does)' }, { value: 'conservative', label: 'conservative (hypothetical)' }, { value: 'dispersive', label: 'dispersive (hypothetical)' }] },
        { kind: 'slider', id: 'g', label: 'Generations in ¹⁴N', min: 0, max: 5, step: 1, value: gen, onChange: setGen },
      ]}
      readouts={[
        { label: 'copied', value: `${(frac * 100).toFixed(1)} %` },
        { label: 'time', value: tt.toFixed(0), unit: 's' },
        { label: 'time to finish, L/(2kv)', value: Tdone.toFixed(0), unit: 's' },
        { label: 'forks still moving', value: `${activeForks} of ${2 * k}` },
        { label: 'primers laid (leading / lagging)', value: `${pr.leading} / ${pr.lagging}` },
        { label: 'heavy / hybrid / light', value: model === 'dispersive' && gen > 0 ? `one band, ${(bands.dispersiveDensity! * 100).toFixed(1)} % heavy N` : `${fmt(bands.heavy)} / ${fmt(bands.hybrid)} / ${fmt(bands.light)}` },
      ]}
      annotations={[
        'Each new double helix keeps one old strand (grey) and gains one new strand (cyan): replication is semiconservative.',
        'More origins finish the job sooner: the time is set by the longest stretch one fork must copy, L/(2k).',
        'DNA polymerase only extends a strand 5′→3′, so at each fork one new strand runs continuously and the other is made backwards in short primed pieces.',
      ]}
    >
      <svg viewBox="0 0 620 400" width="100%" role="img" aria-label={aria} style={{ maxHeight: 480 }}>
        {/* overview */}
        {labels && <text x={X0} y={18} {...svgTextProps}>whole molecule ({Lkb} kb) — origins ▲, replicated bubbles</text>}
        <line x1={sx(0)} y1={50} x2={sx(L)} y2={50} stroke={OLD} strokeWidth={3} />
        <line x1={sx(0)} y1={58} x2={sx(L)} y2={58} stroke={OLD} strokeWidth={3} />
        {bub.map((b, i) => (
          <g key={i}>
            <rect x={sx(b.left)} y={40} width={Math.max(0, sx(b.right) - sx(b.left))} height={28} fill="var(--bg, #03050c)" />
            <line x1={sx(b.left)} y1={40} x2={sx(b.right)} y2={40} stroke={OLD} strokeWidth={3} />
            <line x1={sx(b.left)} y1={45} x2={sx(b.right)} y2={45} stroke={NEW} strokeWidth={3} />
            <line x1={sx(b.left)} y1={63} x2={sx(b.right)} y2={63} stroke={NEW} strokeWidth={3} />
            <line x1={sx(b.left)} y1={68} x2={sx(b.right)} y2={68} stroke={OLD} strokeWidth={3} />
            <text x={sx(b.origin)} y={86} textAnchor="middle" fontSize={11} fill="var(--warn)">▲</text>
          </g>
        ))}

        {/* fork close-up */}
        {labels && <text x={X0} y={118} {...svgTextProps}>close-up of one fork (schematic) — moving right →</text>}
        <g transform="translate(0, 130)">
          {/* parental duplex ahead of the fork */}
          <line x1={470} y1={70} x2={600} y2={70} stroke={OLD} strokeWidth={3} />
          <line x1={470} y1={78} x2={600} y2={78} stroke={OLD} strokeWidth={3} />
          {/* separated parental strands */}
          <path d="M 470 70 L 430 30 L 40 30" stroke={OLD} strokeWidth={3} fill="none" />
          <path d="M 470 78 L 430 118 L 40 118" stroke={OLD} strokeWidth={3} fill="none" />
          {/* leading strand: continuous, toward the fork */}
          <line x1={40} y1={40} x2={420} y2={40} stroke={NEW} strokeWidth={3} markerEnd="url(#arr)" />
          {/* lagging strand: fragments made away from the fork */}
          {Array.from({ length: fragsShown }, (_, i) => {
            const xr = 420 - i * (fragW + 6);
            const growing = i === 0;
            const w = growing ? fragW * Math.max(0.15, (s % F) / F || 1) : fragW;
            return (
              <g key={i}>
                <rect x={xr - 8} y={104} width={8} height={5} fill={PRIMER} />
                <line x1={xr - 8} y1={108} x2={xr - 8 - w} y2={108} stroke={NEW} strokeWidth={3} markerEnd="url(#arr)" />
              </g>
            );
          })}
          <circle cx={465} cy={74} r={10} fill="none" stroke="var(--warn)" strokeWidth={2} />
          {labels && (
            <g {...svgTextProps}>
              <text x={480} y={56}>helicase opens the helix</text>
              <text x={40} y={24}>template (old) strand</text>
              <text x={250} y={56}>leading strand: continuous</text>
              <text x={40} y={135}>lagging strand: Okazaki fragments (primer ■ then DNA), joined later by ligase</text>
              <text x={480} y={100}>{nFrag} fragment{nFrag === 1 ? '' : 's'} so far</text>
            </g>
          )}
        </g>
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={NEW} />
          </marker>
        </defs>

        {/* Meselson–Stahl tube */}
        <g transform="translate(30, 300)">
          {labels && <text x={0} y={-10} {...svgTextProps}>density gradient after {gen} generation{gen === 1 ? '' : 's'} in ¹⁴N ({model})</text>}
          <rect x={0} y={0} width={560} height={36} rx={18} fill="none" stroke="var(--line-strong)" />
          {([['light', 120], ['hybrid', 280], ['heavy', 440]] as const).map(([name, x]) => {
            const f = name === 'light' ? bands.light : name === 'hybrid' ? bands.hybrid : bands.heavy;
            return (
              <g key={name}>
                {f > 0 && <rect x={x - 3 - 10 * f} y={4} width={6 + 20 * f} height={28} fill="var(--accent)" opacity={0.3 + 0.7 * f} />}
                <text x={x} y={54} textAnchor="middle" {...svgTextProps}>{name}</text>
              </g>
            );
          })}
          {bands.dispersiveDensity !== undefined && (
            <rect x={120 + 320 * bands.dispersiveDensity - 8} y={4} width={16} height={28} fill="var(--accent)" />
          )}
        </g>
      </svg>
    </SimShell>
  );
}

const fmt = (x: number) => (x === 0 ? '0' : x === 1 ? '1' : x.toFixed(3).replace(/0+$/, ''));
