/**
 * Traditions archive, flat view (Phase 32, Stage 5). An SVG drawing of the same state the 3D archive shows: lanes
 * down the page, time across on the same logarithmic scale as the overview strip, one mark per entry. Record type is
 * shown by colour AND by shape or stroke pattern, so it does not rest on colour alone. Chosen entries get a white
 * outline and the letter A or B; the other marks are not dimmed, so every mark keeps its contrast. Documented links are solid bright lines; same-theme resemblances are faint dashed
 * lines. It is the fallback when WebGL is missing or switched off, and the "Flat view" toggle.
 *
 * Also holds the drawing constants and the slot placement that the 3D renderer shares, so the two views agree.
 * No three.js here. Nothing is stored or sent.
 */
import { TIME_TICKS, TYPE_LABEL, TYPE_ORDER, fmtYear, timeU, type ArchiveBar, type ArchiveLayout, type RecordType } from './archiveModel';

/** record-type colours; they differ in lightness as well as hue (dark to light in drawing order) */
export const TYPE_COLOUR: Record<RecordType, string> = {
  archaeological: '#b4552d',
  textual: '#3f93dc',
  institutional: '#5fd09a',
  'scholarly-interpretation': '#f4edd2',
};
export const LINK_COLOUR = '#ffd34d';
export const LIKE_COLOUR = '#a9b4d6';
export const PICK_COLOUR = '#ffffff';
/** smallest drawn width of an entry, as a share of the time axis, so single-year entries stay visible */
export const MIN_U = 0.012;

export interface PlacedBar extends ArchiveBar { slot: number; w1: number }

/**
 * Entries that would cover one another (same cell, overlapping drawn ranges) are put in separate slots. `cellOf`
 * says which entries share a cell: lane and layer in 3D, lane alone in the flat view. Returns the bars with their
 * slot and drawn end (`w1`), and the number of slots each cell needs.
 */
export function placeBars(bars: readonly ArchiveBar[], cellOf: (b: ArchiveBar) => string, minU = MIN_U): { bars: PlacedBar[]; slots: Map<string, number> } {
  const ends = new Map<string, number[]>();
  const out: PlacedBar[] = [];
  for (const b of [...bars].sort((p, q) => p.u0 - q.u0 || (p.id < q.id ? -1 : 1))) {
    const key = cellOf(b), w1 = Math.max(b.u1, b.u0 + minU);
    const e = ends.get(key) ?? [];
    let slot = e.findIndex((end) => end + 0.004 < b.u0);
    if (slot < 0) slot = e.length;
    e[slot] = w1; ends.set(key, e);
    out.push({ ...b, slot, w1 });
  }
  return { bars: out, slots: new Map([...ends].map(([k, e]) => [k, e.length])) };
}

/** one small mark in the style of a record type (used by the flat view and by the legend) */
export function TypeMark({ type, x, y, w, h = 8 }: { type: RecordType; x: number; y: number; w: number; h?: number }) {
  const c = TYPE_COLOUR[type];
  if (type === 'archaeological') return <rect x={x} y={y} width={w} height={h} fill={c} />;
  if (type === 'textual') return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} />;
  if (type === 'institutional') return <rect x={x + 1} y={y + 1} width={Math.max(1, w - 2)} height={h - 2} fill="none" stroke={c} strokeWidth={2} />;
  return <rect x={x + 0.75} y={y + 0.75} width={Math.max(1, w - 1.5)} height={h - 1.5} fill="none" stroke={c} strokeWidth={1.5} strokeDasharray="3 2" />;
}

/** legend swatch for a record type */
export function TypeSwatch({ type }: { type: RecordType }) {
  return <svg className="arch-swatch" viewBox="0 0 26 10" width={26} height={10} aria-hidden="true"><TypeMark type={type} x={1} y={1} w={24} /></svg>;
}
/** legend swatch for the two kinds of line */
export function LineSwatch({ kind }: { kind: 'link' | 'like' }) {
  return (
    <svg className="arch-swatch" viewBox="0 0 26 10" width={26} height={10} aria-hidden="true">
      {kind === 'link'
        ? <line x1={1} x2={25} y1={5} y2={5} stroke={LINK_COLOUR} strokeWidth={2.5} />
        : <line x1={1} x2={25} y1={5} y2={5} stroke={LIKE_COLOUR} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.8} />}
    </svg>
  );
}

export interface ArchiveSceneProps {
  /** what is shown now, in words */
  description: string;
  layout: ArchiveLayout;
  /** record types that are switched off */
  hidden: ReadonlySet<RecordType>;
  selA: string | null;
  selB: string | null;
  /** documented links to draw, as pairs of entry ids */
  links: readonly (readonly [string, string])[];
  /** same-theme resemblances to draw, as pairs of entry ids */
  likes: readonly (readonly [string, string])[];
  /** entry id to its label, for tooltips */
  labels: ReadonlyMap<string, string>;
  onPick?: (id: string) => void;
  /** entries to highlight (a trace of documented links); optional */
  marked?: ReadonlySet<string>;
}

const W = 900, PAD = 20, BAR = 9, STEP = 13, HEAD = 21, TOP = 34;
const X = (u: number) => PAD + u * (W - 2 * PAD);

export default function ArchiveFlat({ description, layout, hidden, selA, selB, links, likes, labels, onPick, marked }: ArchiveSceneProps) {
  const shown = layout.bars.filter((b) => !hidden.has(layout.layers[b.layer]));
  const { bars, slots } = placeBars(shown, (b) => String(b.lane));
  // lane bands, top to bottom
  const laneY: number[] = [];
  let y = TOP;
  layout.lanes.forEach((_, i) => { laneY[i] = y; y += HEAD + Math.max(1, slots.get(String(i)) ?? 1) * STEP + 6; });
  const H = y + 22;
  const box = new Map(bars.map((b) => {
    const x0 = X(b.u0), x1 = Math.max(X(b.w1), x0 + 6);
    return [b.id, { x: x0, y: laneY[b.lane] + HEAD + b.slot * STEP, w: x1 - x0, type: layout.layers[b.layer] }] as const;
  }));
  const mid = (id: string) => { const r = box.get(id); return r ? { x: r.x + r.w / 2, y: r.y + BAR / 2 } : null; };
  const seg = (pairs: readonly (readonly [string, string])[]) => pairs.flatMap(([a, b]) => { const p = mid(a), q = mid(b); return p && q ? [{ k: `${a}|${b}`, p, q }] : []; });
  return (
    <div className="arch-scroll-wrap">
    <p className="note arch-scroll-hint">The chart is wider than the screen. Swipe sideways to see the rest.</p>
    <div className="arch-flat-scroll" tabIndex={0} role="group" aria-label="Flat view of the archive. Scrolls sideways on a narrow screen.">
      <svg className="arch-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Flat chart of the archive">
        <desc>{description}</desc>
        <text x={PAD} y={12} fontSize={11} fill="var(--text-dim)">Time runs left to right (logarithmic scale). Lanes run down the page.</text>
        {TIME_TICKS.map((t) => (
          <g key={t}>
            <line x1={X(timeU(t))} x2={X(timeU(t))} y1={TOP - 6} y2={H - 20} stroke="var(--line)" />
            <text x={X(timeU(t))} y={H - 6} fontSize={11} textAnchor="middle" fill="var(--text-dim)">{fmtYear(t)}</text>
          </g>
        ))}
        {layout.lanes.map((lane, i) => (
          <g key={lane}>
            <line x1={PAD} x2={W - PAD} y1={laneY[i] + 2} y2={laneY[i] + 2} stroke="var(--line)" />
            <text x={PAD} y={laneY[i] + 13} fontSize={11} fill="var(--text)">{lane}</text>
          </g>
        ))}
        {seg(likes).map(({ k, p, q }) => <line key={`r${k}`} className="arch-like-line" x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={LIKE_COLOUR} strokeWidth={1} strokeDasharray="4 4" opacity={0.5} />)}
        {bars.map((b) => {
          const r = box.get(b.id)!;
          const picked = b.id === selA || b.id === selB;
          return (
            <g key={b.id} data-record={b.id} onClick={onPick ? () => onPick(b.id) : undefined} style={onPick ? { cursor: 'pointer' } : undefined}>
              <title>{labels.get(b.id) ?? b.id}</title>
              {/* a wider invisible target, so short marks can be clicked */}
              <rect x={r.x - 3} y={r.y - 2} width={r.w + 6} height={BAR + 4} fill="transparent" />
              <TypeMark type={r.type} x={r.x} y={r.y} w={r.w} h={BAR} />
              {picked && <rect x={r.x - 2.5} y={r.y - 2.5} width={r.w + 5} height={BAR + 5} fill="none" stroke={PICK_COLOUR} strokeWidth={2} />}
              {!picked && marked?.has(b.id) && <rect className="arch-marked" x={r.x - 2.5} y={r.y - 2.5} width={r.w + 5} height={BAR + 5} fill="none" stroke={LINK_COLOUR} strokeWidth={1.5} strokeDasharray="3 2" />}
            </g>
          );
        })}
        {seg(links).map(({ k, p, q }) => <line key={`d${k}`} className="arch-link-line" x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={LINK_COLOUR} strokeWidth={2.5} />)}
        {[[selA, 'A'], [selB, 'B']].map(([id, letter]) => {
          const r = id ? box.get(id) : undefined;
          return r ? <text key={letter} x={r.x + r.w + 6} y={r.y + BAR} fontSize={12} fontWeight={700} fill={PICK_COLOUR} stroke="#03050c" strokeWidth={3} paintOrder="stroke">{letter}</text> : null;
        })}
      </svg>
    </div>
    </div>
  );
}

/** the four record types in drawing order, with their labels (for legends) */
export const TYPE_LEGEND = TYPE_ORDER.map((t) => ({ type: t, label: TYPE_LABEL[t] }));
