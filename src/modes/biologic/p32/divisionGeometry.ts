/**
 * Cell division in 3D (Phase 32, Stage 8, biologic): where each chromatid sits at each mitosis stage. Pure; no React.
 *
 * The stage list and every count come from the existing model `src/modes/sim/biology/divisionModel.ts`
 * (`mitosisStages`, imported, not changed). This file only turns a stage into schematic geometry, following the
 * stage descriptions there: chromosomes condense in prophase, line up on the equator in metaphase, sister chromatids
 * separate to opposite poles in anaphase, two nuclei form in telophase and the cell divides in cytokinesis.
 * Units are arbitrary scene units (the cell is about 4 across); sizes and positions are schematic, not to scale.
 *
 * The checkpoint illustration (healthy vs affected) follows the app's sourced concept text
 * (`cell-cycle-control`, Kimball): a damage checkpoint stops the cycle until repair, or the cell destroys itself by
 * apoptosis; when the brake genes are damaged the cell can keep dividing despite the damage. It is an illustration of
 * that text, not a model of any disease, and it computes no rate, risk or outcome for anyone.
 */
import { mitosisStages, type DivisionStage } from '@/modes/sim/biology/divisionModel';

export type MitosisStageId = 'interphase' | 'prophase' | 'prometaphase' | 'metaphase' | 'anaphase' | 'telophase' | 'cytokinesis';
export const stagesFor = (pairs: number): DivisionStage[] => mitosisStages(pairs);
export const STAGE_IDS = stagesFor(1).map((s) => s.id as MitosisStageId);

export interface ChromatidGeom {
  /** chromosome index 0 … 2·pairs−1 (pair k = i >> 1; even = maternal, odd = paternal) */
  chrom: number; sister: 0 | 1; pair: number; origin: 'M' | 'P';
  x: number; y: number; z: number;
  /** length and tube radius: decondensed chromatin is long and thin, condensed chromosomes short and thick */
  length: number; radius: number;
  /** still joined to its sister at the centromere (counted as one chromosome with it) */
  joined: boolean;
  /** which side it has gone to after separation: −1 left pole, +1 right pole, 0 not separated */
  side: -1 | 0 | 1;
}
export interface CellGeom {
  chromatids: ChromatidGeom[];
  /** nuclear envelope(s): centre x and radius */
  nuclei: { x: number; r: number }[];
  /** cell outline(s): centre x and radii */
  cells: { x: number; rx: number; ry: number }[];
  poles: number[];
  spindle: boolean;
  plate: boolean;
}

const CELL_R = 2;
/** deterministic scatter inside the nucleus (golden-angle spiral; no randomness) */
function scatterPos(i: number, n: number): [number, number, number] {
  const a = i * 2.39996323, r = 0.25 + 0.75 * Math.sqrt((i + 0.5) / n);
  return [Math.cos(a) * r, Math.sin(a) * r * 0.9, ((i % 3) - 1) * 0.25];
}
const lenOf = (i: number) => 0.9 - 0.12 * (i >> 1);

export function cellGeometry(stage: MitosisStageId, pairs: number): CellGeom {
  const n = 2 * pairs;
  const chromatids: ChromatidGeom[] = [];
  const plateY = (i: number) => (n === 1 ? 0 : -1.3 + (2.6 * i) / (n - 1));
  for (let i = 0; i < n; i++) {
    const base = { chrom: i, pair: i >> 1, origin: (i % 2 === 0 ? 'M' : 'P') as 'M' | 'P' };
    const [sx, sy, sz] = scatterPos(i, n);
    for (const sister of [0, 1] as const) {
      const off = sister === 0 ? -1 : 1;
      let g: Omit<ChromatidGeom, 'chrom' | 'pair' | 'origin' | 'sister'>;
      switch (stage) {
        case 'interphase': g = { x: sx + off * 0.02, y: sy, z: sz, length: lenOf(i) * 1.6, radius: 0.025, joined: true, side: 0 }; break;
        case 'prophase': g = { x: sx + off * 0.07, y: sy, z: sz, length: lenOf(i), radius: 0.07, joined: true, side: 0 }; break;
        case 'prometaphase': g = { x: sx * 0.5 + off * 0.07, y: (sy + plateY(i)) / 2, z: sz * 0.5, length: lenOf(i), radius: 0.07, joined: true, side: 0 }; break;
        case 'metaphase': g = { x: off * 0.07, y: plateY(i), z: 0, length: lenOf(i), radius: 0.07, joined: true, side: 0 }; break;
        case 'anaphase': g = { x: off * 0.95, y: plateY(i) * 0.75, z: 0, length: lenOf(i), radius: 0.07, joined: false, side: off }; break;
        case 'telophase': g = { x: off * 1.6, y: plateY(i) * 0.5, z: 0, length: lenOf(i) * 1.2, radius: 0.045, joined: false, side: off }; break;
        case 'cytokinesis': g = { x: off * 2.3 + sx * 0.35, y: sy * 0.6, z: sz * 0.5, length: lenOf(i) * 1.5, radius: 0.03, joined: false, side: off }; break;
      }
      chromatids.push({ ...base, sister, ...g });
    }
  }
  const nuclei = stage === 'interphase' || stage === 'prophase' ? [{ x: 0, r: 1.25 }]
    : stage === 'telophase' ? [{ x: -1.6, r: 0.75 }, { x: 1.6, r: 0.75 }]
    : stage === 'cytokinesis' ? [{ x: -2.3, r: 0.8 }, { x: 2.3, r: 0.8 }] : [];
  const cells = stage === 'cytokinesis' ? [{ x: -2.3, rx: 1.4, ry: 1.4 }, { x: 2.3, rx: 1.4, ry: 1.4 }]
    : stage === 'telophase' ? [{ x: 0, rx: CELL_R * 1.4, ry: CELL_R * 0.85 }]
    : stage === 'anaphase' ? [{ x: 0, rx: CELL_R * 1.2, ry: CELL_R }] : [{ x: 0, rx: CELL_R, ry: CELL_R }];
  const poles = ['prophase', 'prometaphase', 'metaphase'].includes(stage) ? [-1.7, 1.7] : stage === 'anaphase' ? [-2.1, 2.1] : stage === 'telophase' ? [-2.4, 2.4] : [];
  return { chromatids, nuclei, cells, poles, spindle: ['prometaphase', 'metaphase', 'anaphase'].includes(stage), plate: stage === 'metaphase' };
}

/** chromosomes counted by centromeres in the drawing: joined sister pairs count once, separated chromatids each count */
export function drawnChromosomeCount(g: CellGeom): number {
  return g.chromatids.reduce((t, c) => t + (c.joined ? 0.5 : 1), 0);
}

// ---------------------------------------------------------------------------------------------------------------
// Checkpoint illustration

export type Tissue = 'healthy' | 'affected';
export interface CheckpointOutcome {
  /** the last stage the damaged cell reaches */
  lastStage: MitosisStageId;
  halted: boolean;
  /** what happens to the damaged cell, in words that follow the concept text */
  outcome: string;
  /** daughters that carry the damage after the division (0 if the cell did not divide) */
  damagedDaughters: number;
}
/** what the illustration shows for one cell with or without DNA damage, in healthy or affected (brakes damaged) tissue */
export function checkpointOutcome(tissue: Tissue, damaged: boolean): CheckpointOutcome {
  if (!damaged) return { lastStage: 'cytokinesis', halted: false, outcome: 'No damage: the cell passes the checkpoints and divides into two daughter cells.', damagedDaughters: 0 };
  if (tissue === 'healthy') return { lastStage: 'interphase', halted: true, outcome: 'Damage found at the G2 checkpoint: the cycle stops until repair; if the damage cannot be repaired, the cell destroys itself by apoptosis. It does not enter mitosis.', damagedDaughters: 0 };
  return { lastStage: 'cytokinesis', halted: false, outcome: 'Brake genes damaged: the cell keeps dividing despite the damage. Mitosis copies every chromosome to both daughters, so both carry the damage.', damagedDaughters: 2 };
}
/** the furthest stage index the scrubber may reach */
export function maxStageIndex(tissue: Tissue, damaged: boolean): number {
  return STAGE_IDS.indexOf(checkpointOutcome(tissue, damaged).lastStage);
}

/** the illustrative tissue strip: 6 cells, one damaged, after one round in which the undamaged cells are drawn unchanged */
export function tissueStrip(tissue: Tissue, damaged: boolean): ('ok' | 'damaged' | 'removed')[] {
  const strip: ('ok' | 'damaged' | 'removed')[] = ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'];
  if (!damaged) return strip;
  if (tissue === 'healthy') { strip[2] = 'removed'; return strip; }
  strip.splice(2, 1, 'damaged', 'damaged');
  return strip;
}
