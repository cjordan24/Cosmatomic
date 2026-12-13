/**
 * SVG glyphs shared by the mitosis and meiosis views: chromatid rods coloured by parental origin, centromeres,
 * spindle poles and a small legend. Schematic, not to scale.
 */
import type { Origin, Segment } from './divisionModel';

export const ORIGIN_COLOR: Record<Origin, string> = { M: '#ff8fa3', P: '#6fd8ff' };
export const ORIGIN_LABEL: Record<Origin, string> = { M: 'from mother', P: 'from father' };

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** ease in-out for gentle motion */
export const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** one chromatid drawn vertically, centred on (x, y); segments run top (0) to bottom (1) */
export function Rod({ x, y, len, segments, width = 5, opacity = 1 }: { x: number; y: number; len: number; segments: Segment[]; width?: number; opacity?: number }) {
  const top = y - len / 2;
  return (
    <g opacity={opacity}>
      {segments.map((s, i) => (
        <rect key={i} x={x - width / 2} y={top + s.from * len} width={width} height={Math.max(0.5, (s.to - s.from) * len)}
          rx={i === 0 || i === segments.length - 1 ? width / 2 : 0} fill={ORIGIN_COLOR[s.origin]} />
      ))}
    </g>
  );
}

/** a replicated chromosome: two sister chromatids joined at a centromere */
export function DyadGlyph({ x, y, len, sisters, gap = 6, width = 5, opacity = 1 }: { x: number; y: number; len: number; sisters: [Segment[], Segment[]]; gap?: number; width?: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <Rod x={x - gap / 2} y={y} len={len} segments={sisters[0]} width={width} />
      <Rod x={x + gap / 2} y={y} len={len} segments={sisters[1]} width={width} />
      <circle cx={x} cy={y} r={width * 0.7} fill="var(--text, #e6ecff)" />
    </g>
  );
}

export function Pole({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="var(--warn, #f5c76b)" strokeWidth={1.5}>
      {[0, 45, 90, 135].map((a) => {
        const r = 7;
        const dx = Math.cos((a * Math.PI) / 180) * r;
        const dy = Math.sin((a * Math.PI) / 180) * r;
        return <line key={a} x1={x - dx} y1={y - dy} x2={x + dx} y2={y + dy} />;
      })}
    </g>
  );
}

export function OriginLegend({ x, y }: { x: number; y: number }) {
  return (
    <g fontSize={11} fill="var(--text-dim, #9aa6c8)">
      {(['M', 'P'] as Origin[]).map((o, i) => (
        <g key={o} transform={`translate(${x + i * 110}, ${y})`}>
          <rect width={10} height={10} rx={2} fill={ORIGIN_COLOR[o]} />
          <text x={15} y={9}>{ORIGIN_LABEL[o]}</text>
        </g>
      ))}
    </g>
  );
}

/** deterministic scattered positions inside a disc (stable across renders) */
export function scatter(count: number, cx: number, cy: number, rx: number, ry: number, salt = 0): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const a = ((i * 137.508 + salt * 53) * Math.PI) / 180;
    const r = Math.sqrt((i + 0.5) / count);
    out.push({ x: cx + Math.cos(a) * r * rx, y: cy + Math.sin(a) * r * ry });
  }
  return out;
}

/** vertical stacking positions centred on cy, scaled to fit within `room` */
export function stack(lengths: number[], cy: number, room: number, pad = 6): { ys: number[]; scale: number } {
  const total = lengths.reduce((a, l) => a + l + pad, 0);
  const scale = Math.min(1, room / total);
  const ys: number[] = [];
  let y = cy - (total * scale) / 2;
  for (const l of lengths) { ys.push(y + ((l + pad) * scale) / 2); y += (l + pad) * scale; }
  return { ys, scale };
}

export const svgTextProps = { fontSize: 11, fill: 'var(--text-dim, #9aa6c8)' } as const;
