/**
 * Traditions timeline — #/traditions/timeline (Gate 31E; 3D archive added in Phase 32, Stage 5). Dated records from
 * research/phase31 (R8), each with the quote-verified source it rests on. Dates are shown exactly as the sources
 * state them (`dateNote`); the strip places them on a logarithmic scale of years before 2026 so 12,000 years fit on
 * one line, and says so. Record types keep the cultural record (archaeological, textual, institutional) apart from
 * scholarly interpretation.
 *
 * The archive section draws the same filtered entries in three dimensions (time x lane x record type), lets the
 * reader choose two entries and compares them. A documented link (timelineLinks.ts, generated, each with a cited
 * source) is always shown apart from a resemblance (labels two entries share in this collection). All wording about
 * a pair comes from archiveModel; this file only describes the page and how to use it.
 *
 * Address state (shareable, nothing personal): theme, type, region, sel, cmp, by, hide, links, like, flat, do,
 * trace (follow documented links from record A), from and to (a period, in calendar years; negative = BCE).
 * The address is read once per mount; an address change from outside mounts the page again (useAddressEpoch).
 * Nothing is stored or sent.
 */
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SourceLinks } from '@/ui/SourcesView';
import { use3DAvailable } from '@/rendering/Scene3D';
import { useSimQuery, type SimQuery } from '@/shared/simulation/useSimQuery';
import { TIMELINE, type TimelineRecord } from './timelineData';
import { TIMELINE_LINKS, type TimelineLink } from './timelineLinks';
import {
  NO_FILTER, TIME_TICKS, TIME_TICKS_SHORT, TYPE_LABEL, TYPE_ORDER, archiveLayout, compareRecords, comparisonText, crossTab, filterRecords, fmtYear, linkOtherEnd,
  linksFor, orderText, resemblancePairs, timeU, traceLinks, inPeriod, periodGaps, periodText, LINK_KIND_LABEL, type ArchiveFilter, type Period, type RecordType,
} from './archiveModel';
import ArchiveFlat, { LineSwatch, TypeSwatch } from './ArchiveFlat';
import { useAddressEpoch } from './useAddressEpoch';
import './archive.css';

const Archive3D = lazy(() => import('./Archive3D'));

type LanesBy = 'theme' | 'region';
type Entry = 'archive' | 'compare' | 'links' | 'regroup' | 'layers' | 'trace' | 'period';
type Picked = { a: string; b: string };
const ENTRIES: Entry[] = ['archive', 'compare', 'links', 'regroup', 'layers', 'trace', 'period'];
/** the period an address with do=period but no years opens on */
const DEFAULT_PERIOD: Period = { from: 1450, to: 1800 };
const YEAR_MIN = -12000, YEAR_MAX = 2026;
const BY_ID = new Map(TIMELINE.map((r) => [r.id, r]));
const LABELS = new Map(TIMELINE.map((r) => [r.id, r.label]));
const THEMES = [...new Set(TIMELINE.map((r) => r.theme))].sort();
const REGIONS = [...new Set(TIMELINE.map((r) => r.region))].sort();

/** how the page words each kind of documented link */
const KIND_TEXT: Record<TimelineLink['kind'], string> = {
  transmission: 'Transmission stated by the source',
  reference: 'Explicit reference stated by the source',
  continuity: 'Same dynasty or movement, named by the source',
  connection: 'Connection stated by the source',
};
/** hidden layers in the address: one letter per record type, in drawing order */
const HIDE_LETTER: Record<RecordType, string> = { archaeological: 'a', textual: 't', institutional: 'i', 'scholarly-interpretation': 's' };
const encodeHide = (hide: readonly RecordType[]) => TYPE_ORDER.filter((t) => hide.includes(t)).map((t) => HIDE_LETTER[t]).join('');
const decodeHide = (s: string): RecordType[] => TYPE_ORDER.filter((t) => s.includes(HIDE_LETTER[t]));
const RECORD_LAYERS = TYPE_ORDER.filter((t) => t !== 'scholarly-interpretation');

/** what each entry state switches on when the address gives nothing else */
const entryDefaults = (e: Entry) => ({ by: (e === 'regroup' ? 'region' : 'theme') as LanesBy, links: e === 'links' || e === 'trace', like: e === 'links', trace: e === 'trace' });

const dateRange = (r: TimelineRecord) => (r.end !== r.start ? `${fmtYear(r.start)} to ${fmtYear(r.end)}` : fmtYear(r.start));
const where = (r: TimelineRecord) => `${r.dateNote} · ${r.region}${r.place ? ` · ${r.place}` : ''} · ${r.theme}`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const isNarrow = () => typeof window !== 'undefined' && window.innerWidth < 700;

/**
 * A choice survives only if the filters let it through. Returns what is left (record B moves up when record A is
 * lost) and the sentence that tells the reader what was dropped. Used for a filter change and for the address.
 */
function keepPicked(p: Picked, f: ArchiveFilter, fromAddress = false, period: Period | null = null): { picked: Picked; notice: string } {
  const ok = new Set(filterRecords(TIMELINE, f).filter((r) => !period || inPeriod(r, period)).map((r) => r.id));
  const a = ok.has(p.a) ? p.a : '', b = ok.has(p.b) ? p.b : '';
  const lost = [p.a && !a ? 'A' : '', p.b && !b ? 'B' : ''].filter(Boolean);
  const lead = fromAddress ? 'The filters in this address do not include' : 'The filters no longer include';
  const notice = lost.length === 2 ? `${lead} records A and B, so those choices were cleared.`
    : lost.length === 1 ? `${lead} record ${lost[0]}, so that choice was cleared.${!a && b ? ' Record B is now record A.' : ''}` : '';
  return { picked: a ? { a, b } : { a: b, b: '' }, notice };
}

/** the whole view state as one address gives it (read once per mount) */
function readAddress(q: SimQuery, narrow: boolean) {
  const named = q.str('do', '', ENTRIES) as Entry | '';
  const entry: Entry = named || 'archive';
  const filter: ArchiveFilter = { theme: q.str('theme', 'all', THEMES), type: q.str('type', 'all', TYPE_ORDER), region: q.str('region', 'all', REGIONS) };
  // ids count only if they exist; the filters then decide whether they stay
  const s = q.str('sel', ''), c = q.str('cmp', '');
  const a = BY_ID.has(s) ? s : '', b = BY_ID.has(c) && c !== a ? c : '';
  const d = entryDefaults(entry);
  const periodAsked = entry === 'period' || q.str('from', '') !== '' || q.str('to', '') !== '';
  const kept = keepPicked({ a, b }, filter, true, periodAsked ? { from: q.num('from', DEFAULT_PERIOD.from, YEAR_MIN, YEAR_MAX), to: q.num('to', DEFAULT_PERIOD.to, YEAR_MIN, YEAR_MAX) } : null);
  return {
    named, entry, filter, picked: kept.picked, notice: kept.notice,
    by: q.str('by', d.by, ['theme', 'region']) as LanesBy,
    hide: decodeHide(q.str('hide', '')),
    links: q.flag('links', d.links), like: q.flag('like', d.like),
    trace: q.flag('trace', d.trace),
    period: entry === 'period' || q.str('from', '') !== '' || q.str('to', '') !== ''
      ? { from: Math.round(q.num('from', DEFAULT_PERIOD.from, YEAR_MIN, YEAR_MAX)), to: Math.round(q.num('to', DEFAULT_PERIOD.to, YEAR_MIN, YEAR_MAX)) } as Period
      : null,
    // a narrow screen starts in the flat view, which is the one that can be read there; 3D is one switch away
    flat: q.flag('flat', narrow),
  };
}

/** the guided path: each step sets a real state of the page; the wording follows the view that is on screen */
const TOUR: { title: string; text: (three: boolean) => string }[] = [
  { title: 'The whole archive', text: (three) => (three
    ? 'Every entry is drawn as one box. Time runs left to right, lanes run front to back, and the four record types sit on four layers. Turn the view with the buttons under the picture.'
    : 'Every entry is drawn as one mark. Time runs left to right, lanes run down the page, and the shape and colour of a mark show its record type.') },
  { title: 'One theme', text: () => 'The Theme filter is now set, so the picture and the list at the end of the page show only the entries filed under that theme.' },
  { title: 'One record', text: (three) => `Record A is now chosen. Its ${three ? 'box' : 'mark'} is outlined and lettered A, and the Record A panel gives its date wording, summary and source.` },
  { title: 'Compare two', text: () => 'A second entry is chosen as record B. The comparison panel puts the two side by side and says how their date ranges sit.' },
  { title: 'Documented links and resemblance', text: () => 'Both kinds of line are now drawn. A solid bright line is a link that a cited source states. A faint dashed line only joins two entries filed under the same theme: that is resemblance, not contact.' },
];

function RecordCard({ r, letter }: { r: TimelineRecord; letter?: string }) {
  return (
    <div className="arch-card">
      <div>{letter && <span className="arch-letter" aria-hidden="true">{letter}</span>}<strong>{letter && <span className="sr-only">Record {letter}: </span>}{r.label}</strong> <span className="ix-kind">{TYPE_LABEL[r.recordType]}</span></div>
      <div className="note">{where(r)}</div>
      <div>{r.summary} <SourceLinks ids={r.sources} /></div>
    </div>
  );
}

function LinkItem({ link, other, onCompare }: { link: TimelineLink; other?: TimelineRecord; onCompare?: () => void }) {
  return (
    <li>
      <span className="ix-kind">{KIND_TEXT[link.kind]}</span> <strong>{link.label}</strong>
      {other && <div className="note">With: {other.label}{onCompare && <> <button className="chip" onClick={onCompare}>Compare with this entry</button></>}</div>}
      <div>{link.summary} <SourceLinks ids={link.sources} /></div>
    </li>
  );
}

/**
 * A button that can be unavailable without leaving the tab order. A plain `disabled` button that switches itself off
 * when pressed drops the keyboard focus to the page body; this one keeps the focus and its ring, and does nothing.
 */
function SoftButton({ off, onClick, children, testId }: { off: boolean; onClick: () => void; children: ReactNode; testId?: string }) {
  return <button className="chip" data-testid={testId} aria-disabled={off || undefined} onClick={() => { if (!off) onClick(); }}>{children}</button>;
}

const focusOn = (id: string) => document.getElementById(id)?.focus();

/** An address change from outside (pasted, edited, Back or Forward on the same page) mounts the page again, so it reads the new address. */
export default function TimelinePage() {
  const epoch = useAddressEpoch();
  return <TimelineBody key={epoch} />;
}

function TimelineBody() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [compact] = useState(isNarrow);
  const [init] = useState(() => readAddress(q, compact));
  const [entry, setEntry] = useState<Entry>(init.entry);
  const [filter, setFilter] = useState<ArchiveFilter>(init.filter);
  const [period, setPeriodState] = useState<Period | null>(init.period);
  const rows = useMemo(() => filterRecords(TIMELINE, filter).filter((r) => !period || inPeriod(r, period)), [filter, period]);
  const [picked, setPicked] = useState<Picked>(init.picked);
  const [trace, setTrace] = useState(init.trace);
  const [by, setBy] = useState<LanesBy>(init.by);
  const [hide, setHide] = useState<RecordType[]>(init.hide);
  const [showLinks, setShowLinks] = useState(init.links);
  const [showLike, setShowLike] = useState(init.like);
  const [flat, setFlat] = useState(init.flat);
  const [table, setTable] = useState(init.entry === 'regroup');
  const [tour, setTour] = useState(-1);
  const [notice, setNotice] = useState(init.notice);
  const [views, setViews] = useState(0); // goes up on Reset, so the 3D picture starts again from its first camera position

  // keep the address in step; the default state gives a clean address. The flat switch is compared with this
  // screen's own default, and is left out altogether when 3D is not available (the flat chart is then the only view).
  useEffect(() => {
    const d = entryDefaults(entry);
    q.write(
      { do: entry, theme: filter.theme, type: filter.type, region: filter.region, sel: picked.a || null, cmp: picked.b || null, by, hide: encodeHide(hide) || null, links: showLinks, like: showLike, flat: has3D ? flat : null,
        trace, from: period ? period.from : null, to: period ? period.to : null },
      { do: 'archive', theme: 'all', type: 'all', region: 'all', by: d.by, links: d.links, like: d.like, flat: compact, trace: d.trace },
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry, filter, picked, by, hide, showLinks, showLike, flat, has3D, trace, period]);

  // an entry state named in the address puts the keyboard focus on the part it is about. The picture sits above the
  // layer and line switches, so for those two the section is brought to the top and the switches only take the focus.
  // An address that names a record but no entry state lands on that record's panel.
  useEffect(() => {
    const target = init.named ? { archive: 'arch-h', compare: 'arch-compare-h', links: 'arch-lines', regroup: 'arch-crosstab-h', layers: 'arch-layers', trace: 'arch-trace-h', period: 'arch-period-h' }[init.named] : init.picked.a ? 'arch-record-h' : '';
    if (!target) return;
    const el = document.getElementById(target) ?? document.getElementById('arch-h');
    el?.focus({ preventScroll: true });
    (target === 'arch-lines' || target === 'arch-layers' ? document.getElementById('arch-h') : el)?.scrollIntoView({ block: 'start' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** every change made by hand closes the guided path (its text describes the state the path set) and clears an old notice */
  const byHand = (keepNotice = '') => { setTour(-1); setNotice(keepNotice); };
  /** set the filters; a chosen entry that the new filters exclude is cleared, and the reader is told */
  const applyFilter = (f: ArchiveFilter) => {
    const kept = keepPicked(picked, f, false, period);
    setFilter(f); setPicked(kept.picked); byHand(kept.notice);
  };
  /** set or clear the period; like a filter, it clears a chosen entry that falls outside it */
  const setPeriod = (p: Period | null) => {
    const kept = keepPicked(picked, filter, false, p);
    setPeriodState(p); setPicked(kept.picked); byHand(kept.notice);
  };
  /** "none chosen" for record A while record B is chosen moves B up, as a filter does, and says so */
  const setA = (id: string) => {
    if (!id && picked.b) { setPicked({ a: picked.b, b: '' }); byHand('Record B is now record A.'); return; }
    setPicked({ a: id, b: picked.b === id ? '' : picked.b }); byHand();
  };
  const setB = (id: string) => { setPicked({ a: picked.a, b: id === picked.a ? '' : id }); byHand(); };
  /** a click in the picture: the first choice is record A, the next ones record B */
  const pick = (id: string) => { setPicked(!picked.a ? { a: id, b: '' } : id === picked.a ? picked : { a: picked.a, b: id }); byHand(); };
  const changeBy = (v: LanesBy) => { setBy(v); setTable(true); byHand(); };
  const toggleLayer = (t: RecordType) => { setHide((h) => (h.includes(t) ? h.filter((x) => x !== t) : [...h, t])); byHand(); };
  const setLayers = (h: RecordType[]) => { setHide(h); byHand(); };
  const reset = () => {
    setEntry('archive'); setFilter(NO_FILTER); setPicked({ a: '', b: '' }); setBy('theme'); setHide([]);
    setShowLinks(false); setShowLike(false); setFlat(compact); setTable(false); setTour(-1); setNotice(''); setViews((n) => n + 1);
    setTrace(false); setPeriodState(null);
  };

  /** the guided path: every step is a full state, so Back works the same way as Next. It leaves the choice of 3D or flat alone. */
  const goTour = (step: number) => {
    const s = Math.max(0, Math.min(TOUR.length - 1, step));
    const first = BY_ID.get('shang-oracle-bones') ?? TIMELINE[0];
    const sameTheme = filterRecords(TIMELINE, { theme: first.theme, type: 'all', region: 'all' }).find((r) => r.id !== first.id);
    const link = TIMELINE_LINKS[0];
    setTour(s); setNotice(''); setEntry('archive'); setBy('theme'); setHide([]); setTable(false); setTrace(false); setPeriodState(null);
    const one: ArchiveFilter = { theme: first.theme, type: 'all', region: 'all' };
    if (s === 0) { setFilter(NO_FILTER); setPicked({ a: '', b: '' }); setShowLinks(false); setShowLike(false); }
    if (s === 1) { setFilter(one); setPicked({ a: '', b: '' }); setShowLinks(false); setShowLike(false); }
    if (s === 2) { setFilter(one); setPicked({ a: first.id, b: '' }); setShowLinks(false); setShowLike(false); }
    if (s === 3) { setFilter(sameTheme ? one : NO_FILTER); setPicked({ a: first.id, b: (sameTheme ?? TIMELINE.find((r) => r.id !== first.id))?.id ?? '' }); setShowLinks(false); setShowLike(false); }
    if (s === 4) { setFilter(NO_FILTER); setPicked(link ? { a: link.from, b: link.to } : { a: first.id, b: sameTheme?.id ?? '' }); setShowLinks(true); setShowLike(true); }
  };

  const recA = picked.a ? BY_ID.get(picked.a) ?? null : null;
  const recB = picked.b ? BY_ID.get(picked.b) ?? null : null;
  const hidden = useMemo(() => new Set(hide), [hide]);
  const layout = useMemo(() => archiveLayout(rows, by), [rows, by]);
  const frame = useMemo(() => archiveLayout(TIMELINE, by), [by]);
  const drawn = useMemo(() => new Set(rows.filter((r) => !hidden.has(r.recordType)).map((r) => r.id)), [rows, hidden]);
  // the trace walks the whole collection (a filter does not cut a cited link); only what is drawn can be shown in the picture
  const traced = useMemo(() => (trace && picked.a ? traceLinks(picked.a, TIMELINE, TIMELINE_LINKS) : null), [trace, picked.a]);
  const marked = useMemo(() => new Set(traced ? traced.ids : []), [traced]);
  const linkPairs = useMemo(() => {
    const pool = traced ? traced.links : showLinks ? TIMELINE_LINKS : [];
    return pool.filter((l) => drawn.has(l.from) && drawn.has(l.to)).map((l) => [l.from, l.to] as const);
  }, [showLinks, drawn, traced]);
  const gaps = useMemo(() => (period ? periodGaps(rows, period) : []), [rows, period]);
  // a pair that already has its documented link drawn gets no dashed line as well, so the two kinds never lie on top of each other
  const likePairs = useMemo(() => {
    if (!showLike) return [];
    const linked = new Set(linkPairs.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
    return resemblancePairs(rows.filter((r) => drawn.has(r.id))).filter(([a, b]) => !linked.has(`${a}|${b}`));
  }, [showLike, rows, drawn, linkPairs]);
  const comparison = useMemo(() => (recA && recB ? compareRecords(recA, recB, TIMELINE_LINKS) : null), [recA, recB]);
  const linksA = useMemo(() => (recA ? linksFor(recA.id, TIMELINE_LINKS) : []), [recA]);
  const tab = useMemo(() => crossTab(TIMELINE, by, 'type'), [by]);

  const three = has3D && !flat;
  const filtered = filter.theme !== 'all' || filter.type !== 'all' || filter.region !== 'all';
  const shownLayers = TYPE_ORDER.filter((t) => !hidden.has(t));
  const description = [
    `${plural(drawn.size, 'entry', 'entries')} of ${TIMELINE.length} drawn, one ${three ? 'box' : 'mark'} each.`,
    'Time runs left to right on a logarithmic scale of years before 2026.',
    `Lanes by ${by} that hold an entry under the filters: ${layout.lanes.length ? layout.lanes.join(', ') : 'none'}.`,
    three
      ? `Layers from the bottom up (an order for drawing, not a ranking): ${shownLayers.length ? shownLayers.map((t) => TYPE_LABEL[t]).join(', ') : 'none'}.`
      : `Record types shown: ${shownLayers.length ? shownLayers.map((t) => TYPE_LABEL[t]).join(', ') : 'none'}.`,
    hide.length ? `Hidden: ${TYPE_ORDER.filter((t) => hidden.has(t)).map((t) => TYPE_LABEL[t]).join(', ')}.` : '',
    recA ? `Record A: ${recA.label} (${recA.dateNote}).` : 'No record is chosen.',
    recB ? `Record B: ${recB.label} (${recB.dateNote}).` : '',
    comparison ? `${orderText(comparison)} ${comparisonText(comparison)}` : '',
    traced ? `Trace from record A: ${plural(traced.ids.length, 'entry', 'entries')} joined by ${plural(traced.links.length, 'documented link', 'documented links')}, highlighted; links drawn as solid lines.`
      : showLinks ? `${plural(linkPairs.length, 'documented link', 'documented links')} drawn as solid lines.` : '',
    showLike ? `${plural(likePairs.length, 'same-theme resemblance', 'same-theme resemblances')} drawn as faint dashed lines: resemblance only, not contact.` : '',
    period ? `Period ${periodText(period)}: ${plural(rows.length, 'entry', 'entries')}; ${plural(gaps.length, 'stretch', 'stretches')} with no entry in this collection.` : '',
  ].filter(Boolean).join(' ');
  // the short line a screen reader hears after a change; the full description above stays available but is not re-read
  const status = [
    `${plural(drawn.size, 'entry', 'entries')} of ${TIMELINE.length} drawn.`,
    recA ? `Record A: ${recA.label}.` : '',
    recB ? `Record B: ${recB.label}.` : '',
    traced ? `Trace: ${plural(traced.ids.length, 'entry', 'entries')}, ${plural(traced.links.length, 'documented link', 'documented links')}.` : showLinks ? `${plural(linkPairs.length, 'documented link', 'documented links')} drawn.` : '',
    showLike ? `${plural(likePairs.length, 'resemblance line', 'resemblance lines')} drawn: resemblance only.` : '',
    period ? `Period ${periodText(period)}: ${plural(rows.length, 'entry', 'entries')}.` : '',
  ].filter(Boolean).join(' ');

  const W = compact ? 360 : 900, x = (y: number) => 20 + timeU(y) * (W - 40);
  const stripLabels = compact ? TIME_TICKS_SHORT : TIME_TICKS;
  const flatView = <ArchiveFlat description={description} layout={layout} hidden={hidden} selA={picked.a || null} selB={picked.b || null} links={linkPairs} likes={likePairs} labels={LABELS} onPick={pick} marked={marked} />;
  const option = (r: TimelineRecord) => <option key={r.id} value={r.id}>{r.label} ({dateRange(r)})</option>;
  const rowKey = by === 'theme' ? 'theme' : 'region';
  const otherKey = by === 'theme' ? 'region' : 'theme';

  return (
    <section aria-labelledby="tl-h">
      <h1 id="tl-h">Timeline of documented traditions</h1>
      <p className="note">Each entry is a record or a scholarly interpretation, labelled as such, with the source it rests on. A date is shown as its source gives it; many are approximate or debated. Records are dated events and texts, not a ranking of traditions and not a sequence of stages. Regions not listed have no entry yet; that is a gap in this collection, not in history.</p>
      <div className="chip-row" role="group" aria-label="Filters" style={{ flexWrap: 'wrap', gap: 8, margin: '10px 0' }}>
        <label>Theme <select value={filter.theme} onChange={(e) => applyFilter({ ...filter, theme: e.target.value })}><option value="all">all</option>{THEMES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Record type <select value={filter.type} onChange={(e) => applyFilter({ ...filter, type: e.target.value })}><option value="all">all</option>{TYPE_ORDER.map((k) => <option key={k} value={k}>{TYPE_LABEL[k]}</option>)}</select></label>
        <label>Region <select className="arch-wide-select" value={filter.region} onChange={(e) => applyFilter({ ...filter, region: e.target.value })}><option value="all">all</option>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select></label>
        <span className="note">{rows.length} of {TIMELINE.length} entries</span>
      </div>
      <svg viewBox={`0 0 ${W} 58`} style={{ width: '100%', maxWidth: W }} role="img" aria-label={`Overview strip: ${rows.length} entries from ${rows[0] ? fmtYear(rows[0].start) : '—'} to ${rows.length ? fmtYear(rows[rows.length - 1].start) : '—'}, logarithmic scale of years before 2026.`}>
        <line x1={20} x2={W - 20} y1={24} y2={24} stroke="var(--line)" />
        {/* no 1000 BCE tick: on this log scale it sits about 35 px from 1 CE and its label ran into both neighbours. A narrow strip labels fewer ticks. */}
        {TIME_TICKS.map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1={20} y2={28} stroke="var(--text-dim)" />{stripLabels.includes(t) && <text x={x(t)} y={44} fontSize={10} textAnchor="middle" fill="var(--text-dim)">{fmtYear(t)}</text>}</g>)}
        {rows.map((r) => <circle key={r.id} cx={x(r.start)} cy={24 - (r.end !== r.start ? 10 : 4)} r={4} fill="var(--accent)" fillOpacity={0.75}><title>{`${r.label} — ${r.dateNote}`}</title></circle>)}
      </svg>
      <p className="note arch-strip-note">The strip uses a logarithmic scale of years before 2026, so recent centuries are spread out.</p>

      <section className="arch" id="archive-section" data-testid="archive-section" aria-labelledby="arch-h">
        <h2 id="arch-h" tabIndex={-1}>{three ? 'Archive in three dimensions' : 'Archive as a flat chart'}</h2>
        <p className="note">
          {three
            ? `The same entries as boxes: time left to right, one lane per ${by} label, one layer per record type. Click a box to choose record A, then another for record B.`
            : `The same entries as marks: time left to right, one lane per ${by} label. Click a mark to choose record A, then another for record B.`}
        </p>
        <details className="arch-how">
          <summary>How to read the picture</summary>
          {three
            ? <p className="note">Time runs on the same logarithmic scale as the strip above. Lanes run front to back; every lane of the collection stays in place, so a filter only removes boxes. The four record types sit on four layers: that is an order for drawing, not a ranking. A chosen box is outlined, carries its letter, and has a line down to the time axis. The buttons under the picture turn and zoom it, and Reset view puts it back. Flat view draws the same state as a flat chart, which is easier to read on a small screen.</p>
            : <p className="note">Time runs on the same logarithmic scale as the strip above. Lanes run down the page; only lanes that hold an entry under the filters are drawn. The shape and colour of a mark show its record type, as in the Layers list below. A chosen mark has a white outline and its letter.{has3D ? ' Untick Flat view to see the same state in three dimensions.' : ''}</p>}
        </details>

        {drawn.size === 0 ? (
          <div className="arch-scene arch-empty" data-renderer="none" role="status">
            <p>{rows.length === 0 ? 'No entry is drawn: the filters leave nothing to show.' : 'No entry is drawn: every layer that holds an entry under the filters is switched off.'}</p>
            <div className="chip-row">
              {filtered && <button className="chip" onClick={() => { applyFilter(NO_FILTER); focusOn('arch-h'); }}>Clear the filters</button>}
              {hide.length > 0 && <button className="chip" onClick={() => { setLayers([]); focusOn('arch-h'); }}>Show all four layers</button>}
            </div>
          </div>
        ) : (
          <div className="arch-scene" data-renderer={three ? '3d' : '2d'}>
            {three ? (
              <Suspense fallback={<div className="arch-loading note" role="status">Loading the 3D archive</div>}>
                <Archive3D key={views} description={description} announce="" fallback={flatView} layout={layout} frame={frame} hidden={hidden} selA={picked.a || null} selB={picked.b || null} links={linkPairs} likes={likePairs} labels={LABELS} onPick={pick} lanesBy={by} compact={compact} marked={marked} />
              </Suspense>
            ) : <div className="scene3d scene3d-fallback" data-renderer="2d">{flatView}</div>}
          </div>
        )}
        <p className="sr-only" role="status" data-testid="archive-status">{status}</p>
        {three && compact && drawn.size > 0 && (
          <p className="note">On a screen this narrow the picture carries no names. Layers from the bottom up: {shownLayers.map((t) => TYPE_LABEL[t]).join(', ') || 'none'}. Lanes from back to front: {frame.lanes.join(', ')}. A drag inside the picture turns it; to scroll the page, swipe outside the picture.</p>
        )}

        {notice && <p className="note warn" role="status" data-testid="archive-notice">{notice}</p>}

        <div className="arch-controls">
          <label className="arch-pick">Record A
            <select data-testid="archive-a" value={picked.a} onChange={(e) => setA(e.target.value)}>
              <option value="">none chosen</option>{rows.map(option)}
            </select>
          </label>
          <label className="arch-pick">Compare with (record B)
            <select data-testid="archive-b" value={picked.b} onChange={(e) => setB(e.target.value)} disabled={!recA}>
              <option value="">none chosen</option>{rows.filter((r) => r.id !== picked.a).map(option)}
            </select>
          </label>
          <label className="arch-pick arch-pick-short">Group lanes by
            <select data-testid="archive-by" value={by} onChange={(e) => changeBy(e.target.value as LanesBy)}>
              <option value="theme">theme</option><option value="region">region</option>
            </select>
          </label>
          <div className="chip-row arch-buttons">
            <button className="chip" onClick={() => { setPicked({ a: picked.b, b: picked.a }); byHand(); }} disabled={!recA || !recB}>Swap A and B</button>
            <SoftButton off={!recA} onClick={() => { setPicked({ a: '', b: '' }); byHand(); }}>Clear the choice</SoftButton>
            <button className="chip" data-testid="archive-reset" onClick={reset}>Reset</button>
            <label className="arch-check"><input type="checkbox" data-testid="archive-flat" checked={flat || !has3D} disabled={!has3D} onChange={(e) => { setFlat(e.target.checked); byHand(); }} />Flat view</label>
            <label className="arch-check"><input type="checkbox" data-testid="archive-trace" checked={trace} onChange={(e) => { setTrace(e.target.checked); byHand(); }} />Trace documented links from record A</label>
          </div>
          {!has3D && <p className="note arch-legend">3D is not available here, so the flat chart is the only view.</p>}
        </div>

        <fieldset className="arch-set" id="arch-layers" tabIndex={-1}>
          <legend>Layers (record types; an order for drawing, not a ranking)</legend>
          {TYPE_ORDER.map((t) => (
            <label key={t} className="arch-check"><input type="checkbox" data-testid={`archive-layer-${HIDE_LETTER[t]}`} checked={!hidden.has(t)} onChange={() => toggleLayer(t)} /><TypeSwatch type={t} />{TYPE_LABEL[t]}</label>
          ))}
          <span className="chip-row">
            <SoftButton off={hide.length === 0} onClick={() => setLayers([])}>All four layers</SoftButton>
            <button className="chip" onClick={() => setLayers(['scholarly-interpretation'])}>The three record layers only</button>
            <button className="chip" onClick={() => setLayers(RECORD_LAYERS)}>Scholarly interpretation only</button>
          </span>
        </fieldset>

        <fieldset className="arch-set" id="arch-lines" tabIndex={-1}>
          <legend>Lines between entries</legend>
          <label className="arch-check"><input type="checkbox" data-testid="archive-links" checked={showLinks} onChange={(e) => { setShowLinks(e.target.checked); byHand(); }} /><LineSwatch kind="link" />Documented links (cited)</label>
          <label className="arch-check"><input type="checkbox" data-testid="archive-like" checked={showLike} onChange={(e) => { setShowLike(e.target.checked); byHand(); }} /><LineSwatch kind="like" />Same-theme resemblances (not contact)</label>
          <p className="note arch-legend" data-testid="archive-legend">
            A solid bright line joins two entries only where a cited source in this collection states the link.{' '}
            {TIMELINE_LINKS.length === 0
              ? 'No documented links are recorded in this collection yet.'
              : showLinks ? `${plural(linkPairs.length, 'documented link', 'documented links')} drawn among the entries shown (${TIMELINE_LINKS.length} recorded in all).` : `${plural(TIMELINE_LINKS.length, 'documented link is', 'documented links are')} recorded in all.`}{' '}
            A faint dashed line joins two entries filed under the same theme here. That is resemblance only: it is not evidence that one reached the other.{showLike ? ` ${plural(likePairs.length, 'resemblance line', 'resemblance lines')} drawn.${showLinks ? ' A pair whose documented link is drawn gets no dashed line as well.' : ''}` : ''}
          </p>
        </fieldset>

        <fieldset className="arch-set" id="arch-period" data-testid="archive-period">
          <legend id="arch-period-h" tabIndex={-1}>Period</legend>
          <label className="arch-check"><input type="checkbox" data-testid="archive-period-on" checked={!!period} onChange={(e) => setPeriod(e.target.checked ? DEFAULT_PERIOD : null)} />Only entries that fall in a period</label>
          {period && (
            <>
              <label className="arch-pick arch-pick-short">From (year; negative = BCE)
                <input type="number" data-testid="archive-from" step={10} min={YEAR_MIN} max={YEAR_MAX} value={period.from}
                  onChange={(e) => { const v = Math.round(Number(e.target.value)); if (Number.isFinite(v)) setPeriod({ from: Math.max(YEAR_MIN, Math.min(YEAR_MAX, v)), to: period.to }); }} />
              </label>
              <label className="arch-pick arch-pick-short">To
                <input type="number" data-testid="archive-to" step={10} min={YEAR_MIN} max={YEAR_MAX} value={period.to}
                  onChange={(e) => { const v = Math.round(Number(e.target.value)); if (Number.isFinite(v)) setPeriod({ from: period.from, to: Math.max(YEAR_MIN, Math.min(YEAR_MAX, v)) }); }} />
              </label>
              <div role="status" data-testid="archive-gaps">
                <p>{plural(rows.length, 'entry', 'entries')} under the filters fall in {periodText({ from: Math.min(period.from, period.to), to: Math.max(period.from, period.to) })}.</p>
                {gaps.length
                  ? <><p>Years in this period that no entry here covers:</p><ul className="arch-gaps">{gaps.map((g) => <li key={g.from}>{periodText(g)}</li>)}</ul></>
                  : <p>Every year of the period is covered by at least one entry.</p>}
                <p className="note">A gap means only that this collection holds no entry for those years under the filters. It is not a count of events that did not happen, and no missing total is estimated. Numbers of trials or deaths appear only where an entry’s own source states them.</p>
              </div>
            </>
          )}
        </fieldset>

        <div className="arch-tour" role="group" aria-label="Guided path">
          <div className="arch-tour-text" aria-live="polite" data-testid="archive-tour-text">
            {tour < 0
              ? <><strong>Guided path</strong> <span className="note">Five steps through this section. Each step sets the controls for you.</span></>
              : <><strong>Step {tour + 1} of {TOUR.length}: {TOUR[tour].title}</strong> <span>{TOUR[tour].text(three)}</span></>}
          </div>
          <div className="chip-row">
            <SoftButton testId="archive-tour-back" off={tour <= 0} onClick={() => goTour(tour - 1)}>Back</SoftButton>
            <SoftButton testId="archive-tour-next" off={tour >= TOUR.length - 1} onClick={() => goTour(tour + 1)}>{tour < 0 ? 'Start' : 'Next'}</SoftButton>
            {tour >= 0 && <button className="chip" onClick={() => { setTour(-1); document.querySelector<HTMLElement>('[data-testid="archive-tour-next"]')?.focus(); }}>Close the path</button>}
          </div>
        </div>

        <div className="arch-panel" data-testid="archive-selected">
          <h3 id="arch-record-h" tabIndex={-1}>Record A</h3>
          {recA ? (
            <>
              <RecordCard r={recA} letter="A" />
              {hidden.has(recA.recordType) && <p className="note">Its layer is switched off, so it is not drawn.</p>}
              <h4>Documented links that touch this entry</h4>
              {linksA.length
                ? <ul className="arch-links">{linksA.map((l) => { const o = BY_ID.get(linkOtherEnd(l, recA.id) ?? ''); return <LinkItem key={l.id} link={l} other={o} onCompare={o && rows.includes(o) && o.id !== picked.b ? () => { setB(o.id); focusOn('arch-compare-h'); } : undefined} />; })}</ul>
                : <p className="note">{TIMELINE_LINKS.length === 0 ? 'No documented links are recorded in this collection yet.' : 'No documented link in this collection touches this entry.'}</p>}
            </>
          ) : <p className="note">No record is chosen. Use the Record A list, or click an entry in the picture.</p>}
        </div>

        <div className="arch-panel" data-testid="archive-trace-panel">
          <h3 id="arch-trace-h" tabIndex={-1}>Trace of documented links</h3>
          {traced && recA ? (
            <div role="status">
              <p data-testid="archive-trace-summary">
                {traced.links.length
                  ? `From ${recA.label}, ${plural(traced.links.length, 'documented link leads', 'documented links lead')} to ${plural(traced.ids.length - 1, 'other entry', 'other entries')}. Each step below rests on its own cited source.`
                  : `No documented link in this collection touches ${recA.label}, so the trace stops at this entry.`}
                {traced.ids.some((id) => !drawn.has(id)) ? ' Some entries of the trace are outside the filters or layers, so they are listed here but not drawn.' : ''}
              </p>
              <ol className="arch-trace">
                {traced.ids.map((id) => {
                  const r = BY_ID.get(id)!;
                  const via = traced.links.filter((l) => l.from === id || l.to === id);
                  return (
                    <li key={id} data-record={id}>
                      <strong>{r.label}</strong> <span className="ix-kind">{TYPE_LABEL[r.recordType]}</span> <span className="note">{r.dateNote} · {r.region}{id === recA.id ? ' · start of the trace' : ` · ${plural(traced.hops.get(id)!, 'step', 'steps')} from the start`}</span>
                      {via.length > 0 && <ul className="arch-links">{via.filter((l) => l.from === id).map((l) => (
                        <li key={l.id}><span className="ix-kind">{LINK_KIND_LABEL[l.kind]}</span> to {BY_ID.get(l.to)?.label}: {l.summary} <SourceLinks ids={l.sources} /></li>
                      ))}</ul>}
                    </li>
                  );
                })}
              </ol>
              <p className="note">The trace follows only links that a cited source states. It shows which entries the collection connects, step by step; it does not say that one entry caused another, and entries that merely share a theme are not followed.</p>
            </div>
          ) : <p className="note">{trace ? 'Choose record A to trace the documented links that start or end at it.' : 'Tick “Trace documented links from record A” to follow the cited links outward from record A, step by step.'}</p>}
        </div>

        <div className="arch-panel" data-testid="archive-compare">
          <h3 id="arch-compare-h" tabIndex={-1}>Comparison of two entries</h3>
          {comparison && recA && recB && <div className="arch-pair"><RecordCard r={recA} letter="A" /><RecordCard r={recB} letter="B" /></div>}
          {/* one status region, so the result of a comparison is announced in both views, once */}
          <div role="status" data-testid="archive-compare-live">
            {comparison && recA && recB ? (
              <>
                <h4>How the dates sit</h4>
                <p data-testid="archive-dates">
                  {comparison.order === 'overlap' ? 'Overlap. ' : `Earlier: ${(comparison.order === 'a-earlier' ? recA : recB).label}. Later: ${(comparison.order === 'a-earlier' ? recB : recA).label}. Gap: ${comparison.gapYears.toLocaleString('en-GB')} ${comparison.gapYears === 1 ? 'year' : 'years'}. `}
                  {orderText(comparison)} <span className="note">Counted from the start and end years this collection holds for each entry; the sources give many dates as approximate.</span>
                </p>
                <div className="arch-block arch-block-link" data-testid="archive-documented">
                  <h4><LineSwatch kind="link" />Documented link</h4>
                  {comparison.documented.length
                    ? <ul className="arch-links">{comparison.documented.map((l) => <LinkItem key={l.id} link={l} />)}</ul>
                    : <p>{comparisonText(comparison)}</p>}
                </div>
              </>
            ) : <p className="note">Choose record A and record B to compare two entries side by side.</p>}
          </div>
          {comparison && (
            <div className="arch-block arch-block-like" data-testid="archive-resemblance">
              <h4><LineSwatch kind="like" />Resemblances (not evidence of contact)</h4>
              {comparison.resemblances.length
                ? <ul>{comparison.resemblances.map((s) => <li key={s}>{s}</li>)}</ul>
                : <p className="note">The two entries share no theme label, record type, region label, dates or cited source in this collection.</p>}
            </div>
          )}
        </div>

        <div className="arch-panel" data-testid="archive-crosstab">
          <h3 id="arch-crosstab-h" tabIndex={-1}>The same entries, grouped</h3>
          {table ? (
            <>
              <p className="note">All {TIMELINE.length} entries counted by {rowKey} label and record type. Change “Group lanes by” and the same entries fall into different groups. A number is a button: it sets the filters to that cell.</p>
              <div className="arch-scroll-wrap">
                <p className="note arch-scroll-hint">The table is wider than the screen. Swipe sideways to see the rest.</p>
                <div className="arch-table-scroll" tabIndex={0} role="group" aria-label="Table of counts. Scrolls sideways on a narrow screen.">
                  <table className="arch-table">
                    <caption className="sr-only">Number of entries in this collection by {rowKey} label (rows) and record type (columns)</caption>
                    <thead><tr><th scope="col">{rowKey === 'theme' ? 'Theme' : 'Region'}</th>{tab.cols.map((c) => <th key={c} scope="col">{TYPE_LABEL[c as RecordType]}</th>)}</tr></thead>
                    <tbody>
                      {tab.rows.map((row, i) => (
                        <tr key={row}>
                          <th scope="row">{row}</th>
                          {tab.cols.map((c, j) => {
                            // pressed only while the filters are exactly what this cell sets
                            const on = filter[rowKey] === row && filter.type === c && filter[otherKey] === 'all';
                            return (
                              <td key={c}>{tab.counts[i][j] > 0
                                ? <button className={`chip${on ? ' active' : ''}`} aria-pressed={on} aria-label={`${plural(tab.counts[i][j], 'entry', 'entries')}: ${row}, ${TYPE_LABEL[c as RecordType]}. Set the filters to this cell.`}
                                    onClick={() => applyFilter({ theme: rowKey === 'theme' ? row : 'all', region: rowKey === 'region' ? row : 'all', type: c })}>{tab.counts[i][j]}</button>
                                : <span className="note">0</span>}</td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="chip-row">
                <SoftButton off={!filtered} onClick={() => applyFilter(NO_FILTER)}>Clear the filters</SoftButton>
                <button className="chip" onClick={() => { setTable(false); focusOn('arch-crosstab-h'); }}>Hide the table</button>
              </div>
            </>
          ) : <p className="note"><button className="chip" onClick={() => { setTable(true); focusOn('arch-crosstab-h'); }}>Show the table of counts</button> It also opens when “Group lanes by” changes.</p>}
        </div>
      </section>

      <h2 className="arch-list-h">Entries in date order</h2>
      <ol className="env-list" style={{ marginTop: 12 }}>
        {rows.map((r) => (
          <li key={r.id} style={{ borderLeft: '3px solid var(--line)', paddingLeft: 10 }}>
            <strong>{r.label}</strong> <span className="ix-kind">{TYPE_LABEL[r.recordType]}</span>
            <div className="note">{where(r)}</div>
            <div>{r.summary} <SourceLinks ids={r.sources} /></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
