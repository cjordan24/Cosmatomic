/**
 * Pointer, wheel and pinch input for a hero model (Phase 36), arranged so that the page always keeps its own gestures:
 *  - a plain wheel or two-finger scroll is never taken: only a pinch (which browsers report as ctrl + wheel) or ⌘/ctrl +
 *    wheel zooms;
 *  - on touch, one finger moving up or down scrolls the page (`touch-action: pan-y` in the CSS) and one finger moving
 *    sideways turns the model; two fingers zoom.
 */
import { useEffect, type RefObject } from 'react';
import { turn, zoom, type Orbit } from './orbit';

export function useOrbitInput(el: RefObject<HTMLElement | null>, orbit: Orbit, wake: () => void) {
  useEffect(() => {
    const box = el.current; if (!box) return;
    const down = new Map<number, { x: number; y: number }>();
    const gap = () => { const [a, b] = [...down.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const start = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down.set(e.pointerId, { x: e.clientX, y: e.clientY }); box.setPointerCapture(e.pointerId); box.dataset.dragging = '';
    };
    const move = (e: PointerEvent) => {
      const was = down.get(e.pointerId); if (!was) return;
      const before = down.size === 2 ? gap() : 0, dx = e.clientX - was.x, dy = e.clientY - was.y;
      was.x = e.clientX; was.y = e.clientY;
      if (down.size === 2) { const now = gap(); if (before > 0 && now > 0) zoom(orbit, before / now); }
      else if (down.size === 1) turn(orbit, -dx * 0.007, e.pointerType === 'touch' ? 0 : dy * 0.006);
      wake();
    };
    const end = (e: PointerEvent) => { down.delete(e.pointerId); if (!down.size) delete box.dataset.dragging; };
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return; // an ordinary scroll belongs to the page
      e.preventDefault(); zoom(orbit, Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.008)); wake();
    };
    // Safari on a Mac reports a trackpad pinch as gesture events instead
    let scale = 1;
    const gStart = (e: Event) => { e.preventDefault(); scale = 1; };
    const gMove = (e: Event) => { e.preventDefault(); if (down.size) return; const s = (e as Event & { scale: number }).scale; zoom(orbit, scale / s); scale = s; wake(); };
    const on: [string, (e: never) => void, AddEventListenerOptions?][] = [
      ['pointerdown', start], ['pointermove', move], ['pointerup', end], ['pointercancel', end], ['lostpointercapture', end],
      ['wheel', wheel, { passive: false }], ['gesturestart', gStart, { passive: false }], ['gesturechange', gMove, { passive: false }],
    ];
    on.forEach(([n, f, o]) => box.addEventListener(n, f as EventListener, o));
    return () => on.forEach(([n, f, o]) => box.removeEventListener(n, f as EventListener, o));
  }, [el, orbit, wake]);
}
