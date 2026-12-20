/**
 * sleep-hypnogram (Phase 31, Gate 31D). CONCEPTUAL. Builds an illustrative night from the qualitative pattern stated by
 * NHLBI and NINDS: NREM–REM cycles of 80–100 minutes, 4–6 per night, the first REM about 90 minutes after sleep onset,
 * N2 taking the largest share, N3 concentrated in the first half of the night and REM periods lengthening towards
 * morning. The minute-by-minute stage lengths inside each cycle are illustrative choices that respect that pattern;
 * they are not measured data and not a typical-person prediction. No stage percentages are shown (not sourced).
 */
export type Stage = 'Wake' | 'REM' | 'N1' | 'N2' | 'N3';
export interface Segment { stage: Stage; start: number; end: number }

/** Illustrative night of `cycles` cycles (4–6), each `cycleMin` minutes (80–100). */
export function buildNight(cycles: number, cycleMin: number): Segment[] {
  const out: Segment[] = [];
  let t = 0;
  const push = (stage: Stage, dur: number) => { out.push({ stage, start: t, end: t + dur }); t += dur; };
  for (let k = 0; k < cycles; k++) {
    const f = cycles > 1 ? k / (cycles - 1) : 0;         // 0 first cycle … 1 last cycle
    const n1 = 5;
    const rem = Math.round(8 + f * 25);                   // REM lengthens across the night (illustrative)
    const n3 = Math.max(0, Math.round((1 - 1.6 * f) * 30)); // N3 mainly early (illustrative), gone in the second half
    const n2 = Math.max(10, cycleMin - n1 - rem - n3);
    push('N1', n1); push('N2', Math.round(n2 * 0.5)); if (n3) push('N3', n3); push('N2', n2 - Math.round(n2 * 0.5)); push('REM', rem);
    if (k < cycles - 1 && f > 0.5) push('Wake', 2);         // brief awakenings late in the night (illustrative)
  }
  return out;
}

export const minutesIn = (night: Segment[], s: Stage) => night.filter((x) => x.stage === s).reduce((a, x) => a + x.end - x.start, 0);
export const firstREMOnset = (night: Segment[]) => night.find((x) => x.stage === 'REM')?.start ?? null;
