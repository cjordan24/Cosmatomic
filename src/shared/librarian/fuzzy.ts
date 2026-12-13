/**
 * Librarian — fuzzy matching (pure). Damerau–Levenshtein distance in its optimal-string-alignment form
 * (insert, delete, substitute, swap two adjacent letters), bounded so long vocabularies stay cheap.
 */

/** Optimal-string-alignment Damerau–Levenshtein distance. Returns `max + 1` as soon as it must exceed `max`. */
export function damerauLevenshtein(a: string, b: string, max = Infinity): number {
  if (a === b) return 0;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  if (la === 0) return lb;
  if (lb === 0) return la;
  let prev2 = new Array<number>(lb + 1).fill(0);
  let prev = Array.from({ length: lb + 1 }, (_, j) => j);
  let cur = new Array<number>(lb + 1).fill(0);
  for (let i = 1; i <= la; i++) {
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    [prev2, prev, cur] = [prev, cur, prev2];
  }
  return prev[lb];
}

/** Allowed edit distance for a query word: ≤ 1 for words of ≤ 5 letters, ≤ 2 otherwise; words under 4 letters are never fuzzed. */
export function maxEdits(word: string): number {
  if (word.length < 4) return 0;
  return word.length <= 5 ? 1 : 2;
}

export interface FuzzyMatch { word: string; distance: number }

/** Closest vocabulary words within the allowed distance, nearest first (ties: shorter length gap, then alphabetical). */
export function fuzzyCandidates(word: string, vocabulary: Iterable<string>, limit = 3): FuzzyMatch[] {
  const max = maxEdits(word);
  if (max === 0) return [];
  const out: FuzzyMatch[] = [];
  for (const v of vocabulary) {
    if (v === word || Math.abs(v.length - word.length) > max || v.length < 3) continue;
    const d = damerauLevenshtein(word, v, max);
    if (d <= max) out.push({ word: v, distance: d });
  }
  out.sort((x, y) => x.distance - y.distance || Math.abs(x.word.length - word.length) - Math.abs(y.word.length - word.length) || x.word.localeCompare(y.word));
  return out.slice(0, limit);
}
