/**
 * A comoving lattice of "galaxies" drawn at proper positions a·χ (Phase 32, Stage 7). React Three Fiber children only:
 * the caller wraps it in Scene3D. Procedural spheres; one unit in the scene = `unit` Mpc. Optional picking by click.
 */
import { Line } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';

export interface GalaxyGridProps {
  points: [number, number, number][];
  a: number;
  /** Mpc per scene unit */
  unit: number;
  A?: number | null;
  B?: number | null;
  /** extra highlighted points (e.g. the ones shown in the Hubble inset) */
  marked?: Set<number>;
  onPick?: (i: number) => void;
  /** draw today's comoving box (a = 1) as a faint wire frame */
  showBox?: boolean;
}

export function GalaxyGrid({ points, a, unit, A = null, B = null, marked, onPick, showBox = true }: GalaxyGridProps) {
  const s = a / unit;
  const ext = Math.max(...points.map((p) => Math.abs(p[0]))) / unit;
  const pick = (i: number) => (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onPick?.(i); };
  const r = 0.09;
  return (
    <group>
      {showBox && (
        <mesh>
          <boxGeometry args={[2 * ext, 2 * ext, 2 * ext]} />
          <meshBasicMaterial color="#3a4566" wireframe transparent opacity={0.35} />
        </mesh>
      )}
      <mesh>
        <boxGeometry args={[2 * ext * a, 2 * ext * a, 2 * ext * a]} />
        <meshBasicMaterial color="#6fd3ff" wireframe transparent opacity={0.25} />
      </mesh>
      {points.map((p, i) => {
        const isA = i === A, isB = i === B, isM = marked?.has(i);
        const colour = isA ? '#ffd34d' : isB ? '#ff7a9a' : isM ? '#9ef0c0' : '#b9c6ff';
        return (
          <mesh key={i} position={[p[0] * s, p[1] * s, p[2] * s]} onClick={onPick ? pick(i) : undefined}>
            <sphereGeometry args={[isA || isB ? r * 1.8 : r, 12, 8]} />
            <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={isA || isB ? 0.6 : 0.25} />
          </mesh>
        );
      })}
      {A !== null && B !== null && A !== B && (
        <Line points={[points[A].map((v) => v * s) as [number, number, number], points[B].map((v) => v * s) as [number, number, number]]} color="#ffffff" lineWidth={2} />
      )}
    </group>
  );
}
