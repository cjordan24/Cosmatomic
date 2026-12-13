/**
 * Mitosis and meiosis — stage sequences, per-stage counts, and a chromatid-level model of crossing over and
 * independent assortment (Expansion T-C2). Pure; no React.
 *
 * Counting conventions (nickle-barrette-ng-dna-content, kimball-bio-meiosis):
 *  - chromosomes are counted by centromeres: two sister chromatids joined at a centromere are ONE chromosome;
 *    once sisters separate (anaphase of mitosis, anaphase II) each is an independent chromosome;
 *  - DNA content in "C": 1C = one haploid set of unreplicated chromosomes (a gamete);
 *  - ploidy = number of chromosome SETS per nucleus (or per daughter set while separating).
 *
 * Stage sequence: interphase, prophase, prometaphase, metaphase, anaphase, telophase, cytokinesis
 * (nigms-inside-the-cell pp. 50–51; meiosis I and II as on pp. 54–55 and kimball-bio-meiosis).
 */
import type { Stage } from '@/shared/simulation/contract';
import { mulberry32 } from '@/core/simulation/random';

export interface StageCounts {
  /** cells present at this stage */
  cells: number;
  /** nuclei per cell (0 while the nuclear envelope is broken down) */
  nucleiPerCell: number;
  /** chromosomes per cell, counted by centromeres */
  chromosomesPerCell: number;
  /** DNA molecules (chromatids) per cell */
  chromatidsPerCell: number;
  /** DNA content per cell in C (1C = one unreplicated haploid set) */
  dnaC: number;
  /** chromosome sets per nucleus or per separating group: 2 = diploid, 1 = haploid */
  setsPerGroup: number;
  /** plain-language ploidy statement */
  ploidyNote: string;
}

export interface DivisionStage extends Stage { counts: StageCounts }

const sets = (k: number) => (k === 2 ? 'diploid (2n)' : k === 1 ? 'haploid (n)' : `${k} sets`);

/** mitosis for a cell with haploid number n (2n chromosomes), starting from interphase after S phase */
export function mitosisStages(n: number): DivisionStage[] {
  const twoN = 2 * n;
  const rep = (nuclei: number, note: string): StageCounts => ({ cells: 1, nucleiPerCell: nuclei, chromosomesPerCell: twoN, chromatidsPerCell: 2 * twoN, dnaC: 4, setsPerGroup: 2, ploidyNote: note });
  return [
    { id: 'interphase', label: 'Interphase', description: 'Interphase (G2). The DNA was copied in S phase: each chromosome is now two identical sister chromatids joined at the centromere, still spread out as chromatin inside the nucleus.', counts: rep(1, 'diploid (2n); DNA already doubled to 4C') },
    { id: 'prophase', label: 'Prophase', description: 'Chromosomes condense and become visible, each as two sister chromatids. In the cytoplasm the spindle forms between the two poles.', counts: rep(1, 'diploid (2n), 4C') },
    { id: 'prometaphase', label: 'Prometaphase', description: 'The nuclear envelope breaks apart. Spindle microtubules attach to the kinetochores at each centromere and start moving the chromosomes.', counts: rep(0, 'diploid (2n), 4C') },
    { id: 'metaphase', label: 'Metaphase', description: 'The chromosomes line up on the cell’s equator (the metaphase plate), sister chromatids attached to opposite poles. The spindle checkpoint waits until every chromosome is attached.', counts: rep(0, 'diploid (2n), 4C') },
    { id: 'anaphase', label: 'Anaphase', description: 'Sister chromatids separate at the centromere and move to opposite poles. Each chromatid is now counted as a chromosome, so the single cell briefly holds 4n chromosomes: two identical diploid sets.', counts: { cells: 1, nucleiPerCell: 0, chromosomesPerCell: 2 * twoN, chromatidsPerCell: 2 * twoN, dnaC: 4, setsPerGroup: 2, ploidyNote: 'two diploid (2n) sets moving apart; 4n chromosomes in one cell' } },
    { id: 'telophase', label: 'Telophase', description: 'A nuclear envelope forms around each set of chromosomes at the poles; the chromosomes begin to spread out and the spindle breaks down. One cell, two nuclei.', counts: { cells: 1, nucleiPerCell: 2, chromosomesPerCell: 2 * twoN, chromatidsPerCell: 2 * twoN, dnaC: 4, setsPerGroup: 2, ploidyNote: 'two diploid (2n) nuclei in one cell' } },
    { id: 'cytokinesis', label: 'Cytokinesis', description: 'The cytoplasm divides. Two daughter cells, each with the same chromosome number as the parent (2n) and unreplicated chromosomes (2C); they enter G1.', counts: { cells: 2, nucleiPerCell: 1, chromosomesPerCell: twoN, chromatidsPerCell: twoN, dnaC: 2, setsPerGroup: 2, ploidyNote: 'each daughter diploid (2n), 2C' } },
  ];
}

/** meiosis for a cell with haploid number n, starting from interphase after S phase */
export function meiosisStages(n: number): DivisionStage[] {
  const twoN = 2 * n;
  const I = (nuclei: number, note: string): StageCounts => ({ cells: 1, nucleiPerCell: nuclei, chromosomesPerCell: twoN, chromatidsPerCell: 2 * twoN, dnaC: 4, setsPerGroup: 2, ploidyNote: note });
  const II = (nuclei: number): StageCounts => ({ cells: 2, nucleiPerCell: nuclei, chromosomesPerCell: n, chromatidsPerCell: twoN, dnaC: 2, setsPerGroup: 1, ploidyNote: 'each cell haploid (n); chromosomes still two chromatids, 2C' });
  return [
    { id: 'interphase', label: 'Interphase', description: 'Interphase. DNA was copied once in S phase: every chromosome is two sister chromatids. Meiosis will divide the cell twice.', counts: I(1, 'diploid (2n), 4C') },
    { id: 'prophase-1', label: 'Prophase I', description: 'Homologous chromosomes — one from each parent — pair up along their length. While paired, nonsister chromatids can swap matching sections (crossing over); the exchange points show as chiasmata.', counts: I(1, `diploid (2n), 4C; ${n} homologous pairs (bivalents)`) },
    { id: 'prometaphase-1', label: 'Prometaphase I', description: 'The nuclear envelope breaks down and spindle microtubules attach to the paired homologues.', counts: I(0, 'diploid (2n), 4C') },
    { id: 'metaphase-1', label: 'Metaphase I', description: 'Homologous PAIRS line up on the equator. Which homologue faces which pole is random for each pair (independent assortment).', counts: I(0, 'diploid (2n), 4C') },
    { id: 'anaphase-1', label: 'Anaphase I', description: 'Homologues separate and move to opposite poles. Sister chromatids stay joined, so no centromere splits and the chromosome count in the cell does not change.', counts: { cells: 1, nucleiPerCell: 0, chromosomesPerCell: twoN, chromatidsPerCell: 2 * twoN, dnaC: 4, setsPerGroup: 1, ploidyNote: 'two haploid (n) sets moving apart, each chromosome still two chromatids' } },
    { id: 'telophase-1', label: 'Telophase I + cytokinesis', description: 'The cell divides into two. Each has ONE chromosome of each pair — haploid — but every chromosome still has two chromatids (2C).', counts: II(1) },
    { id: 'prophase-2', label: 'Prophase II', description: 'No DNA copying happens between the divisions. In each cell the chromosomes condense again and a new spindle forms.', counts: II(1) },
    { id: 'prometaphase-2', label: 'Prometaphase II', description: 'The nuclear envelopes break down; microtubules attach to the kinetochores of the sister chromatids.', counts: II(0) },
    { id: 'metaphase-2', label: 'Metaphase II', description: 'In each cell the chromosomes line up on the equator, sister chromatids facing opposite poles — as in mitosis, but with only n chromosomes.', counts: II(0) },
    { id: 'anaphase-2', label: 'Anaphase II', description: 'Sister chromatids separate; each is now an independent chromosome and moves to a pole.', counts: { cells: 2, nucleiPerCell: 0, chromosomesPerCell: twoN, chromatidsPerCell: twoN, dnaC: 2, setsPerGroup: 1, ploidyNote: 'two haploid (n) sets moving apart in each cell' } },
    { id: 'telophase-2', label: 'Telophase II + cytokinesis', description: 'Four haploid cells, each with n unreplicated chromosomes (1C). With crossing over and random orientation they are genetically different from each other and from the parent.', counts: { cells: 4, nucleiPerCell: 1, chromosomesPerCell: n, chromatidsPerCell: n, dnaC: 1, setsPerGroup: 1, ploidyNote: 'each cell haploid (n), 1C' } },
  ];
}

export const ploidyLabel = sets;

/** number of distinct chromosome combinations from independent assortment alone: 2^n */
export const assortmentCombinations = (n: number) => 2 ** n;

// ---------------------------------------------------------------------------------------------------------------
// Chromatid-level genetics: which parent each stretch of a chromatid came from.

export type Origin = 'M' | 'P';
/** a stretch of a chromatid, positions as fractions 0 (top) … 1 (bottom) of its length */
export interface Segment { from: number; to: number; origin: Origin }
export interface Chromatid { pair: number; segments: Segment[] }
/** one chromosome of a homologous pair after S phase: two sister chromatids */
export interface Dyad { pair: number; homolog: Origin; sisters: [Chromatid, Chromatid] }

export interface Crossover { pair: number; position: number; mSister: 0 | 1; pSister: 0 | 1 }
export interface MeiosisPlan {
  n: number;
  /** one crossover per pair when crossing over is on (a simplification: real pairs have one or more) */
  crossovers: Crossover[];
  /** metaphase I: true = maternal homologue faces pole A (left) */
  orientI: boolean[];
  /** metaphase II, for cell A then cell B: true = sister 0 goes to the first daughter */
  orientII: [boolean[], boolean[]];
}

const pure = (pair: number, origin: Origin): Chromatid => ({ pair, segments: [{ from: 0, to: 1, origin }] });

/** plan the random choices of one meiosis from a seed (reproducible) */
export function planMeiosis(n: number, seed: number, crossingOver: boolean): MeiosisPlan {
  const rnd = mulberry32(seed);
  const crossovers: Crossover[] = [];
  const orientI: boolean[] = [];
  const oA: boolean[] = [];
  const oB: boolean[] = [];
  for (let k = 0; k < n; k++) {
    const position = 0.2 + 0.6 * rnd();
    const mSister = (rnd() < 0.5 ? 0 : 1) as 0 | 1;
    const pSister = (rnd() < 0.5 ? 0 : 1) as 0 | 1;
    if (crossingOver) crossovers.push({ pair: k, position, mSister, pSister });
    orientI.push(rnd() < 0.5);
    oA.push(rnd() < 0.5);
    oB.push(rnd() < 0.5);
  }
  return { n, crossovers, orientI, orientII: [oA, oB] };
}

/** cut a chromatid's segment list at x into [above, below] */
export function splitSegments(segs: Segment[], x: number): [Segment[], Segment[]] {
  const a: Segment[] = [];
  const b: Segment[] = [];
  for (const s of segs) {
    if (s.to <= x) a.push(s);
    else if (s.from >= x) b.push(s);
    else { a.push({ ...s, to: x }); b.push({ ...s, from: x }); }
  }
  return [a, b];
}

/** merge neighbouring segments of the same origin */
const tidy = (segs: Segment[]): Segment[] => segs.reduce<Segment[]>((out, s) => {
  const last = out[out.length - 1];
  if (last && last.origin === s.origin && Math.abs(last.to - s.from) < 1e-12) last.to = s.to;
  else out.push({ ...s });
  return out;
}, []);

/** the homologous pairs after prophase I (crossovers applied) */
export function bivalents(plan: MeiosisPlan): { maternal: Dyad; paternal: Dyad }[] {
  const out: { maternal: Dyad; paternal: Dyad }[] = [];
  for (let k = 0; k < plan.n; k++) {
    const m: [Chromatid, Chromatid] = [pure(k, 'M'), pure(k, 'M')];
    const p: [Chromatid, Chromatid] = [pure(k, 'P'), pure(k, 'P')];
    const co = plan.crossovers.find((c) => c.pair === k);
    if (co) {
      // reciprocal exchange between ONE maternal and ONE paternal (nonsister) chromatid below the chiasma
      const [mTop, mBot] = splitSegments(m[co.mSister].segments, co.position);
      const [pTop, pBot] = splitSegments(p[co.pSister].segments, co.position);
      m[co.mSister] = { pair: k, segments: tidy([...mTop, ...pBot]) };
      p[co.pSister] = { pair: k, segments: tidy([...pTop, ...mBot]) };
    }
    out.push({ maternal: { pair: k, homolog: 'M', sisters: m }, paternal: { pair: k, homolog: 'P', sisters: p } });
  }
  return out;
}

/** the two cells after meiosis I: cell A (pole A) and cell B, each with one dyad per pair */
export function afterMeiosisI(plan: MeiosisPlan): [Dyad[], Dyad[]] {
  const biv = bivalents(plan);
  const A: Dyad[] = [];
  const B: Dyad[] = [];
  biv.forEach((b, k) => {
    if (plan.orientI[k]) { A.push(b.maternal); B.push(b.paternal); } else { A.push(b.paternal); B.push(b.maternal); }
  });
  return [A, B];
}

/** the four gametes after meiosis II: [A1, A2, B1, B2], each one chromatid per pair */
export function gametes(plan: MeiosisPlan): Chromatid[][] {
  const [A, B] = afterMeiosisI(plan);
  const split = (cell: Dyad[], orient: boolean[]): [Chromatid[], Chromatid[]] => {
    const d1: Chromatid[] = [];
    const d2: Chromatid[] = [];
    cell.forEach((dy, k) => {
      const [s0, s1] = dy.sisters;
      if (orient[k]) { d1.push(s0); d2.push(s1); } else { d1.push(s1); d2.push(s0); }
    });
    return [d1, d2];
  };
  const [a1, a2] = split(A, plan.orientII[0]);
  const [b1, b2] = split(B, plan.orientII[1]);
  return [a1, a2, b1, b2];
}

/** true when a chromatid carries material from both parents */
export const isRecombinant = (c: Chromatid) => new Set(c.segments.map((s) => s.origin)).size > 1;

/** fraction of a chromatid's length from the mother */
export const maternalFraction = (c: Chromatid) => c.segments.reduce((a, s) => a + (s.origin === 'M' ? s.to - s.from : 0), 0);
