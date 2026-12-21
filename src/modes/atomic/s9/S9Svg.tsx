/**
 * Phase 32, Stage 9 (atomic): the flat 2D view of an S9Spec, used when WebGL is missing or `gl=off`. It draws the
 * same state as the 3D scene, seen from above (`top`: x across, z down; columns coloured, the picked one outlined)
 * or from the front (`front`: x across, height up). Columns and balls with a key can be picked here as well.
 */
import type { S9Spec, V3 } from './s9model';

export function S9Svg({ spec, view, label, onPick, testid }: { spec: S9Spec; view: 'top' | 'front'; label: string; onPick?: (key: string) => void; testid?: string }) {
  const W = 560, H = 360, e = spec.extent;
  const sx = (x: number) => W / 2 + (x / (e * 1.05)) * (W / 2);
  const sv = (p: V3) => (view === 'top' ? H / 2 + (p[2] / (e * 1.05)) * (W / 2) : H - 24 - (p[1] / (e * 1.05)) * (H - 40));
  const pt = (p: V3) => `${sx(p[0]).toFixed(1)},${sv(p).toFixed(1)}`;
  const scale = (W / 2) / (e * 1.05);
  const surfLines: V3[][] = [];
  if (spec.surface) {
    const s = spec.surface;
    for (let j = 0; j < s.nz; j += Math.max(1, Math.floor(s.nz / 8))) surfLines.push(Array.from({ length: s.nx }, (_, i) => [s.x[0] + ((s.x[1] - s.x[0]) * i) / (s.nx - 1), s.y[j * s.nx + i], s.z[0] + ((s.z[1] - s.z[0]) * j) / (s.nz - 1)] as V3));
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} (flat view, ${view === 'top' ? 'from above' : 'from the front'})`} className="atomic-s9-svg" data-testid={testid}>
      <rect x={0} y={0} width={W} height={H} fill="rgba(0,0,0,0.25)" rx={10} />
      {view === 'top' && spec.columns?.map((c) => {
        const s = (c.size ?? 0.5) * scale, on = c.key === spec.selected;
        return <rect key={c.key} x={sx(c.x) - s / 2} y={sv([c.x, 0, c.z]) - s / 2} width={s} height={s} fill={c.color} opacity={0.35 + 0.65 * Math.min(1, c.h / 2.6)} stroke={on ? '#ffd84a' : 'none'} strokeWidth={on ? 2 : 0} onClick={onPick ? () => onPick(c.key) : undefined} style={onPick ? { cursor: 'pointer' } : undefined}><title>{c.key}</title></rect>;
      })}
      {view === 'front' && spec.columns?.map((c) => {
        const s = Math.max(1, (c.size ?? 0.5) * scale * 0.8), on = c.key === spec.selected;
        return <rect key={c.key} x={sx(c.x) - s / 2} y={sv([0, c.h, 0])} width={s} height={Math.max(0.5, sv([0, 0, 0]) - sv([0, c.h, 0]))} fill={on ? '#ffd84a' : c.color} opacity={on ? 1 : 0.7} onClick={onPick ? () => onPick(c.key) : undefined} />;
      })}
      {surfLines.map((l, i) => <polyline key={`s${i}`} points={l.map(pt).join(' ')} fill="none" stroke={spec.surface!.color} strokeWidth={1} opacity={0.35 + (0.65 * i) / Math.max(1, surfLines.length - 1)} />)}
      {spec.lines?.map((l, i) => <polyline key={`l${i}`} points={l.pts.map(pt).join(' ')} fill="none" stroke={l.color} strokeWidth={l.width ?? 1.5} />)}
      {spec.boxes?.map((b, i) => {
        const w = b.size[0] * scale, h = (view === 'top' ? b.size[2] : b.size[1]) * scale;
        return <rect key={`b${i}`} x={sx(b.p[0]) - w / 2} y={(view === 'top' ? sv(b.p) : sv(b.p) - h / 2)} width={w} height={h} fill="none" stroke={b.color} strokeWidth={1.5} />;
      })}
      {spec.balls?.map((b, i) => <circle key={`c${i}`} cx={sx(b.p[0])} cy={sv(b.p)} r={Math.max(2, b.r * scale)} fill={b.r > 1 ? 'none' : b.color} stroke={b.r > 1 ? b.color : 'none'} strokeWidth={1.5} onClick={onPick && b.key ? () => onPick(b.key!) : undefined} style={onPick && b.key ? { cursor: 'pointer' } : undefined} />)}
      {spec.labels?.map((l, i) => <text key={`t${i}`} x={sx(l.p[0])} y={sv(l.p) - 4} fontSize={11} textAnchor="middle" fill="#e6ecff">{l.text}</text>)}
    </svg>
  );
}
