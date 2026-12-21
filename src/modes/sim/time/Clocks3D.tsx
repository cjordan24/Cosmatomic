/**
 * relativistic-clocks, 3D renderer (Phase 32). Draws what ClocksView computes; holds no model state.
 *
 * The central body is a plain sphere of radius 1 (procedural colour, no texture). Distances above the surface are
 * drawn on a log scale (labelled in the scene description), because a GPS orbit is four Earth radii out and a
 * neutron-star orbit can be millions of radii out. Clock A rides its orbit at its real angular speed in days of B's
 * time; clock B sits on the surface (or is marked "far away"). Two arrows at A show the two effects separately:
 * up and orange for the gravity part, down and grey for the speed part, scaled to the larger of the two.
 */
import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';

export interface Clocks3DProps {
  description: string;
  fallback: ReactNode;
  /** orbit radius / body radius */
  rOverR: number;
  /** orbit angle of A (radians) */
  angle: number;
  refFar: boolean;
  /** µs/day, weak-field parts; null when switched off */
  gravity: number | null;
  velocity: number | null;
  labelA: string;
  labelB: string;
  bodyColor: string;
  toolbar?: ReactNode;
}

/** drawn distance from the centre for r/R ≥ 1 (log scale above the surface) */
export const displayRadius = (rOverR: number) => 1 + 1.6 * Math.log10(Math.max(1, rOverR)) + (rOverR > 1.0001 ? 0.12 : 0.04);

function Arrow({ dir, len, color, at }: { dir: 1 | -1; len: number; color: string; at: THREE.Vector3 }) {
  if (len < 0.02) return null;
  const head = Math.min(0.14, len * 0.4);
  return (
    <group position={at}>
      <mesh position={[0, dir * (len - head) / 2, 0]}><cylinderGeometry args={[0.018, 0.018, len - head, 8]} /><meshBasicMaterial color={color} /></mesh>
      <mesh position={[0, dir * (len - head / 2), 0]} rotation={[dir === 1 ? 0 : Math.PI, 0, 0]}><coneGeometry args={[0.05, head, 12]} /><meshBasicMaterial color={color} /></mesh>
    </group>
  );
}

export default function Clocks3D(p: Clocks3DProps) {
  const rd = displayRadius(p.rOverR);
  const aPos = useMemo(() => new THREE.Vector3(Math.cos(p.angle) * rd, 0, -Math.sin(p.angle) * rd), [p.angle, rd]);
  const ring = useMemo(() => {
    const pts = Array.from({ length: 129 }, (_, i) => { const a = (i / 128) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * rd, 0, -Math.sin(a) * rd); });
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [rd]);
  const bPos = p.refFar ? new THREE.Vector3(-rd - 1.4, 0.6, 0) : new THREE.Vector3(0, 0, 1.02);
  const m = Math.max(Math.abs(p.gravity ?? 0), Math.abs(p.velocity ?? 0), 1e-12);
  const scale = 1.0;
  const gLen = p.gravity === null ? 0 : (Math.abs(p.gravity) / m) * scale;
  const vLen = p.velocity === null ? 0 : (Math.abs(p.velocity) / m) * scale;
  const cam = Math.max(4, rd * 2.2);
  return (
    <Scene3D description={p.description} fallback={p.fallback} toolbar={p.toolbar} cameraPosition={[cam * 0.35, cam * 0.55, cam]} minDistance={1.8} maxDistance={cam * 4}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 3, 5]} intensity={1.4} />
      <mesh><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial color={p.bodyColor} roughness={0.8} /></mesh>
      <mesh><sphereGeometry args={[1.003, 24, 16]} /><meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.08} /></mesh>
      <lineLoop geometry={ring}><lineBasicMaterial color="#6fd3ff" transparent opacity={0.5} /></lineLoop>
      {/* clock A */}
      <mesh position={aPos}><boxGeometry args={[0.12, 0.12, 0.12]} /><meshStandardMaterial color="#6fd3ff" emissive="#1a4a66" /></mesh>
      <Arrow dir={(p.gravity ?? 0) >= 0 ? 1 : -1} len={gLen} color="#f5c76b" at={aPos.clone().add(new THREE.Vector3(0.1, 0.08, 0))} />
      <Arrow dir={(p.velocity ?? 0) >= 0 ? 1 : -1} len={vLen} color="#aab0c0" at={aPos.clone().add(new THREE.Vector3(-0.1, (p.velocity ?? 0) >= 0 ? 0.08 : -0.08, 0))} />
      <TextSprite text={p.labelA} position={[aPos.x, aPos.y + 0.32 + gLen, aPos.z]} height={0.2} />
      {/* clock B */}
      <mesh position={bPos}><boxGeometry args={[0.1, 0.1, 0.1]} /><meshStandardMaterial color="#d4e157" /></mesh>
      <TextSprite text={p.labelB} position={[bPos.x, bPos.y + 0.26, bPos.z]} height={0.18} color="#d4e157" />
    </Scene3D>
  );
}
