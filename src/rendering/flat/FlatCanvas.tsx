/**
 * FlatCanvas (Phase 34): a 2D canvas that fills its box and stands in for a 3D viewport. The caller draws with the
 * canvas 2D API from the same state the 3D scene reads; this component handles size, pixel density, the turn and zoom
 * buttons (with dragging as an extra, never the only way), redrawing and picking.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import type { FlatCamera } from './project';
import './flat.css';

const STEP = Math.PI / 12;
export type FlatDraw = (g: CanvasRenderingContext2D, w: number, h: number, cam: FlatCamera) => void;
export interface FlatCanvasProps {
  /** what is drawn, in words (screen readers) */
  label: string;
  /** redraws when this function changes; keep it stable with useCallback, or set `animate` */
  draw: FlatDraw;
  /** call `draw` about 30 times a second */
  animate?: boolean;
  start?: { az: number; el: number };
  /** false for drawings with one fixed viewpoint */
  turn?: boolean;
  zoom?: boolean;
  /** `page`: fills the whole page behind the panels (stays clear of the phone's bottom sheet); `stage`: fills the centre
   *  column behind its heading; without it, a boxed drawing with its buttons in the top corner */
  fill?: 'page' | 'stage';
  /** a click or tap that was not a drag, in canvas pixels */
  onPick?: (x: number, y: number, w: number, h: number, cam: FlatCamera) => void;
  /** change this to go back to the starting view */
  resetKey?: unknown;
  testid?: string;
}

export function FlatCanvas({ label, draw, animate = false, start = { az: 0, el: 0 }, turn = true, zoom = true, fill, onPick, resetKey, testid }: FlatCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  const [cam, setCam] = useState<FlatCamera>({ ...start, zoom: 1 });
  const first = useRef(start); first.current = start;
  const reset = useCallback(() => setCam({ ...first.current, zoom: 1 }), []);
  useEffect(() => { reset(); }, [resetKey, reset]);
  useEffect(() => {
    const box = ref.current?.parentElement; if (!box) return;
    const measure = () => setSize([Math.round(box.clientWidth), Math.round(box.clientHeight)]);
    measure();
    const ro = new ResizeObserver(measure); ro.observe(box);
    return () => ro.disconnect();
  }, []);
  const latest = useRef(draw); latest.current = draw;
  const paint = useCallback((f: FlatDraw) => {
    const cv = ref.current, [w, h] = size; if (!cv || w < 2 || h < 2) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const g = cv.getContext('2d'); if (!g) return;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    g.save(); f(g, w, h, cam); g.restore();
  }, [size, cam]);
  useEffect(() => { if (!animate) paint(draw); }, [animate, paint, draw]);
  useEffect(() => {
    if (!animate) return;
    let raf = 0, last = 0;
    const loop = (now: number) => { raf = requestAnimationFrame(loop); if (now - last < 32) return; last = now; paint(latest.current); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [animate, paint]);

  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const go = (dAz: number, dEl: number) => setCam((c) => ({ ...c, az: c.az + dAz, el: Math.max(-1.55, Math.min(1.55, c.el + dEl)) }));
  const scale = (k: number) => setCam((c) => ({ ...c, zoom: Math.max(0.25, Math.min(12, c.zoom * k)) }));
  const down = (e: PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, moved: false }; if (turn) (e.target as Element).setPointerCapture?.(e.pointerId); };
  const move = (e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    if (turn) { d.x = e.clientX; d.y = e.clientY; go(-dx * 0.01, dy * 0.01); }
  };
  const up = (e: PointerEvent) => {
    const d = drag.current; drag.current = null;
    if (!d || d.moved || !onPick || !ref.current) return;
    const r = ref.current.getBoundingClientRect(); onPick(e.clientX - r.left, e.clientY - r.top, size[0], size[1], cam);
  };
  return (
    <div className={`flat-view${fill ? ` ${fill}` : ''}`} data-flat-view="">
      <canvas ref={ref} role="img" aria-label={`${label} (flat view)`} data-testid={testid} className={turn ? 'turnable' : undefined}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }} />
      <p className="note flat-tag">flat view</p>
      {(turn || zoom) && (
        <div className="flat-bar" role="group" aria-label="Flat view camera">
          {turn && <>
            <button type="button" className="chip" onClick={() => go(-STEP, 0)} aria-label="Turn view left">◀</button>
            <button type="button" className="chip" onClick={() => go(STEP, 0)} aria-label="Turn view right">▶</button>
            <button type="button" className="chip" onClick={() => go(0, STEP)} aria-label="Tilt view up">▲</button>
            <button type="button" className="chip" onClick={() => go(0, -STEP)} aria-label="Tilt view down">▼</button>
          </>}
          {zoom && <>
            <button type="button" className="chip" onClick={() => scale(1.25)} aria-label="Zoom in">＋</button>
            <button type="button" className="chip" onClick={() => scale(0.8)} aria-label="Zoom out">−</button>
          </>}
          <button type="button" className="chip" onClick={reset} aria-label="Reset flat view">⟲</button>
        </div>
      )}
    </div>
  );
}
