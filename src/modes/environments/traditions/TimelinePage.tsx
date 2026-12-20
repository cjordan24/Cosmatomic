/**
 * Traditions timeline — #/traditions/timeline (Gate 31E). Dated records from research/phase31 (R8), each with the quote-
 * verified source it rests on. Dates are shown exactly as the sources state them (`dateNote`); the strip places them
 * on a logarithmic scale of years before 2026 so 12,000 years fit on one line, and says so.
 * Record types keep the cultural record (archaeological, textual, institutional) apart from scholarly interpretation.
 */
import { useMemo, useState } from 'react';
import { SourceLinks } from '@/ui/SourcesView';
import { TIMELINE, type TimelineRecord } from './timelineData';

const TYPE_LABEL: Record<TimelineRecord['recordType'], string> = {
  archaeological: 'Archaeological record', textual: 'Textual record', institutional: 'Institutional record', 'scholarly-interpretation': 'Scholarly interpretation',
};
const NOW = 2026;
const fmtYear = (y: number) => (y < 0 ? `${-y} BCE` : `${y} CE`);
const ybp = (y: number) => Math.max(1, NOW - y);

export default function TimelinePage() {
  const [theme, setTheme] = useState<string>('all');
  const [type, setType] = useState<string>('all');
  const [region, setRegion] = useState<string>('all');
  const themes = useMemo(() => [...new Set(TIMELINE.map((r) => r.theme))].sort(), []);
  const regions = useMemo(() => [...new Set(TIMELINE.map((r) => r.region))].sort(), []);
  const rows = TIMELINE.filter((r) => (theme === 'all' || r.theme === theme) && (type === 'all' || r.recordType === type) && (region === 'all' || r.region === region))
    .sort((a, b) => a.start - b.start);
  const W = 900, x = (y: number) => 20 + (1 - Math.log10(ybp(y)) / Math.log10(NOW + 12000)) * (W - 40);
  // no 1000 BCE tick: on this log scale it sits about 35 px from 0 CE and its label ran into both neighbours
  const ticks = [-10000, -3000, 0, 1000, 1500, 1900, 2000];
  return (
    <section aria-labelledby="tl-h">
      <h1 id="tl-h">Timeline of documented traditions</h1>
      <p className="note">Each entry is a record or a scholarly interpretation, labelled as such, with the source it rests on. A date is shown as its source gives it; many are approximate or debated. Records are dated events and texts, not a ranking of traditions and not a sequence of stages. Regions not listed have no entry yet; that is a gap in this collection, not in history.</p>
      <div className="chip-row" role="group" aria-label="Filters" style={{ flexWrap: 'wrap', gap: 8, margin: '10px 0' }}>
        <label>Theme <select value={theme} onChange={(e) => setTheme(e.target.value)}><option value="all">all</option>{themes.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Record type <select value={type} onChange={(e) => setType(e.target.value)}><option value="all">all</option>{Object.entries(TYPE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label>Region <select value={region} onChange={(e) => setRegion(e.target.value)}><option value="all">all</option>{regions.map((r) => <option key={r}>{r}</option>)}</select></label>
        <span className="note">{rows.length} of {TIMELINE.length} entries</span>
      </div>
      <svg viewBox={`0 0 ${W} 70`} style={{ width: '100%', maxWidth: W }} role="img" aria-label={`Overview strip: ${rows.length} entries from ${rows[0] ? fmtYear(rows[0].start) : '—'} to ${rows.length ? fmtYear(rows[rows.length - 1].start) : '—'}, logarithmic scale of years before 2026.`}>
        <line x1={20} x2={W - 20} y1={40} y2={40} stroke="var(--line)" />
        {ticks.map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1={36} y2={44} stroke="var(--text-dim)" /><text x={x(t)} y={60} fontSize={10} textAnchor="middle" fill="var(--text-dim)">{fmtYear(t)}</text></g>)}
        {rows.map((r) => <circle key={r.id} cx={x(r.start)} cy={40 - (r.end !== r.start ? 10 : 4)} r={4} fill="var(--accent)" fillOpacity={0.75}><title>{`${r.label} — ${r.dateNote}`}</title></circle>)}
        <text x={20} y={14} fontSize={10} fill="var(--text-dim)">logarithmic scale of years before 2026 (recent centuries are spread out)</text>
      </svg>
      <ol className="env-list" style={{ marginTop: 12 }}>
        {rows.map((r) => (
          <li key={r.id} style={{ borderLeft: '3px solid var(--line)', paddingLeft: 10 }}>
            <strong>{r.label}</strong> <span className="ix-kind">{TYPE_LABEL[r.recordType]}</span>
            <div className="note">{r.dateNote} · {r.region}{r.place ? ` · ${r.place}` : ''} · {r.theme}</div>
            <div>{r.summary} <SourceLinks ids={r.sources} /></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
