/**
 * Cell cycle — one cell moving through G1 → S → G2 → M with three checkpoints, and the phase fractions of an
 * asynchronous, exponentially growing population (Expansion T-C2). Pure; no React.
 *
 * Phases and checkpoints: kimball-bio-cell-cycle, nigms-inside-the-cell p. 49 (three major checkpoints: between G1
 * and S, between G2 and mitosis, and during mitosis). Typical animal cycle ≈ 24 h, from < 8 h to > 1 year, most of
 * the variation in G1 (nigms-inside-the-cell p. 49). The split of 24 h between phases used as the default is
 * ILLUSTRATIVE, not measured.
 *
 * Simplifications: DNA content rises linearly through S; the M checkpoint sits at the middle of M ("metaphase");
 * every cell has identical phase durations (no cell-to-cell variation).
 */

export type CyclePhase = 'G1' | 'S' | 'G2' | 'M';
export const PHASES: CyclePhase[] = ['G1', 'S', 'G2', 'M'];
export type PhaseDurations = Record<CyclePhase, number>;

/** illustrative default (hours); only the ~24 h total comes from the source */
export const DEFAULT_DURATIONS: PhaseDurations = { G1: 11, S: 8, G2: 4, M: 1 };

export const cycleLength = (d: PhaseDurations) => d.G1 + d.S + d.G2 + d.M;

/** start age (h) of each phase within the cycle */
export function phaseStarts(d: PhaseDurations): Record<CyclePhase, number> {
  return { G1: 0, S: d.G1, G2: d.G1 + d.S, M: d.G1 + d.S + d.G2 };
}

export function phaseAt(age: number, d: PhaseDurations): { phase: CyclePhase; progress: number } {
  const st = phaseStarts(d);
  for (let i = PHASES.length - 1; i >= 0; i--) {
    const p = PHASES[i];
    if (age >= st[p]) return { phase: p, progress: d[p] > 0 ? Math.min(1, (age - st[p]) / d[p]) : 1 };
  }
  return { phase: 'G1', progress: 0 };
}

/** DNA content in C for a diploid cell of the given age: 2C in G1, linear 2→4C through S, 4C in G2 and M */
export function dnaContent(age: number, d: PhaseDurations): number {
  const { phase, progress } = phaseAt(age, d);
  if (phase === 'G1') return 2;
  if (phase === 'S') return 2 + 2 * progress;
  return 4;
}

export type CheckpointId = 'G1' | 'G2' | 'M';
export interface CheckpointFlags {
  /** unrepaired DNA damage: blocks the G1 checkpoint (G1 → S) and the G2 checkpoint (G2 → M) */
  dnaDamage: boolean;
  /** a chromosome not attached to the spindle: blocks the spindle (M) checkpoint in metaphase */
  unattachedChromosome: boolean;
}

/** age (h) at which each checkpoint is checked */
export function checkpointAges(d: PhaseDurations): Record<CheckpointId, number> {
  const st = phaseStarts(d);
  return { G1: st.S, G2: st.M, M: st.M + d.M / 2 };
}

export interface CellState { age: number; divisions: number; arrestedAt: CheckpointId | null }
export const initialCell = (): CellState => ({ age: 0, divisions: 0, arrestedAt: null });

/** advance one cell by dt hours; it stops at a checkpoint whose condition fails */
export function stepCell(s: CellState, dt: number, d: PhaseDurations, f: CheckpointFlags): CellState {
  const T = cycleLength(d);
  const cp = checkpointAges(d);
  const blocks: Record<CheckpointId, boolean> = { G1: f.dnaDamage, G2: f.dnaDamage, M: f.unattachedChromosome };
  let age = s.age;
  let divisions = s.divisions;
  let left = dt;
  while (left > 0) {
    // next checkpoint ahead of (or at) the current age
    const ahead = (['G1', 'G2', 'M'] as CheckpointId[]).filter((c) => cp[c] >= age - 1e-12 && cp[c] < T);
    const next = ahead.find((c) => blocks[c]);
    const limit = next !== undefined ? cp[next] : Infinity;
    if (age + left >= limit) return { age: limit, divisions, arrestedAt: next ?? null };
    if (age + left < T) { age += left; left = 0; } else { left -= T - age; age = 0; divisions += 1; }
  }
  return { age, divisions, arrestedAt: null };
}

/**
 * Asynchronous population in steady exponential growth, every cell with cycle length T and dividing into two:
 * the age density is f(a) = (2 ln 2 / T)·2^(−a/T) for 0 ≤ a < T (young cells outnumber old ones, because each
 * division makes two newborns). Fraction with age in [a1, a2] = 2·(2^(−a1/T) − 2^(−a2/T)).
 */
export function ageFraction(a1: number, a2: number, T: number): number {
  return 2 * (2 ** (-a1 / T) - 2 ** (-a2 / T));
}

export function asynchronousFractions(d: PhaseDurations): PhaseDurations {
  const T = cycleLength(d);
  const st = phaseStarts(d);
  const out = {} as PhaseDurations;
  for (const p of PHASES) out[p] = ageFraction(st[p], st[p] + d[p], T);
  return out;
}

/** naive time share of each phase (what the fractions would be with a uniform age distribution) */
export function timeShares(d: PhaseDurations): PhaseDurations {
  const T = cycleLength(d);
  return { G1: d.G1 / T, S: d.S / T, G2: d.G2 / T, M: d.M / T };
}
