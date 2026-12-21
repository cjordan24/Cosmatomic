/**
 * Storm cross-section, flat SVG drawing (Phase 32, Stage 8). The 2D fallback of StormCross3D: it draws the SAME state
 * (profile, life-cycle geometry, flow lines, picked flow, parcel height) from the same pure model.
 * Schematic and not to scale horizontally beyond the km axis; the updraft line follows the model's shear kinematics.
 */
import { FLOW_IDS, MODEL_TOP_KM, TROPOPAUSE_KM, terrainKm, type FlowId, type FlowLine, type Profile, type StageGeometry } from '@/core/meteorology/stormCross';

export const FLOW_COLOUR: Record<FlowId, string> = { inflow: '#ffb15c', updraft: '#ff7a90', anvil: '#c7b6ff', downdraft: '#82b1ff', outflow: '#6fe0c8' };

export interface StormCrossDrawProps {
  view: 'cross' | 'region';
  profile: Profile;
  geom: StageGeometry;
  flows: FlowLine[];
  flow: FlowId;
  parcelKm: number;
  parcelX: number;
  onPick: (f: FlowId) => void;
}

const X0 = -22, X1 = 40, W = 600, H = 320;
const sx = (x: number) => 30 + ((x - X0) / (X1 - X0)) * (W - 40);
const sz = (z: number) => H - 24 - (z / 21) * (H - 44);

function Cross({ profile, geom, flows, flow, parcelKm, parcelX, onPick }: StormCrossDrawProps) {
  const up = flows.find((f) => f.id === 'updraft')!;
  const halfW = (z: number) => 2 + 1.5 * Math.min(1, geom.stage) - (z / Math.max(1, geom.topKm)) * 0.8;
  const cloudL = up.points.filter(([, z]) => z >= geom.baseKm).map(([x, z]) => `${sx(x - halfW(z))},${sz(z)}`);
  const cloudR = up.points.filter(([, z]) => z >= geom.baseKm).map(([x, z]) => `${sx(x + halfW(z))},${sz(z)}`).reverse();
  const topX = up.points[up.points.length - 1][0];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Storm cross-section, flat drawing" style={{ width: '100%', maxWidth: 680, background: '#0d1220' }}>
      <defs>
        {FLOW_IDS.map((id) => <marker key={id} id={`mk-${id}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={FLOW_COLOUR[id]} /></marker>)}
        <pattern id="rain" width={6} height={10} patternUnits="userSpaceOnUse"><line x1={0} y1={0} x2={3} y2={10} stroke="#82b1ff" strokeWidth={1} opacity={0.7} /></pattern>
      </defs>
      {/* height grid */}
      {[0, 5, 10, 15, 20].map((z) => <g key={z}><line x1={30} x2={W - 10} y1={sz(z)} y2={sz(z)} stroke="#222b40" /><text x={4} y={sz(z) + 3} fontSize={9} fill="var(--text-dim)">{z} km</text></g>)}
      <line x1={30} x2={W - 10} y1={sz(TROPOPAUSE_KM)} y2={sz(TROPOPAUSE_KM)} stroke="#9aa6c8" strokeDasharray="5 4" />
      <text x={W - 12} y={sz(TROPOPAUSE_KM) - 3} textAnchor="end" fontSize={9} fill="#9aa6c8">tropopause {TROPOPAUSE_KM} km (USSA 1976)</text>
      <line x1={30} x2={W - 10} y1={sz(geom.baseKm)} y2={sz(geom.baseKm)} stroke="#f5c76b" strokeDasharray="2 4" opacity={0.7} />
      <text x={34} y={sz(geom.baseKm) - 3} fontSize={9} fill="#f5c76b">cloud base {geom.baseKm.toFixed(2)} km</text>
      {profile.lfcKm !== null ? <text x={34} y={sz(profile.lfcKm) - 3} fontSize={9} fill="#ff7a90">LFC {profile.lfcKm.toFixed(1)} km</text> : null}
      {/* ground (procedural profile along the section) */}
      <polygon points={`30,${H - 24} ${Array.from({ length: 31 }, (_, k) => { const x = X0 + ((X1 - X0) * k) / 30; return `${sx(x)},${sz(terrainKm(x, 0) * 0.4)}`; }).join(' ')} ${W - 10},${H - 24}`} fill="#2c3d2a" />
      {/* cloud body, anvil, rain shaft */}
      {cloudL.length > 1 ? <polygon points={[...cloudL, ...cloudR].join(' ')} fill="#dfe6f5" opacity={0.16 + 0.2 * geom.updraft} stroke="#dfe6f5" strokeOpacity={0.4} /> : null}
      {geom.anvil > 0 ? <ellipse cx={sx(topX + geom.anvilLengthKm / 2 - 1)} cy={sz(geom.anvilKm - 0.5)} rx={((geom.anvilLengthKm / 2 + 3) / (X1 - X0)) * (W - 40)} ry={10} fill="#dfe6f5" opacity={0.25 * geom.anvil} /> : null}
      {geom.downdraft > 0 ? <rect x={sx(geom.precipXKm - 1.6)} y={sz(geom.baseKm)} width={sx(1.6) - sx(-1.6)} height={sz(0) - sz(geom.baseKm)} fill="url(#rain)" opacity={geom.downdraft} /> : null}
      {/* flow lines */}
      {flows.filter((f) => f.present).map((f) => (
        <polyline key={f.id} points={f.points.map(([x, z]) => `${sx(x)},${sz(z)}`).join(' ')} fill="none" stroke={FLOW_COLOUR[f.id]}
          strokeWidth={f.id === flow ? 4 : 2} strokeDasharray={f.basis === 'schematic' ? '6 4' : undefined} markerEnd={`url(#mk-${f.id})`}
          opacity={f.id === flow ? 1 : 0.7} style={{ cursor: 'pointer' }} onClick={() => onPick(f.id)} data-flow={f.id} />
      ))}
      {/* the picked parcel on the updraft */}
      {flow === 'updraft' ? <circle cx={sx(parcelX)} cy={sz(parcelKm)} r={6} fill="#fff" stroke="#ff7a90" strokeWidth={2} data-testid="met-p32-flat-parcel" /> : null}
      <text x={W - 12} y={H - 8} textAnchor="end" fontSize={9} fill="var(--text-dim)">idealised model · solid line = model kinematics, dashed = schematic · x: km downshear</text>
      <text x={34} y={14} fontSize={9} fill="var(--text-dim)">model top {MODEL_TOP_KM} km</text>
    </svg>
  );
}

function Region({ geom }: StormCrossDrawProps) {
  const N = 20, cell = 280 / N;
  const tx = (x: number) => 160 + (x / 100) * 140, ty = (y: number) => 160 - (y / 100) * 140;
  return (
    <svg viewBox="0 0 600 320" role="img" aria-label="Illustrative region tile, seen from above, with the storm cell" style={{ width: '100%', maxWidth: 680, background: '#0d1220' }}>
      {Array.from({ length: N * N }, (_, k) => {
        const i = k % N, j = Math.floor(k / N), x = -100 + (i + 0.5) * 10, y = 100 - (j + 0.5) * 10, h = terrainKm(x, y);
        return <rect key={k} x={20 + i * cell} y={20 + j * cell} width={cell} height={cell} fill={`rgb(${40 + h * 90},${70 + h * 80},${45 + h * 40})`} />;
      })}
      <circle cx={tx(0)} cy={ty(0)} r={Math.max(4, 2 + geom.topKm * 0.6)} fill="#dfe6f5" opacity={0.75} />
      {geom.anvil > 0 ? <ellipse cx={tx(geom.anvilLengthKm / 2)} cy={ty(0)} rx={(geom.anvilLengthKm / 2 + 3) * 1.4} ry={6 + 3 * geom.anvil} fill="#dfe6f5" opacity={0.3} /> : null}
      <line x1={tx(-80)} x2={tx(-20)} y1={ty(-30)} y2={ty(-30)} stroke="#ffb15c" strokeWidth={3} />
      <line x1={tx(-80)} x2={tx(-10)} y1={ty(70)} y2={ty(70)} stroke="#c7b6ff" strokeWidth={3} />
      <text x={tx(-80)} y={ty(-30) - 6} fontSize={10} fill="#ffb15c">low-level wind</text>
      <text x={tx(-80)} y={ty(70) - 6} fontSize={10} fill="#c7b6ff">upper wind (+ shear)</text>
      <text x={tx(0) + 10} y={ty(0) + 4} fontSize={11} fill="var(--text)">storm cell</text>
      <line x1={20} x2={300} y1={ty(0)} y2={ty(0)} stroke="#ffffff" strokeDasharray="3 4" opacity={0.6} />
      <text x={310} y={ty(0) + 4} fontSize={10} fill="var(--text-dim)">line of the cross-section</text>
      <text x={320} y={60} fontSize={11} fill="var(--text)">Illustrative region tile, 200 km across</text>
      <text x={320} y={78} fontSize={10} fill="var(--text-dim)">procedural terrain, not a real place;</text>
      <text x={320} y={92} fontSize={10} fill="var(--text-dim)">the app holds no location for this storm</text>
      <text x={20} y={312} fontSize={9} fill="var(--text-dim)">seen from above · north up · 100 km scale = half the tile</text>
    </svg>
  );
}

export default function StormCrossFlat(props: StormCrossDrawProps) {
  return props.view === 'region' ? <Region {...props} /> : <Cross {...props} />;
}
