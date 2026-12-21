/**
 * Gravity sandbox compare, 3D renderer (Phase 32, Cosmic, Stage 8). Draws what CompareView decides; holds no state.
 * Physics frame (x, y, z) in au → scene (x, z, −y) scaled so the framed orbit fits ~5 scene units. Baseline paths are
 * dashed and faint with wireframe markers; the changed run is solid. Procedural geometry only.
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import type { DrawModel, DrawPath, P3, Show } from './CompareView';

export interface Compare3DProps { description: string; fallback: ReactNode; dm: DrawModel; show: Show }

export default function Compare3D({ description, fallback, dm, show }: Compare3DProps) {
  const S = 5 / dm.extentAu;
  const to = (p: P3): [number, number, number] => [p[0] * S, p[2] * S, -p[1] * S];
  const path = (p: DrawPath, ghost: boolean) => (
    <group key={`${ghost ? 'b' : 'c'}-${p.id}`}>
      {p.pts.length > 1 && <Line points={p.pts.map(to)} color={p.color} lineWidth={ghost ? 1.2 : 2} transparent opacity={ghost ? 0.4 : 0.95} dashed={ghost} dashSize={0.15} gapSize={0.12} />}
      {p.now && (
        <group position={to(p.now)}>
          <mesh><sphereGeometry args={[p.id === dm.subject ? 0.16 : 0.12, 18, 14]} />{ghost ? <meshBasicMaterial color={p.color} wireframe transparent opacity={0.6} /> : <meshBasicMaterial color={p.color} />}</mesh>
          {!ghost && <TextSprite text={p.name} position={[0.25, 0.25, 0]} height={0.28} color="#c9d1e8" />}
        </group>
      )}
    </group>
  );
  return (
    <Scene3D description={description} fallback={fallback} cameraPosition={[0, 8, 7]} fov={45} minDistance={2} maxDistance={40}>
      <ambientLight intensity={0.6} />
      <color attach="background" args={['#020309']} />
      <gridHelper args={[12, 12, '#1c2a4a', '#0e1630']} />
      <mesh><sphereGeometry args={[0.04, 8, 8]} /><meshBasicMaterial color="#888" /></mesh>
      {show !== 'changed' && dm.base.map((p) => path(p, true))}
      {show !== 'base' && dm.changed.map((p) => path(p, false))}
    </Scene3D>
  );
}
