/**
 * Meiosis with crossing over and independent assortment (conceptual). Model: ./divisionModel.ts.
 * Chromatid colours show which parent each stretch came from; random choices come from a seeded generator.
 */
import { type ReactNode, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { Chromatid, Dyad, Segment } from './divisionModel';
import { afterMeiosisI, assortmentCombinations, bivalents, gametes, isRecombinant, meiosisStages, planMeiosis } from './divisionModel';
import { DyadGlyph, ease, lerp, OriginLegend, Pole, Rod, scatter, stack, svgTextProps } from './glyphs';
import { SPECS } from './specs';
import { useStagePlayer } from './useStagePlayer';

const SPEC = SPECS.find((s) => s.slug === 'meiosis')!;
const W = 640;
const H = 380;
const CX = 320;
const CY = 180;
const lenOf = (k: number) => 36 - 5 * k;
const pureSegs = (o: 'M' | 'P'): Segment[] => [{ from: 0, to: 1, origin: o }];

export default function MeiosisView() {
  const [pairs, setPairs] = useState(2);
  const [crossing, setCrossing] = useState(true);
  const [seed, setSeed] = useState(1);
  const [human, setHuman] = useState(false);
  const [labels, setLabels] = useState(true);
  const drawn = useMemo(() => meiosisStages(pairs), [pairs]);
  const counted = useMemo(() => meiosisStages(human ? 23 : pairs), [human, pairs]);
  const plan = useMemo(() => planMeiosis(pairs, seed, crossing), [pairs, seed, crossing]);
  const biv = useMemo(() => bivalents(plan), [plan]);
  const [cellA, cellB] = useMemo(() => afterMeiosisI(plan), [plan]);
  const gam = useMemo(() => gametes(plan), [plan]);
  const player = useStagePlayer(drawn.length);
  const { index, progress } = player;
  const stage = drawn[index];
  const counts = counted[index].counts;
  const id = stage.id;
  const p = ease(progress);

  const segs = (d: Dyad, crossed: boolean): [Segment[], Segment[]] =>
    crossed ? [d.sisters[0].segments, d.sisters[1].segments] : [pureSegs(d.homolog), pureSegs(d.homolog)];

  const out: ReactNode[] = [];
  const cell = (cx: number, cy: number, r: number, key: string) => <circle key={key} cx={cx} cy={cy} r={r} fill="none" stroke="var(--line-strong)" strokeWidth={2} />;

  // ---------------- meiosis I (one cell) ----------------
  const meiosisIStages = ['interphase', 'prophase-1', 'prometaphase-1', 'metaphase-1', 'anaphase-1'];
  if (meiosisIStages.includes(id)) {
    out.push(cell(CX, CY, id === 'anaphase-1' ? 165 : 155, 'c'));
    const crossed = id !== 'interphase' && (id !== 'prophase-1' || progress >= 0.5);
    const sc = scatter(pairs, CX, CY, 50, 55, 3);
    const { ys, scale } = stack(biv.map((_, k) => lenOf(k)), CY, 260, 12);
    if (id === 'interphase' || id === 'prophase-1') out.push(<circle key="n" cx={CX} cy={CY} r={95} fill="none" stroke="var(--text-dim)" />);
    if (id === 'prometaphase-1') out.push(<circle key="n" cx={CX} cy={CY} r={95} fill="none" stroke="var(--text-dim)" strokeDasharray="6 6" opacity={1 - p} />);
    if (id !== 'interphase' && id !== 'prophase-1') [-1, 1].forEach((s) => out.push(<Pole key={`p${s}`} x={CX + s * 140} y={CY} />));
    if (id === 'metaphase-1') out.push(<line key="plate" x1={CX} y1={CY - 140} x2={CX} y2={CY + 140} stroke="var(--accent)" strokeDasharray="3 5" strokeOpacity={0.6} />);
    biv.forEach((b, k) => {
      const len = lenOf(k) * scale;
      // pole A (left) gets maternal when orientI[k]; before metaphase I the pair sits M-left, P-right
      const mLeft = id === 'metaphase-1' || id === 'anaphase-1' || id === 'prometaphase-1' ? plan.orientI[k] : true;
      const left = mLeft ? b.maternal : b.paternal;
      const right = mLeft ? b.paternal : b.maternal;
      let x = sc[k].x;
      let y = sc[k].y;
      if (id === 'prometaphase-1') { x = lerp(sc[k].x, CX, p); y = lerp(sc[k].y, ys[k], p); }
      if (id === 'metaphase-1' || id === 'anaphase-1') { x = CX; y = ys[k]; }
      const half = id === 'anaphase-1' ? lerp(9, 110, p) : 9;
      const faint = id === 'interphase';
      out.push(<DyadGlyph key={`l${k}`} x={x - half} y={y} len={faint ? len * 1.15 : len} sisters={segs(left, crossed)} width={faint ? 2 : 4} gap={5} opacity={faint ? 0.35 : 1} />);
      out.push(<DyadGlyph key={`r${k}`} x={x + half} y={y} len={faint ? len * 1.15 : len} sisters={segs(right, crossed)} width={faint ? 2 : 4} gap={5} opacity={faint ? 0.35 : 1} />);
      const co = plan.crossovers.find((c) => c.pair === k);
      if (co && crossed && id !== 'anaphase-1') {
        out.push(<text key={`x${k}`} x={x} y={y - len / 2 + co.position * len + 4} textAnchor="middle" fontSize={12} fill="var(--warn)">×</text>);
      }
    });
    if (labels) {
      out.push(
        <g key="lab" {...svgTextProps}>
          {id === 'prophase-1' && <text x={CX + 70} y={CY - 110}>homologous pairs (bivalents); × = chiasma</text>}
          {id === 'metaphase-1' && <text x={CX + 8} y={CY - 128}>pairs on the equator</text>}
          {id === 'anaphase-1' && <text x={CX - 150} y={CY - 150}>homologues separate; sister chromatids stay joined</text>}
        </g>,
      );
    }
  }

  // ---------------- between the divisions and meiosis II (two cells) ----------------
  const twoCellStages = ['telophase-1', 'prophase-2', 'prometaphase-2', 'metaphase-2', 'anaphase-2'];
  if (twoCellStages.includes(id)) {
    const centres = [CX - 155, CX + 155];
    [cellA, cellB].forEach((dyads, ci) => {
      const cx = centres[ci];
      out.push(cell(cx, CY, id === 'anaphase-2' ? 140 : 125, `c${ci}`));
      const sc = scatter(pairs, cx, CY, 45, 50, 5 + ci);
      const { ys, scale } = stack(dyads.map((_, k) => lenOf(k)), CY, 220, 10);
      if (id === 'telophase-1' || id === 'prophase-2') out.push(<circle key={`n${ci}`} cx={cx} cy={CY} r={75} fill="none" stroke="var(--text-dim)" />);
      if (id === 'prometaphase-2') out.push(<circle key={`n${ci}`} cx={cx} cy={CY} r={75} fill="none" stroke="var(--text-dim)" strokeDasharray="6 6" opacity={1 - p} />);
      if (id !== 'telophase-1' && id !== 'prophase-2') [-1, 1].forEach((s) => out.push(<Pole key={`p${ci}${s}`} x={cx + s * 105} y={CY} />));
      const orient = plan.orientII[ci];
      dyads.forEach((d, k) => {
        const len = lenOf(k) * scale;
        let x = sc[k].x;
        let y = sc[k].y;
        if (id === 'prometaphase-2') { x = lerp(sc[k].x, cx, p); y = lerp(sc[k].y, ys[k], p); }
        if (id === 'metaphase-2' || id === 'anaphase-2') { x = cx; y = ys[k]; }
        // the sister that goes to the first (left) daughter is drawn on the left
        const leftS = orient[k] ? d.sisters[0] : d.sisters[1];
        const rightS = orient[k] ? d.sisters[1] : d.sisters[0];
        if (id === 'anaphase-2') {
          const dx = lerp(4, 70, p);
          out.push(<Rod key={`a${ci}${k}l`} x={x - dx} y={y} len={len} segments={leftS.segments} width={4} />);
          out.push(<Rod key={`a${ci}${k}r`} x={x + dx} y={y} len={len} segments={rightS.segments} width={4} />);
        } else {
          out.push(<DyadGlyph key={`d${ci}${k}`} x={x} y={y} len={len} sisters={[leftS.segments, rightS.segments]} width={4} gap={6} />);
        }
      });
    });
    if (labels) {
      out.push(
        <g key="lab" {...svgTextProps}>
          {id === 'telophase-1' && <text x={CX - 150} y={28}>two haploid cells; each chromosome still two chromatids</text>}
          {id === 'prophase-2' && <text x={CX - 110} y={28}>no DNA copying between the divisions</text>}
          {id === 'anaphase-2' && <text x={CX - 90} y={28}>sister chromatids separate</text>}
        </g>,
      );
    }
  }

  // ---------------- four gametes ----------------
  if (id === 'telophase-2') {
    const centres = [85, 245, 395, 555];
    gam.forEach((g: Chromatid[], gi) => {
      const cx = centres[gi];
      out.push(cell(cx, CY, 72, `g${gi}`));
      const { ys, scale } = stack(g.map((c) => lenOf(c.pair)), CY, 120, 8);
      g.forEach((c, k) => out.push(<Rod key={`g${gi}${k}`} x={cx} y={ys[k]} len={lenOf(c.pair) * scale} segments={c.segments} width={5} />));
      if (labels) out.push(<text key={`gl${gi}`} x={cx} y={CY + 92} textAnchor="middle" {...svgTextProps}>{`cell ${gi + 1}: ${g.filter(isRecombinant).length} recombinant`}</text>);
    });
  }

  const recombinant = gam.flat().filter(isRecombinant).length;
  const aria = `${stage.label}: ${counts.cells} cell${counts.cells > 1 ? 's' : ''}, ${counts.chromosomesPerCell} chromosomes and ${counts.chromatidsPerCell} chromatids per cell, ${counts.dnaC}C; ${counts.ploidyNote}. Crossing over ${crossing ? 'on' : 'off'}${id === 'telophase-2' ? `; ${recombinant} of ${4 * pairs} gamete chromosomes are recombinant` : ''}.`;

  return (
    <SimShell
      spec={SPEC}
      clock={player.clock}
      onReset={player.restart}
      labels={{ value: labels, onChange: setLabels }}
      stages={{ list: drawn, current: index, onSelect: player.select }}
      controls={[
        { kind: 'slider', id: 'pairs', label: 'Homologous pairs drawn', min: 1, max: 4, step: 1, value: pairs, unit: 'pairs', onChange: setPairs, hint: `2n = ${2 * pairs} in the drawing` },
        { kind: 'toggle', id: 'crossing', label: 'Crossing over (one per pair)', value: crossing, onChange: setCrossing },
        { kind: 'toggle', id: 'human', label: 'Readouts in human numbers (2n = 46)', value: human, onChange: setHuman },
      ]}
      presets={[{ id: 'new', label: 'New meiosis', description: 'new random crossover points and orientations', apply: () => setSeed((s) => s + 1) }]}
      readouts={[
        { label: 'cells', value: String(counts.cells) },
        { label: 'chromosomes per cell', value: String(counts.chromosomesPerCell), hint: 'counted by centromeres' },
        { label: 'chromatids per cell', value: String(counts.chromatidsPerCell) },
        { label: 'DNA per cell', value: `${counts.dnaC}C` },
        { label: 'ploidy', value: counts.ploidyNote },
        { label: 'combinations from assortment alone', value: (2 ** (human ? 23 : pairs)).toLocaleString('en'), hint: '2^n, before any crossing over' },
        { label: 'recombinant chromosomes in the 4 cells', value: `${recombinant} of ${4 * pairs}` },
        { label: 'seed', value: String(seed) },
      ]}
      annotations={[
        'Meiosis I separates homologues (ploidy halves); meiosis II separates sister chromatids (as in mitosis).',
        `With ${pairs} pair${pairs > 1 ? 's' : ''}, random orientation alone gives ${assortmentCombinations(pairs)} possible combinations; crossing over adds more.`,
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={aria} style={{ maxHeight: 440 }}>
        {out}
        <OriginLegend x={12} y={H - 20} />
      </svg>
    </SimShell>
  );
}
