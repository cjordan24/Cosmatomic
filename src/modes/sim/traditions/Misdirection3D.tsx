/**
 * misdirection-stage, 3D renderer (Phase 32, Stage 6). Draws what MisdirectionView decides; holds no state of its own.
 * Procedural shapes only. The camera starts at the chosen camera position; the view remounts when the camera changes.
 * `showPath` draws the token's whole route and a line of sight from the audience seat to the token (red when blocked).
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { CAMERAS, CUE_POS, CUP_H, CUP_R, CUP_X, CUP_Z, TOKEN_R, WALL, type StageState } from './misdirectionModel';

export interface Misdirection3DProps {
  description: string;
  fallback: ReactNode;
  state: StageState;
  wallH: number;
  camera: [number, number, number];
  showPath: boolean;
}

export default function Misdirection3D({ description, fallback, state, wallH, camera, showPath }: Misdirection3DProps) {
  const [tx, ty, tz] = state.token;
  const eye = CAMERAS.audience.pos;
  return (
    <Scene3D description={description} fallback={fallback} cameraPosition={camera} fov={42} minDistance={2} maxDistance={16}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 6, 4]} intensity={1.2} />
      {/* table */}
      <mesh position={[0, -0.05, 0]}><boxGeometry args={[5.6, 0.1, 2.4]} /><meshStandardMaterial color="#2a2f44" /></mesh>
      {/* front wall */}
      {wallH > 0 && (
        <mesh position={[0, wallH / 2, (WALL.z0 + WALL.z1) / 2]}>
          <boxGeometry args={[WALL.x1 - WALL.x0, wallH, WALL.z1 - WALL.z0]} />
          <meshStandardMaterial color="#56628f" transparent opacity={showPath ? 0.45 : 1} />
        </mesh>
      )}
      {/* cups: open cylinders, drawn double-sided so the inside shows from above */}
      {[-1, 1].map((s, i) => (
        <mesh key={s} position={[s * CUP_X, state.cupLift[i] + CUP_H / 2, CUP_Z]}>
          <cylinderGeometry args={[CUP_R * 0.85, CUP_R, CUP_H, 28, 1, false]} />
          <meshStandardMaterial color="#b4552d" transparent={showPath} opacity={showPath ? 0.5 : 1} side={2} />
        </mesh>
      ))}
      {/* the token's stand and the token */}
      {ty > TOKEN_R + 0.01 && <mesh position={[tx, (ty - TOKEN_R) / 2, tz]}><cylinderGeometry args={[0.03, 0.03, ty - TOKEN_R, 8]} /><meshStandardMaterial color="#8a94b5" /></mesh>}
      <mesh position={[tx, ty, tz]}><sphereGeometry args={[TOKEN_R, 20, 14]} /><meshStandardMaterial color="#5fd09a" emissive="#5fd09a" emissiveIntensity={0.4} /></mesh>
      {/* the cue */}
      {state.cue > 0 && (
        <mesh position={[CUE_POS[0], CUE_POS[1] + state.cue * 0.5, CUE_POS[2]]} rotation={[0, state.t * 4, state.t * 2]} scale={0.25 + state.cue * 0.2}>
          <octahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#ffd34d" emissive="#ffd34d" emissiveIntensity={1.2} />
        </mesh>
      )}
      {showPath && (
        <>
          <Line points={[[-CUP_X, TOKEN_R, CUP_Z], [CUP_X, TOKEN_R, CUP_Z]]} color="#5fd09a" lineWidth={2} dashed dashSize={0.12} gapSize={0.08} />
          <Line points={[eye, [tx, ty, tz]]} color={state.hidden ? '#ef6f6f' : '#4cc38a'} lineWidth={2} />
          <mesh position={eye}><sphereGeometry args={[0.1, 12, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
        </>
      )}
    </Scene3D>
  );
}
