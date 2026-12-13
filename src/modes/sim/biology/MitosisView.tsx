/**
 * Mitosis, stage by stage (conceptual). Model: ./divisionModel.ts. Chromosome glyphs are schematic.
 */
import { useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { Segment } from './divisionModel';
import { mitosisStages } from './divisionModel';
import { DyadGlyph, ease, lerp, OriginLegend, Pole, Rod, scatter, stack, svgTextProps } from './glyphs';
import { SPECS } from './specs';
import { useStagePlayer } from './useStagePlayer';

const SPEC = SPECS.find((s) => s.slug === 'mitosis')!;
const W = 600;
const H = 360;
const CX = 300;
const CY = 175;
const POLE_DX = 135;

const pure = (o: 'M' | 'P'): Segment[] => [{ from: 0, to: 1, origin: o }];

export default function MitosisView() {
  const [pairs, setPairs] = useState(2);
  const [human, setHuman] = useState(false);
  const [labels, setLabels] = useState(true);
  const drawn = useMemo(() => mitosisStages(pairs), [pairs]);
  const counted = useMemo(() => mitosisStages(human ? 23 : pairs), [human, pairs]);
  const player = useStagePlayer(drawn.length);
  const { index, progress } = player;
  const stage = drawn[index];
  const counts = counted[index].counts;
  const p = ease(progress);

  // chromosomes: i → pair k = i >> 1, homologue M (even) or P (odd)
  const chrom = Array.from({ length: 2 * pairs }, (_, i) => ({ k: i >> 1, o: (i % 2 === 0 ? 'M' : 'P') as 'M' | 'P', len: 40 - 6 * (i >> 1) }));
  const scat = scatter(chrom.length, CX, CY, 55, 55, pairs);
  const { ys, scale } = stack(chrom.map((c) => c.len), CY, 250);

  const id = stage.id;
  const meta = chrom.map((_, i) => ({ x: CX, y: ys[i] }));
  const pos = chrom.map((_, i) => {
    if (id === 'interphase' || id === 'prophase') return scat[i];
    if (id === 'prometaphase') return { x: lerp(scat[i].x, meta[i].x, p), y: lerp(scat[i].y, meta[i].y, p) };
    return meta[i];
  });

  const cellOutline = () => {
    if (id === 'cytokinesis') {
      return <>{[-1, 1].map((s) => <circle key={s} cx={CX + s * 150} cy={CY} r={120} fill="none" stroke="var(--line-strong)" strokeWidth={2} />)}</>;
    }
    // telophase: pinch at the equator (cleavage furrow starts)
    const pinch = id === 'telophase' ? 40 * p : 0;
    const rx = id === 'telophase' ? 200 : id === 'anaphase' ? 150 + 40 * p : 150;
    return <path d={`M ${CX - rx} ${CY} C ${CX - rx} ${CY - 170}, ${CX} ${CY - 150 + pinch}, ${CX} ${CY - 145 + pinch} C ${CX} ${CY - 150 + pinch}, ${CX + rx} ${CY - 170}, ${CX + rx} ${CY}
      C ${CX + rx} ${CY + 170}, ${CX} ${CY + 150 - pinch}, ${CX} ${CY + 145 - pinch} C ${CX} ${CY + 150 - pinch}, ${CX - rx} ${CY + 170}, ${CX - rx} ${CY} Z`}
      fill="none" stroke="var(--line-strong)" strokeWidth={2} />;
  };

  const sep = id === 'anaphase' ? p : id === 'telophase' || id === 'cytokinesis' ? 1 : 0;
  const poleX = id === 'telophase' ? 180 : POLE_DX + (id === 'anaphase' ? 25 * p : 0);
  const showPoles = ['prophase', 'prometaphase', 'metaphase', 'anaphase', 'telophase'].includes(id);
  const showSpindle = ['prometaphase', 'metaphase', 'anaphase'].includes(id);
  const nucleusOpacity = id === 'interphase' || id === 'prophase' ? 1 : id === 'prometaphase' ? 1 - p : 0;

  const chromosomes = chrom.map((c, i) => {
    const len = c.len * scale;
    if (sep === 0) {
      const faint = id === 'interphase';
      return <DyadGlyph key={i} x={pos[i].x} y={pos[i].y} len={faint ? len * 1.2 : len} sisters={[pure(c.o), pure(c.o)]} width={faint ? 2 : 5} opacity={faint ? 0.35 : 1} />;
    }
    // separated chromatids moving to the poles; y compresses toward the pole
    const groupX = (side: number) => {
      if (id === 'cytokinesis') return CX + side * 150;
      const target = CX + side * (poleX - 30);
      return lerp(CX + side * 4, target, sep);
    };
    const yy = (y: number) => CY + (y - CY) * (id === 'anaphase' ? 1 - 0.35 * p : 0.6);
    const faint = id === 'cytokinesis';
    return (
      <g key={i} opacity={faint ? 0.55 : 1}>
        <Rod x={groupX(-1)} y={yy(pos[i].y)} len={len} segments={pure(c.o)} />
        <Rod x={groupX(1)} y={yy(pos[i].y)} len={len} segments={pure(c.o)} />
      </g>
    );
  });

  const daughterNuclei = id === 'telophase' || id === 'cytokinesis';
  const aria = `${stage.label}: ${counts.cells} cell${counts.cells > 1 ? 's' : ''}, ${counts.chromosomesPerCell} chromosomes and ${counts.chromatidsPerCell} chromatids per cell, ${counts.dnaC}C DNA per cell${human ? ' (human counts)' : ''}. ${
    id === 'metaphase' ? `${2 * pairs} chromosomes drawn aligned at the cell's equator.` : id === 'anaphase' ? 'Sister chromatids drawn moving to opposite poles.' : ''}`;

  return (
    <SimShell
      spec={SPEC}
      clock={player.clock}
      onReset={player.restart}
      labels={{ value: labels, onChange: setLabels }}
      stages={{ list: drawn, current: index, onSelect: player.select }}
      controls={[
        { kind: 'slider', id: 'pairs', label: 'Chromosome pairs drawn', min: 1, max: 4, step: 1, value: pairs, unit: 'pairs', onChange: setPairs, hint: `2n = ${2 * pairs} in the drawing` },
        { kind: 'toggle', id: 'human', label: 'Readouts in human numbers (2n = 46)', value: human, onChange: setHuman, hint: 'The drawing keeps the smaller number of pairs.' },
      ]}
      readouts={[
        { label: 'cells', value: String(counts.cells) },
        { label: 'nuclei per cell', value: String(counts.nucleiPerCell), hint: '0 while the nuclear envelope is broken down' },
        { label: 'chromosomes per cell', value: String(counts.chromosomesPerCell), hint: 'counted by centromeres' },
        { label: 'chromatids per cell', value: String(counts.chromatidsPerCell), hint: 'DNA molecules' },
        { label: 'DNA per cell', value: `${counts.dnaC}C`, hint: '1C = one unreplicated haploid set' },
        { label: 'ploidy', value: counts.ploidyNote },
      ]}
      annotations={[
        index < 4 ? 'Until anaphase each chromosome is two sister chromatids held at one centromere, so chromosomes = half the chromatids.' : 'From anaphase on, each separated chromatid counts as a chromosome of its own.',
        'Each daughter cell gets one copy of every chromosome: same number and same genetic content as the parent.',
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={aria} style={{ maxHeight: 420 }}>
        {cellOutline()}
        {nucleusOpacity > 0 && <circle cx={CX} cy={CY} r={85} fill="none" stroke="var(--text-dim)" strokeDasharray={id === 'prometaphase' ? '6 6' : undefined} opacity={nucleusOpacity} />}
        {daughterNuclei && [-1, 1].map((s) => <circle key={s} cx={id === 'cytokinesis' ? CX + s * 150 : CX + s * (poleX - 30)} cy={CY} r={60} fill="none" stroke="var(--text-dim)" />)}
        {showPoles && [-1, 1].map((s) => <Pole key={s} x={CX + s * poleX} y={CY} />)}
        {showSpindle && chrom.map((_, i) => [-1, 1].map((s) => {
          const chromX = sep > 0 ? lerp(CX + s * 4, CX + s * (poleX - 30), sep) : pos[i].x + s * 3;
          const yy = sep > 0 ? CY + (pos[i].y - CY) * (1 - 0.35 * p) : pos[i].y;
          return <line key={`${i}${s}`} x1={CX + s * poleX} y1={CY} x2={chromX} y2={yy} stroke="var(--warn)" strokeOpacity={0.35} strokeWidth={1} />;
        }))}
        {id === 'metaphase' && <line x1={CX} y1={CY - 140} x2={CX} y2={CY + 140} stroke="var(--accent)" strokeDasharray="3 5" strokeOpacity={0.6} />}
        {chromosomes}
        {labels && (
          <g {...svgTextProps}>
            {nucleusOpacity > 0.5 && <text x={CX + 62} y={CY - 70}>nucleus</text>}
            {showPoles && <text x={CX - poleX - 22} y={CY - 14}>spindle pole</text>}
            {id === 'metaphase' && <text x={CX + 8} y={CY - 128}>metaphase plate</text>}
            {(id === 'prophase' || id === 'metaphase') && <text x={CX + 60} y={CY + 120}>● centromere joins two sister chromatids</text>}
            {id === 'telophase' && <text x={CX - 52} y={CY - 112}>cleavage furrow</text>}
            {id === 'cytokinesis' && <text x={CX - 60} y={H - 12}>two daughter cells (2n, 2C)</text>}
          </g>
        )}
        <OriginLegend x={12} y={H - 22} />
      </svg>
    </SimShell>
  );
}
