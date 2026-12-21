/**
 * expansion-grid, 3D renderer (Phase 32, Stage 7). Draws what ExpansionGridView decides; holds no state of its own.
 * The faint box is today's comoving grid (a = 1); the blue box and the spheres are at proper positions a·χ.
 */
import type { ReactNode } from 'react';
import { Scene3D } from '@/rendering/Scene3D';
import { GalaxyGrid } from './GalaxyGrid3D';

export interface ExpansionGrid3DProps {
  description: string;
  announce: string;
  fallback: ReactNode;
  points: [number, number, number][];
  a: number;
  unit: number;
  A: number | null;
  B: number | null;
  onPick?: (i: number) => void;
}

export default function ExpansionGrid3D({ description, announce, fallback, points, a, unit, A, B, onPick }: ExpansionGrid3DProps) {
  return (
    <Scene3D description={description} announce={announce} label="comoving grid" fallback={fallback} cameraPosition={[5.5, 4, 6.5]} fov={45} minDistance={2} maxDistance={20}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <GalaxyGrid points={points} a={a} unit={unit} A={A} B={B} onPick={onPick} />
    </Scene3D>
  );
}
