/** Phase 32 · Cosmic: baseline vs one changed condition in the gravity sandbox (compare.ts, compareScenarios.ts). */
import { describe, expect, it } from 'vitest';
import { applyChange, buildScenario, compareRuns, normaliseChange, keplerAtStart, summarise, MASS_FACTORS } from '@/modes/cosmic/sandbox/compare';
import { SCENARIOS, getScenario, scenarioForMapObject, compareHref } from '@/modes/cosmic/sandbox/compareScenarios';
import { solarSystem } from '@/modes/cosmic/universe-map/mapData';

const YEAR = 365.25;

describe('scenario index (map → sandbox link)', () => {
  it('every planet the map can select opens a scenario; the Sun, Pluto and spacecraft do not', () => {
    const planets = solarSystem(2451545).filter((o) => o.kind === 'planet' && o.id !== 'pluto');
    expect(planets.length).toBe(8);
    for (const p of planets) expect(scenarioForMapObject(p.id)?.subject).toBe(p.id);
    expect(scenarioForMapObject('sun')).toBeNull();
    expect(scenarioForMapObject('pluto')).toBeNull();
    expect(scenarioForMapObject('voyager-1')).toBeNull();
    expect(compareHref('earth')).toBe('#/cosmic/sandbox?do=compare&scenario=earth');
  });
  it('an unknown scenario falls back to Earth', () => { expect(getScenario('nope').id).toBe('earth'); });
  it('every scenario builds with its listed bodies', () => {
    for (const sc of SCENARIOS) expect(buildScenario(sc).bodies.map((b) => b.id).sort()).toEqual([...sc.bodies].sort());
  });
});

describe('one change only', () => {
  const sc = getScenario('earth');
  it('normalises: speed acts on the subject and is clamped; mass factors are from the list; remove never removes the subject', () => {
    expect(normaliseChange(sc, { kind: 'speed', on: 'sun', k: 9 })).toEqual({ kind: 'speed', on: 'earth', k: 2 });
    expect(normaliseChange(sc, { kind: 'speed', k: 0 }).k).toBe(0.05);
    expect(normaliseChange(sc, { kind: 'mass', on: 'jupiter', k: 7 }).k).toBe(10);
    expect(MASS_FACTORS).toContain(normaliseChange(sc, { kind: 'mass', k: 1000 }).k);
    expect(normaliseChange(sc, { kind: 'remove', on: 'earth' }).on).not.toBe('earth');
  });
  it('the changed copy differs from the baseline only in the chosen condition', () => {
    const s0 = buildScenario(sc);
    const m = applyChange(s0, sc, { kind: 'mass', on: 'jupiter', k: 10 });
    expect(m.bodies.find((b) => b.id === 'jupiter')!.mass / s0.bodies.find((b) => b.id === 'jupiter')!.mass).toBeCloseTo(10, 12);
    expect(m.bodies.find((b) => b.id === 'earth')!.x).toEqual(s0.bodies.find((b) => b.id === 'earth')!.x);
    const v = applyChange(s0, sc, { kind: 'speed', on: 'earth', k: 1.2 });
    const rel = (s: typeof s0) => { const e = s.bodies.find((b) => b.id === 'earth')!, c = s.bodies.find((b) => b.id === 'sun')!; return Math.hypot(...e.v.map((x, k) => x - c.v[k])); };
    expect(rel(v) / rel(s0)).toBeCloseTo(1.2, 12);
    expect(s0.bodies.find((b) => b.id === 'earth')!.v).not.toEqual(v.bodies.find((b) => b.id === 'earth')!.v); // baseline untouched
    const r = applyChange(s0, sc, { kind: 'remove', on: 'jupiter', k: 1 });
    expect(r.bodies.map((b) => b.id)).toEqual(['sun', 'earth']);
  });
});

describe('n-body comparison (the brief: change one condition, compare trajectories with the baseline)', () => {
  it('baseline Earth: measured period ≈ 1 yr and agrees with the two-body estimate; distance 0.98–1.02 au', () => {
    const c = compareRuns('earth', { kind: 'mass', on: 'earth', k: 2 });
    expect(c.base.periodDays! / YEAR).toBeGreaterThan(0.99); expect(c.base.periodDays! / YEAR).toBeLessThan(1.01);
    expect(Math.abs(c.base.periodDays! / c.base.keplerDays! - 1)).toBeLessThan(0.005);
    expect(c.base.minAu).toBeGreaterThan(0.98); expect(c.base.maxAu).toBeLessThan(1.02);
    expect(c.base.outcome).toBe('bound');
    expect(Math.abs(c.base.relEnergyError)).toBeLessThan(1e-7);
  });
  it('doubling Earth’s mass barely changes its orbit (period ∝ 1/√(M + m))', () => {
    const c = compareRuns('earth', { kind: 'mass', on: 'earth', k: 2 });
    expect(Math.abs(c.changed.periodDays! / c.base.periodDays! - 1)).toBeLessThan(1e-4);
  });
  it('speed × 1.2: the orbit gets longer and wider, and matches Kepler’s third law from vis-viva', () => {
    const c = compareRuns('earth', { kind: 'speed', k: 1.2 });
    expect(c.changed.outcome).toBe('bound');
    expect(c.changed.periodDays!).toBeGreaterThan(1.5 * c.base.periodDays!);
    expect(c.changed.maxAu).toBeGreaterThan(1.8);
    // vis-viva for a near-circular start at r ≈ 1: a = r / (2 − k²); P ∝ a^1.5
    const r = c.changed.dist[0]!, aRatio = 1 / (2 - 1.44);
    expect(c.changed.keplerDays! / c.base.keplerDays!).toBeGreaterThan(0.9 * aRatio ** 1.5 * Math.sqrt(r));
    expect(Math.abs(c.changed.periodDays! / c.changed.keplerDays! - 1)).toBeLessThan(0.03);
  });
  it('speed × 1.5 (> √2): Earth escapes; × 0.3: a long thin orbit dipping to ≈ 0.05 au; × 0.05: Earth falls into the Sun', () => {
    expect(compareRuns('earth', { kind: 'speed', k: 1.5 }).changed.outcome).toBe('unbound');
    const dip = compareRuns('earth', { kind: 'speed', k: 0.3 });
    expect(dip.changed.outcome).toBe('bound');
    expect(dip.changed.minAu).toBeGreaterThan(0.03); expect(dip.changed.minAu).toBeLessThan(0.07);
    const fall = compareRuns('earth', { kind: 'speed', k: 0.05 });
    expect(fall.changed.outcome).toBe('collision');
    expect(fall.changed.collision!.withName).toBe('Sun');
  });
  it('removing the Sun: Earth leaves along a nearly straight line; removing Jupiter changes Earth’s year by < 0.1 %', () => {
    const noSun = compareRuns('earth', { kind: 'remove', on: 'sun' });
    expect(noSun.changed.outcome).toBe('unbound');
    expect(noSun.changed.periodDays).toBeNull();
    expect(noSun.changed.maxAu).toBeGreaterThan(5);
    const noJ = compareRuns('earth', { kind: 'remove', on: 'jupiter' });
    expect(Math.abs(noJ.changed.periodDays! / noJ.base.periodDays! - 1)).toBeLessThan(1e-3);
  });
  it('both runs share one time grid and the result is deterministic (same address → same numbers)', () => {
    const a = compareRuns('mars', { kind: 'speed', k: 1.1 }), b = compareRuns('mars', { kind: 'speed', k: 1.1 });
    expect(a.base.tDays).toEqual(a.changed.tDays);
    expect(a.changed.maxAu).toBe(b.changed.maxAu);
    expect(summarise(a)).toMatch(/period goes from/);
  });
  it('binary (hypothetical): the planet stays bound around the pair; removing star B changes its orbit', () => {
    const c = compareRuns('binary', { kind: 'remove', on: 'b' });
    expect(c.base.outcome).toBe('bound');
    expect(c.base.minAu).toBeGreaterThan(2.7);
    expect(c.changed.maxAu).not.toBeCloseTo(c.base.maxAu, 2);
    expect(keplerAtStart(buildScenario(c.sc), c.sc)!.e).toBeLessThan(0.05);
  });
});

describe('cost', () => {
  it('every scenario and kind of change computes quickly enough to follow a control (< 1.5 s each here)', () => {
    for (const sc of SCENARIOS) for (const ch of [{ kind: 'speed' as const, k: 0.05 }, { kind: 'speed' as const, k: 1.3 }, { kind: 'mass' as const, k: 1000 }, { kind: 'remove' as const }]) {
      const t0 = performance.now();
      const c = compareRuns(sc.id, ch);
      const ms = performance.now() - t0;
      expect(ms, `${sc.id} ${ch.kind}`).toBeLessThan(1500);
      expect(c.base.tDays.length).toBeGreaterThan(100);
    }
  });
});
