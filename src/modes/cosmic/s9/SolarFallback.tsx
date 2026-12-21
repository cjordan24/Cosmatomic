/**
 * Phase 32, Stage 9 (cosmic): 2D fallback for the solar-system view (which already had a 3D scene but no fallback).
 * Shown only when WebGL is missing or the address carries `gl=off`; with WebGL the 3D scene is unchanged.
 */
import { BODIES } from '@/modes/cosmic/solar-system/bodies';
import { AU_KM, heliocentric, orbitPath } from '@/modes/cosmic/solar-system/ephemeris';
import { sqrtRadius } from './fallbackMath';

const box: React.CSSProperties = { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#020309' };
const svgStyle: React.CSSProperties = { width: 'min(100%, 100vh)', height: '100%' };

/** Planets around the Sun, seen from the ecliptic north pole; distances on a square-root scale (labelled). */
export function SolarFallback({ jd, focus, onPick }: { jd: number; focus: string; onPick: (id: string) => void }) {
  const planets = BODIES.filter((b) => b.kind === 'planet' || b.kind === 'dwarf-planet');
  const maxAu = 40;
  const S = (au: number) => sqrtRadius(au, maxAu) * 0.95;
  return (
    <div className="viewport" data-renderer="2d" data-testid="cosmic-s9-solar-scene" style={box}>
      <svg viewBox="-1 -1 2 2" style={svgStyle} role="img" aria-label={`Flat view of the planets on the current date, seen from above the ecliptic. Distances on a square-root scale. Focus: ${focus}.`}>
        <circle r={0.02} fill="#ffd27a" />
        {planets.map((b) => {
          const orbit = orbitPath(b.id, jd, 120).map(([x, y]) => { const r = Math.hypot(x, y) / AU_KM, a = Math.atan2(y, x); return [S(r) * Math.cos(a), -S(r) * Math.sin(a)]; });
          const p = heliocentric(b.id, jd), r = Math.hypot(p[0], p[1]) / AU_KM, a = Math.atan2(p[1], p[0]);
          if (!Number.isFinite(r) || r > maxAu * 1.6) return null;
          const x = S(r) * Math.cos(a), y = -S(r) * Math.sin(a);
          return (
            <g key={b.id}>
              {orbit.length > 1 && <path d={orbit.map(([ox, oy], i) => `${i ? 'L' : 'M'}${ox.toFixed(4)} ${oy.toFixed(4)}`).join(' ')} fill="none" stroke={b.color} strokeOpacity={0.35} strokeWidth={0.004} />}
              <circle cx={x} cy={y} r={b.id === focus ? 0.022 : 0.014} fill={b.color} stroke={b.id === focus ? '#f5c76b' : 'none'} strokeWidth={0.006} onClick={() => onPick(b.id)} style={{ cursor: 'pointer' }} />
              <text x={x + 0.02} y={y - 0.02} fontSize={0.035} fill="#c9d1e8">{b.name}</text>
            </g>
          );
        })}
        <text x={-0.98} y={0.97} fontSize={0.03} fill="#9aa4b2">Flat view (no WebGL): distances on a square-root scale; sizes not to scale.</text>
      </svg>
    </div>
  );
}

