/**
 * The cell cycle and its checkpoints (qualitative). Model: ./cellCycleModel.ts.
 * Model time is in hours; the shell's clock runs in seconds of animation and HOURS_PER_SECOND converts.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { LinePlot } from '@/ui/plots';
import {
  asynchronousFractions, type CellState, checkpointAges, cycleLength, DEFAULT_DURATIONS, dnaContent, initialCell, type PhaseDurations, phaseAt, PHASES,
  phaseStarts, stepCell, timeShares,
} from './cellCycleModel';
import { svgTextProps } from './glyphs';
import { SPECS } from './specs';

const SPEC = SPECS.find((s) => s.slug === 'cell-cycle')!;
const HOURS_PER_SECOND = 2;
const PHASE_COLOR: Record<string, string> = { G1: '#6fd8ff', S: '#b18cff', G2: '#7df9a0', M: '#ff8fa3' };
const PHASE_NAME: Record<string, string> = { G1: 'G1 (gap 1: growth)', S: 'S (DNA synthesis)', G2: 'G2 (gap 2: preparation)', M: 'M (mitosis + cytokinesis)' };

const R = 110;
const CX = 150;
const CY = 140;
const polar = (frac: number, r = R) => ({ x: CX + r * Math.sin(2 * Math.PI * frac), y: CY - r * Math.cos(2 * Math.PI * frac) });
function arc(f0: number, f1: number, r = R): string {
  const a = polar(f0, r);
  const b = polar(f1, r);
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${f1 - f0 > 0.5 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

export default function CellCycleView() {
  const [d, setD] = useState<PhaseDurations>(DEFAULT_DURATIONS);
  const [damage, setDamage] = useState(false);
  const [unattached, setUnattached] = useState(false);
  const [labels, setLabels] = useState(true);
  const [cellState, setCellState] = useState<CellState>(initialCell);
  const model = useRef({ cell: initialCell(), hours: 0, trace: [[0, 2]] as [number, number][] });
  const inputs = useRef({ d, damage, unattached });
  inputs.current = { d, damage, unattached };

  const clock = useSimClock({
    rate: 1,
    dt: 1 / 30,
    onStep: (dt) => {
      const m = model.current;
      const { d: dd, damage: dmg, unattached: un } = inputs.current;
      const h = dt * HOURS_PER_SECOND;
      m.cell = stepCell(m.cell, h, dd, { dnaDamage: dmg, unattachedChromosome: un });
      m.hours += h;
      const last = m.trace[m.trace.length - 1];
      const c = dnaContent(m.cell.age, dd);
      if (m.hours - last[0] >= 0.25) {
        // show the drop at division as a vertical step
        if (c < last[1] - 1) m.trace.push([m.hours, last[1]]);
        m.trace.push([m.hours, c]);
        const keep = 3 * cycleLength(dd);
        while (m.trace.length > 2 && m.trace[0][0] < m.hours - keep) m.trace.shift();
      }
      setCellState(m.cell);
    },
  });

  const reset = () => { model.current = { cell: initialCell(), hours: 0, trace: [[0, 2]] }; setCellState(model.current.cell); };
  const setPhase = (p: keyof PhaseDurations) => (v: number) => setD((o) => ({ ...o, [p]: v }));

  const T = cycleLength(d);
  const st = phaseStarts(d);
  const cp = checkpointAges(d);
  const { phase, progress } = phaseAt(cellState.age, d);
  const c = dnaContent(cellState.age, d);
  const fr = asynchronousFractions(d);
  const ts = timeShares(d);
  const marker = polar(cellState.age / T, R);
  const arrested = cellState.arrestedAt;
  const aria = `Cell cycle of ${T} hours. The cell is in ${PHASE_NAME[phase]}, ${Math.round(progress * 100)}% through it, with ${c.toFixed(1)}C of DNA; ${cellState.divisions} divisions so far.${arrested ? ` Arrested at the ${arrested === 'M' ? 'spindle (M)' : arrested} checkpoint.` : ''}`;

  return (
    <SimShell
      spec={SPEC}
      clock={clock}
      timeUnit="s of animation"
      onReset={reset}
      labels={{ value: labels, onChange: setLabels }}
      controls={[
        { kind: 'slider', id: 'g1', label: 'G1 duration', min: 1, max: 60, step: 1, value: d.G1, unit: 'h', onChange: setPhase('G1'), hint: 'Most of the variation in cycle length between cell types is in G1.' },
        { kind: 'slider', id: 's', label: 'S duration', min: 1, max: 16, step: 1, value: d.S, unit: 'h', onChange: setPhase('S') },
        { kind: 'slider', id: 'g2', label: 'G2 duration', min: 1, max: 12, step: 1, value: d.G2, unit: 'h', onChange: setPhase('G2') },
        { kind: 'slider', id: 'm', label: 'M duration', min: 0.5, max: 4, step: 0.5, value: d.M, unit: 'h', onChange: setPhase('M') },
        { kind: 'toggle', id: 'damage', label: 'Unrepaired DNA damage', value: damage, onChange: setDamage, hint: 'Blocks the G1 checkpoint (G1 → S) and the G2 checkpoint (G2 → M).' },
        { kind: 'toggle', id: 'unattached', label: 'A chromosome not attached to the spindle', value: unattached, onChange: setUnattached, hint: 'Blocks the spindle checkpoint in metaphase.' },
      ]}
      presets={[
        { id: 'typical', label: '≈24 h (illustrative split)', apply: () => setD(DEFAULT_DURATIONS), description: 'Typical animal-cell total; the split between phases is illustrative' },
        { id: 'long-g1', label: 'Long G1', apply: () => setD({ ...DEFAULT_DURATIONS, G1: 48 }), description: 'Lengthen G1 only (illustrative)' },
      ]}
      readouts={[
        { label: 'phase', value: PHASE_NAME[phase] },
        { label: 'cell age', value: cellState.age.toFixed(1), unit: 'h' },
        { label: 'cycle length', value: String(T), unit: 'h' },
        { label: 'model time', value: model.current.hours.toFixed(1), unit: 'h', hint: `${HOURS_PER_SECOND} h of model time per second of animation at 1×` },
        { label: 'DNA content', value: `${c.toFixed(2)}C` },
        { label: 'divisions', value: String(cellState.divisions) },
        { label: 'status', value: arrested ? `arrested at ${arrested === 'M' ? 'spindle (M)' : arrested} checkpoint` : 'cycling' },
        ...PHASES.map((p) => ({ label: `population in ${p}`, value: `${(fr[p] * 100).toFixed(1)} %`, hint: `asynchronous growing population; the naive time share would be ${(ts[p] * 100).toFixed(1)} %` })),
      ]}
      annotations={[
        'DNA doubles from 2C to 4C during S and is halved when the cell divides.',
        'In a growing, unsynchronised population young cells outnumber old ones, so the share of cells in G1 is larger than G1’s share of the cycle time.',
        arrested ? 'Clear the switch to release the checkpoint; the cell carries on from where it stopped.' : 'Switch on a problem to see which checkpoint stops the cycle.',
      ]}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <svg viewBox="0 0 300 290" width={300} role="img" aria-label={aria}>
          {PHASES.map((p) => (
            <path key={p} d={arc(st[p] / T, (st[p] + d[p]) / T)} stroke={PHASE_COLOR[p]} strokeWidth={22} fill="none" opacity={p === phase ? 1 : 0.55} />
          ))}
          {(['G1', 'G2', 'M'] as const).map((k) => {
            const a = polar(cp[k] / T, R - 18);
            const b = polar(cp[k] / T, R + 18);
            const blocked = (k === 'M' ? unattached : damage);
            return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={blocked ? 'var(--danger)' : 'var(--text)'} strokeWidth={blocked ? 4 : 2} />;
          })}
          <circle cx={marker.x} cy={marker.y} r={9} fill="var(--text)" stroke="var(--bg)" strokeWidth={2} />
          <text x={CX} y={CY - 6} textAnchor="middle" fontSize={20} fill="var(--text)">{phase}</text>
          <text x={CX} y={CY + 16} textAnchor="middle" {...svgTextProps}>{arrested ? 'ARRESTED' : `${c.toFixed(1)}C DNA`}</text>
          {labels && PHASES.map((p) => {
            const m = polar((st[p] + d[p] / 2) / T, R + 34);
            return <text key={p} x={m.x} y={m.y + 4} textAnchor="middle" {...svgTextProps} fill={PHASE_COLOR[p]}>{p}</text>;
          })}
          {labels && <text x={CX} y={282} textAnchor="middle" {...svgTextProps}>bars across the ring = checkpoints (red = blocking)</text>}
        </svg>
        <LinePlot
          series={[{ points: [...model.current.trace, [model.current.hours, c]], color: 'var(--accent)', label: 'DNA content' }]}
          xLabel="model time (h)" yLabel="DNA per cell (C)" yDomain={[0, 5]} width={380} height={220}
          xDomain={[Math.max(0, model.current.hours - 3 * T), Math.max(model.current.hours, 1)]}
          ariaLabel={`DNA content over the last ${Math.round(3 * T)} hours of model time, now ${c.toFixed(1)}C`}
        />
      </div>
    </SimShell>
  );
}
