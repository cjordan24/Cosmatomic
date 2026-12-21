/** Phase 32, Stage 9: the same primitive list as a flat oblique SVG (the 2D fallback and the loading view). */
import { flatten, type Prim } from './prims';

export function EngS9Flat({ prims, description }: { prims: Prim[]; description: string }) {
  const W = 600, H = 340, shapes = flatten(prims, W, H);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={description} data-flat="" style={{ width: '100%', maxWidth: W, background: 'rgba(0,0,0,0.25)', borderRadius: 8 }}>
      {shapes.map((s, i) => {
        if (s.kind === 'circle') return <circle key={i} cx={s.pts[0][0]} cy={s.pts[0][1]} r={Math.max(1.5, s.r ?? 2)} fill={s.c} opacity={s.o ?? 1} />;
        if (s.kind === 'line') return <polyline key={i} points={s.pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={s.c} strokeWidth={2} strokeDasharray={s.dash ? '5 4' : undefined} />;
        if (s.kind === 'text') return <text key={i} x={s.pts[0][0]} y={s.pts[0][1]} fontSize={11} textAnchor="middle" fill={s.c}>{s.t}</text>;
        return <polygon key={i} points={s.pts.map((p) => p.join(',')).join(' ')} fill={s.c} fillOpacity={s.o ?? 1} stroke="rgba(0,0,0,0.35)" strokeWidth={0.5} />;
      })}
    </svg>
  );
}
