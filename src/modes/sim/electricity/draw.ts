/**
 * Canvas drawing helpers shared by the electricity views (schematic symbols in a fixed virtual frame).
 */
import { themeColor } from '@/shared/simulation/canvas';
import { arrowHead, pathLength, pointAt, type Pt } from './flow';

/** virtual drawing frame; views scale it to the canvas */
export const VW = 640;
export const VH = 360;

export interface Palette { wire: string; text: string; dim: string; accent: string; warn: string; danger: string; accent3: string }
export const palette = (): Palette => ({
  wire: themeColor('--text-dim', '#9aa6c8'),
  text: themeColor('--text', '#e6ecff'),
  dim: themeColor('--text-faint', '#66708f'),
  accent: themeColor('--accent', '#7df9ff'),
  warn: themeColor('--warn', '#f5c76b'),
  danger: themeColor('--danger', '#ff7a90'),
  accent3: themeColor('--accent-3', '#5cf2c8'),
});

/** scale the virtual frame to fit the canvas, centred; returns the scale factor */
export function fitFrame(ctx: CanvasRenderingContext2D, w: number, h: number, vw = VW, vh = VH): number {
  const s = Math.min(w / vw, h / vh);
  ctx.translate((w - vw * s) / 2, (h - vh * s) / 2);
  ctx.scale(s, s);
  return s;
}

export function polyline(ctx: CanvasRenderingContext2D, pts: Pt[], color: string, width = 2) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], k) => (k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.restore();
}

/** longest segment of a path, where the component symbol is drawn */
export function symbolSegment(pts: Pt[]): [Pt, Pt] {
  let best: [Pt, Pt] = [pts[0], pts[1]], len = -1;
  for (let k = 1; k < pts.length; k++) {
    const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (l > len) { len = l; best = [pts[k - 1], pts[k]]; }
  }
  return best;
}

/** run `fn` in a frame centred on the segment midpoint, x along the segment */
function onSegment(ctx: CanvasRenderingContext2D, [p, q]: [Pt, Pt], fn: () => void) {
  ctx.save();
  ctx.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  ctx.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]));
  fn();
  ctx.restore();
}

/** zig-zag resistor symbol (length 56) on a segment; `bg` blanks the wire underneath */
export function resistor(ctx: CanvasRenderingContext2D, seg: [Pt, Pt], color: string, bg: string) {
  onSegment(ctx, seg, () => {
    ctx.fillStyle = bg; ctx.fillRect(-30, -9, 60, 18);
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-24, 0);
    for (let k = 0; k < 6; k++) ctx.lineTo(-24 + 8 * k + 4, k % 2 ? 7 : -7);
    ctx.lineTo(24, 0); ctx.lineTo(30, 0); ctx.stroke();
  });
}

/** battery cell; the segment runs from the + terminal (p) to the − terminal (q) */
export function battery(ctx: CanvasRenderingContext2D, seg: [Pt, Pt], color: string, bg: string, label = true) {
  onSegment(ctx, seg, () => {
    ctx.fillStyle = bg; ctx.fillRect(-8, -20, 16, 40);
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-5, -18); ctx.lineTo(-5, 18); ctx.stroke(); // long plate = +
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(5, -9); ctx.lineTo(5, 9); ctx.stroke(); // short plate = −
    if (label) {
      ctx.fillStyle = color; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('+', -14, -22); ctx.fillText('−', 14, -22);
    }
  });
}

/** capacitor (two equal plates) on a segment, with `charge` ∈ [−1, 1] drawn as ± marks on the plates */
export function capacitor(ctx: CanvasRenderingContext2D, seg: [Pt, Pt], color: string, bg: string, charge: number, plus: string, minus: string) {
  onSegment(ctx, seg, () => {
    ctx.fillStyle = bg; ctx.fillRect(-8, -22, 16, 44);
    ctx.strokeStyle = color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(-6, 20); ctx.moveTo(6, -20); ctx.lineTo(6, 20); ctx.stroke();
    const n = Math.round(Math.abs(charge) * 5);
    ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let k = 0; k < n; k++) {
      const y = -16 + (32 * (k + 0.5)) / 5;
      ctx.fillStyle = charge > 0 ? plus : minus; ctx.fillText(charge > 0 ? '+' : '−', -14, y);
      ctx.fillStyle = charge > 0 ? minus : plus; ctx.fillText(charge > 0 ? '−' : '+', 14, y);
    }
  });
}

/** arrowhead at the middle of a path pointing along it (dir = +1) or against it (dir = −1) */
export function midArrow(ctx: CanvasRenderingContext2D, pts: Pt[], dir: number, color: string, at = 0.5) {
  if (dir === 0) return;
  const L = pathLength(pts);
  const s = L * at;
  const [x0, y0] = pointAt(pts, s - 3), [x1, y1] = pointAt(pts, s + 3);
  let a = Math.atan2(y1 - y0, x1 - x0);
  if (dir < 0) a += Math.PI;
  ctx.save(); ctx.fillStyle = color; arrowHead(ctx, (x0 + x1) / 2, (y0 + y1) / 2, a, 8); ctx.restore();
}

export function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, align: CanvasTextAlign = 'center', size = 12) {
  ctx.save();
  ctx.fillStyle = color; ctx.font = `${size}px sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** number to a short string with SI prefix (e.g. 0.0123 A → "12.3 mA") */
export function si(x: number, unit: string, sig = 3): string {
  if (!Number.isFinite(x)) return `— ${unit}`;
  if (x === 0) return `0 ${unit}`;
  const prefixes: [number, string][] = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
  const a = Math.abs(x);
  const [f, p] = prefixes.find(([f]) => a >= f * 0.9995) ?? prefixes[prefixes.length - 1];
  return `${Number((x / f).toPrecision(sig))} ${p}${unit}`;
}

/** background colour used to blank wires under symbols (approximates the sim canvas backdrop) */
export const BG = '#0b1020';
