/**
 * Traditions archive model (Phase 32, Stage 5). Pure functions over the generated timeline records and the generated
 * documented links: the shared time scale, the filters, the 3D layout (time x lane x record-type layer), the
 * cross-tabulation, and the side-by-side comparison of two entries. No React, no three, nothing stored or sent.
 *
 * Everything here describes ENTRIES IN THIS COLLECTION: which labels two entries share, how their date ranges sit
 * next to each other, and whether a cited link between them exists in timelineLinks.ts. It never states a fact about
 * the world of its own. A resemblance between two entries is never presented as contact.
 *
 * Year convention. A record year is a calendar year as its source states it: -1635 is 1635 BCE, 1486 is 1486 CE.
 * The calendar has no year 0, so 1 BCE (-1) is followed directly by 1 CE (1). Year arithmetic (gap, overlap, span)
 * therefore runs on `yearOrdinal`, which closes that hole: the years from 1 BCE to 1 CE are counted as 1 apart, not 2.
 * The data holds no year 0; if one ever appears it is counted as the same year as 1 BCE.
 * The drawing scale `timeU` is left exactly as the 2D strip has it (plain `2026 - year`), so 3D and 2D agree.
 */
import type { TimelineRecord } from './timelineData';
import type { TimelineLink } from './timelineLinks';

export type RecordType = TimelineRecord['recordType'];

/** Bottom layer to top layer. This is an order for drawing only. It is not a ranking of the record types. */
export const TYPE_ORDER: RecordType[] = ['archaeological', 'textual', 'institutional', 'scholarly-interpretation'];

export const TYPE_LABEL: Record<RecordType, string> = {
  archaeological: 'Archaeological record', textual: 'Textual record', institutional: 'Institutional record', 'scholarly-interpretation': 'Scholarly interpretation',
};

export const NOW = 2026;
/** The far end of the scale, in years before NOW + this many years BCE (the strip's own constant). */
export const SCALE_SPAN_YEARS = NOW + 12000;

export const fmtYear = (y: number): string => (y < 0 ? `${-y} BCE` : `${y} CE`);

/** Years before 2026, never less than 1 (so the logarithm is defined). Same as the 2D strip. */
export const yearsBefore = (year: number): number => Math.max(1, NOW - year);

/**
 * Position on the time axis, 0 (oldest) to 1 (2025 and later). The same logarithmic scale of years before 2026 that
 * the 2D strip uses: strip x = 20 + timeU(year) * (W - 40). Clamped to 0..1.
 */
export const timeU = (year: number): number => {
  const u = 1 - Math.log10(yearsBefore(year)) / Math.log10(SCALE_SPAN_YEARS);
  return u < 0 ? 0 : u > 1 ? 1 : u;
};

/** Tick years of the 2D strip (no 1000 BCE tick: on this scale its label runs into its neighbours). The calendar has no year 0, so the tick at the turn of the era is 1 CE. */
export const TIME_TICKS: number[] = [-10000, -3000, 1, 1000, 1500, 1900, 2000];
/** The ticks that still get a label where the scale is drawn narrow. Same scale, fewer labels. */
export const TIME_TICKS_SHORT: number[] = [-10000, 1, 1500, 2000];

/** Calendar year to a gap-free count of years (see the year convention at the top of this file). */
export const yearOrdinal = (year: number): number => (year < 0 ? year + 1 : year);

/** Whole years in a record's own range, counting both end years (a single-year record gives 1). */
export const spanYears = (r: Pick<TimelineRecord, 'start' | 'end'>): number => Math.max(1, yearOrdinal(Math.max(r.start, r.end)) - yearOrdinal(Math.min(r.start, r.end)) + 1);

export type GroupBy = 'theme' | 'region' | 'type';

export const groupKey = (r: TimelineRecord, by: GroupBy): string => (by === 'theme' ? r.theme : by === 'region' ? r.region : r.recordType);

/** Heading for a group key: the record-type wording for 'type', the key itself otherwise. */
export const groupLabel = (key: string, by: GroupBy): string => (by === 'type' ? TYPE_LABEL[key as RecordType] ?? key : key);

/** Distinct keys in display order: record types in TYPE_ORDER, themes and regions alphabetically (as the page sorts them). */
export function groupKeys(records: readonly TimelineRecord[], by: GroupBy): string[] {
  const present = new Set(records.map((r) => groupKey(r, by)));
  if (by === 'type') {
    const known = TYPE_ORDER.filter((t) => present.has(t)) as string[];
    return [...known, ...[...present].filter((k) => !known.includes(k)).sort()];
  }
  return [...present].sort();
}

const byStartThenId = (a: TimelineRecord, b: TimelineRecord): number => a.start - b.start || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

export interface ArchiveFilter { theme: string; type: string; region: string }

export const NO_FILTER: ArchiveFilter = { theme: 'all', type: 'all', region: 'all' };

/** Same test the page applies ('all' or an exact value for each of the three), sorted by start year then id. Returns a new array. */
export function filterRecords(records: readonly TimelineRecord[], f: ArchiveFilter): TimelineRecord[] {
  return records
    .filter((r) => (f.theme === 'all' || r.theme === f.theme) && (f.type === 'all' || r.recordType === f.type) && (f.region === 'all' || r.region === f.region))
    .sort(byStartThenId);
}

export interface ArchiveBar { id: string; lane: number; layer: number; u0: number; u1: number }
export interface ArchiveLayout { lanes: string[]; layers: RecordType[]; bars: ArchiveBar[] }

/**
 * One bar per record: along time from u0 to u1, in the lane of its theme (or region), on the layer of its record type.
 * Lanes are sorted alphabetically and only lanes that hold a record are listed. `layers` is always TYPE_ORDER, so a
 * layer index means the same thing whatever the filters are. Bars come out sorted by start year then id, so the
 * result does not depend on the order of the input.
 */
export function archiveLayout(records: readonly TimelineRecord[], lanesBy: 'theme' | 'region'): ArchiveLayout {
  const lanes = groupKeys(records, lanesBy);
  const laneIndex = new Map(lanes.map((k, i) => [k, i]));
  const bars = [...records].sort(byStartThenId).map((r): ArchiveBar => {
    const ua = timeU(r.start), ub = timeU(r.end);
    return { id: r.id, lane: laneIndex.get(groupKey(r, lanesBy)) ?? 0, layer: TYPE_ORDER.indexOf(r.recordType), u0: Math.min(ua, ub), u1: Math.max(ua, ub) };
  });
  return { lanes, layers: [...TYPE_ORDER], bars };
}

/** How the same records fall under two ways of grouping: counts[i][j] entries are in rows[i] and cols[j]; ids[i][j] lists them (start year, then id). */
export function crossTab(records: readonly TimelineRecord[], a: GroupBy, b: GroupBy): { rows: string[]; cols: string[]; counts: number[][]; ids: string[][][] } {
  const rows = groupKeys(records, a), cols = groupKeys(records, b);
  const ri = new Map(rows.map((k, i) => [k, i])), ci = new Map(cols.map((k, i) => [k, i]));
  const ids: string[][][] = rows.map(() => cols.map(() => []));
  for (const r of [...records].sort(byStartThenId)) ids[ri.get(groupKey(r, a))!][ci.get(groupKey(r, b))!].push(r.id);
  return { rows, cols, counts: ids.map((row) => row.map((cell) => cell.length)), ids };
}

/** Cited links between exactly these two records, in either direction. A record has no link to itself. */
export function linksBetween(a: string, b: string, links: readonly TimelineLink[]): TimelineLink[] {
  if (a === b) return [];
  return links.filter((l) => (l.from === a && l.to === b) || (l.from === b && l.to === a));
}

/** Every cited link that starts or ends at this record. */
export function linksFor(id: string, links: readonly TimelineLink[]): TimelineLink[] {
  return links.filter((l) => l.from === id || l.to === id);
}

/** The record at the other end of a link, or null when the link does not touch `id`. */
export const linkOtherEnd = (link: TimelineLink, id: string): string | null => (link.from === id ? link.to : link.to === id ? link.from : null);

export const LINK_KIND_LABEL: Record<TimelineLink['kind'], string> = {
  transmission: 'Documented transmission', reference: 'Documented reference', continuity: 'Documented as the same named dynasty or movement',
  connection: 'Documented connection',
};

export interface Comparison {
  a: TimelineRecord; b: TimelineRecord;
  /** True when the same entry was chosen twice (see compareRecords). */
  same: boolean;
  /** By date ranges: 'overlap' when the two ranges share at least one year, otherwise which range ends before the other starts. */
  order: 'a-earlier' | 'b-earlier' | 'overlap';
  /** Years from the end of the earlier range to the start of the later one (1 when one follows directly on the other), 0 when they overlap. */
  gapYears: number;
  /** Length of the shared range in whole years, counting both end years (ranges that touch in one year share 1), 0 when none. */
  overlapYears: number;
  shared: { theme: boolean; recordType: boolean; region: boolean; sources: string[] };
  /** Cited links between exactly these two records. */
  documented: TimelineLink[];
  /** Plain sentences about what the two entries share in this collection. Never a claim of contact. */
  resemblances: string[];
  verdict: 'documented-link' | 'resemblance-only' | 'nothing-shared';
}

/**
 * Compare two entries. Only a cited link in `links` between exactly these two records makes the verdict
 * 'documented-link'. Citing the same source does not: a source can mention two things without connecting them, so a
 * shared source is listed under resemblances.
 *
 * Comparing an entry with itself is defined, not an error: `same` is true, order is 'overlap', gapYears is 0,
 * overlapYears is the entry's own span, every `shared` flag is true, and documented and resemblances are empty with
 * the verdict 'nothing-shared' (there is no second entry to share anything with).
 */
export function compareRecords(a: TimelineRecord, b: TimelineRecord, links: readonly TimelineLink[]): Comparison {
  const same = a.id === b.id;
  const a0 = yearOrdinal(Math.min(a.start, a.end)), a1 = yearOrdinal(Math.max(a.start, a.end));
  const b0 = yearOrdinal(Math.min(b.start, b.end)), b1 = yearOrdinal(Math.max(b.start, b.end));
  const order: Comparison['order'] = a1 < b0 ? 'a-earlier' : b1 < a0 ? 'b-earlier' : 'overlap';
  const gapYears = order === 'a-earlier' ? b0 - a1 : order === 'b-earlier' ? a0 - b1 : 0;
  const overlapYears = order === 'overlap' ? Math.min(a1, b1) - Math.max(a0, b0) + 1 : 0;
  const shared = {
    theme: a.theme === b.theme,
    recordType: a.recordType === b.recordType,
    region: a.region === b.region,
    sources: [...new Set(a.sources.filter((s) => b.sources.includes(s)))].sort(),
  };
  const documented = linksBetween(a.id, b.id, links);
  const resemblances: string[] = [];
  if (!same) {
    if (shared.theme) resemblances.push(`Both entries are filed under the theme "${a.theme}" in this collection.`);
    if (shared.recordType) resemblances.push(`Both entries have the same record type here: ${TYPE_LABEL[a.recordType]}.`);
    if (shared.region) resemblances.push(`Both entries carry the same region label: ${a.region}.`);
    if (order === 'overlap') resemblances.push(`The date ranges given for the two entries overlap by ${plural(overlapYears, 'year')}.`);
    if (shared.sources.length) resemblances.push(shared.sources.length === 1 ? 'Both entries cite the same source.' : `Both entries cite the same source (${shared.sources.length} sources in common).`);
  }
  const verdict: Comparison['verdict'] = documented.length ? 'documented-link' : resemblances.length ? 'resemblance-only' : 'nothing-shared';
  return { a, b, same, order, gapYears, overlapYears, shared, documented, resemblances, verdict };
}

const plural = (n: number, word: string): string => `${n.toLocaleString('en-GB')} ${word}${n === 1 ? '' : 's'}`;

/** Short names of the shared features, for one-line summaries: 'theme label', 'record type', 'region label', 'overlapping dates', 'a cited source'. */
export function sharedFeatureNames(c: Comparison): string[] {
  if (c.same) return [];
  const out: string[] = [];
  if (c.shared.theme) out.push('theme label');
  if (c.shared.recordType) out.push('record type');
  if (c.shared.region) out.push('region label');
  if (c.order === 'overlap') out.push('overlapping dates');
  if (c.shared.sources.length) out.push('a cited source');
  return out;
}

/** One sentence on how the two date ranges sit, using the same year convention as the numbers. */
export function orderText(c: Comparison): string {
  if (c.same) return 'The same entry is on both sides.';
  if (c.order === 'overlap') return `The two date ranges overlap by ${plural(c.overlapYears, 'year')}.`;
  const [first, second] = c.order === 'a-earlier' ? [c.a, c.b] : [c.b, c.a];
  return `The range given for "${first.label}" ends ${plural(c.gapYears, 'year')} before the range given for "${second.label}" begins.`;
}

const joinList = (xs: string[]): string => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const sentence = (s: string): string => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/**
 * One or two sentences for screen readers and the 2D fallback. Without a cited link it says plainly that no source in
 * this collection documents contact and that shared features are resemblance only. With a cited link it gives the
 * link's own label and summary and adds nothing to them.
 */
export function comparisonText(c: Comparison): string {
  if (c.same) return `The same entry, "${c.a.label}", is chosen on both sides. Choose a second entry to compare.`;
  if (c.verdict === 'documented-link') {
    const n = c.documented.length;
    const head = `${n === 1 ? 'A cited source' : `${n} cited links`} in this collection ${n === 1 ? 'documents a link' : 'document links'} between "${c.a.label}" and "${c.b.label}".`;
    return `${head} ${c.documented.map((l) => `${LINK_KIND_LABEL[l.kind]}: ${sentence(l.label)} ${sentence(l.summary)}`).join(' ')}`;
  }
  const head = `No source in this collection documents contact between "${c.a.label}" and "${c.b.label}".`;
  const names = sharedFeatureNames(c);
  if (!names.length) return `${head} The two entries share no theme label, record type, region label, dates or cited source here, and any likeness between them is resemblance only.`;
  return `${head} What the two entries share here (${joinList(names)}) is resemblance only.`;
}

/** Pairs of records filed under the same theme, each pair once with the smaller id first, sorted. For the optional faint "same theme" lines. */
export function resemblancePairs(records: readonly TimelineRecord[]): [string, string][] {
  const byTheme = new Map<string, string[]>();
  for (const r of records) { const ids = byTheme.get(r.theme) ?? []; if (!ids.includes(r.id)) ids.push(r.id); byTheme.set(r.theme, ids); }
  const out: [string, string][] = [];
  for (const ids of byTheme.values()) {
    const s = [...ids].sort();
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) out.push([s[i], s[j]]);
  }
  return out.sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] < q[1] ? -1 : p[1] > q[1] ? 1 : 0));
}

// ---------------------------------------------------------------------------------------------------------------
// Phase 32, Stage 6 (traditions/society): tracing documented links, and periods with gaps.

export interface Trace {
  /** the record the trace starts from */
  start: string;
  /** every record reachable from `start` through documented links (start included), sorted by start year then id */
  ids: string[];
  /** the documented links walked, in the order they were reached (breadth first from `start`) */
  links: TimelineLink[];
  /** steps from `start` to each record along documented links */
  hops: Map<string, number>;
}

/**
 * Follow documented links outward from one record, in both directions, as far as they go. Only links in
 * timelineLinks.ts (each with a cited source) are walked: shared themes, regions or dates are never followed. A record
 * with no documented link gives a trace of that record alone. The result says which entries the collection connects by
 * cited statements; it does not say that one caused or produced another.
 */
export function traceLinks(start: string, records: readonly TimelineRecord[], links: readonly TimelineLink[]): Trace {
  const byId = new Map(records.map((r) => [r.id, r]));
  const hops = new Map<string, number>();
  const walked: TimelineLink[] = [];
  if (!byId.has(start)) return { start, ids: [], links: [], hops };
  hops.set(start, 0);
  const queue = [start];
  while (queue.length) {
    const id = queue.shift()!;
    for (const l of links) {
      const other = linkOtherEnd(l, id);
      if (!other || !byId.has(other) || walked.includes(l)) continue;
      walked.push(l);
      if (!hops.has(other)) { hops.set(other, hops.get(id)! + 1); queue.push(other); }
    }
  }
  const ids = [...hops.keys()].map((id) => byId.get(id)!).sort(byStartThenId).map((r) => r.id);
  return { start, ids, links: walked, hops };
}

export interface Period { from: number; to: number }

/** True when the record's own range shares at least one year with the period (both ends inclusive). */
export const inPeriod = (r: Pick<TimelineRecord, 'start' | 'end'>, p: Period): boolean =>
  Math.max(r.start, r.end) >= Math.min(p.from, p.to) && Math.min(r.start, r.end) <= Math.max(p.from, p.to);

/**
 * Stretches of the period that no record in `records` covers, as calendar years (both ends inclusive). A gap says
 * only that THIS COLLECTION holds no entry for those years under the filters. It is not a count of anything that did
 * not happen, and nothing is estimated for it. Arithmetic runs on yearOrdinal, so the missing year 0 is no gap.
 */
export function periodGaps(records: readonly TimelineRecord[], p: Period): Period[] {
  const lo = yearOrdinal(Math.min(p.from, p.to)), hi = yearOrdinal(Math.max(p.from, p.to));
  const spans = records
    .map((r) => [Math.max(lo, yearOrdinal(Math.min(r.start, r.end))), Math.min(hi, yearOrdinal(Math.max(r.start, r.end)))] as const)
    .filter(([a, b]) => a <= b)
    .sort((x, y) => x[0] - y[0]);
  const gaps: [number, number][] = [];
  let cur = lo;
  for (const [a, b] of spans) {
    if (a > cur) gaps.push([cur, a - 1]);
    cur = Math.max(cur, b + 1);
  }
  if (cur <= hi) gaps.push([cur, hi]);
  const cal = (o: number) => (o <= 0 ? o - 1 : o);
  return gaps.map(([a, b]) => ({ from: cal(a), to: cal(b) }));
}

/** "1488 CE to 1519 CE" or "1450 CE" for a one-year gap */
export const periodText = (p: Period): string => (p.from === p.to ? fmtYear(p.from) : `${fmtYear(p.from)} to ${fmtYear(p.to)}`);
