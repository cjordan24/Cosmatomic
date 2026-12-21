/**
 * Game of Life laboratory (Phase 32). One engine (src/core/simulation/life.ts), many experiments (./presets.ts).
 *
 * Address: #/<environment>/game-of-life?p=<preset>&seed=<n>&b=<edge rule>. Only the experiment, seed and edge rule are
 * shared. Drawn cells and mask guesses stay in this page.
 *
 * Every board can be drawn on: click or tap a cell, or drag to paint. With the board focused, arrow keys move a
 * cursor and Space toggles the cell under it, so drawing works without a pointer.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D, themeColor } from '@/shared/simulation/canvas';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { CONWAY, clearBlocked, getCell, liveCount, liveIn, setCell, step, type Boundary, type LifeGrid, type LifeRule } from '@/core/simulation/life';
import { SPECS } from './specs';
import { PRESETS, getPreset, seedOf, type LifePreset, type Rect } from './presets';
import './life.css';

const LifeStack3D = lazy(() => import('./LifeStack3D'));
const spec = SPECS[0];
const MAX_HISTORY = 400;
const BOUNDARIES: { value: Boundary; label: string }[] = [
  { value: 'dead', label: 'Dead edges' }, { value: 'torus', label: 'Torus (wraps both ways)' }, { value: 'cylinder', label: 'Cylinder (wraps left–right)' },
];

function diffCount(a: LifeGrid, b: LifeGrid): number { let n = 0; for (let i = 0; i < a.cells.length; i++) if (a.cells[i] !== b.cells[i]) n++; return n; }
function diffIn(a: LifeGrid, b: LifeGrid, r: Rect): number { let n = 0; for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (getCell(a, x, y) !== getCell(b, x, y)) n++; return n; }

/** blocks of k × k cells holding at least one live cell */
function occupiedGroups(g: LifeGrid, k: number): number {
  let n = 0;
  for (let by = 0; by < g.h; by += k) for (let bx = 0; bx < g.w; bx += k) {
    let any = false;
    for (let y = by; y < Math.min(g.h, by + k) && !any; y++) for (let x = bx; x < Math.min(g.w, bx + k); x++) if (getCell(g, x, y)) { any = true; break; }
    if (any) n++;
  }
  return n;
}
/** a coarse sensor image: one pixel per k × k block, lit when any cell in the block is live */
export function subsample(g: LifeGrid, k: number): LifeGrid {
  const w = Math.ceil(g.w / k), h = Math.ceil(g.h / k), out: LifeGrid = { w, h, cells: new Uint8Array(w * h) };
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (getCell(g, x, y)) out.cells[Math.floor(y / k) * w + Math.floor(x / k)] = 1;
  return out;
}

/** every live cell one column to the right, wrapping (the illustrative drift variant) */
function drift(g: LifeGrid): LifeGrid {
  const out: LifeGrid = { w: g.w, h: g.h, cells: new Uint8Array(g.w * g.h) };
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.cells[y * g.w + x]) out.cells[y * g.w + ((x + 1) % g.w)] = 1;
  return out;
}

/** live count per generation, as a small line chart */
function Curve({ series, labels, upTo }: { series: number[][]; labels: string[]; upTo: number }) {
  const W = 320, H = 90, n = Math.max(2, ...series.map((s) => s.length)), max = Math.max(1, ...series.flat());
  const colours = ['#6fd3ff', '#f5c76b'];
  return (
    <figure className="life-curve">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Live cells per generation up to generation ${upTo}: ${series.map((s, i) => `${labels[i]} now ${s[Math.min(upTo, s.length - 1)] ?? 0}, highest ${Math.max(0, ...s)}`).join('; ')}.`}>
        <rect x={0} y={0} width={W} height={H} fill="rgba(255,255,255,0.03)" />
        {series.map((s, i) => <polyline key={i} fill="none" stroke={colours[i]} strokeWidth={1.6} points={s.map((v, k) => `${(k / (n - 1)) * W},${H - 4 - (v / max) * (H - 8)}`).join(' ')} />)}
        <line x1={(upTo / (n - 1)) * W} x2={(upTo / (n - 1)) * W} y1={0} y2={H} stroke="#fff" strokeOpacity={0.4} />
      </svg>
      <figcaption className="note">Live cells per generation: {labels.map((l, i) => <span key={l} style={{ color: colours[i] }}>{i ? ' · ' : ''}{l}</span>)}</figcaption>
    </figure>
  );
}

/** the walls of a preset, one per board (null: none) */
const wallsOf = (p: LifePreset): [Uint8Array | null, Uint8Array | null] => [p.compare?.blocked?.[0]?.(p.w, p.h) ?? null, p.compare?.blocked?.[1]?.(p.w, p.h) ?? null];
/** first boards of a preset for a seed, with any wall cells cleared */
function startOf(p: LifePreset, seed: number): [LifeGrid, LifeGrid | null] {
  const [wa, wb] = wallsOf(p);
  const a = p.start(p.w, p.h, seed);
  const b = p.compare ? (p.compare.second ?? p.start)(p.w, p.h, seed) : null;
  return [wa ? clearBlocked(a, wa) : a, b && wb ? clearBlocked(b, wb) : b];
}

/** one board on a canvas, drawable */
function Board({ grid, label, onPaint, mask, guess, revealed, cursor, setCursor, view, blocked, group, spread = 1 }: {
  grid: LifeGrid; label: string;
  onPaint?: (x: number, y: number, v: number) => void;
  mask?: LifePreset['mask']; guess?: LifeGrid; revealed?: boolean;
  cursor?: [number, number] | null; setCursor?: (c: [number, number] | null) => void;
  /** an observer's window: cells outside it are drawn as unseen */
  view?: Rect;
  /** wall cells (always dead), drawn hatched */
  blocked?: Uint8Array;
  /** grouping overlay: lines every `group` cells */
  group?: number;
  /** display spacing: each cell is drawn 1/spread of its square (the grid and its neighbours are unchanged) */
  spread?: number;
}) {
  const painting = useRef<number | null>(null);
  const ref = useCanvas2D((ctx, { width, height }) => {
    const s = Math.min(width / grid.w, height / grid.h), ox = (width - s * grid.w) / 2, oy = (height - s * grid.h) / 2;
    const live = themeColor('--accent', '#6fd3ff');
    ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(ox, oy, s * grid.w, s * grid.h);
    const inMask = (x: number, y: number) => !!mask && x >= mask.x0 && x <= mask.x1 && y >= mask.y0 && y <= mask.y1;
    for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) {
      const v = getCell(grid, x, y), m = inMask(x, y);
      if (view && (x < view.x0 || x > view.x1 || y < view.y0 || y > view.y1)) { ctx.fillStyle = 'rgba(8,10,18,0.85)'; ctx.fillRect(ox + x * s, oy + y * s, s, s); continue; }
      if (blocked && blocked[y * grid.w + x]) { ctx.fillStyle = 'rgba(150,150,170,0.55)'; ctx.fillRect(ox + x * s + 0.5, oy + y * s + 0.5, s - 1, s - 1); continue; }
      if (m && !revealed) {
        ctx.fillStyle = 'rgba(120,120,140,0.35)'; ctx.fillRect(ox + x * s + 0.5, oy + y * s + 0.5, s - 1, s - 1);
        if (guess && getCell(guess, x, y)) { ctx.fillStyle = '#f5c76b'; ctx.fillRect(ox + x * s + s * 0.2, oy + y * s + s * 0.2, s * 0.6, s * 0.6); }
        continue;
      }
      if (m && revealed && guess) {
        const g = getCell(guess, x, y);
        if (v && g) ctx.fillStyle = '#5cf2a6';          // hit
        else if (v) ctx.fillStyle = '#ff8a80';           // missed
        else if (g) ctx.fillStyle = 'rgba(245,199,107,0.55)'; // extra
        else continue;
        ctx.fillRect(ox + x * s + 0.5, oy + y * s + 0.5, s - 1, s - 1);
        continue;
      }
      if (v) { const c = s / spread; ctx.fillStyle = live; ctx.fillRect(ox + x * s + (s - c) / 2 + 0.5, oy + y * s + (s - c) / 2 + 0.5, Math.max(1, c - 1), Math.max(1, c - 1)); }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
    for (let x = 0; x <= grid.w; x++) { ctx.beginPath(); ctx.moveTo(ox + x * s, oy); ctx.lineTo(ox + x * s, oy + grid.h * s); ctx.stroke(); }
    for (let y = 0; y <= grid.h; y++) { ctx.beginPath(); ctx.moveTo(ox, oy + y * s); ctx.lineTo(ox + grid.w * s, oy + y * s); ctx.stroke(); }
    if (group) {
      ctx.strokeStyle = 'rgba(245,199,107,0.55)'; ctx.lineWidth = 1.5;
      for (let x = 0; x <= grid.w; x += group) { ctx.beginPath(); ctx.moveTo(ox + x * s, oy); ctx.lineTo(ox + x * s, oy + grid.h * s); ctx.stroke(); }
      for (let y = 0; y <= grid.h; y += group) { ctx.beginPath(); ctx.moveTo(ox, oy + y * s); ctx.lineTo(ox + grid.w * s, oy + y * s); ctx.stroke(); }
    }
    if (view) { ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 1.5; ctx.strokeRect(ox + view.x0 * s, oy + view.y0 * s, (view.x1 - view.x0 + 1) * s, (view.y1 - view.y0 + 1) * s); }
    if (mask) { ctx.strokeStyle = '#f5c76b'; ctx.lineWidth = 1.5; ctx.strokeRect(ox + mask.x0 * s, oy + mask.y0 * s, (mask.x1 - mask.x0 + 1) * s, (mask.y1 - mask.y0 + 1) * s); }
    if (cursor) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(ox + cursor[0] * s + 1, oy + cursor[1] * s + 1, s - 2, s - 2); }
  }, [grid, mask, guess, revealed, cursor, view, blocked, group, spread]);

  const cellAt = (e: PointerEvent<HTMLCanvasElement>): [number, number] | null => {
    const r = e.currentTarget.getBoundingClientRect();
    const s = Math.min(r.width / grid.w, r.height / grid.h), ox = (r.width - s * grid.w) / 2, oy = (r.height - s * grid.h) / 2;
    const x = Math.floor((e.clientX - r.left - ox) / s), y = Math.floor((e.clientY - r.top - oy) / s);
    return x >= 0 && y >= 0 && x < grid.w && y < grid.h ? [x, y] : null;
  };
  const target = guess ?? grid;
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!onPaint) return; const c = cellAt(e); if (!c) return;
    const v = getCell(target, c[0], c[1]) ? 0 : 1; painting.current = v; onPaint(c[0], c[1], v);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => { if (painting.current === null || !onPaint) return; const c = cellAt(e); if (c) onPaint(c[0], c[1], painting.current); };
  const up = () => { painting.current = null; };
  const key = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (!onPaint || !setCursor) return;
    const c = cursor ?? [Math.floor(grid.w / 2), Math.floor(grid.h / 2)];
    const mv: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (mv[e.key]) { setCursor([Math.min(grid.w - 1, Math.max(0, c[0] + mv[e.key][0])), Math.min(grid.h - 1, Math.max(0, c[1] + mv[e.key][1]))]); e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'Enter') { onPaint(c[0], c[1], getCell(target, c[0], c[1]) ? 0 : 1); setCursor(c); e.preventDefault(); }
  };
  return (
    <figure className="life-board">
      <canvas ref={ref} className="life-canvas" role="img" tabIndex={onPaint ? 0 : -1}
        aria-label={`${label}: ${grid.w} by ${grid.h} cells, ${liveCount(grid)} live.${onPaint ? ' Click or tap a cell to change it; with the board focused, arrow keys move and Space toggles.' : ''}`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onBlur={() => setCursor?.(null)}
        style={{ aspectRatio: `${grid.w} / ${grid.h}`, touchAction: onPaint ? 'none' : 'auto' }} />
      <figcaption className="note">{label}</figcaption>
    </figure>
  );
}

export default function LifeLab() {
  const q = useSimQuery();
  const [preset, setPresetState] = useState<LifePreset>(() => getPreset(q.str('p', 'classic')));
  const [seed, setSeed] = useState(() => q.num('seed', seedOf(getPreset(q.str('p', 'classic'))), 0, 0xffffffff));
  const [boundary, setBoundary] = useState<Boundary>(() => q.str('b', getPreset(q.str('p', 'classic')).boundary, ['dead', 'torus', 'cylinder']) as Boundary);
  const [historyA, setHistoryA] = useState<LifeGrid[]>(() => [startOf(preset, seed)[0]]);
  const [historyB, setHistoryB] = useState<LifeGrid[]>(() => { const b = startOf(preset, seed)[1]; return b ? [b] : []; });
  const [shown, setShown] = useState(0); // generation on screen (replay)
  const [guess, setGuess] = useState<LifeGrid | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [cursorA, setCursorA] = useState<[number, number] | null>(null);
  const [cursorB, setCursorB] = useState<[number, number] | null>(null);
  const [cut, setCut] = useState(0);
  const [rule, setRule] = useState<LifeRule>(() => preset.rule);

  useEffect(() => { q.write({ p: preset.id, seed, b: boundary }, { p: 'classic', seed: seedOf(preset), b: preset.boundary }); }, [preset, seed, boundary]); // eslint-disable-line react-hooks/exhaustive-deps

  const boundaryB = preset.compare?.boundaryB ?? boundary;
  const [wallA, wallB] = useMemo(() => wallsOf(preset), [preset]);
  const windows = preset.compare?.windows;
  const cmp = preset.compare;
  const sameRun = !!(cmp?.sameRun || cmp?.spreadB || cmp?.subsampleB);
  const patch = cmp?.patch;
  const predicting = preset.presentation === 'predict';
  const latest = historyA.length - 1;
  const atLatest = shown === latest;

  const advance = () => {
    setHistoryA((h) => {
      const base = h.slice(0, shown + 1);          // stepping from a replayed generation starts a new branch
      const next = [...base, step(base[base.length - 1], rule, boundary, wallA ?? undefined)];
      return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
    });
    if (preset.compare) setHistoryB((h) => { const base = h.slice(0, shown + 1); let nb = step(base[base.length - 1], rule, boundaryB, wallB ?? undefined); if (preset.compare?.driftB && base.length % preset.compare.driftB === 0) nb = drift(nb); const next = [...base, nb]; return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next; });
    setShown((s) => Math.min(s + 1, MAX_HISTORY - 1));
    if (predicting) { setGuess(null); setRevealed(false); }
  };
  const clock = useSimClock({ dt: 1 / 8, rate: 1, autoplay: false, onStep: advance });

  const restart = (p: LifePreset, s: number) => {
    clock.pause(); clock.reset();
    const [a, b] = startOf(p, s);
    setHistoryA([a]);
    setHistoryB(b ? [b] : []);
    setShown(0); setGuess(null); setRevealed(false); setCut(0);
  };
  const choosePreset = (id: string) => { const p = getPreset(id); const s = seedOf(p); setPresetState(p); setSeed(s); setBoundary(p.boundary); setRule(p.rule); restart(p, s); };

  const gridA = historyA[Math.min(shown, latest)];
  const sampleEvery = preset.compare?.sampleEvery ?? 1;
  const shownB = preset.compare ? Math.floor(Math.min(shown, historyB.length - 1) / sampleEvery) * sampleEvery : 0;
  // two observers watch board A's own run; a sampled board is board A's run shown less often
  const gridB = preset.compare ? (windows || sameRun ? gridA : historyB[shownB]) : null;
  const viewOfA = sampleEvery !== 1 || !!windows || sameRun;
  const sensor = useMemo(() => (cmp?.subsampleB && gridB ? subsample(gridB, cmp.subsampleB) : null), [cmp, gridB]);
  // predict: the generation after the one on screen, under the (hidden) rule
  const nextA = useMemo(() => (predicting ? step(gridA, rule, boundary) : null), [predicting, gridA, rule, boundary]);

  /** drawing edits the generation on screen and drops anything recorded after it */
  const paintA = (x: number, y: number, v: number) => {
    if (wallA && wallA[y * preset.w + x]) return; // the wall cannot be drawn on
    if ((preset.presentation === 'mask' || predicting) && preset.mask && !revealed) {
      const m = preset.mask; if (x < m.x0 || x > m.x1 || y < m.y0 || y > m.y1) return;
      setGuess((g) => setCell(g ?? { w: gridA.w, h: gridA.h, cells: new Uint8Array(gridA.w * gridA.h) }, x, y, v)); return;
    }
    clock.pause();
    setHistoryA((h) => [...h.slice(0, shown), setCell(h[shown], x, y, v)]);
    if (preset.compare) setHistoryB((h) => h.slice(0, shown + 1));
  };
  const paintB = (x: number, y: number, v: number) => {
    if (viewOfA) return; // a sampled or windowed view is a view of board A's run; it is not drawn on
    if (wallB && wallB[y * preset.w + x]) return;
    clock.pause();
    setHistoryB((h) => [...h.slice(0, shown), setCell(h[shown], x, y, v)]);
    setHistoryA((h) => h.slice(0, shown + 1));
  };

  // mask scoring (this page only)
  const score = useMemo(() => {
    if ((preset.presentation !== 'mask' && !predicting) || !preset.mask) return null;
    const m = preset.mask, truth = nextA ?? gridA; let hit = 0, miss = 0, extra = 0;
    for (let y = m.y0; y <= m.y1; y++) for (let x = m.x0; x <= m.x1; x++) {
      const v = getCell(truth, x, y), g = guess ? getCell(guess, x, y) : 0;
      if (v && g) hit++; else if (v) miss++; else if (g) extra++;
    }
    return { hit, miss, extra };
  }, [preset, gridA, guess, nextA, predicting]);
  // predict: cells inside the square where the classic rule would give a different next generation
  const ruleDiff = useMemo(() => (predicting && preset.mask ? diffIn(step(gridA, CONWAY, boundary), nextA!, preset.mask) : 0), [predicting, preset, gridA, nextA, boundary]);

  const controls: ControlDef[] = [
    { kind: 'select', id: 'preset', label: 'Experiment', value: preset.id, options: PRESETS.map((p) => ({ value: p.id, label: p.key ? `${p.key} · ${p.title}` : p.title })), onChange: choosePreset },
    ...(preset.rules ? [{ kind: 'select', id: 'rule', label: 'Rule', value: rule.id, options: preset.rules.map((r) => ({ value: r.id, label: r.label })), onChange: (v: string) => { setRule(preset.rules!.find((r) => r.id === v) ?? preset.rule); setHistoryA((h) => h.slice(0, shown + 1)); setHistoryB((h) => h.slice(0, shown + 1)); } } as ControlDef] : []),
    { kind: 'select', id: 'b', label: 'Edges', value: boundary, options: BOUNDARIES, onChange: (v) => { setBoundary(v as Boundary); setHistoryA((h) => h.slice(0, shown + 1)); setHistoryB((h) => h.slice(0, shown + 1)); } },
    { kind: 'slider', id: 'gen', label: 'Generation shown (replay)', min: 0, max: latest, step: 1, value: Math.min(shown, latest), onChange: (v) => { clock.pause(); setShown(v); },
      hint: atLatest ? undefined : 'Replaying. Step or Play continues from here and replaces the later generations.' },
    ...(preset.presentation === 'stack' ? [{ kind: 'slider', id: 'cut', label: 'Cut plane (generation)', min: 0, max: latest, step: 1, value: Math.min(cut, latest), onChange: setCut } as ControlDef] : []),
  ];
  const presets: Preset[] = [
    { id: 'reseed', label: 'New seed', description: 'Same experiment, next seed', apply: () => { const s = (seed + 1) >>> 0; setSeed(s); restart(preset, s); } },
    { id: 'restart', label: 'Back to the start', apply: () => restart(preset, seed) },
    { id: 'clear', label: 'Clear board', apply: () => { clock.pause(); setHistoryA([{ w: preset.w, h: preset.h, cells: new Uint8Array(preset.w * preset.h) }]); setHistoryB(preset.compare ? [{ w: preset.w, h: preset.h, cells: new Uint8Array(preset.w * preset.h) }] : []); setShown(0); setGuess(null); setRevealed(false); } },
    ...(patch ? [{ id: 'reveal', label: revealed ? 'Show only the patch again' : 'Reveal both whole boards', apply: () => setRevealed((r) => !r) }] : []),
    ...(preset.presentation === 'mask' || predicting ? [
      { id: 'reveal', label: revealed ? 'Hide again' : predicting ? 'Reveal the next generation and the rule' : 'Reveal the hidden cells', apply: () => setRevealed((r) => !r) },
      { id: 'clear-guess', label: 'Clear my guess', apply: () => { setGuess(null); setRevealed(false); } },
    ] : []),
  ];
  const readouts: Readout[] = [
    { label: 'Rule', value: predicting && !revealed ? 'hidden until you reveal' : rule.id === 'B3/S23' ? 'B3/S23 (classic)' : `${rule.id} (variant)` },
    { label: 'Seed', value: String(seed) },
    { label: 'Generation', value: String(shown) },
    { label: preset.compare ? `Live · ${preset.compare.labels[0]}` : 'Live cells', value: String(liveCount(gridA)) },
    ...(gridB ? [
      { label: `Live · ${preset.compare!.labels[1]}`, value: String(liveCount(gridB)) },
      ...(windows || sameRun ? [] : sampleEvery === 1 ? [{ label: 'Cells that differ', value: String(diffCount(gridA, gridB)) }] : [{ label: 'Generation shown on B', value: String(shownB) }]),
    ] : []),
    ...(cmp?.groups && gridB ? [
      { label: `Occupied ${cmp.groups[0]}×${cmp.groups[0]} groups · ${cmp.labels[0]}`, value: String(occupiedGroups(gridA, cmp.groups[0])) },
      { label: `Occupied ${cmp.groups[1]}×${cmp.groups[1]} groups · ${cmp.labels[1]}`, value: String(occupiedGroups(gridB, cmp.groups[1])) },
    ] : []),
    ...(cmp?.spreadB ? [{ label: 'Display spacing on B', value: `× ${cmp.spreadB} (neighbours unchanged)` }] : []),
    ...(sensor ? [{ label: `Sensor pixels lit (of ${sensor.w * sensor.h})`, value: String(liveCount(sensor)) }] : []),
    ...(patch && gridB ? [
      { label: 'Cells that differ inside the patch', value: String(diffIn(gridA, gridB, patch)) },
      { label: 'Cells that differ on the whole boards', value: revealed ? String(diffCount(gridA, gridB)) : 'hidden until you reveal' },
    ] : []),
    ...(preset.regions ?? []).flatMap((r) => [
      { label: `${r.label}${cmp ? ` · ${cmp.labels[0]}` : ''}`, value: String(liveIn(gridA, r.rect)) },
      ...(gridB && !sameRun ? [{ label: `${r.label} · ${cmp!.labels[1]}`, value: String(liveIn(gridB, r.rect)) }] : []),
    ]),
    ...(windows && gridB ? [
      { label: `Seen · ${preset.compare!.labels[0]}`, value: String(liveIn(gridA, windows[0])) },
      { label: `Seen · ${preset.compare!.labels[1]}`, value: String(liveIn(gridA, windows[1])) },
      { label: 'Live cells in the whole run', value: String(liveCount(gridA)) },
    ] : []),
    ...(wallA || wallB ? [
      { label: `Right of the wall · ${preset.compare!.labels[0]}`, value: String(liveIn(gridA, { x0: 17, y0: 0, x1: preset.w - 1, y1: preset.h - 1 })) },
      ...(gridB ? [{ label: `Right of the wall · ${preset.compare!.labels[1]}`, value: String(liveIn(gridB, { x0: 17, y0: 0, x1: preset.w - 1, y1: preset.h - 1 })) }] : []),
    ] : []),
    ...(predicting && revealed ? [{ label: 'Cells in the square where the classic rule differs', value: String(ruleDiff) }] : []),
    ...(score ? (revealed
      ? [{ label: 'Hits', value: String(score.hit) }, { label: 'Missed', value: String(score.miss) }, { label: 'Extra', value: String(score.extra) }]
      : [{ label: predicting ? 'Cells to predict' : 'Hidden cells', value: `${(preset.mask!.x1 - preset.mask!.x0 + 1) * (preset.mask!.y1 - preset.mask!.y0 + 1)}` }]) : []),
  ];

  return (
    <SimShell spec={spec} clock={clock} timeUnit="s" onReset={() => restart(preset, seed)} controls={controls} readouts={readouts} presets={presets}
      annotations={[`Question: ${preset.question}`, `What to look for: ${preset.expect}`, `Where the comparison stops: ${preset.breaks}`]}>
      <div className="life-wrap" data-preset={preset.id} data-generation={shown}>
        {preset.presentation === 'stack' ? (
          <div className="life-stack">
            <Suspense fallback={<p className="note">Loading the 3D stack…</p>}>
              <LifeStack3D history={historyA} cut={Math.min(cut, latest)}
                fallback={<Board grid={historyA[Math.min(cut, latest)]} label={`Generation ${Math.min(cut, latest)} (the cut; 3D view unavailable)`} />} />
            </Suspense>
            <div className="life-pair">
              <Board grid={gridA} label={`Now: generation ${shown}. Draw here.`} onPaint={paintA} cursor={cursorA} setCursor={setCursorA} />
              <Board grid={historyA[Math.min(cut, latest)]} label={`The cut: generation ${Math.min(cut, latest)}`} />
            </div>
          </div>
        ) : predicting && nextA ? (
          <div className="life-pair" data-private>
            <Board grid={gridA} label={`Now: generation ${shown}. Draw here to change it.`} onPaint={(x, y, v) => { setGuess(null); setRevealed(false); clock.pause(); setHistoryA((h) => [...h.slice(0, shown), setCell(h[shown], x, y, v)]); }} cursor={cursorA} setCursor={setCursorA} />
            <Board grid={nextA} label={revealed ? `Generation ${shown + 1} revealed: green = hit, red = missed, amber = extra` : `Your prediction of generation ${shown + 1}: paint inside the amber square`}
              onPaint={paintA} mask={preset.mask} guess={guess ?? undefined} revealed={revealed} cursor={cursorB} setCursor={setCursorB} />
          </div>
        ) : preset.compare && gridB ? (
          <div className="life-pair">
            <Board grid={gridA} label={preset.compare.labels[0]} onPaint={paintA} cursor={cursorA} setCursor={setCursorA} view={windows?.[0] ?? (patch && !revealed ? patch : undefined)} blocked={wallA ?? undefined} group={cmp?.groups?.[0]} />
            <Board grid={sensor ?? gridB} label={preset.compare.labels[1]} onPaint={viewOfA ? undefined : paintB} cursor={cursorB} setCursor={setCursorB} view={windows?.[1] ?? (patch && !revealed ? patch : undefined)} blocked={wallB ?? undefined} group={cmp?.groups?.[1]} spread={cmp?.spreadB} />
          </div>
        ) : (
          <Board grid={gridA} label={preset.presentation === 'mask' ? (revealed ? 'Revealed: green = hit, red = missed, amber = extra' : 'Watch, pause, then paint your guess inside the amber square') : 'Draw on the board'}
            onPaint={paintA} mask={preset.mask} guess={guess ?? undefined} revealed={revealed} cursor={cursorA} setCursor={setCursorA} />
        )}
        {preset.curve && (
          <Curve upTo={shown} labels={preset.compare ? preset.compare.labels : ['Board']}
            series={[historyA.map(liveCount), ...(preset.compare && !sameRun ? [historyB.map(liveCount)] : [])]} />
        )}
      </div>
    </SimShell>
  );
}
