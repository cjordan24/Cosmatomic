/**
 * Phase 32, Stage 9 (cosmic): 2D fallbacks for the three cosmic views that already had a 3D scene but no fallback
 * (nearby stars, universe map; the solar system's is SolarFallback.tsx). Shown only when WebGL is missing or the address carries `gl=off`; with
 * WebGL the existing 3D scene is unchanged. Same data, same selection, drawn flat (top-down) as SVG.
 */
import type { ScenePoint } from '@/modes/cosmic/star-systems/StarScene';
import type { Vec3 } from '@/modes/cosmic/star-systems/stars';
import type { MapObject } from '@/modes/cosmic/universe-map/mapData';

const box: React.CSSProperties = { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#020309' };
const svgStyle: React.CSSProperties = { width: 'min(100%, 100vh)', height: '100%' };

/** Nearby stars seen from above the reference plane (x right, y up), with distance rings. */
export function StarsFallback({ points, rings, selected, onPick }: { points: ScenePoint[]; rings: number[]; selected: Vec3 | null; onPick: (key: string) => void }) {
  const E = Math.max(...rings) * 1.1;
  const rgb = (c: [number, number, number]) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
  return (
    <div className="viewport" data-renderer="2d" data-testid="cosmic-s9-stars-scene" style={box}>
      <svg viewBox={`${-E} ${-E} ${2 * E} ${2 * E}`} style={svgStyle} role="img" aria-label={`Flat view of ${points.length} nearby objects seen from above the reference plane; rings every ${rings[0]} pc.`}>
        {rings.map((r) => <circle key={r} r={r} fill="none" stroke="#1c2a4a" strokeWidth={E * 0.004} />)}
        <circle r={E * 0.012} fill="#ffd27a" />
        {points.map((p) => <circle key={p.key} cx={p.pos[0]} cy={-p.pos[1]} r={E * 0.006 * Math.max(0.6, p.size)} fill={rgb(p.color)} onClick={() => onPick(p.key)} style={{ cursor: 'pointer' }} />)}
        {selected && <circle cx={selected[0]} cy={-selected[1]} r={E * 0.02} fill="none" stroke="#f5c76b" strokeWidth={E * 0.004} />}
        <text x={-E * 0.98} y={E * 0.97} fontSize={E * 0.03} fill="#9aa4b2">Flat view (no WebGL): seen from above the reference plane.</text>
      </svg>
    </div>
  );
}

const KIND_COLOR: Record<string, string> = { sun: '#ffd27a', planet: '#7df9ff', spacecraft: '#5cf2a6', star: '#f5f5ff', galaxy: '#b18cff', cluster: '#ff7a90', globular: '#f5c76b', distant: '#ff7a90', arm: '#4f8fe6' };
/** Universe map seen from above the Galactic plane, linear inside the current view radius R (as the 3D view zooms). */
export function MapFallback({ objects, R, selected, onPick }: { objects: MapObject[]; R: number; selected: MapObject | null; onPick: (o: MapObject) => void }) {
  const shown = objects.filter((o) => o.distance <= R * 1.05 && o.distance > 0).slice(0, 3000);
  return (
    <div className="viewport" data-renderer="2d" data-testid="cosmic-s9-map-scene" style={box}>
      <svg viewBox="-1.1 -1.1 2.2 2.2" style={svgStyle} role="img" aria-label={`Flat view of the universe map seen from above the Galactic plane: ${shown.length} objects within the view radius.`}>
        <circle r={1} fill="none" stroke="#1c2a4a" strokeWidth={0.004} />
        <circle r={0.012} fill="#ffd27a" />
        {shown.map((o) => <circle key={o.id} cx={o.pos[0] / R} cy={-o.pos[1] / R} r={o.id === selected?.id ? 0.016 : 0.007} fill={KIND_COLOR[o.kind] ?? '#9aa4b2'} stroke={o.id === selected?.id ? '#f5c76b' : 'none'} strokeWidth={0.005} onClick={() => onPick(o)} style={{ cursor: 'pointer' }}><title>{o.name}</title></circle>)}
        <text x={-1.08} y={1.07} fontSize={0.03} fill="#9aa4b2">Flat view (no WebGL): Galactic plane from above; the Galactic Centre is to the right.</text>
      </svg>
    </div>
  );
}
