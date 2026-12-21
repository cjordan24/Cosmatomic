/** Phase 32, Stage 6 (Traditions: mind, society, science): models behind the new experiences. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { seedFromString } from '@/core/simulation/random';
import { CONWAY, HIGHLIFE, PATTERNS, getCell, liveCount, liveIn, makeGrid, place, runHistory, step, wallColumn } from '@/core/simulation/life';
import { getPreset, seedOf } from '@/modes/sim/life/presets';
import { TIMELINE } from '@/modes/environments/traditions/timelineData';
import { TIMELINE_LINKS } from '@/modes/environments/traditions/timelineLinks';
import { filterRecords, inPeriod, periodGaps, periodText, traceLinks } from '@/modes/environments/traditions/archiveModel';
import { ARENA, MAX_MOVERS, MIN_MOVERS, RULE_READING, chaseCloseness, makeMovers, ruleText, scoreReadings, simulate } from '@/modes/sim/traditions/agencyModel';
import { CUP_X, T, cueOverlap, lowestHidingWall, segmentHitsBox, stageAt, tripVisibility } from '@/modes/sim/traditions/misdirectionModel';
import { getSimulation } from '@/modes/sim/registry';

describe('Life: walls, windows and a hidden rule', () => {
  it('a wall of always-dead cells is never crossed, and its cells never come alive', () => {
    const W = 32, H = 20, wall = wallColumn(W, H, 16);
    const p = getPreset('traditions-society');
    const hist = runHistory(p.start(W, H, seedOf(p)), 200, CONWAY, 'dead', wall);
    for (const g of hist) {
      expect(liveIn(g, { x0: 17, y0: 0, x1: W - 1, y1: H - 1 })).toBe(0);
      for (let y = 0; y < H; y++) expect(getCell(g, 16, y)).toBe(0);
    }
  });

  it('the bridge experiment: with its own seed, activity crosses the open gap and never the closed wall', () => {
    const p = getPreset('traditions-society');
    const [wa, wb] = [p.compare!.blocked![0]!(p.w, p.h), p.compare!.blocked![1]!(p.w, p.h)];
    const g0 = p.start(p.w, p.h, seedOf(p));
    const right = { x0: 17, y0: 0, x1: p.w - 1, y1: p.h - 1 };
    const open = runHistory(g0, 60, p.rule, p.boundary, wa), shut = runHistory(g0, 60, p.rule, p.boundary, wb);
    const first = open.findIndex((g) => liveIn(g, right) > 0);
    expect(first).toBeGreaterThan(0);
    expect(first).toBe(12); // the preset text: one cell crosses at generation 12 and dies
    expect(liveIn(open[13], right)).toBe(0);
    for (let g = 24; g <= 60; g++) expect(liveIn(open[g], right), `generation ${g}`).toBeGreaterThan(0); // "from about generation 24 activity takes hold"
    expect(shut.every((g) => liveIn(g, right) === 0)).toBe(true);
    // the gap is the only difference between the two walls
    let diff = 0; for (let i = 0; i < wa.length; i++) if (wa[i] !== wb[i]) diff++;
    expect(diff).toBe(8);
  });

  it('two observers: the windows do not overlap, and the counts inside them add up to no more than the whole run', () => {
    const p = getPreset('traditions-mind');
    const [w1, w2] = p.compare!.windows!;
    expect(w1.x1 < w2.x0 || w2.x1 < w1.x0).toBe(true);
    const hist = runHistory(p.start(p.w, p.h, seedOf(p)), 40, p.rule, p.boundary);
    let differ = 0;
    for (const g of hist) {
      expect(liveIn(g, w1) + liveIn(g, w2)).toBeLessThanOrEqual(liveCount(g));
      if (liveIn(g, w1) !== liveIn(g, w2)) differ++;
    }
    expect(differ).toBeGreaterThan(20); // the two reports usually disagree
  });

  it('the hidden rule is a labelled variant that differs from Conway exactly on births with six neighbours', () => {
    expect(HIGHLIFE.birth).toEqual([3, 6]);
    expect(HIGHLIFE.survive).toEqual(CONWAY.survive);
    // a dead cell with exactly six live neighbours
    const ring = place(makeGrid(5, 5), [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 3]], 0, 0);
    expect(getCell(step(ring, HIGHLIFE), 2, 2)).toBe(1);
    expect(getCell(step(ring, CONWAY), 2, 2)).toBe(0);
    // the preset's own start has at least one cell inside the square where the two rules disagree
    const p = getPreset('traditions-science');
    expect(p.presentation).toBe('predict');
    const g = p.start(p.w, p.h, seedOf(p)), m = p.mask!;
    const a = step(g, HIGHLIFE), b = step(g, CONWAY);
    let d = 0; for (let y = m.y0; y <= m.y1; y++) for (let x = m.x0; x <= m.x1; x++) if (getCell(a, x, y) !== getCell(b, x, y)) d++;
    expect(d).toBeGreaterThan(0);
  });

  it('a glider is unchanged by a wall far away (the wall acts only where it is)', () => {
    const g = place(makeGrid(20, 20), PATTERNS.glider, 1, 1);
    const free = runHistory(g, 8), walled = runHistory(g, 8, CONWAY, 'dead', wallColumn(20, 20, 18));
    expect(walled.map((x) => [...x.cells].join(''))).toEqual(free.map((x) => [...x.cells].join('')));
  });
});

describe('Archive: tracing documented links, and periods with gaps', () => {
  it('the Ghost Dance trace follows only cited links and reaches the whole chain, in date order', () => {
    const t = traceLinks('first-ghost-dance-tavibo', TIMELINE, TIMELINE_LINKS);
    expect(t.ids).toEqual(['first-ghost-dance-tavibo', 'wovoka-ghost-dance', 'wounded-knee-massacre', 'ghost-dance-revival-1970s']);
    expect(t.links.map((l) => l.id).sort()).toEqual(TIMELINE_LINKS.filter((l) => t.ids.includes(l.from)).map((l) => l.id).sort());
    expect(t.hops.get('wovoka-ghost-dance')).toBe(1);
    expect(t.hops.get('wounded-knee-massacre')).toBe(2);
    // the same set from any member: a trace does not depend on where it starts
    for (const id of t.ids) expect(traceLinks(id, TIMELINE, TIMELINE_LINKS).ids).toEqual(t.ids);
  });

  it('a record with no documented link traces to itself only; shared themes are never followed', () => {
    const lonely = TIMELINE.find((r) => !TIMELINE_LINKS.some((l) => l.from === r.id || l.to === r.id))!;
    const t = traceLinks(lonely.id, TIMELINE, TIMELINE_LINKS);
    expect(t.ids).toEqual([lonely.id]);
    expect(t.links).toEqual([]);
    expect(traceLinks('no-such-record', TIMELINE, TIMELINE_LINKS).ids).toEqual([]);
    // every pair in any trace is joined by a chain of cited links, each with a source
    for (const r of TIMELINE) for (const l of traceLinks(r.id, TIMELINE, TIMELINE_LINKS).links) expect(l.sources.length).toBeGreaterThan(0);
  });

  it('the trial records 1450 to 1800: the gaps are the years no entry covers, and nothing is estimated for them', () => {
    const rows = filterRecords(TIMELINE, { theme: 'persecution', type: 'all', region: 'all' }).filter((r) => inPeriod(r, { from: 1450, to: 1800 }));
    expect(rows.map((r) => r.id)).toEqual(['malleus-maleficarum', 'hungary-witch-trials', 'scotland-witch-trials', 'salem-witch-trials']);
    expect(periodGaps(rows, { from: 1450, to: 1800 })).toEqual([{ from: 1450, to: 1485 }, { from: 1488, to: 1519 }, { from: 1778, to: 1800 }]);
    expect(periodGaps(rows, { from: 1800, to: 1450 })).toEqual(periodGaps(rows, { from: 1450, to: 1800 }));
    expect(periodGaps([], { from: 1500, to: 1500 })).toEqual([{ from: 1500, to: 1500 }]);
    expect(periodText({ from: 1488, to: 1519 })).toBe('1488 CE to 1519 CE');
  });

  it('the calendar has no year 0: a record from 1 BCE to 1 CE leaves no gap between them', () => {
    const r = { ...TIMELINE[0], start: -1, end: 1 };
    expect(periodGaps([r], { from: -5, to: 5 })).toEqual([{ from: -5, to: -2 }, { from: 2, to: 5 }]);
    expect(inPeriod(r, { from: 1, to: 1 })).toBe(true);
  });
});

describe('agency-field: motion and the rule behind it', () => {
  it('is deterministic, always deals at least one chase and one avoid, and keeps movers on the floor', () => {
    for (const s of ['agency', 'a1', 'a2', 'a3']) for (let n = MIN_MOVERS; n <= MAX_MOVERS; n++) {
      const seed = seedFromString(s), m = makeMovers(seed, n);
      expect(m).toHaveLength(n);
      expect(m.some((x) => x.rule === 'chase')).toBe(true);
      expect(m.some((x) => x.rule === 'avoid')).toBe(true);
      for (const x of m) if (x.rule === 'chase') { expect(x.target).not.toBeNull(); expect(x.target).not.toBe(x.id); }
      expect(new Set(m.map((x) => x.look.name)).size).toBe(n);
      const f = simulate(m, seed, 0.4);
      expect(JSON.stringify(simulate(m, seed, 0.4))).toBe(JSON.stringify(f));
      for (const fr of f) for (let i = 0; i < n; i++) { expect(Math.abs(fr.x[i])).toBeLessThanOrEqual(ARENA + 1e-9); expect(Math.abs(fr.z[i])).toBeLessThanOrEqual(ARENA + 1e-9); }
    }
  });

  it('without added noise, a chaser stays closer to its target than to the others', () => {
    for (const s of ['agency', 'a1', 'a2', 'a3', 'a4']) {
      const seed = seedFromString(s), m = makeMovers(seed, 4);
      for (const c of chaseCloseness(m, simulate(m, seed, 0))) expect(c.toTarget).toBeLessThan(c.toOthers);
    }
  });

  it('noise changes the motion but not the rules; scoring compares readings with the rules', () => {
    const seed = seedFromString('agency'), m = makeMovers(seed, 4);
    expect(JSON.stringify(simulate(m, seed, 0))).not.toBe(JSON.stringify(simulate(m, seed, 1)));
    const right = Object.fromEntries(m.map((x) => [x.id, RULE_READING[x.rule]]));
    expect(scoreReadings(m, right).matched).toBe(4);
    const none = scoreReadings(m, {});
    expect(none.read).toBe(0); expect(none.rows.every((r) => r.match === null)).toBe(true);
    const allNone = scoreReadings(m, Object.fromEntries(m.map((x) => [x.id, 'none' as const])));
    expect(allNone.matched).toBe(m.filter((x) => RULE_READING[x.rule] === 'none').length);
    for (const x of m) expect(ruleText(x, m).length).toBeGreaterThan(20);
  });
});

describe('misdirection-stage: line of sight from the audience seat', () => {
  it('the slab test finds a segment through a box and misses one beside it', () => {
    expect(segmentHitsBox([0, 0.5, 5], [0, 0.1, -1], [-1, 0, 0.5], [1, 1, 0.6])).toBe(true);
    expect(segmentHitsBox([3, 0.5, 5], [3, 0.1, -1], [-1, 0, 0.5], [1, 1, 0.6])).toBe(false);
  });

  it('the token is in view at the start and at the end, and ends under the right cup', () => {
    expect(stageAt(0, 0.5, true).hidden).toBe(false);
    const end = stageAt(8.5, 0.5, true);
    expect(end.hidden).toBe(false);
    expect(end.token[0]).toBeCloseTo(CUP_X, 6);
    expect(stageAt(0, 0.5, true).token[0]).toBeCloseTo(-CUP_X, 6);
  });

  it('the default wall hides the whole move; with no wall part of it is in view; the lowest hiding wall is found', () => {
    expect(tripVisibility(0.5).hiddenShare).toBe(1);
    const open = tripVisibility(0);
    expect(open.hiddenShare).toBeLessThan(1);
    expect(open.seenSeconds).toBeGreaterThan(0.5);
    const h = lowestHidingWall()!;
    expect(h).toBeGreaterThan(0);
    expect(tripVisibility(h).hiddenShare).toBe(1);
    expect(tripVisibility(h - 0.02).hiddenShare).toBeLessThan(1);
  });

  it('the cue overlaps the move only when it is on', () => {
    expect(cueOverlap(false)).toBe(0);
    expect(cueOverlap(true)).toBeCloseTo(Math.min(T.cueEnd, T.moveEnd) - Math.max(T.cueStart, T.moveStart), 9);
    expect(stageAt((T.moveStart + T.moveEnd) / 2, 0.5, false).cue).toBe(0);
    expect(stageAt((T.moveStart + T.moveEnd) / 2, 0.5, true).cue).toBeGreaterThan(0.9);
  });
});

describe('Stage 6 pages: registration and privacy', () => {
  it('both sims are registered, cite nothing and make no claim', () => {
    for (const slug of ['agency-field', 'misdirection-stage']) {
      const s = getSimulation(slug);
      expect(s, slug).toBeDefined();
      expect(s!.sources).toEqual([]);
    }
  });

  it('readings and guesses never reach the address: one write each, with view state only, and a private region', () => {
    const agency = readFileSync('src/modes/sim/traditions/AgencyFieldView.tsx', 'utf8');
    const mis = readFileSync('src/modes/sim/traditions/MisdirectionView.tsx', 'utf8');
    for (const [code, keys] of [[agency, ['do', 'seed', 'n', 'noise']], [mis, ['do', 'cam', 'wall', 'cue']]] as const) {
      const writes = [...code.matchAll(/q\.write\(\{([^}]*)\}/g)];
      expect(writes).toHaveLength(1);
      expect(writes[0][1].split(',').map((p) => p.split(':')[0].trim())).toEqual([...keys]);
      expect(code).toMatch(/data-private/);
      expect(code).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|console\./);
    }
  });
});
