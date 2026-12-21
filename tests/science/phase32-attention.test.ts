/** Phase 32, Stage 7: attention-room (perception/attention, time/mind) and pattern-evidence (perception/belief). */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { getConcept, KNOWLEDGE_SOURCES } from '@/shared/knowledge';
import { SOURCES } from '@/shared/sources/sources';
import { meanNearestNeighbour, randomPattern } from '@/modes/sim/perception/clusteringModel';
import { nextExpected } from '@/modes/sim/perception/transmissionModel';
import {
  ROOM_X, TRACK_T, ballAt, blinkTimes, bounceTimes, busyMovers, compareEstimate, compareGuesses, hickX, hiddenShape, illusionReadout,
  intervalSeconds, makeTrack, missedTimeline, objectsAt, project, reflect1D, rodLengths, scoreNoticed, screenEdge, targetBounces, viewpoint,
  REVEAL_STAGES, type Mark,
} from '@/modes/sim/attention/attentionModel';
import {
  ARMS, COMPARISONS, DECK_SIZE, ceExpected, ceSE, clarkEvansResult, classify, clusteredPattern, hiddenKind, imitationRuns, leftStanding,
  makeDeck, makeDisplays, makePattern, meanSeparation, presence, runDisplays, tally,
} from '@/modes/sim/attention/patternModel';
import { SPECS } from '@/modes/sim/attention/specs';

const DIR = 'src/modes/sim/attention/';
const SOURCE_IDS = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);
const FORBIDDEN = ['localStorage', 'sessionStorage', 'indexedDB', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket'];

describe('attention-room: track and replay', () => {
  it('reflect1D: stays in range, counts reflections, is symmetric in time', () => {
    expect(reflect1D(0, 1, 2, 0)).toEqual({ pos: 0, bounces: 0 });
    expect(reflect1D(0, 1, 2, 2).pos).toBeCloseTo(2);
    expect(reflect1D(0, 1, 2, 3)).toEqual({ pos: 1, bounces: 1 });
    expect(reflect1D(0, 1, 2, 7)).toEqual({ pos: -1, bounces: 2 });
    expect(reflect1D(0, -1, 2, 3)).toEqual({ pos: -1, bounces: 1 });
    for (let t = 0; t < 40; t += 0.37) expect(Math.abs(reflect1D(0.3, 1.7, 2, t).pos)).toBeLessThanOrEqual(2 + 1e-9);
  });

  it('bounce times agree with the reflection count, and positions sit on a wall at each bounce', () => {
    for (const seed of [1, 2, 3, 99]) {
      const s = makeTrack(seed, 4, 3);
      for (const b of s.balls) {
        const times = bounceTimes(b);
        expect(times.length).toBe(ballAt(b, TRACK_T).bounces);
        for (const t of times) {
          const p = ballAt(b, t);
          expect(Math.abs(Math.abs(p.x) - ROOM_X) < 1e-6 || Math.abs(Math.abs(p.z) - 2.4) < 1e-6).toBe(true);
        }
      }
      expect(targetBounces(s)).toBeGreaterThan(0);
    }
  });

  it('seeded runs are repeatable; counts are clamped; changes are on distinct objects at increasing times', () => {
    expect(makeTrack(7, 4, 3)).toEqual(makeTrack(7, 4, 3));
    expect(makeTrack(7, 4, 3)).not.toEqual(makeTrack(8, 4, 3));
    expect(makeTrack(1, 99, 99).balls.length).toBe(9);
    expect(makeTrack(1, 99, 99).changes.length).toBe(4);
    expect(makeTrack(1, 0, 0).changes.length).toBe(1);
    for (const seed of [1, 5, 11]) {
      const s = makeTrack(seed, 4, 4);
      expect(new Set(s.changes.map((c) => c.objectId)).size).toBe(4);
      for (let i = 1; i < s.changes.length; i++) expect(s.changes[i].t).toBeGreaterThan(s.changes[i - 1].t);
      for (const c of s.changes) { expect(c.t).toBeGreaterThanOrEqual(3); expect(c.t).toBeLessThanOrEqual(13); expect(c.to).not.toEqual(c.from); }
      expect(s.balls.filter((b) => b.target).length).toBe(1);
    }
  });

  it('objects change exactly at their change time', () => {
    const s = makeTrack(3, 4, 3);
    for (const c of s.changes) {
      const before = objectsAt(s, c.t - 0.01)[c.objectId], after = objectsAt(s, c.t)[c.objectId];
      expect({ shape: before.shape, colour: before.colour, pos: before.pos }).toEqual(c.from);
      expect({ shape: after.shape, colour: after.colour, pos: after.pos }).toEqual(c.to);
    }
    expect(objectsAt(s, 0)).toEqual(s.objects);
  });

  it('scoring and the missed timeline', () => {
    const s = makeTrack(3, 4, 2);
    const [a, b] = s.changes.map((c) => c.objectId);
    const other = s.objects.find((o) => o.id !== a && o.id !== b)!.id;
    const marks: Record<number, Mark> = { [a]: 'changed', [b]: 'same', [other]: 'changed' };
    expect(scoreNoticed(s, marks)).toEqual({ hits: 1, misses: 1, falseAlarms: 1, unmarked: 3 });
    const tl = missedTimeline(s, marks);
    const ch = tl.filter((e) => e.kind === 'change');
    expect(ch.map((e) => e.missed)).toEqual(s.changes.map((c) => c.objectId !== a));
    expect(tl.filter((e) => e.kind === 'bounce').length).toBe(targetBounces(s));
    for (let i = 1; i < tl.length; i++) expect(tl[i].t).toBeGreaterThanOrEqual(tl[i - 1].t);
    expect(missedTimeline(s, {}).filter((e) => e.kind === 'change').every((e) => e.missed)).toBe(true);
  });
});

describe('attention-room: illusion (pinhole camera)', () => {
  it('projects the look-at point to the image centre and gives focal·L/d for a rod across the line of sight', () => {
    const cam = { pos: [0, 0, 0] as [number, number, number], target: [0, 0, -10] as [number, number, number] };
    expect(project([0, 0, -10], cam)![0]).toBeCloseTo(0); expect(project([0, 0, -10], cam)![1]).toBeCloseTo(0);
    expect(project([0, 0, 5], cam)).toBeNull();
    const focal = 300 / Math.tan((25 * Math.PI) / 180);
    expect(project([1, 0, -5], cam)![0]).toBeCloseTo(focal / 5);
  });
  it('equal-on-screen rods have equal images from the corridor and different true lengths; equal rods differ on the image', () => {
    const a = illusionReadout('equalScreen', 0);
    expect(a.screenRatio).toBeCloseTo(1, 6);
    expect(a.trueRatio).toBeGreaterThan(2);
    expect(illusionReadout('equalScreen', 1).screenRatio).not.toBeCloseTo(1, 1);
    const b = illusionReadout('equal3d', 0);
    expect(b.trueRatio).toBe(1);
    expect(b.screenRatio).toBeLessThan(0.5);
    expect(rodLengths('equal3d').far).toBe(rodLengths('equal3d').near);
    // the viewpoint changes the images, never the true lengths
    expect(illusionReadout('equal3d', 0.5).trueNear).toBe(b.trueNear);
    expect(viewpoint(-1)).toEqual(viewpoint(0));
  });
});

describe('attention-room: reveal, hick, interval, cue', () => {
  it('reveal stages and guess comparison', () => {
    expect(screenEdge(0)).toBeCloseTo(-0.7); expect(screenEdge(REVEAL_STAGES.length - 1)).toBe(1);
    expect(hiddenShape(5)).toBe(hiddenShape(5));
    const r = compareGuesses('cone', ['cube', 'cone', 'sphere', 'cone', 'cone']);
    expect(r.rows.map((x) => x.match)).toEqual([false, true, false, true, true]);
    expect(r.firstRight).toBe(3);
    expect(compareGuesses('cone', ['cone']).firstRight).toBe(0);
    expect(compareGuesses('cone', []).firstRight).toBeNull();
  });
  it('hick axis is log2(N + 1)', () => {
    expect(hickX(1)).toBe(1); expect(hickX(3)).toBe(2); expect(hickX(8)).toBeCloseTo(Math.log2(9));
  });
  it('intervals are seeded, 2 to 8 s in 0.1 s steps; blinks and movers are deterministic and in range', () => {
    for (let k = 0; k < 50; k++) {
      const s = intervalSeconds(42, k);
      expect(s).toBeGreaterThanOrEqual(2); expect(s).toBeLessThanOrEqual(8);
      expect(Math.round(s * 10)).toBeCloseTo(s * 10, 6);
    }
    expect(intervalSeconds(42, 3)).toBe(intervalSeconds(42, 3));
    const b = blinkTimes(9, 6);
    expect(b).toEqual(blinkTimes(9, 6));
    expect(b.length).toBeGreaterThan(2);
    expect(b.every((t) => t > 0 && t < 6)).toBe(true);
    expect(busyMovers(9, 1.5)).toEqual(busyMovers(9, 1.5));
    expect(busyMovers(9, 3).every((m) => Math.abs(m.x) <= ROOM_X + 1e-9)).toBe(true);
    expect(compareEstimate(4, 5)).toEqual({ shown: 4, held: 5, error: 1, ratio: 1.25 });
  });
});

describe('pattern-evidence models', () => {
  it('deck: seeded, 24 cards, both kinds of circle present; tallies add up', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const d = makeDeck(seed);
      expect(d.length).toBe(DECK_SIZE);
      const t = tally(d);
      expect(t.supports + t.contradicts + t.irrelevant).toBe(DECK_SIZE);
      expect(t.supports).toBeGreaterThanOrEqual(2); expect(t.contradicts).toBeGreaterThanOrEqual(2);
    }
    expect(makeDeck(9)).toEqual(makeDeck(9));
    expect(classify({ id: 0, front: 'square', back: 'star' })).toBe('irrelevant');
    expect(classify({ id: 0, front: 'circle', back: 'blank' })).toBe('contradicts');
    const d = makeDeck(1), sup = d.filter((c) => classify(c) === 'supports').slice(0, 2).map((c) => c.id);
    expect(tally(d, sup)).toEqual({ supports: 2, contradicts: 0, irrelevant: 0, total: 2, shareSupporting: 1 });
    expect(Number.isNaN(tally(d, []).shareSupporting)).toBe(true);
  });

  it('placebo bookkeeping: blinded treatment vs placebo isolates the active ingredient; unblinded it does not', () => {
    expect(leftStanding('tp', true)).toEqual(['active']);
    expect(leftStanding('tp', false)).toEqual(['expectation', 'active']);
    expect(leftStanding('pn', true)).toEqual(['expectation']);
    expect(leftStanding('tn', true)).toEqual(['expectation', 'active']);
    for (const a of ARMS) expect(presence(a, 'course', true)).toBe('yes');
    for (const c of COMPARISONS) for (const b of [true, false]) expect(leftStanding(c, b)).not.toContain('course');
  });

  it('Clark–Evans: textbook constants; random patterns near R = 1 by the Monte Carlo value, clustered far below', () => {
    expect(ceExpected(100)).toBeCloseTo(0.05);
    expect(ceSE(100)).toBeCloseTo(0.26136 / 100);
    const r = clarkEvansResult(randomPattern(100, 3), 100);
    expect(r.mcR).toBeGreaterThan(0.85); expect(r.mcR).toBeLessThan(1.15);
    expect(r.mcExpected).toBeGreaterThan(r.expected); // edges make the random expectation larger in a bounded square
    const c = clarkEvansResult(clusteredPattern(100, 3), 100);
    expect(c.R).toBeLessThan(0.7);
    expect(clusteredPattern(80, 4)).toEqual(clusteredPattern(80, 4));
    expect(clusteredPattern(80, 4).every(([x, y]) => x >= 0 && x < 1 && y >= 0 && y < 1)).toBe(true);
    const kinds = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(hiddenKind));
    expect(kinds.size).toBe(2);
    const p = makePattern(60, 12);
    expect(p.pts.length).toBe(60);
    expect(meanNearestNeighbour(p.pts)).toBeGreaterThan(0);
  });

  it('motion displays: one chase, one pair of walkers; the chaser stays closer on average at zero noise', () => {
    let closer = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const pair = makeDisplays(seed);
      const chase = pair.chaseSide === 'left' ? pair.left : pair.right, walk = pair.chaseSide === 'left' ? pair.right : pair.left;
      expect(chase.map((m) => m.rule)).toEqual(['chase', 'wander']);
      expect(walk.map((m) => m.rule)).toEqual(['wander', 'wander']);
      const runs = runDisplays(pair, seed, 0);
      expect(runDisplays(pair, seed, 0)).toEqual(runs);
      const sc = meanSeparation(pair.chaseSide === 'left' ? runs.left : runs.right), sw = meanSeparation(pair.chaseSide === 'left' ? runs.right : runs.left);
      if (sc < sw) closer++;
    }
    expect(closer).toBeGreaterThanOrEqual(5);
  });

  it('imitation: D = 0 at infinite N keeps p; conformity pulls toward the majority and fixes more groups', () => {
    expect(nextExpected(0.6, 0)).toBe(0.6);
    expect(imitationRuns(0.6, 0, Infinity, 1).finals.every((p) => Math.abs(p - 0.6) < 1e-12)).toBe(true);
    expect(imitationRuns(0.6, 0.5, Infinity, 1).finals[0]).toBeGreaterThan(0.99);
    expect(imitationRuns(0.5, 0.5, 50, 1)).toEqual(imitationRuns(0.5, 0.5, 50, 1));
    const conf = imitationRuns(0.5, 0.8, 50, 3), unb = imitationRuns(0.5, 0, 50, 3);
    expect(conf.fixedA + conf.fixedB).toBeGreaterThan(unb.fixedA + unb.fixedB);
    expect(conf.spread).toBeGreaterThan(unb.spread);
  });
});

describe('specs and views', () => {
  const DO: Record<string, { file: string; values: string[] }> = {
    'attention-room': { file: 'AttentionRoomView.tsx', values: ['track', 'illusion', 'reveal', 'hick', 'interval', 'cue', 'replay'] },
    'pattern-evidence': { file: 'PatternEvidenceView.tsx', values: ['select', 'placebo', 'cluster', 'motion', 'imitate'] },
  };
  it('two specs with loaders, real concepts and existing sources cited by those concepts', () => {
    expect(SPECS.map((s) => s.slug)).toEqual(['attention-room', 'pattern-evidence']);
    for (const s of SPECS) {
      expect(s.load).toBeDefined();
      expect(s.limitations.length).toBeGreaterThan(2);
      const cited = new Set<string>();
      for (const c of s.concepts) { const k = getConcept(c); expect(k, c).toBeDefined(); k!.sources.forEach((x) => cited.add(x)); }
      for (const id of s.sources) { expect(SOURCE_IDS.has(id), id).toBe(true); expect(cited.has(id), id).toBe(true); }
    }
  });
  it('views hold every assigned do value, private regions, test ids, and no storage or network calls', () => {
    const files = ['AttentionRoomView.tsx', 'AttentionRoom3D.tsx', 'PatternEvidenceView.tsx', 'PatternEvidence3D.tsx', 'attentionModel.ts', 'patternModel.ts', 'sceneBits.tsx', 'ConceptQuote.tsx'];
    for (const f of files) { const src = readFileSync(DIR + f, 'utf8'); for (const bad of FORBIDDEN) expect(src.includes(bad), `${f}: ${bad}`).toBe(false); }
    for (const [slug, { file, values }] of Object.entries(DO)) {
      const src = readFileSync(DIR + file, 'utf8');
      for (const v of values) expect(src, `${slug} do=${v}`).toContain(`'${v}'`);
      expect(src).toContain(`data-testid="${slug}-scene"`);
      expect(src).toContain('data-private');
      expect(src).toContain("q.str('do'");
      expect(src).toContain("lazy(() => import('./");
      expect(src).toContain('autoplay: false');
      expect(src).toContain('ConceptQuote');
    }
  });
});
