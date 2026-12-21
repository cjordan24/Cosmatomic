/**
 * Phase 32, Stage 9 (biologic): draws a list of primitives (./scene.ts) through Scene3D. Holds no state; lazy-loaded.
 * Procedural geometry only. Rendering is on demand (Scene3D), so nothing moves unless a control changes.
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import type { Prim, V3 } from './scene';

const UP = new THREE.Vector3(0, 1, 0);
function Rod({ a, b, r, c, o }: { a: V3; b: V3; r: number; c: string; o?: number }) {
  const { mid, q, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    return { mid: A.clone().add(B).multiplyScalar(0.5), q: new THREE.Quaternion().setFromUnitVectors(UP, len > 0 ? d.normalize() : UP), len };
  }, [a, b]);
  if (len <= 0) return null;
  return <mesh position={mid} quaternion={q}><cylinderGeometry args={[r, r, len, 12]} /><meshStandardMaterial color={c} transparent={o !== undefined && o < 1} opacity={o ?? 1} roughness={0.5} /></mesh>;
}
function Line({ pts, c }: { pts: V3[]; c: string }) {
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p))), [pts]);
  const line = useMemo(() => new THREE.Line(geo, new THREE.LineBasicMaterial({ color: c })), [geo, c]);
  useEffect(() => () => { geo.dispose(); (line.material as THREE.Material).dispose(); }, [geo, line]);
  return <primitive object={line} />;
}

export default function S9Scene3D({ prims, description, fallback, camera = [4, 3, 6], label }: { prims: Prim[]; description: string; fallback: ReactNode; camera?: V3; label: string }) {
  return (
    <Scene3D description={description} announce={description} label={label} fallback={fallback} cameraPosition={camera} fov={45} minDistance={1.5} maxDistance={30}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 6]} intensity={1.1} />
      {prims.map((p, i) => {
        const o = 'o' in p ? p.o : undefined, t = o !== undefined && o < 1;
        switch (p.k) {
          case 'sphere': return <mesh key={i} position={p.p} scale={p.s ?? [1, 1, 1]}><sphereGeometry args={[p.r, 20, 14]} /><meshStandardMaterial color={p.c} transparent={t} opacity={p.o ?? 1} depthWrite={!t} roughness={0.5} /></mesh>;
          case 'box': return <mesh key={i} position={p.p}><boxGeometry args={p.s} /><meshStandardMaterial color={p.c} transparent={t} opacity={p.o ?? 1} depthWrite={!t} roughness={0.6} side={THREE.DoubleSide} /></mesh>;
          case 'rod': return <Rod key={i} {...p} />;
          case 'line': return <Line key={i} pts={p.pts} c={p.c} />;
          case 'text': return <TextSprite key={i} text={p.text} position={p.p} height={p.h ?? 0.2} color={p.c ?? '#e6ecff'} />;
          default: return null;
        }
      })}
    </Scene3D>
  );
}
