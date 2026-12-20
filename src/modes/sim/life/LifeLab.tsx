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
import { getCell, liveCount, setCell, step, type Boundary, type LifeGrid } from '@/core/simulation/life';
import { SPECS } from './specs';
import { PRESETS, getPreset, seedOf, type LifePreset } from './presets';
import './life.css';

const LifeStack3D = lazy(() => import('./LifeStack3D'));
const spec = SPECS[0];
const MAX_HISTORY = 400;
const BOUNDARIES: { value: Boundary; label: string }[] = [
  { value: 'dead', label: 'Dead edges' }, { value: 'torus', label: 'Torus (wraps both ways)' }, { value: 'cylinder', label: 'Cylinder (wraps left–right)' },
];

function diffCount(a: LifeGrid, b: LifeGrid): number { let n = 0; for (let i = 0; i < a.cells.length; i++) if (a.cells[i] !== b.cells[i]) n++; return n; }

/** one board on a canvas, drawable */
function Board({ grid, label, onPaint, mask, guess, revealed, cursor, setCursor }: {
  grid: LifeGrid; label: string;
  onPaint?: (x: number, y: number, v: number) => void;
  mask?: LifePreset['mask']; guess?: LifeGrid; revealed?: boolean;
  cursor?: [number, number] | null; setCursor?: (c: [number, number] | null) => void;
}) {
  const painting = useRef<number | null>(null);
  const ref = useCanvas2D((ctx, { width, height }) => {
    const s = Math.min(width / grid.w, height / grid.h), ox = (width - s * grid.w) / 2, oy = (height - s * grid.h) / 2;
    const live = themeColor('--accent', '#6fd3ff');
    ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(ox, oy, s * grid.w, s * grid.h);
    const inMask = (x: number, y: number) => !!mask && x >= mask.x0 && x <= mask.x1 && y >= mask.y0 && y <= mask.y1;
    for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) {
      const v = getCell(grid, x, y), m = inMask(x, y);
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
      if (v) { ctx.fillStyle = live; ctx.fillRect(ox + x * s + 0.5, oy + y * s + 0.5, s - 1, s - 1); }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
    for (let x = 0; x <= grid.w; x++) { ctx.beginPath(); ctx.moveTo(ox + x * s, oy); ctx.lineTo(ox + x * s, oy + grid.h * s); ctx.stroke(); }
    for (let y = 0; y <= grid.h; y++) { ctx.beginPath(); ctx.moveTo(ox, oy + y * s); ctx.lineTo(ox + grid.w * s, oy + y * s); ctx.stroke(); }
    if (mask) { ctx.strokeStyle = '#f5c76b'; ctx.lineWidth = 1.5; ctx.strokeRect(ox + mask.x0 * s, oy + mask.y0 * s, (mask.x1 - mask.x0 + 1) * s, (mask.y1 - mask.y0 + 1) * s); }
    if (cursor) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(ox + cursor[0] * s + 1, oy + cursor[1] * s + 1, s - 2, s - 2); }
  }, [grid, mask, guess, revealed, cursor]);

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
  const [historyA, setHistoryA] = useState<LifeGrid[]>(() => [preset.start(preset.w, preset.h, seed)]);
  const [historyB, setHistoryB] = useState<LifeGrid[]>(() => (preset.compare ? [(preset.compare.second ?? preset.start)(preset.w, preset.h, seed)] : []));
  const [shown, setShown] = useState(0); // generation on screen (replay)
  const [guess, setGuess] = useState<LifeGrid | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [cursorA, setCursorA] = useState<[number, number] | null>(null);
  const [cursorB, setCursorB] = useState<[number, number] | null>(null);
  const [cut, setCut] = useState(0);

  useEffect(() => { q.write({ p: preset.id, seed, b: boundary }, { p: 'classic', seed: seedOf(preset), b: preset.boundary }); }, [preset, seed, boundary]); // eslint-disable-line react-hooks/exhaustive-deps

  const boundaryB = preset.compare?.boundaryB ?? boundary;
  const latest = historyA.length - 1;
  const atLatest = shown === latest;

  const advance = () => {
    setHistoryA((h) => {
      const base = h.slice(0, shown + 1);          // stepping from a replayed generation starts a new branch
      const next = [...base, step(base[base.length - 1], preset.rule, boundary)];
      return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
    });
    if (preset.compare) setHistoryB((h) => { const base = h.slice(0, shown + 1); const next = [...base, step(base[base.length - 1], preset.rule, boundaryB)]; return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next; });
    setShown((s) => Math.min(s + 1, MAX_HISTORY - 1));
  };
  const clock = useSimClock({ dt: 1 / 8, rate: 1, autoplay: false, onStep: advance });

  const restart = (p: LifePreset, s: number) => {
    clock.pause(); clock.reset();
    setHistoryA([p.start(p.w, p.h, s)]);
    setHistoryB(p.compare ? [(p.compare.second ?? p.start)(p.w, p.h, s)] : []);
    setShown(0); setGuess(null); setRevealed(false); setCut(0);
  };
  const choosePreset = (id: string) => { const p = getPreset(id); const s = seedOf(p); setPresetState(p); setSeed(s); setBoundary(p.boundary); restart(p, s); };

  const gridA = historyA[Math.min(shown, latest)];
  const sampleEvery = preset.compare?.sampleEvery ?? 1;
  const shownB = preset.compare ? Math.floor(Math.min(shown, historyB.length - 1) / sampleEvery) * sampleEvery : 0;
  const gridB = preset.compare ? historyB[shownB] : null;

  /** drawing edits the generation on screen and drops anything recorded after it */
  const paintA = (x: number, y: number, v: number) => {
    if (preset.presentation === 'mask' && preset.mask && !revealed) {
      const m = preset.mask; if (x < m.x0 || x > m.x1 || y < m.y0 || y > m.y1) return;
      setGuess((g) => setCell(g ?? { w: gridA.w, h: gridA.h, cells: new Uint8Array(gridA.w * gridA.h) }, x, y, v)); return;
    }
    clock.pause();
    setHistoryA((h) => [...h.slice(0, shown), setCell(h[shown], x, y, v)]);
    if (preset.compare) setHistoryB((h) => h.slice(0, shown + 1));
  };
  const paintB = (x: number, y: number, v: number) => {
    if (sampleEvery !== 1) return; // a sampled view is a view of board A's run; it is not drawn on
    clock.pause();
    setHistoryB((h) => [...h.slice(0, shown), setCell(h[shown], x, y, v)]);
    setHistoryA((h) => h.slice(0, shown + 1));
  };

  // mask scoring (this page only)
  const score = useMemo(() => {
    if (preset.presentation !== 'mask' || !preset.mask) return null;
    const m = preset.mask; let hit = 0, miss = 0, extra = 0;
    for (let y = m.y0; y <= m.y1; y++) for (let x = m.x0; x <= m.x1; x++) {
      const v = getCell(gridA, x, y), g = guess ? getCell(guess, x, y) : 0;
      if (v && g) hit++; else if (v) miss++; else if (g) extra++;
    }
    return { hit, miss, extra };
  }, [preset, gridA, guess]);

  const controls: ControlDef[] = [
    { kind: 'select', id: 'preset', label: 'Experiment', value: preset.id, options: PRESETS.map((p) => ({ value: p.id, label: p.key ? `${p.key} · ${p.title}` : p.title })), onChange: choosePreset },
    { kind: 'select', id: 'b', label: 'Edges', value: boundary, options: BOUNDARIES, onChange: (v) => { setBoundary(v as Boundary); setHistoryA((h) => h.slice(0, shown + 1)); setHistoryB((h) => h.slice(0, shown + 1)); } },
    { kind: 'slider', id: 'gen', label: 'Generation shown (replay)', min: 0, max: latest, step: 1, value: Math.min(shown, latest), onChange: (v) => { clock.pause(); setShown(v); },
      hint: atLatest ? undefined : 'Replaying. Step or Play continues from here and replaces the later generations.' },
    ...(preset.presentation === 'stack' ? [{ kind: 'slider', id: 'cut', label: 'Cut plane (generation)', min: 0, max: latest, step: 1, value: Math.min(cut, latest), onChange: setCut } as ControlDef] : []),
  ];
  const presets: Preset[] = [
    { id: 'reseed', label: 'New seed', description: 'Same experiment, next seed', apply: () => { const s = (seed + 1) >>> 0; setSeed(s); restart(preset, s); } },
    { id: 'restart', label: 'Back to the start', apply: () => restart(preset, seed) },
    { id: 'clear', label: 'Clear board', apply: () => { clock.pause(); setHistoryA([{ w: preset.w, h: preset.h, cells: new Uint8Array(preset.w * preset.h) }]); setHistoryB(preset.compare ? [{ w: preset.w, h: preset.h, cells: new Uint8Array(preset.w * preset.h) }] : []); setShown(0); setGuess(null); setRevealed(false); } },
    ...(preset.presentation === 'mask' ? [
      { id: 'reveal', label: revealed ? 'Hide again' : 'Reveal the hidden cells', apply: () => setRevealed((r) => !r) },
      { id: 'clear-guess', label: 'Clear my guess', apply: () => { setGuess(null); setRevealed(false); } },
    ] : []),
  ];
  const readouts: Readout[] = [
    { label: 'Rule', value: preset.rule.id === 'B3/S23' ? 'B3/S23 (classic)' : `${preset.rule.id} (variant)` },
    { label: 'Seed', value: String(seed) },
    { label: 'Generation', value: String(shown) },
    { label: preset.compare ? `Live · ${preset.compare.labels[0]}` : 'Live cells', value: String(liveCount(gridA)) },
    ...(gridB ? [
      { label: `Live · ${preset.compare!.labels[1]}`, value: String(liveCount(gridB)) },
      ...(sampleEvery === 1 ? [{ label: 'Cells that differ', value: String(diffCount(gridA, gridB)) }] : [{ label: 'Generation shown on B', value: String(shownB) }]),
    ] : []),
    ...(score ? (revealed
      ? [{ label: 'Hits', value: String(score.hit) }, { label: 'Missed', value: String(score.miss) }, { label: 'Extra', value: String(score.extra) }]
      : [{ label: 'Hidden cells', value: `${(preset.mask!.x1 - preset.mask!.x0 + 1) * (preset.mask!.y1 - preset.mask!.y0 + 1)}` }]) : []),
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
        ) : preset.compare && gridB ? (
          <div className="life-pair">
            <Board grid={gridA} label={preset.compare.labels[0]} onPaint={paintA} cursor={cursorA} setCursor={setCursorA} />
            <Board grid={gridB} label={preset.compare.labels[1]} onPaint={sampleEvery === 1 ? paintB : undefined} cursor={cursorB} setCursor={setCursorB} />
          </div>
        ) : (
          <Board grid={gridA} label={preset.presentation === 'mask' ? (revealed ? 'Revealed: green = hit, red = missed, amber = extra' : 'Watch, pause, then paint your guess inside the amber square') : 'Draw on the board'}
            onPaint={paintA} mask={preset.mask} guess={guess ?? undefined} revealed={revealed} cursor={cursorA} setCursor={setCursorA} />
        )}
      </div>
    </SimShell>
  );
}
