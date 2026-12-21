/**
 * Phase 32, Stage 7: time/keeping (clock-chain), time/body (day-cycle), time/philosophy (block-universe).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { getConcept, KNOWLEDGE_SOURCES } from '@/shared/knowledge';
import { SOURCES } from '@/shared/sources/sources';
import {
  CS_HZ, DIVIDER_STAGES, QUARTZ_HZ, TAI_MINUS_UTC_2017, calendarGap, countCycles, counterDigits, dialGainPerDay, dividerHz, gpsTerms,
  gregorianToJdn, jdnToGregorian, jdnToJulian, julianToJdn, lengthForTick, pendulumPeriod, readScales, weekday, WEEKDAYS,
} from '@/modes/sim/timekeeping/clockChainModel';
import { DEFAULT_SCHEDULE, STAGES, STD_PARAMS, placeStage, readDay, runSchedule, scheduledAsleep, sleepHours } from '@/modes/sim/timekeeping/dayCycleModel';
import { minutesIn, buildNight } from '@/modes/sim/perception/hypnogramModel';
import { ALL_ON, ASSUMPTIONS, CONE, OBJECTS, T_MAX, existing, exists, loopFor, makeEvents, makeWorldlines } from '@/modes/sim/timekeeping/blockModel';
import { conceptSentence } from '@/modes/sim/timekeeping/conceptText';
import { SPECS } from '@/modes/sim/timekeeping/specs';

describe('clock-chain: counting to a second', () => {
  it('uses the SI caesium frequency stated on the concept page', () => {
    expect(CS_HZ).toBe(9_192_631_770);
    expect(getConcept('atomic-clocks-and-the-si-second')!.summary).toContain('9 192 631 770');
  });
  it('rolls over to one displayed second after exactly 9 192 631 770 cycles', () => {
    expect(countCycles(1)).toEqual({ cycles: CS_HZ, seconds: 1, inSecond: 0, toNext: CS_HZ });
    const half = countCycles(0.5);
    expect(half.seconds).toBe(0); expect(half.cycles).toBe(4_596_315_885);
    expect(countCycles(10).seconds).toBe(10);
    expect(countCycles(1e-9).cycles).toBe(9);
  });
  it('counter digits', () => {
    expect(counterDigits(9_192_631_770)).toEqual([9, 1, 9, 2, 6, 3, 1, 7, 7, 0]);
    expect(counterDigits(42, 4)).toEqual([0, 0, 4, 2]);
  });
});

describe('clock-chain: TAI, UTC and a GPS-style scale', () => {
  it('a positive leap second shows 23:59:60 and takes TAI − UTC from 36 to the stated 37 s', () => {
    expect(TAI_MINUS_UTC_2017).toBe(37);
    expect(getConcept('coordinated-universal-time')!.levels.foundational.body.join(' ')).toContain('37 seconds');
    const a = readScales(-1.5, 'positive'), b = readScales(-0.5, 'positive'), c = readScales(0.5, 'positive');
    expect(a.utc).toBe('23:59:59.5'); expect(a.taiMinusUtc).toBe(36); expect(a.inLeap).toBe(false);
    expect(b.utc).toBe('23:59:60.5'); expect(b.inLeap).toBe(true); expect(b.taiMinusUtc).toBe(36);
    expect(c.utc).toBe('00:00:00.5'); expect(c.taiMinusUtc).toBe(37);
  });
  it('TAI and the GPS-style scale run on without a jump', () => {
    expect(readScales(-0.5, 'positive').tai).toBe('00:00:36.5');
    expect(readScales(0.5, 'positive').tai).toBe('00:00:37.5');
    expect(readScales(0.5, 'positive').gpsMinusUtc).toBe(37 - 19);
    expect(readScales(-0.5, 'negative').tai).toBe('00:00:35.5'); expect(readScales(0.5, 'negative').tai).toBe('00:00:36.5');
  });
  it('a negative (hypothetical) leap second skips 23:59:59', () => {
    const a = readScales(-0.5, 'negative'), b = readScales(0.5, 'negative');
    expect(a.utc).toBe('23:59:58.5'); expect(a.taiMinusUtc).toBe(37);
    expect(b.utc).toBe('00:00:00.5'); expect(b.taiMinusUtc).toBe(36);
    for (let s = -5; s <= 5; s += 0.1) expect(readScales(s, 'negative').utc.startsWith('23:59:59')).toBe(false);
  });
});

describe('clock-chain: satellite clock correction', () => {
  it('both terms: within 0.3 µs/day of the IS-GPS-200 offset 4.4647e-10 × 86 400 s', () => {
    const t = gpsTerms(true, true);
    expect(Math.abs(t.total - 4.4647e-10 * 86_400 * 1e6)).toBeLessThan(0.3);
    expect(t.fraction).toBeCloseTo(-t.total / 86_400e6, 18);
  });
  it('one term alone gives its weak-field part; none gives zero', () => {
    const g = gpsTerms(true, false), m = gpsTerms(false, true), n = gpsTerms(false, false);
    expect(g.total).toBeGreaterThan(45); expect(g.total).toBeLessThan(46);
    expect(m.total).toBeLessThan(-7); expect(m.total).toBeGreaterThan(-7.4);
    expect(n.total).toBe(0);
    expect(Math.abs(g.total + m.total - gpsTerms(true, true).total)).toBeLessThan(0.01);
  });
});

describe('clock-chain: calendars (Fliegel–Van Flandern)', () => {
  it('known anchors', () => {
    expect(gregorianToJdn({ y: 2000, m: 1, d: 1 })).toBe(2_451_545); // JD 2451545.0 = 2000-01-01 12:00
    expect(WEEKDAYS[weekday(2_451_545)]).toBe('Saturday');
    expect(gregorianToJdn({ y: 1582, m: 10, d: 15 })).toBe(2_299_161);
    expect(julianToJdn({ y: 1582, m: 10, d: 5 })).toBe(2_299_161);
    expect(jdnToJulian(2_299_161)).toEqual({ y: 1582, m: 10, d: 5 });
    expect(jdnToJulian(2_299_160)).toEqual({ y: 1582, m: 10, d: 4 });
    expect(WEEKDAYS[weekday(2_299_160)]).toBe('Thursday');
    expect(WEEKDAYS[weekday(2_299_161)]).toBe('Friday');
    expect(jdnToJulian(0)).toEqual({ y: -4712, m: 1, d: 1 });
    expect(WEEKDAYS[weekday(0)]).toBe('Monday');
  });
  it('the calendars are 10 days apart in 1582 and 13 days apart in 2000', () => {
    expect(calendarGap(2_299_161)).toBe(10);
    expect(calendarGap(2_451_545)).toBe(13);
  });
  it('round trips keep the event identity (same JDN)', () => {
    for (let j = 0; j < 3_700_000; j += 7_919) {
      expect(gregorianToJdn(jdnToGregorian(j))).toBe(j);
      expect(julianToJdn(jdnToJulian(j))).toBe(j);
    }
  });
  it('leap-year rule: 1900 is not a Gregorian leap year, 2000 is', () => {
    expect(gregorianToJdn({ y: 1900, m: 3, d: 1 }) - gregorianToJdn({ y: 1900, m: 2, d: 28 })).toBe(1);
    expect(gregorianToJdn({ y: 2000, m: 3, d: 1 }) - gregorianToJdn({ y: 2000, m: 2, d: 28 })).toBe(2);
    expect(julianToJdn({ y: 1900, m: 3, d: 1 }) - julianToJdn({ y: 1900, m: 2, d: 28 })).toBe(2);
  });
});

describe('clock-chain: pendulum and quartz divider', () => {
  it('T = 2π√(L/g); the seconds pendulum is about 0.994 m and keeps time', () => {
    expect(pendulumPeriod(lengthForTick(1))).toBeCloseTo(2, 12);
    expect(lengthForTick(1)).toBeCloseTo(0.9936, 4);
    expect(Math.abs(dialGainPerDay(lengthForTick(1)))).toBeLessThan(1e-9);
    expect(dialGainPerDay(0.25)).toBeGreaterThan(0);
    expect(dialGainPerDay(1.2)).toBeLessThan(0);
    expect(pendulumPeriod(4 * 0.5) / pendulumPeriod(0.5)).toBeCloseTo(2, 12);
  });
  it('2^15 Hz halved 15 times is 1 Hz', () => {
    expect(QUARTZ_HZ).toBe(32_768);
    expect(dividerHz(0)).toBe(32_768); expect(dividerHz(1)).toBe(16_384); expect(dividerHz(DIVIDER_STAGES)).toBe(1);
  });
});

describe('day-cycle: schedule, thresholds and stages', () => {
  it('the scheduled window wraps midnight', () => {
    expect(scheduledAsleep(23.5, DEFAULT_SCHEDULE)).toBe(true);
    expect(scheduledAsleep(3, DEFAULT_SCHEDULE)).toBe(true);
    expect(scheduledAsleep(7, DEFAULT_SCHEDULE)).toBe(false);
    expect(scheduledAsleep(12, DEFAULT_SCHEDULE)).toBe(false);
    expect(sleepHours(DEFAULT_SCHEDULE)).toBe(8);
    expect(scheduledAsleep(5, { bed: 2, wake: 10 })).toBe(true);
    expect(scheduledAsleep(1, { bed: 2, wake: 10 })).toBe(false);
  });
  it('S rises while awake, falls while asleep, stays in (0, 1) and repeats day to day', () => {
    const run = runSchedule(STD_PARAMS, DEFAULT_SCHEDULE, 3);
    for (const p of run) { expect(p.S).toBeGreaterThan(0); expect(p.S).toBeLessThan(1); }
    for (let i = 1; i < run.length; i++) if (run[i - 1].asleep) expect(run[i].S).toBeLessThan(run[i - 1].S); else expect(run[i].S).toBeGreaterThan(run[i - 1].S);
    const perDay = 240;
    expect(run[perDay + 70].S).toBeCloseTo(run[2 * perDay + 70].S, 6);
  });
  it('the body-clock offset moves the thresholds, not S', () => {
    const a = runSchedule(STD_PARAMS, DEFAULT_SCHEDULE, 3), b = runSchedule(STD_PARAMS, { ...DEFAULT_SCHEDULE, shift: 6 }, 3);
    expect(b.map((p) => p.S)).toEqual(a.map((p) => p.S));
    expect(b[100].H).toBeCloseTo(STD_PARAMS.upper + STD_PARAMS.amplitude * Math.sin((2 * Math.PI * (b[100].t - STD_PARAMS.phase - 6)) / 24), 12);
    expect(b[100].H).not.toBeCloseTo(a[100].H, 3);
  });
  it('crossing readings change with the offset and with a longer day', () => {
    const base = readDay(runSchedule(STD_PARAMS, DEFAULT_SCHEDULE, 3), DEFAULT_SCHEDULE, 1);
    const sh = { ...DEFAULT_SCHEDULE, shift: -6 };
    const moved = readDay(runSchedule(STD_PARAMS, sh, 3), sh, 1);
    expect(moved.gapAtBed).not.toBeCloseTo(base.gapAtBed, 3);
    if (base.crossing !== null) expect(base.awakeAtCrossing!).toBeLessThanOrEqual(16 + 1e-9);
    const late = { bed: 3, wake: 7, shift: 0 };
    const lr = readDay(runSchedule(STD_PARAMS, late, 3), late, 1);
    expect(lr.crossing).not.toBeNull();
    expect(lr.crossingT).toBeCloseTo(24 + 7 + lr.awakeAtCrossing!, 6);
  });
  it('stage placement matches the hypnogram model and shares add up to 1', () => {
    let share = 0;
    for (const s of STAGES) {
      const p = placeStage(s, 23, 5, 90);
      expect(p.minutes).toBe(minutesIn(buildNight(5, 90), s));
      expect(p.occurrences.reduce((a, o) => a + o.minutes, 0)).toBe(p.minutes);
      share += p.share;
    }
    expect(share).toBeCloseTo(1, 12);
    const rem = placeStage('REM', 23, 5, 90);
    expect(rem.occurrences[0].startHour).toBeGreaterThan(23);
    expect(rem.occurrences.length).toBe(5);
  });
});

describe('block-universe: views and the illustrative loop', () => {
  it('seeded worldlines are deterministic and inside the block', () => {
    const a = makeWorldlines(7), b = makeWorldlines(7), c = makeWorldlines(8);
    expect(a).toEqual(b); expect(a).not.toEqual(c);
    for (const w of a) for (const [x, y] of w.points) { expect(Math.abs(x)).toBeLessThanOrEqual(4); expect(Math.abs(y)).toBeLessThanOrEqual(4); }
  });
  it('each view counts the right events', () => {
    const ev = makeEvents(makeWorldlines(1));
    const n = OBJECTS.length;
    expect(ev.length).toBe(n * (T_MAX + 1));
    expect(existing('eternalism', ev, 5).length).toBe(ev.length);
    expect(existing('presentism', ev, 5).length).toBe(n);
    expect(existing('growing', ev, 5).length).toBe(6 * n);
    expect(existing('presentism', ev, 5.3).length).toBe(n); expect(existing('presentism', ev, 5.5).length).toBe(2 * n);
    expect(exists('growing', 0, 0)).toBe(true); expect(exists('growing', 1, 0)).toBe(false);
  });
  it('the loop closes only with every assumption on and a tilt past 45°', () => {
    expect(loopFor(60, ALL_ON).closes).toBe(true);
    expect(loopFor(60, ALL_ON).climb).toBe(0);
    expect(loopFor(CONE, ALL_ON).closes).toBe(false);
    expect(loopFor(0, ALL_ON).climb).toBeCloseTo(1, 12);
    for (const a of ASSUMPTIONS) expect(loopFor(60, { ...ALL_ON, [a]: false }).closes, a).toBe(false);
    expect(loopFor(60, { ...ALL_ON, noProtection: false }).blocked).toBe(true);
    expect(loopFor(60, { ...ALL_ON, rotation: false }).tilt).toBe(0);
  });
});

const NEEDLES: [string, string][] = [
  ['atomic-clocks-and-the-si-second', '9 192 631 770 Hz'], ['atomic-clocks-and-the-si-second', 'radioactive decay'],
  ['coordinated-universal-time', 'TAI is currently 37 seconds'], ['coordinated-universal-time', 'negative leap second'],
  ['coordinated-universal-time', 'Bulletin C 72'], ['coordinated-universal-time', 'continuous UTC'],
  ['gps-relativistic-corrections', 'net gain of about 38'], ['gps-relativistic-corrections', 'Only the speed effect'],
  ['calendars-and-chronology', 'divisible by 400'], ['calendars-and-chronology', '23 March to 11 March'],
  ['history-of-mechanical-and-quartz-clocks', 'natural period of swing'], ['history-of-mechanical-and-quartz-clocks', 'piezoelectric'],
  ['circadian-rhythms', 'jet lag'], ['circadian-rhythms', 'master clock'],
  ['sleep-stages', 'slow-wave'], ['sleep-stages', 'REM periods getting longer'], ['sleep-stages', 'more of the night'], ['sleep-stages', 'Stage 1'], ['sleep-stages', 'every 80 to 100'],
  ['presentism-eternalism-block-universe', 'Presentism is the view'], ['presentism-eternalism-block-universe', 'Growing-block theorists accept'],
  ['presentism-eternalism-block-universe', 'Eternalists hold'], ['presentism-eternalism-block-universe', 'what makes statements about the past true'],
  ['closed-timelike-curves', 'geometry of spacetime depends'], ['closed-timelike-curves', 'tilting of light cones'],
  ['closed-timelike-curves', 'artifact of an idealized model'], ['closed-timelike-curves', 'chronology protection'],
  ['closed-timelike-curves', 'unlike anything astronomers have observed'], ['closed-timelike-curves', 'grandfather paradox'],
];

describe('Stage 7 timekeeping pages: registry text, specs and privacy', () => {
  it('every quoted fragment is found on its concept page', () => {
    for (const [slug, f] of NEEDLES) expect(conceptSentence(slug, f), `${slug}: ${f}`).not.toBeNull();
  });
  it('each spec is well formed, with real concepts and sources', () => {
    const ids = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);
    expect(SPECS.map((s) => s.slug)).toEqual(['clock-chain', 'day-cycle', 'block-universe']);
    for (const s of SPECS) {
      expect(s.load).toBeDefined();
      for (const c of s.concepts) expect(getConcept(c), `${s.slug} → ${c}`).toBeDefined();
      for (const id of s.sources) expect(ids.has(id), `${s.slug} → ${id}`).toBe(true);
    }
    // concept-cited sources: every source of clock-chain and block-universe is cited by one of its concepts
    for (const s of SPECS.filter((x) => x.slug !== 'day-cycle')) {
      const cited = new Set(s.concepts.flatMap((c) => getConcept(c)!.sources));
      for (const id of s.sources) expect(cited.has(id), `${s.slug} → ${id}`).toBe(true);
    }
  });
  it('views carry every assigned do value and no storage or network calls', () => {
    const files: [string, string[]][] = [
      ['src/modes/sim/timekeeping/ClockChainView.tsx', ['second', 'utc', 'gps', 'calendar', 'tick']],
      ['src/modes/sim/timekeeping/DayCycleView.tsx', ['shift', 'stage']],
      ['src/modes/sim/timekeeping/BlockUniverseView.tsx', ['views', 'loop']],
    ];
    for (const [f, dos] of files) {
      const code = readFileSync(f, 'utf8');
      for (const d of dos) expect(code, `${f}: ${d}`).toContain(`'${d}'`);
      expect(code).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|console\./);
    }
    for (const f of ['ClockChain3D', 'DayCycle3D', 'BlockUniverse3D', 'conceptText', 'ConceptQuote', 'clockChainModel', 'dayCycleModel', 'blockModel']) {
      const code = readFileSync(`src/modes/sim/timekeeping/${f}.${f.endsWith('Model') || f === 'conceptText' ? 'ts' : 'tsx'}`, 'utf8');
      expect(code).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|useGLTF|useTexture/);
    }
  });
});
