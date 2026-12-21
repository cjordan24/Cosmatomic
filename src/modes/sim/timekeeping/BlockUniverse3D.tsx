/**
 * block-universe, 3D renderer (Phase 32, Stage 7). Two scenes: the block of invented events (time up) with the present
 * slice, and the ILLUSTRATIVE loop through tilted light cones. Draws what BlockUniverseView decides; procedural only.
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Children } from 'react';
import { TextSprite } from '@/rendering/labels';
import { DoubleSide } from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { SLICE, T_MAX, exists, type BlockEvent, type LoopResult, type View, type Worldline } from './blockModel';

export interface BlockDrawProps { lines: Worldline[]; events: BlockEvent[]; view: View; now: number; loop: LoopResult; part: 'views' | 'loop' }

const TS = 0.6; // scene height per diagram time unit
const Label = ({ children, position, warn }: { children: ReactNode; position: [number, number, number]; warn?: boolean }) => (
  <TextSprite text={Children.toArray(children).map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : '')).join('')} position={position} height={0.26} color={warn ? '#ffb36b' : '#e6ecff'}/>
);

function BlockScene({ lines, events, view, now }: BlockDrawProps) {
  const h = T_MAX * TS;
  return (
    <group position={[0, -h / 2, 0]}>
      <mesh position={[0, h / 2, 0]}><boxGeometry args={[9, h, 9]} /><meshBasicMaterial color="#3a4566" wireframe /></mesh>
      <mesh position={[0, now * TS, 0]}><boxGeometry args={[9, 2 * SLICE * TS, 9]} /><meshStandardMaterial color="#ffd34d" transparent opacity={0.16} depthWrite={false} /></mesh>
      {lines.map((w) => {
        const pts = w.points.filter(([, , t]) => exists(view, t, now)).map(([x, y, t]) => [x, t * TS, y] as [number, number, number]);
        return (
          <group key={w.obj}>
            <Line points={w.points.map(([x, y, t]) => [x, t * TS, y] as [number, number, number])} color={w.colour} lineWidth={1} transparent opacity={view === 'eternalism' ? 0.8 : 0.12} />
            {pts.length > 1 && <Line points={pts} color={w.colour} lineWidth={2.5} />}
          </group>
        );
      })}
      {events.filter((e) => exists(view, e.t, now)).map((e) => (
        <mesh key={e.id} position={[e.x, e.t * TS, e.y]}><sphereGeometry args={[0.14, 14, 10]} /><meshStandardMaterial color={lines[e.obj].colour} emissive={lines[e.obj].colour} emissiveIntensity={Math.abs(e.t - now) <= SLICE ? 0.7 : 0.15} /></mesh>
      ))}
      <Line points={[[-5, 0, -5], [-5, h + 0.5, -5]]} color="#e6ecff" lineWidth={1.5} />
      <Label position={[-5, h + 0.9, -5]}>time ↑</Label>
      <Label position={[5.2, now * TS, 0]}>present t = {now.toFixed(1)}</Label>
    </group>
  );
}

function LoopScene({ loop }: BlockDrawProps) {
  const R = 3, N = 12, cone = 0.45, tilt = (loop.tilt * Math.PI) / 180;
  const rise = loop.closes || loop.blocked ? 0 : loop.climb * 2 * Math.PI * R * 0.12;
  const end = loop.blocked ? 2 * Math.PI - 0.5 : loop.closes ? 2 * Math.PI : 2 * Math.PI * 1.15;
  const pts: [number, number, number][] = [];
  for (let a = 0; a <= end + 1e-9; a += 0.05) pts.push([Math.sin(a) * R, (a / (2 * Math.PI)) * rise, -Math.cos(a) * R]);
  return (
    <group position={[0, -0.6, 0]}>
      {Array.from({ length: N }, (_, i) => {
        const phi = (i / N) * 2 * Math.PI;
        return (
          <group key={i} position={[Math.sin(phi) * R, (phi / (2 * Math.PI)) * rise, -Math.cos(phi) * R]} rotation={[0, -phi, 0]}>
            <group rotation={[0, 0, -tilt]}>
              <mesh position={[0, cone / 2, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[cone, cone, 24, 1, true]} /><meshStandardMaterial color="#9ad0f2" transparent opacity={0.35} side={DoubleSide} depthWrite={false} /></mesh>
            </group>
          </group>
        );
      })}
      <Line points={pts} color={loop.closes ? '#ffd34d' : '#f2785a'} lineWidth={3.5} dashed={loop.blocked} dashSize={0.2} gapSize={0.12} />
      {loop.blocked && <mesh position={[Math.sin(-0.25) * R, 0.3, -Math.cos(-0.25) * R]} rotation={[0, 0.25, 0]}><boxGeometry args={[0.08, 1, 0.8]} /><meshStandardMaterial color="#f2785a" /></mesh>}
      <Line points={[[0, -0.2, 0], [0, 2.4, 0]]} color="#e6ecff" lineWidth={1} />
      <Label position={[0, 2.7, 0]}>time ↑ (locally)</Label>
      <Label position={[0, -1.1, 0]} warn>Illustrative diagram · no observed example</Label>
      <Label position={[R + 0.6, 0.9, 0]}>{loop.closes ? 'loop closes' : loop.blocked ? 'loop cut' : 'helix: no loop'}</Label>
    </group>
  );
}

export default function BlockUniverse3D(props: BlockDrawProps & { description: string; fallback: ReactNode }) {
  const { description, fallback, part } = props;
  return (
    <Scene3D key={part} description={description} fallback={fallback} cameraPosition={part === 'views' ? [9, 5, 11] : [0, 5, 7.5]} fov={45} minDistance={4} maxDistance={30} label={part === 'views' ? 'block of events' : 'illustrative loop diagram'} announce="">
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 8, 5]} intensity={0.9} />
      {part === 'views' ? <BlockScene {...props} /> : <LoopScene {...props} />}
    </Scene3D>
  );
}
