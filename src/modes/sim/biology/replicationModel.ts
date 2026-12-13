/**
 * DNA replication — forks moving out of origins along a linear DNA molecule, Okazaki-fragment bookkeeping, and
 * the Meselson–Stahl density-band predictions of three replication models (Expansion T-C2). Pure; no React.
 *
 * Established and sourced: each parental strand is a template and every daughter molecule is one old + one new
 * strand (semiconservative; nigms-new-genetics-2010, kimball-bio-meselson-stahl); eukaryotic chromosomes have
 * many origins (kimball-bio-dna-replication).
 * Textbook mechanism shown without a numeric source: helicase opens the fork, primase lays RNA primers, DNA
 * polymerase extends only 5′→3′, so one strand is made continuously (leading) and the other in Okazaki fragments
 * (lagging) that ligase joins.
 *
 * Simplifications: all origins fire at t = 0 and are evenly spaced; every fork moves at the same constant speed;
 * forks stop when they meet; one primer per leading strand per fork. Fork speed and fragment length are
 * user inputs, NOT measured values.
 */

/** evenly spaced origins on a molecule of length L: positions (i + ½)·L/k */
export function evenOrigins(L: number, k: number): number[] {
  return Array.from({ length: k }, (_, i) => ((i + 0.5) * L) / k);
}

export interface Bubble { origin: number; left: number; right: number; leftDone: boolean; rightDone: boolean }

/**
 * Replication bubbles at time t for origins (sorted) on [0, L] with fork speed v (length units per time unit).
 * Each fork stops at the molecule end or where it meets the fork from the neighbouring origin (midpoint).
 */
export function bubbles(L: number, origins: number[], v: number, t: number): Bubble[] {
  const o = [...origins].sort((a, b) => a - b);
  return o.map((x, i) => {
    const leftStop = i === 0 ? 0 : (o[i - 1] + x) / 2;
    const rightStop = i === o.length - 1 ? L : (x + o[i + 1]) / 2;
    const left = Math.max(leftStop, x - v * t);
    const right = Math.min(rightStop, x + v * t);
    return { origin: x, left, right, leftDone: left <= leftStop, rightDone: right >= rightStop };
  });
}

export function fractionReplicated(L: number, origins: number[], v: number, t: number): number {
  return bubbles(L, origins, v, t).reduce((a, b) => a + (b.right - b.left), 0) / L;
}

/** time to finish with k evenly spaced origins: the longest fork run is L/(2k), so T = L / (2 k v) */
export const completionTimeEven = (L: number, k: number, v: number) => L / (2 * k * v);

/** Okazaki fragments started by a lagging strand that has advanced a distance s, fragment length F */
export const okazakiFragments = (s: number, F: number) => (s <= 0 ? 0 : Math.ceil(s / F - 1e-12));

export interface PrimerCount { leading: number; lagging: number; total: number }
/** primers laid so far: one per leading strand per active-or-finished fork, one per Okazaki fragment */
export function primers(L: number, origins: number[], v: number, t: number, F: number): PrimerCount {
  let leading = 0;
  let lagging = 0;
  for (const b of bubbles(L, origins, v, t)) {
    for (const s of [b.origin - b.left, b.right - b.origin]) {
      if (s > 0) { leading += 1; lagging += okazakiFragments(s, F); }
    }
  }
  return { leading, lagging, total: leading + lagging };
}

// ---------------------------------------------------------------------------------------------------------------
// Meselson–Stahl: DNA labelled heavy (¹⁵N), then grown in light (¹⁴N) medium for g generations.

export type ReplicationModel = 'semiconservative' | 'conservative' | 'dispersive';
export interface Bands {
  /** fraction of molecules in the heavy band (both strands ¹⁵N) */
  heavy: number;
  /** fraction in the hybrid (intermediate) band */
  hybrid: number;
  /** fraction in the light band */
  light: number;
  /** dispersive only: the single band's heavy-N share (1 = heavy, 0.5 = hybrid position, 0 = light) */
  dispersiveDensity?: number;
}

/** predicted band fractions after g whole generations (g ≥ 0) */
export function meselsonStahl(model: ReplicationModel, g: number): Bands {
  if (g <= 0) return { heavy: 1, hybrid: 0, light: 0 };
  const two = 2 ** g;
  if (model === 'semiconservative') return { heavy: 0, hybrid: 2 / two, light: 1 - 2 / two };
  if (model === 'conservative') return { heavy: 1 / two, hybrid: 0, light: 1 - 1 / two };
  // every molecule is a patchwork; all share one band whose heavy fraction halves each generation
  return { heavy: 0, hybrid: 0, light: 0, dispersiveDensity: 1 / two };
}

/**
 * Explicit strand bookkeeping for the semiconservative model: start with one heavy duplex, replicate g times.
 * Each duplex is [strand1, strand2] with 'H' or 'L'; each strand templates a new 'L' partner.
 */
export function simulateSemiconservative(g: number): { heavy: number; hybrid: number; light: number; molecules: number } {
  let pool: ['H' | 'L', 'H' | 'L'][] = [['H', 'H']];
  for (let i = 0; i < g; i++) pool = pool.flatMap(([a, b]) => [[a, 'L'], [b, 'L']] as ['H' | 'L', 'H' | 'L'][]);
  const c = { heavy: 0, hybrid: 0, light: 0, molecules: pool.length };
  for (const [a, b] of pool) {
    const h = (a === 'H' ? 1 : 0) + (b === 'H' ? 1 : 0);
    if (h === 2) c.heavy++; else if (h === 1) c.hybrid++; else c.light++;
  }
  return c;
}
