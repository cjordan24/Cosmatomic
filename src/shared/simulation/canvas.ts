/**
 * 2-D canvas helper for simulations (Expansion T-C1). Contract: ./contract.ts header.
 *
 *   const ref = useCanvas2D((ctx, size) => { … draw in CSS pixels … }, [state]);
 *   <canvas ref={ref} className="sim-canvas" role="img" aria-label="…state in words…" />
 *
 * The canvas backing store follows its CSS size × devicePixelRatio (ResizeObserver), and the context is pre-scaled,
 * so `draw` always works in CSS pixels. It redraws when `deps` change and when the element is resized. Nothing
 * animates here: animation comes from useSimClock changing state, which changes deps.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, type DependencyList, type RefObject } from 'react';

export interface CanvasSize { width: number; height: number; dpr: number }
export type Draw2D = (ctx: CanvasRenderingContext2D, size: CanvasSize) => void;

/** backing-store size for a CSS size and pixel ratio (pure; exported for tests) */
export function backingSize(cssW: number, cssH: number, dpr: number): { w: number; h: number } {
  const r = Number.isFinite(dpr) && dpr > 0 ? Math.min(dpr, 3) : 1;
  return { w: Math.max(1, Math.round(cssW * r)), h: Math.max(1, Math.round(cssH * r)) };
}

/** read a theme colour (CSS custom property) from the document, with a fallback for tests / SSR */
export function themeColor(name: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export function useCanvas2D(draw: Draw2D, deps: DependencyList): RefObject<HTMLCanvasElement | null> {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);
  useLayoutEffect(() => { drawRef.current = draw; });

  const paint = useCallback(() => {
    const c = ref.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const cssW = rect.width || c.clientWidth || 300;
    const cssH = rect.height || c.clientHeight || 150;
    const dpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
    const { w, h } = backingSize(cssW, cssH, dpr);
    if (c.width !== w) c.width = w;
    if (c.height !== h) c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const sx = w / cssW;
    ctx.setTransform(sx, 0, 0, h / cssH, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    drawRef.current(ctx, { width: cssW, height: cssH, dpr: sx });
  }, []);

  // redraw on dependency change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(paint, deps);

  // redraw on resize
  useEffect(() => {
    const c = ref.current;
    if (!c || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => paint());
    ro.observe(c);
    return () => ro.disconnect();
  }, [paint]);

  return ref;
}

export default useCanvas2D;
