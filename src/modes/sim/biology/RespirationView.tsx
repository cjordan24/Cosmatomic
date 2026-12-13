/**
 * Cellular respiration overview (conceptual). Model: ./respirationModel.ts (per-glucose bookkeeping).
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { carbonAtoms, STAGES, tallyThrough } from './respirationModel';
import { svgTextProps } from './glyphs';
import { SPECS } from './specs';
import { useStagePlayer } from './useStagePlayer';

const SPEC = SPECS.find((s) => s.slug === 'cellular-respiration')!;

/** box positions for each stage in the diagram */
const BOX: Record<string, { x: number; y: number; w: number }> = {
  glycolysis: { x: 40, y: 150, w: 130 },
  'pyruvate-oxidation': { x: 255, y: 90, w: 150 },
  'citric-acid-cycle': { x: 255, y: 190, w: 150 },
  'electron-transport': { x: 440, y: 140, w: 150 },
};

export default function RespirationView() {
  const [oxygen, setOxygen] = useState(true);
  const [labels, setLabels] = useState(true);
  const player = useStagePlayer(STAGES.length, 3);
  const { index } = player;
  const stage = STAGES[index];
  const tally = tallyThrough(index, oxygen);
  const blocked = !oxygen && stage.needsOxygen;

  const aria = `${stage.label} in the ${stage.location}${blocked ? ', not running because there is no oxygen' : ''}. Running tally per glucose: ${tally.pyruvate} pyruvate, ${tally.co2} CO₂ released, ${tally.nadh} NADH and ${tally.fadh2} FADH₂ held, ${tally.atpSubstrate} ATP by substrate-level phosphorylation, ${-tally.o2} O₂ used.`;

  return (
    <SimShell
      spec={SPEC}
      clock={player.clock}
      onReset={player.restart}
      labels={{ value: labels, onChange: setLabels }}
      stages={{ list: STAGES.map((s) => ({ id: s.id, label: s.label, description: `${s.description} (${s.location})` })), current: index, onSelect: player.select }}
      controls={[{ kind: 'toggle', id: 'o2', label: 'Oxygen available', value: oxygen, onChange: setOxygen, hint: 'O₂ is the final electron acceptor; without it the mitochondrial stages stop in this overview.' }]}
      readouts={[
        { label: 'glucose left', value: String(tally.glucose) },
        { label: 'pyruvate', value: String(tally.pyruvate) },
        { label: 'acetyl-CoA', value: String(tally.acetylCoA) },
        { label: 'CO₂ released', value: String(tally.co2) },
        { label: 'NADH held', value: String(tally.nadh), hint: 'made minus re-oxidised by the chain' },
        { label: 'FADH₂ held', value: String(tally.fadh2) },
        { label: 'ATP, substrate-level', value: String(tally.atpSubstrate) },
        { label: 'ATP from the chain', value: 'varies; not computed' },
        { label: 'O₂ used', value: String(-tally.o2) },
        { label: 'H₂O formed', value: String(tally.h2o) },
        { label: 'carbon check', value: `${carbonAtoms(tally)} of 6 C accounted for` },
      ]}
      annotations={[
        blocked ? 'No oxygen: the electron transport chain has no final acceptor, so this stage does not run here (fermentation is not modelled).' : `Now: ${stage.label.toLowerCase()} in the ${stage.location}.`,
        'All six carbons of glucose end up in CO₂; the energy is carried away first as NADH and FADH₂, then used by the chain to make most of the ATP.',
      ]}
    >
      <svg viewBox="0 0 620 330" width="100%" role="img" aria-label={aria} style={{ maxHeight: 420 }}>
        {/* cell and mitochondrion */}
        <rect x={10} y={20} width={600} height={290} rx={30} fill="none" stroke="var(--line-strong)" strokeWidth={2} />
        <ellipse cx={420} cy={175} rx={185} ry={125} fill="none" stroke="var(--text-dim)" strokeWidth={2} />
        <ellipse cx={400} cy={175} rx={150} ry={100} fill="none" stroke="var(--text-dim)" strokeDasharray="10 4" />
        {labels && (
          <g {...svgTextProps}>
            <text x={30} y={44}>cytosol</text>
            <text x={330} y={62}>mitochondrion — matrix inside the inner membrane (dashed)</text>
          </g>
        )}
        {/* arrows */}
        <g stroke="var(--text-dim)" strokeWidth={1.5} fill="none" markerEnd="url(#ra)">
          <path d="M 170 170 L 255 110" />
          <path d="M 330 125 L 330 190" />
          <path d="M 405 110 L 440 150" />
          <path d="M 405 210 L 440 180" />
        </g>
        <defs>
          <marker id="ra" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-dim)" /></marker>
        </defs>
        {STAGES.map((s, i) => {
          const b = BOX[s.id];
          const off = !oxygen && s.needsOxygen;
          const active = i === index;
          return (
            <g key={s.id} opacity={off ? 0.3 : i <= index ? 1 : 0.55}>
              <rect x={b.x} y={b.y} width={b.w} height={40} rx={8} fill="var(--glass)" stroke={active ? 'var(--accent)' : 'var(--line-strong)'} strokeWidth={active ? 3 : 1} />
              <text x={b.x + b.w / 2} y={b.y + 25} textAnchor="middle" fontSize={12} fill="var(--text)">{s.label.replace(' + ATP synthase', '')}</text>
            </g>
          );
        })}
        {labels && (
          <g {...svgTextProps}>
            <text x={40} y={215}>glucose → 2 pyruvate</text>
            <text x={415} y={130}>NADH, FADH₂ →</text>
            <text x={455} y={205}>O₂ → H₂O</text>
            <text x={255} y={250}>CO₂ out</text>
          </g>
        )}
        {!oxygen && <text x={440} y={290} fontSize={12} fill="var(--danger)">no O₂: chain stalls</text>}
      </svg>
    </SimShell>
  );
}
