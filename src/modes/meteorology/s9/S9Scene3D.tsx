/**
 * Phase 32, Stage 9 — the 3D renderer of a Meteorology route scene (lazy). Draws the primitives the pure model
 * computed; holds no state. Procedural geometry only. Renders on demand through Scene3D (no passive motion).
 */
import type { ReactNode } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import type { Prim, S9Scene } from './model';

function Shape({ p }: { p: Prim }) {
  if (p.k === 'box' || p.k === 'ball') {
    const o = p.o ?? 1, see = o < 1;
    return (
      <mesh position={p.p}>
        {p.k === 'box' ? <boxGeometry args={p.s} /> : <sphereGeometry args={[p.r, 20, 14]} />}
        <meshStandardMaterial color={p.c} transparent={see} opacity={o} depthWrite={!see} side={see ? THREE.DoubleSide : THREE.FrontSide} roughness={0.8} />
      </mesh>
    );
  }
  if (p.k === 'line') return <Line points={p.pts} color={p.c} lineWidth={p.w ?? 2} dashed={!!p.dash} dashSize={0.25} gapSize={0.18} />;
  return <TextSprite text={p.t} position={p.p} height={p.h ?? 0.45} color={p.c ?? '#9aa6c8'} />;
}

export default function S9Scene3D({ scene, fallback, announce }: { scene: S9Scene; fallback: ReactNode; announce: string }) {
  return (
    <Scene3D description={scene.description} announce={announce} label={scene.title} fallback={fallback} cameraPosition={scene.camera ?? [6, 5, 12]} minDistance={3} maxDistance={40}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, 14, 10]} intensity={1.1} />
      {scene.prims.map((p, i) => <Shape key={i} p={p} />)}
    </Scene3D>
  );
}
