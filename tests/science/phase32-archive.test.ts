/** Phase 32 Stage 5 model checks: the Traditions archive scale, filters, 3D layout, cross-tabulation and two-entry comparison. */
import { describe, expect, it } from 'vitest';
import { TIMELINE, type TimelineRecord } from '@/modes/environments/traditions/timelineData';
import { TIMELINE_LINKS, type TimelineLink } from '@/modes/environments/traditions/timelineLinks';
import {
  NOW, NO_FILTER, TIME_TICKS, TIME_TICKS_SHORT, TYPE_LABEL, TYPE_ORDER, archiveLayout, compareRecords, comparisonText, crossTab, filterRecords, fmtYear, groupKey, groupKeys,
  groupLabel, linkOtherEnd, linksBetween, linksFor, orderText, resemblancePairs, sharedFeatureNames, spanYears, timeU, yearOrdinal, type GroupBy,
} from '@/modes/environments/traditions/archiveModel';

/** Test fixtures only: placeholder entries with made-up labels, not records of anything. */
const rec = (id: string, start: number, end: number, over: Partial<TimelineRecord> = {}): TimelineRecord => ({
  id, label: `Entry ${id}`, start, end, dateNote: 'fixture', region: `region-${id}`, place: null, recordType: 'textual', theme: `theme-${id}`, summary: 'Fixture entry.', sources: [`src-${id}`], ...over,
});
const link = (id: string, from: string, to: string, over: Partial<TimelineLink> = {}): TimelineLink => ({
  id, from, to, kind: 'reference', label: 'fixture link label', summary: 'Fixture link summary.', sources: ['src-link'], ...over,
});
const byId = new Map(TIMELINE.map((r) => [r.id, r]));
const NO_CONTACT = 'No source in this collection documents contact between';
const CONTACT_WORDS = /influenced|borrowed|descended/i;

describe('archive time scale (Phase 32 Stage 5)', () => {
  // the 2D strip's own formula, written out independently of the model
  const strip = (y: number) => 1 - Math.log10(Math.max(1, 2026 - y)) / Math.log10(2026 + 12000);
  it('equals the 2D strip formula at sample years', () => {
    expect(NOW).toBe(2026);
    for (const y of [-12000, -10000, -9745, -3114, -1635, -1, 1, 0, 1000, 1486, 1900, 2000, 2024, 2025]) expect(timeU(y)).toBeCloseTo(strip(y), 12);
    expect(timeU(-12000)).toBeCloseTo(0, 12);
    expect(timeU(2025)).toBe(1);
    expect(timeU(1026)).toBeCloseTo(1 - 3 / Math.log10(14026), 12); // 1,000 years before 2026
  });
  it('stays within 0..1, also outside the range of the data', () => {
    for (const y of [-50000, -12001, -12000, 0, 2025, 2026, 2027, 3000]) { expect(timeU(y)).toBeGreaterThanOrEqual(0); expect(timeU(y)).toBeLessThanOrEqual(1); }
    expect(timeU(-50000)).toBe(0); expect(timeU(3000)).toBe(1);
  });
  it('is monotonic increasing in year', () => {
    for (let y = -12000; y < 2025; y += 7) expect(timeU(y + 7 > 2025 ? 2025 : y + 7)).toBeGreaterThan(timeU(y));
    for (let y = -13000; y < 2100; y += 13) expect(timeU(y + 13)).toBeGreaterThanOrEqual(timeU(y));
  });
  it('every real record and every strip tick sits on the scale', () => {
    // timeU clamps to 0..1 (tested above), so the only thing left to check per record is that its range runs forwards on the scale
    for (const r of TIMELINE) expect(timeU(r.start), r.id).toBeLessThanOrEqual(timeU(r.end));
    // the calendar has no year 0: the tick at the turn of the era is 1 CE
    expect(TIME_TICKS).toEqual([-10000, -3000, 1, 1000, 1500, 1900, 2000]);
    expect(TIME_TICKS).not.toContain(0);
    for (const t of TIME_TICKS_SHORT) expect(TIME_TICKS).toContain(t);
  });
  it('fmtYear', () => {
    expect(fmtYear(-1635)).toBe('1635 BCE'); expect(fmtYear(1486)).toBe('1486 CE'); expect(fmtYear(-1)).toBe('1 BCE'); expect(fmtYear(1)).toBe('1 CE');
    expect(TIME_TICKS.map(fmtYear)).toEqual(['10000 BCE', '3000 BCE', '1 CE', '1000 CE', '1500 CE', '1900 CE', '2000 CE']); // the tick labels as drawn
  });
  it('year arithmetic skips the missing year 0', () => {
    expect(yearOrdinal(1) - yearOrdinal(-1)).toBe(1);
    expect(yearOrdinal(-100) - yearOrdinal(-200)).toBe(100);
    expect(yearOrdinal(1486)).toBe(1486);
    expect(spanYears({ start: -1, end: 1 })).toBe(2);
    expect(spanYears({ start: 1900, end: 1900 })).toBe(1);
    expect(spanYears({ start: -10000, end: -8001 })).toBe(2000);
  });
});

describe('archive labels and grouping', () => {
  it('record types: drawing order and the page wording', () => {
    expect(TYPE_ORDER).toEqual(['archaeological', 'textual', 'institutional', 'scholarly-interpretation']);
    expect(TYPE_LABEL).toEqual({ archaeological: 'Archaeological record', textual: 'Textual record', institutional: 'Institutional record', 'scholarly-interpretation': 'Scholarly interpretation' });
    for (const r of TIMELINE) expect(TYPE_ORDER).toContain(r.recordType);
  });
  it('groupKey, groupKeys, groupLabel', () => {
    const r = TIMELINE[0];
    expect(groupKey(r, 'theme')).toBe(r.theme); expect(groupKey(r, 'region')).toBe(r.region); expect(groupKey(r, 'type')).toBe(r.recordType);
    expect(groupKeys(TIMELINE, 'theme')).toEqual([...new Set(TIMELINE.map((x) => x.theme))].sort());
    expect(groupKeys(TIMELINE, 'region')).toEqual([...new Set(TIMELINE.map((x) => x.region))].sort());
    expect(groupKeys(TIMELINE, 'type')).toEqual(TYPE_ORDER.filter((t) => TIMELINE.some((x) => x.recordType === t)));
    expect(groupKeys([rec('a', 1, 2, { recordType: 'institutional' }), rec('b', 1, 2, { recordType: 'archaeological' })], 'type')).toEqual(['archaeological', 'institutional']);
    expect(groupLabel('textual', 'type')).toBe('Textual record'); expect(groupLabel(r.theme, 'theme')).toBe(r.theme);
  });
});

describe('filterRecords', () => {
  // the page's own filter expression, written out independently
  const page = (theme: string, type: string, region: string) => TIMELINE.filter((r) => (theme === 'all' || r.theme === theme) && (type === 'all' || r.recordType === type) && (region === 'all' || r.region === region));
  it('every entry with all filters off, sorted by start then id, input untouched', () => {
    const before = TIMELINE.map((r) => r.id);
    const all = filterRecords(TIMELINE, NO_FILTER);
    expect(all).toHaveLength(TIMELINE.length);
    // a deliberate pin, so that a record lost or gained in generation is noticed
    expect(TIMELINE, 'the number of timeline records follows the data: update this when timelineData.ts changes').toHaveLength(34);
    expect(all).not.toBe(TIMELINE); expect(TIMELINE.map((r) => r.id)).toEqual(before);
    for (let i = 1; i < all.length; i++) {
      expect(all[i - 1].start).toBeLessThanOrEqual(all[i].start);
      if (all[i - 1].start === all[i].start) expect(all[i - 1].id < all[i].id).toBe(true);
    }
    expect(filterRecords([...TIMELINE].reverse(), NO_FILTER).map((r) => r.id)).toEqual(all.map((r) => r.id));
  });
  it('matches the page semantics for every single filter and every pair that occurs', () => {
    const themes = groupKeys(TIMELINE, 'theme'), regions = groupKeys(TIMELINE, 'region');
    let total = 0;
    for (const t of themes) { const got = filterRecords(TIMELINE, { ...NO_FILTER, theme: t }); expect(got.map((r) => r.id).sort()).toEqual(page(t, 'all', 'all').map((r) => r.id).sort()); expect(got.length).toBeGreaterThan(0); total += got.length; }
    expect(total).toBe(TIMELINE.length);
    total = 0;
    for (const t of TYPE_ORDER) { const got = filterRecords(TIMELINE, { ...NO_FILTER, type: t }); expect(got.map((r) => r.id).sort()).toEqual(page('all', t, 'all').map((r) => r.id).sort()); total += got.length; }
    expect(total).toBe(TIMELINE.length);
    total = 0;
    for (const g of regions) { const got = filterRecords(TIMELINE, { ...NO_FILTER, region: g }); expect(got.map((r) => r.id).sort()).toEqual(page('all', 'all', g).map((r) => r.id).sort()); total += got.length; }
    expect(total).toBe(TIMELINE.length);
    for (const t of themes) for (const ty of TYPE_ORDER) for (const g of regions) {
      expect(filterRecords(TIMELINE, { theme: t, type: ty, region: g }).map((r) => r.id).sort()).toEqual(page(t, ty, g).map((r) => r.id).sort());
    }
  });
  it('an unknown value gives an empty list', () => { expect(filterRecords(TIMELINE, { ...NO_FILTER, theme: 'no-such-theme' })).toEqual([]); });
});

describe('archiveLayout', () => {
  for (const by of ['theme', 'region'] as const) {
    it(`by ${by}: one bar per record, lanes are the distinct values, layer follows TYPE_ORDER`, () => {
      const L = archiveLayout(TIMELINE, by);
      expect(L.layers).toEqual(TYPE_ORDER);
      expect(L.lanes).toEqual([...new Set(TIMELINE.map((r) => r[by]))].sort());
      expect(L.bars).toHaveLength(TIMELINE.length);
      expect(L.bars.map((b) => b.id).sort()).toEqual(TIMELINE.map((r) => r.id).sort());
      expect(new Set(L.bars.map((b) => b.id)).size).toBe(L.bars.length);
      for (const b of L.bars) {
        const r = byId.get(b.id)!;
        expect(L.lanes[b.lane]).toBe(r[by]);
        expect(L.layers[b.layer]).toBe(r.recordType); expect(b.layer).toBe(TYPE_ORDER.indexOf(r.recordType));
        expect(b.u0).toBeLessThanOrEqual(b.u1);
        expect(b.u0).toBeCloseTo(timeU(r.start), 12); expect(b.u1).toBeCloseTo(timeU(r.end), 12);
        expect(b.u0).toBeGreaterThanOrEqual(0); expect(b.u1).toBeLessThanOrEqual(1);
      }
    });
    it(`by ${by}: deterministic and independent of input order`, () => {
      const L = archiveLayout(TIMELINE, by);
      expect(archiveLayout(TIMELINE, by)).toEqual(L);
      expect(archiveLayout([...TIMELINE].reverse(), by)).toEqual(L);
    });
  }
  it('lanes with no record after filtering are absent', () => {
    for (const t of TYPE_ORDER) {
      const rows = filterRecords(TIMELINE, { ...NO_FILTER, type: t });
      const L = archiveLayout(rows, 'theme');
      expect(L.lanes).toEqual([...new Set(rows.map((r) => r.theme))].sort());
      for (let i = 0; i < L.lanes.length; i++) expect(L.bars.some((b) => b.lane === i)).toBe(true);
      expect(L.bars.every((b) => b.layer === TYPE_ORDER.indexOf(t))).toBe(true);
    }
    const one = filterRecords(TIMELINE, { ...NO_FILTER, theme: TIMELINE[0].theme });
    expect(archiveLayout(one, 'theme').lanes).toEqual([TIMELINE[0].theme]);
    expect(archiveLayout([], 'region')).toEqual({ lanes: [], layers: TYPE_ORDER, bars: [] });
  });
  it('a record whose end is before its start still gives u0 <= u1', () => {
    const b = archiveLayout([rec('x', 1900, 1800)], 'theme').bars[0];
    expect(b.u0).toBeLessThan(b.u1);
  });
});

describe('crossTab', () => {
  const ways: GroupBy[] = ['theme', 'region', 'type'];
  for (const a of ways) for (const b of ways) {
    it(`${a} x ${b}: totals equal the record count and each id appears once`, () => {
      const t = crossTab(TIMELINE, a, b);
      expect(t.rows).toEqual(groupKeys(TIMELINE, a)); expect(t.cols).toEqual(groupKeys(TIMELINE, b));
      expect(t.counts).toHaveLength(t.rows.length); expect(t.ids).toHaveLength(t.rows.length);
      const seen: string[] = [];
      t.rows.forEach((rk, i) => {
        expect(t.counts[i]).toHaveLength(t.cols.length);
        t.cols.forEach((ck, j) => {
          expect(t.counts[i][j]).toBe(t.ids[i][j].length);
          for (const id of t.ids[i][j]) { const r = byId.get(id)!; expect(groupKey(r, a)).toBe(rk); expect(groupKey(r, b)).toBe(ck); seen.push(id); }
        });
      });
      expect(seen).toHaveLength(TIMELINE.length); expect(new Set(seen).size).toBe(TIMELINE.length);
      expect(t.counts.flat().reduce((s, n) => s + n, 0)).toBe(TIMELINE.length);
      // row and column sums match a direct count
      t.rows.forEach((rk, i) => expect(t.counts[i].reduce((s, n) => s + n, 0)).toBe(TIMELINE.filter((r) => groupKey(r, a) === rk).length));
      t.cols.forEach((ck, j) => expect(t.counts.reduce((s, row) => s + row[j], 0)).toBe(TIMELINE.filter((r) => groupKey(r, b) === ck).length));
    });
  }
  it('a grouping against itself is diagonal; an empty list gives an empty table', () => {
    const t = crossTab(TIMELINE, 'theme', 'theme');
    t.counts.forEach((row, i) => row.forEach((n, j) => { if (i !== j) expect(n).toBe(0); else expect(n).toBeGreaterThan(0); }));
    expect(crossTab([], 'theme', 'type')).toEqual({ rows: [], cols: [], counts: [], ids: [] });
  });
});

describe('compareRecords: date ranges', () => {
  // Convention under test: no year 0, so 1 BCE (-1) to 1 CE (1) is 1 year; overlap counts both end years.
  const cases: [string, [number, number], [number, number], 'a-earlier' | 'b-earlier' | 'overlap', number, number][] = [
    ['separate CE ranges', [1000, 1100], [1200, 1300], 'a-earlier', 100, 0],
    ['separate, other way round', [1200, 1300], [1000, 1100], 'b-earlier', 100, 0],
    ['one directly after the other', [1000, 1100], [1101, 1200], 'a-earlier', 1, 0],
    ['touching in one year', [1000, 1100], [1100, 1200], 'overlap', 0, 1],
    ['partial overlap', [1000, 1100], [1050, 1200], 'overlap', 0, 51],
    ['one inside the other', [1000, 1100], [1040, 1049], 'overlap', 0, 10],
    ['identical point dates', [1486, 1486], [1486, 1486], 'overlap', 0, 1],
    ['point dates one year apart', [1486, 1486], [1487, 1487], 'a-earlier', 1, 0],
    ['identical ranges', [-1500, -900], [-1500, -900], 'overlap', 0, 601],
    ['both BCE', [-1500, -900], [-500, -400], 'a-earlier', 400, 0],
    ['BCE to CE: 1 BCE then 1 CE', [-1, -1], [1, 1], 'a-earlier', 1, 0],
    ['BCE to CE: 100 BCE then 100 CE', [-100, -100], [100, 100], 'a-earlier', 199, 0],
    ['BCE to CE: 1635 BCE then 1486 CE', [-1635, -1635], [1486, 1486], 'a-earlier', 3120, 0],
    ['range across the era overlapping a CE range', [-50, 50], [10, 200], 'overlap', 0, 41],
    ['range across the era containing a BCE point', [-50, 50], [-10, -10], 'overlap', 0, 1],
    ['two ranges across the era', [-50, 50], [-20, 80], 'overlap', 0, 70], // 20 BCE..1 BCE is 20 years, 1 CE..50 CE is 50
  ];
  for (const [name, [as, ae], [bs, be], order, gap, overlap] of cases) {
    it(name, () => {
      const c = compareRecords(rec('a', as, ae), rec('b', bs, be), []);
      expect(c.order).toBe(order); expect(c.gapYears).toBe(gap); expect(c.overlapYears).toBe(overlap);
      const back = compareRecords(rec('b', bs, be), rec('a', as, ae), []);
      expect(back.gapYears).toBe(gap); expect(back.overlapYears).toBe(overlap);
      expect(back.order).toBe(order === 'overlap' ? 'overlap' : order === 'a-earlier' ? 'b-earlier' : 'a-earlier');
    });
  }
  it('on the real records: gap and overlap are never both positive, and both are whole and not negative', () => {
    for (const a of TIMELINE) for (const b of TIMELINE) {
      const c = compareRecords(a, b, TIMELINE_LINKS);
      expect(Number.isInteger(c.gapYears)).toBe(true); expect(Number.isInteger(c.overlapYears)).toBe(true);
      expect(c.gapYears).toBeGreaterThanOrEqual(0); expect(c.overlapYears).toBeGreaterThanOrEqual(0);
      expect(c.order === 'overlap' ? c.gapYears === 0 && c.overlapYears >= 1 : c.gapYears >= 1 && c.overlapYears === 0).toBe(true);
      expect(c.overlapYears).toBeLessThanOrEqual(Math.min(spanYears(a), spanYears(b)));
    }
  });
});

describe('compareRecords: shared features and verdict', () => {
  const a = rec('a', 1000, 1100), b = rec('b', 1500, 1600);
  it('nothing shared', () => {
    const c = compareRecords(a, b, []);
    expect(c.shared).toEqual({ theme: false, recordType: true, region: false, sources: [] });
    const d = compareRecords(a, rec('b', 1500, 1600, { recordType: 'institutional' }), []);
    expect(d.shared).toEqual({ theme: false, recordType: false, region: false, sources: [] });
    expect(d.resemblances).toEqual([]); expect(d.documented).toEqual([]); expect(d.verdict).toBe('nothing-shared'); expect(d.same).toBe(false);
    expect(sharedFeatureNames(d)).toEqual([]);
  });
  it('each shared feature alone gives resemblance-only with one sentence', () => {
    const other = { recordType: 'institutional' as const };
    const theme = compareRecords(a, rec('b', 1500, 1600, { ...other, theme: a.theme }), []);
    expect(theme.shared.theme).toBe(true); expect(theme.resemblances).toHaveLength(1); expect(theme.resemblances[0]).toContain(a.theme); expect(theme.verdict).toBe('resemblance-only');
    const type = compareRecords(a, b, []);
    expect(type.shared.recordType).toBe(true); expect(type.resemblances).toEqual(['Both entries have the same record type here: Textual record.']); expect(type.verdict).toBe('resemblance-only');
    const region = compareRecords(a, rec('b', 1500, 1600, { ...other, region: a.region }), []);
    expect(region.shared.region).toBe(true); expect(region.resemblances).toHaveLength(1); expect(region.resemblances[0]).toContain(a.region); expect(region.verdict).toBe('resemblance-only');
    const dates = compareRecords(a, rec('b', 1050, 1600, other), []);
    expect(dates.resemblances).toEqual(['The date ranges given for the two entries overlap by 51 years.']); expect(dates.verdict).toBe('resemblance-only');
    expect(compareRecords(a, rec('b', 1100, 1600, other), []).resemblances).toEqual(['The date ranges given for the two entries overlap by 1 year.']);
  });
  it('a shared source alone is a resemblance, never a documented link', () => {
    const c = compareRecords(a, rec('b', 1500, 1600, { recordType: 'institutional', sources: ['zzz', 'src-a'] }), []);
    expect(c.shared.sources).toEqual(['src-a']);
    expect(c.documented).toEqual([]); expect(c.verdict).toBe('resemblance-only');
    expect(c.resemblances).toEqual(['Both entries cite the same source.']);
    expect(comparisonText(c)).toContain(NO_CONTACT);
    // also when links exist elsewhere, and when a link cites that very source but joins other records
    const elsewhere = [link('l1', 'a', 'c', { sources: ['src-a'] }), link('l2', 'c', 'b', { sources: ['src-a'] })];
    const d = compareRecords(a, rec('b', 1500, 1600, { recordType: 'institutional', sources: ['src-a'] }), elsewhere);
    expect(d.verdict).toBe('resemblance-only'); expect(d.documented).toEqual([]);
    const two = compareRecords(rec('a', 1, 2, { sources: ['s2', 's1', 's3'] }), rec('b', 500, 600, { recordType: 'institutional', sources: ['s1', 's2'] }), []);
    expect(two.shared.sources).toEqual(['s1', 's2']); expect(two.resemblances).toEqual(['Both entries cite the same source (2 sources in common).']);
  });
  it('a fixture link in either direction gives documented-link; the same pair without it does not', () => {
    const l = link('l1', 'a', 'b');
    for (const links of [[l], [link('l1', 'b', 'a')], [link('x', 'a', 'c'), l, link('y', 'd', 'b')]]) {
      const ab = compareRecords(a, b, links), ba = compareRecords(b, a, links);
      expect(ab.verdict).toBe('documented-link'); expect(ba.verdict).toBe('documented-link');
      expect(ab.documented).toHaveLength(1); expect(ab.documented[0].id).toBe('l1'); expect(ba.documented.map((x) => x.id)).toEqual(['l1']);
    }
    expect(['resemblance-only', 'nothing-shared']).toContain(compareRecords(a, b, []).verdict);
    expect(['resemblance-only', 'nothing-shared']).toContain(compareRecords(a, b, [link('x', 'a', 'c'), link('y', 'c', 'b')]).verdict);
    // a link does not hide the resemblances; they are still listed, separately
    const both = compareRecords(a, rec('b', 1500, 1600, { theme: a.theme }), [l]);
    expect(both.verdict).toBe('documented-link'); expect(both.resemblances.length).toBeGreaterThan(0);
  });
  it('comparing a record with itself is defined', () => {
    for (const links of [[], [link('l1', 'a', 'b')], [link('odd', 'a', 'a')]]) {
      const c = compareRecords(a, a, links);
      expect(c.same).toBe(true); expect(c.order).toBe('overlap'); expect(c.gapYears).toBe(0); expect(c.overlapYears).toBe(101);
      expect(c.shared).toEqual({ theme: true, recordType: true, region: true, sources: ['src-a'] });
      expect(c.documented).toEqual([]); expect(c.resemblances).toEqual([]); expect(c.verdict).toBe('nothing-shared');
      expect(comparisonText(c)).toBe('The same entry, "Entry a", is chosen on both sides. Choose a second entry to compare.');
      expect(orderText(c)).toBe('The same entry is on both sides.'); expect(sharedFeatureNames(c)).toEqual([]);
    }
    for (const r of TIMELINE) { const c = compareRecords(r, r, TIMELINE_LINKS); expect(c.same).toBe(true); expect(c.verdict).toBe('nothing-shared'); expect(c.overlapYears).toBe(spanYears(r)); }
  });
});

describe('comparisonText and orderText', () => {
  const a = rec('a', 1000, 1100), b = rec('b', 1500, 1600, { recordType: 'institutional' });
  it('without a link: says no source documents contact and that shared features are resemblance only', () => {
    expect(comparisonText(compareRecords(a, b, []))).toBe('No source in this collection documents contact between "Entry a" and "Entry b". The two entries share no theme label, record type, region label, dates or cited source here, and any likeness between them is resemblance only.');
    const c = compareRecords(a, rec('b', 1050, 1600, { theme: a.theme, sources: ['src-a'] }), []);
    expect(comparisonText(c)).toBe('No source in this collection documents contact between "Entry a" and "Entry b". What the two entries share here (theme label, record type, overlapping dates and a cited source) is resemblance only.');
    expect(sharedFeatureNames(c)).toEqual(['theme label', 'record type', 'overlapping dates', 'a cited source']);
  });
  it('with a link: gives the link label and summary and not the no-contact sentence', () => {
    const t = comparisonText(compareRecords(a, b, [link('l1', 'a', 'b', { kind: 'continuity', label: 'fixture label', summary: 'Fixture summary' })]));
    expect(t).toBe('A cited source in this collection documents a link between "Entry a" and "Entry b". Documented as the same named dynasty or movement: fixture label. Fixture summary.');
    expect(comparisonText(compareRecords(a, b, [link('l1', 'a', 'b', { kind: 'connection' })]))).toContain('Documented connection: fixture link label.');
    // no kind is worded as a body that carries on: the sources do not say that of every such link
    for (const k of ['transmission', 'reference', 'continuity', 'connection'] as const) expect(comparisonText(compareRecords(a, b, [link('l1', 'a', 'b', { kind: k })]))).not.toMatch(/continu/i);
    expect(t).not.toContain(NO_CONTACT);
    const two = comparisonText(compareRecords(a, b, [link('l1', 'a', 'b'), link('l2', 'b', 'a', { kind: 'transmission' })]));
    expect(two).toContain('2 cited links in this collection document links between'); expect(two).toContain('Documented reference:'); expect(two).toContain('Documented transmission:');
  });
  it('contact words appear only when a link summary or label brings them', () => {
    expect(comparisonText(compareRecords(a, b, [link('l1', 'a', 'b', { summary: 'The fixture source says the one borrowed from the other.' })]))).toContain('borrowed');
    for (const x of [a, b, rec('c', 1050, 1060, { theme: a.theme, region: a.region, sources: ['src-a'] })]) for (const y of [a, b]) {
      const c = compareRecords(x, y, []);
      for (const s of [comparisonText(c), orderText(c), ...c.resemblances, ...sharedFeatureNames(c)]) expect(s).not.toMatch(CONTACT_WORDS);
    }
  });
  it('orderText', () => {
    expect(orderText(compareRecords(a, b, []))).toBe('The range given for "Entry a" ends 400 years before the range given for "Entry b" begins.');
    expect(orderText(compareRecords(b, a, []))).toBe('The range given for "Entry a" ends 400 years before the range given for "Entry b" begins.');
    expect(orderText(compareRecords(a, rec('b', 1101, 1200), []))).toContain('ends 1 year before');
    expect(orderText(compareRecords(a, rec('b', 1100, 1200), []))).toBe('The two date ranges overlap by 1 year.');
    expect(orderText(compareRecords(rec('a', -1635, -1635), rec('b', 1486, 1486), []))).toContain('3,120 years');
  });
  it('no em dash and no stored wording about ranking in any generated sentence', () => {
    for (const x of TIMELINE.slice(0, 8)) for (const y of TIMELINE) {
      const c = compareRecords(x, y, []);
      // record labels come from the pipeline, so they are taken out before the wording check
      const own = [comparisonText(c), orderText(c)].map((s) => s.split(`"${x.label}"`).join('').split(`"${y.label}"`).join(''));
      for (const s of [...own, ...sharedFeatureNames(c)]) { expect(s).not.toContain('\u2014'); expect(s).not.toMatch(/\b(higher|lower|primitive|advanced|stage)\b/i); expect(s).not.toMatch(CONTACT_WORDS); }
    }
  });
});

describe('links helpers and resemblancePairs', () => {
  const links = [link('l1', 'a', 'b'), link('l2', 'b', 'c'), link('l3', 'a', 'b', { kind: 'continuity' }), link('l4', 'c', 'a')];
  it('linksBetween works in either direction and only for exactly that pair', () => {
    expect(linksBetween('a', 'b', links).map((l) => l.id)).toEqual(['l1', 'l3']);
    expect(linksBetween('b', 'a', links).map((l) => l.id)).toEqual(['l1', 'l3']);
    expect(linksBetween('a', 'c', links).map((l) => l.id)).toEqual(['l4']);
    expect(linksBetween('a', 'd', links)).toEqual([]); expect(linksBetween('a', 'a', links)).toEqual([]); expect(linksBetween('a', 'b', [])).toEqual([]);
  });
  it('linksFor and linkOtherEnd', () => {
    expect(linksFor('a', links).map((l) => l.id)).toEqual(['l1', 'l3', 'l4']);
    expect(linksFor('c', links).map((l) => l.id)).toEqual(['l2', 'l4']);
    expect(linksFor('d', links)).toEqual([]);
    expect(linkOtherEnd(links[0], 'a')).toBe('b'); expect(linkOtherEnd(links[0], 'b')).toBe('a'); expect(linkOtherEnd(links[0], 'c')).toBeNull();
  });
  it('resemblancePairs: same theme only, no self pairs, no duplicates, smaller id first, deterministic', () => {
    const pairs = resemblancePairs(TIMELINE);
    const keys = pairs.map(([p, q]) => `${p}|${q}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const [p, q] of pairs) { expect(p).not.toBe(q); expect(p < q).toBe(true); expect(byId.get(p)!.theme).toBe(byId.get(q)!.theme); expect(keys).not.toContain(`${q}|${p}`); }
    const counts = new Map<string, number>();
    for (const r of TIMELINE) counts.set(r.theme, (counts.get(r.theme) ?? 0) + 1);
    expect(pairs).toHaveLength([...counts.values()].reduce((s, n) => s + (n * (n - 1)) / 2, 0));
    expect(resemblancePairs(TIMELINE)).toEqual(pairs); expect(resemblancePairs([...TIMELINE].reverse())).toEqual(pairs);
    expect([...keys].sort()).toEqual(keys);
    expect(resemblancePairs([rec('b', 1, 2, { theme: 't' }), rec('a', 1, 2, { theme: 't' }), rec('a', 1, 2, { theme: 't' }), rec('c', 1, 2)])).toEqual([['a', 'b']]);
    expect(resemblancePairs([])).toEqual([]);
  });
});

describe('real TIMELINE and TIMELINE_LINKS (hold for any generated content)', () => {
  it('record ids are unique and ranges run forwards', () => {
    expect(new Set(TIMELINE.map((r) => r.id)).size).toBe(TIMELINE.length);
    for (const r of TIMELINE) { expect(r.start).toBeLessThanOrEqual(r.end); expect(r.end).toBeLessThanOrEqual(NOW); }
  });
  it('every link joins two different existing records, earlier one first, with a known kind and at least one source', () => {
    expect(new Set(TIMELINE_LINKS.map((l) => l.id)).size).toBe(TIMELINE_LINKS.length);
    // one link per pair of records: a second link for the same pair would be counted as a second connection
    expect(new Set(TIMELINE_LINKS.map((l) => [l.from, l.to].sort().join('|'))).size).toBe(TIMELINE_LINKS.length);
    expect(TIMELINE_LINKS, 'the number of documented links follows the data: update this when timelineLinks.ts changes').toHaveLength(8);
    for (const l of TIMELINE_LINKS) {
      const from = byId.get(l.from), to = byId.get(l.to);
      expect(from, `${l.id}: from "${l.from}"`).toBeDefined(); expect(to, `${l.id}: to "${l.to}"`).toBeDefined();
      expect(l.from).not.toBe(l.to);
      expect(from!.start).toBeLessThanOrEqual(to!.start);
      if (from!.start === to!.start) expect(l.from < l.to).toBe(true);
      expect(['transmission', 'reference', 'continuity', 'connection']).toContain(l.kind);
      expect(l.label.trim().length).toBeGreaterThan(0); expect(l.label.length).toBeLessThan(60);
      expect(l.summary.trim().length).toBeGreaterThan(0);
      expect(l.sources.length).toBeGreaterThan(0);
    }
  });
  it('a comparison is documented exactly for the pairs present in the links, and says so; every other pair gets the no-contact wording', () => {
    const linked = new Set(TIMELINE_LINKS.flatMap((l) => [`${l.from}|${l.to}`, `${l.to}|${l.from}`]));
    let documented = 0;
    for (const a of TIMELINE) for (const b of TIMELINE) {
      if (a.id === b.id) continue;
      const c = compareRecords(a, b, TIMELINE_LINKS), text = comparisonText(c);
      if (linked.has(`${a.id}|${b.id}`)) {
        documented++;
        expect(c.verdict).toBe('documented-link'); expect(c.documented.length).toBeGreaterThan(0);
        for (const l of c.documented) { expect([l.from, l.to].sort()).toEqual([a.id, b.id].sort()); expect(text).toContain(l.summary.trim()); }
        expect(text).not.toContain(NO_CONTACT);
      } else {
        expect(c.verdict).not.toBe('documented-link'); expect(c.documented).toEqual([]);
        expect(text).toContain(NO_CONTACT); expect(text).toContain('resemblance only');
        expect(c.verdict).toBe(c.resemblances.length ? 'resemblance-only' : 'nothing-shared');
      }
      expect(c.shared.sources).toEqual([...new Set(a.sources.filter((s) => b.sources.includes(s)))].sort());
    }
    expect(documented).toBe(linked.size);
    const total = TIMELINE_LINKS.length;
    expect(TIMELINE.reduce((s, r) => s + linksFor(r.id, TIMELINE_LINKS).length, 0)).toBe(2 * total);
  });
});
