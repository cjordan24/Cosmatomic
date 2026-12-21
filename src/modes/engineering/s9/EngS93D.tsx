/**
 * Phase 32, Stage 9: draws an engineering route's primitive list in 3D through Scene3D (lazy chunk).
 * Procedural geometry only; renders on demand (nothing moves unless a control changes the list or the camera moves).
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import type { Prim, V3 } from './prims';

const ROT: Record<'x' | 'y' | 'z', V3> = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };

function Mesh({ p }: { p: Prim }) {
  if (p.k === 'line') return <Line points={p.pts} color={p.c} lineWidth={2} dashed={!!p.dash} dashSize={0.15} gapSize={0.1} />;
  if (p.k === 'text') return <TextSprite text={p.t} position={p.p} height={p.h ?? 0.22} color={p.c ?? '#e6ecff'} />;
  const mat = <meshStandardMaterial color={p.c} emissive={p.c} emissiveIntensity={p.glow ?? 0.08} transparent={(p.o ?? 1) < 1} opacity={p.o ?? 1} metalness={0.2} roughness={0.6} />;
  if (p.k === 'box') return <mesh position={p.p}><boxGeometry args={p.s} />{mat}</mesh>;
  if (p.k === 'ball') return <mesh position={p.p}><sphereGeometry args={[p.r, 24, 16]} />{mat}</mesh>;
  return <mesh position={p.p} rotation={ROT[p.ax ?? 'y']}><cylinderGeometry args={[p.r, p.r, p.h, 28]} />{mat}</mesh>;
}

export interface EngS93DProps { prims: Prim[]; description: string; announce: string; label: string; fallback: ReactNode; camera?: V3 }

export default function EngS93D({ prims, description, announce, label, fallback, camera = [0, 3.2, 8] }: EngS93DProps) {
  return (
    <Scene3D description={description} announce={announce} label={label} fallback={fallback} cameraPosition={camera} fov={45} minDistance={2} maxDistance={30}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 6]} intensity={1.1} />
      {prims.map((p, i) => <Mesh key={i} p={p} />)}
    </Scene3D>
  );
}
