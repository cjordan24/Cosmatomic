/**
 * Phase 32, Stage 9 (cosmic): draws a SceneSpec through Scene3D (on-demand frames, camera buttons, text description,
 * 2D fallback). Holds no state: the route panel decides what to show. Procedural geometry only. Lazy-loaded.
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import type { SceneSpec, V3 } from './spec';

function PointCloud({ pts, color, size }: { pts: V3[]; color: string; size: number }) {
  const geom = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); return g; }, [pts]);
  useEffect(() => () => geom.dispose(), [geom]);
  return <points geometry={geom}><pointsMaterial color={color} size={size} sizeAttenuation /></points>;
}

export default function S9Scene3D({ spec, description, fallback, labels = true }: { spec: SceneSpec; description: string; fallback: ReactNode; labels?: boolean }) {
  const e = spec.extent;
  // scenes with their own camera are framed for a wide canvas: on a narrow screen step back so the sides stay in view
  const k = e * (typeof window !== 'undefined' && window.innerWidth < 600 ? 1.35 : 1);
  const cam: [number, number, number] = spec.camera ? [spec.camera[0] * k, spec.camera[1] * k, spec.camera[2] * k] : spec.flat === 'xy' ? [e * 0.35, e * 0.35, e * 2.1] : [0, e * 1.5, e * 1.5];
  return (
    <Scene3D description={description} fallback={fallback} cameraPosition={cam} fov={45} minDistance={e * 0.4} maxDistance={e * 6}>
      <color attach="background" args={['#020309']} />
      <ambientLight intensity={0.55} />
      <pointLight position={[e, e * 2, e]} intensity={1.2} />
      {spec.lines.map((l, i) => l.pts.length > 1 && (
        <Line key={`l${i}`} points={l.pts} color={l.color} lineWidth={1.6} transparent opacity={l.opacity ?? 1} dashed={!!l.dashed} dashSize={e * 0.04} gapSize={e * 0.03} />
      ))}
      {spec.spheres.map((s, i) => (
        <group key={`s${i}`} position={s.p}>
          <mesh>
            <sphereGeometry args={[s.r, s.wire ? 20 : 28, s.wire ? 14 : 20]} />
            {s.wire ? <meshBasicMaterial color={s.color} wireframe transparent opacity={s.opacity ?? 0.6} /> : <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={0.25} transparent={s.opacity !== undefined} opacity={s.opacity ?? 1} />}
          </mesh>
          {labels && s.label && <TextSprite text={s.label} position={[0, s.r + e * 0.05, 0]} height={e * 0.045} color="#c9d1e8" />}
        </group>
      ))}
      {(spec.points ?? []).map((g, gi) => <PointCloud key={`p${gi}`} pts={g.pts} color={g.color} size={g.size} />)}
    </Scene3D>
  );
}
