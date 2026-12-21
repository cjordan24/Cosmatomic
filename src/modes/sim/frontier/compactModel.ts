/**
 * compact-dimension model (Phase 32, Stage 7, dimensions/extra). Pure; no React.
 *
 * An analogy for compactification: a tube of circumference C = 1 unit and length L = 10⁶ units (both illustrative).
 * Zooming shows a window of length L / 10^z; the tube's apparent diameter in that window decides whether it reads as
 * a line or a tube. A point walking at heading θ wraps around the circle s·sin θ / C times.
 *
 * Coordinate counts for each theory diagram and the list of searches are read from concept-page text at runtime
 * (registryText.ts); nothing here states a count or a result of its own.
 */
import { countIn, findStatement, wordNumber, type ConceptText } from './registryText';

export const CIRCUMFERENCE = 1;
export const LENGTH = 1e6;
export const MAX_ZOOM = 6;

/** window length shown at zoom z (log₁₀ magnification) */
export const windowLength = (z: number): number => LENGTH / 10 ** z;
/** the tube's apparent diameter as a fraction of the window length */
export const apparentDiameter = (z: number, C = CIRCUMFERENCE): number => (C / Math.PI) / windowLength(z);
export type Look = 'a line' | 'a thin thread' | 'a tube';
export function looksLike(z: number, C = CIRCUMFERENCE): Look {
  const d = apparentDiameter(z, C);
  return d < 0.005 ? 'a line' : d < 0.05 ? 'a thin thread' : 'a tube';
}

/** a walk of length s at heading θ (degrees from the tube's length) */
export function walk(s: number, headingDeg: number, C = CIRCUMFERENCE): { along: number; around: number; wraps: number; angle: number } {
  const th = (headingDeg * Math.PI) / 180;
  const along = s * Math.cos(th), around = s * Math.sin(th);
  const wraps = around / C;
  const frac = ((around % C) + C) % C;
  return { along, around, wraps, angle: (2 * Math.PI * frac) / C };
}

// ------------------------------------------------------------------ theory diagrams (counts from the pages)
export type TheoryId = 'everyday' | 'kaluza-klein' | 'superstring' | 'm-theory';
export interface TheoryCount {
  id: TheoryId;
  label: string;
  concept: string;
  /** the sentence the count is read from */
  sentence: string | undefined;
  total: number | undefined;
  /** large space, time and compact coordinates; undefined where the page does not split the total */
  space: number | undefined;
  time: number | undefined;
  compact: number | undefined;
}
export const THEORIES: { id: TheoryId; label: string; concept: string }[] = [
  { id: 'everyday', label: 'Everyday space and time', concept: 'kaluza-klein-and-extra-dimensions' },
  { id: 'kaluza-klein', label: 'Kaluza–Klein', concept: 'kaluza-klein-and-extra-dimensions' },
  { id: 'superstring', label: 'Superstring theory', concept: 'string-theory-and-m-theory' },
  { id: 'm-theory', label: 'M-theory', concept: 'string-theory-and-m-theory' },
];
export const THEORY_IDS = THEORIES.map((t) => t.id);

const N = '(\\w+)';
const EVERYDAY = new RegExp(`gives us ${N} dimensions of space and ${N} of time`);
const KK = new RegExp(`into one ${N}-dimensional space-time`);
const STRING = new RegExp(`needs ${N} space dimensions plus ${N} of time, ${N} in all`);
const OBSERVED = new RegExp(`beyond the ${N} we observe`);
const M = new RegExp(`connected to ${N}-dimensional supergravity`);

/** read each diagram's coordinate count from the concept pages (kk = Kaluza–Klein page, st = string theory page) */
export function theoryCount(id: TheoryId, kk: ConceptText | undefined, st: ConceptText | undefined): TheoryCount {
  const base = THEORIES.find((t) => t.id === id)!;
  const every = findStatement(kk, EVERYDAY);
  const em = every ? EVERYDAY.exec(every) : null;
  const space3 = em ? wordNumber(em[1]) : undefined, time1 = em ? wordNumber(em[2]) : undefined;
  switch (id) {
    case 'everyday':
      return { ...base, sentence: every, space: space3, time: time1, compact: 0, total: space3 !== undefined && time1 !== undefined ? space3 + time1 : undefined };
    case 'kaluza-klein': {
      const s = findStatement(kk, KK), total = countIn(s, KK);
      const big = space3 !== undefined && time1 !== undefined ? space3 + time1 : undefined;
      return { ...base, sentence: s, total, space: space3, time: time1, compact: total !== undefined && big !== undefined ? total - big : undefined };
    }
    case 'superstring': {
      const s = findStatement(st, STRING);
      const m = s ? STRING.exec(s) : null;
      const sp = m ? wordNumber(m[1]) : undefined, ti = m ? wordNumber(m[2]) : undefined, total = m ? wordNumber(m[3]) : undefined;
      const seen = countIn(findStatement(st, OBSERVED), OBSERVED);
      return { ...base, sentence: s, total, space: seen, time: ti, compact: sp !== undefined && seen !== undefined ? sp - seen : undefined };
    }
    case 'm-theory': {
      const s = findStatement(st, M);
      return { ...base, sentence: s, total: countIn(s, M), space: undefined, time: undefined, compact: undefined };
    }
  }
}

// ------------------------------------------------------------------ searches (from the searches page)
export interface Search {
  id: string;
  /** short label: the opening words of the registry statement */
  label: string;
  /** what was constrained: the registry statement and its caveat */
  text: string;
  caveat?: string;
  /** a length scale stated in the text or caveat, in micrometres (sub-millimetre → 1000 µm upper bound) */
  scaleUm: number | null;
  scaleText: string | null;
  /** an energy stated in the text or caveat (TeV), when the search is stated in energy rather than length */
  energyTeV: number | null;
}

export function shortLabel(text: string, words = 7): string {
  const w = text.replace(/[.;,]$/, '').split(/\s+/);
  return w.length <= words ? w.join(' ') : `${w.slice(0, words).join(' ')}…`;
}

/** build the search list from the evidence items of the searches page */
export function searchesFrom(c: ConceptText | undefined): Search[] {
  return (c?.evidence ?? []).map((e, i) => {
    const both = `${e.text} ${e.caveat ?? ''}`;
    const um = /(\d+(?:\.\d+)?)\s*μm/.exec(both);
    const sub = /sub-millimetre/.test(both);
    const tev = /(\d+(?:\.\d+)?)\s*TeV/.exec(both);
    return {
      id: `s${i + 1}`,
      label: shortLabel(e.text),
      text: e.text,
      caveat: e.caveat || undefined,
      scaleUm: um ? Number(um[1]) : sub ? 1000 : null,
      scaleText: um ? `${um[1]} μm` : sub ? 'below a millimetre' : null,
      energyTeV: tev ? Number(tev[1]) : null,
    };
  });
}

/** hypothetical circumference compared with the tested distance (plain arithmetic) */
export const scaleRatio = (circumferenceUm: number, testedUm: number): number => circumferenceUm / testedUm;
