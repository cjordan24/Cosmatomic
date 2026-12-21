/**
 * testability-map, 3D renderer (Phase 32, Stage 7). Draws what TestabilityMapView decides; holds no state.
 * bubbles: a hypothetical schematic box of bubbles, ours at the centre with the observable region inside it.
 * test: claims on a ring; lines from the chosen observation to the claims it bears on; a red ring for "none".
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import { CLAIMS, claimPos, radius, type Bubble, type ClaimId } from './testabilityModel';

type V3 = [number, number, number];
export type TestMode = 'bubbles' | 'test';
const S = 2.2; // scene units per box unit

export interface TestabilityMap3DProps {
  description: string;
  fallback: ReactNode;
  mode: TestMode;
  bubbles: Bubble[];
  t: number;
  H: number;
  observableRadius: number;
  /** ids of bubbles that reach into the observable region / collide with ours */
  inObs: Set<number>;
  colliding: Set<number>;
  bearsOn: ClaimId[];
  observationLabel: string;
}


function BubbleScene({ bubbles, t, H, observableRadius, inObs, colliding }: Pick<TestabilityMap3DProps, 'bubbles' | 't' | 'H' | 'observableRadius' | 'inObs' | 'colliding'>) {
  return (
    <group>
      <mesh><boxGeometry args={[2 * S, 2 * S, 2 * S]} /><meshBasicMaterial color="#3a4566" wireframe /></mesh>
      {bubbles.filter((b) => b.tn <= t).map((b) => {
        const r = radius(b, t, H) * S;
        if (r <= 0) return null;
        const col = b.id === 0 ? '#6fc3ff' : inObs.has(b.id) ? '#ff6b6b' : colliding.has(b.id) ? '#ffb347' : '#c79bff';
        return (
          <mesh key={b.id} position={[b.x * S, b.y * S, b.z * S]}>
            <sphereGeometry args={[r, 24, 16]} />
            <meshStandardMaterial color={col} transparent opacity={b.id === 0 ? 0.22 : 0.35} depthWrite={false} />
          </mesh>
        );
      })}
      <mesh><sphereGeometry args={[Math.max(0.02, observableRadius * S), 24, 16]} /><meshStandardMaterial color="#ffd34d" emissive="#ffd34d" emissiveIntensity={0.6} /></mesh>
      <TextSprite text="HYPOTHETICAL schematic: no other universe has been observed" position={[0, S + 0.5, 0]} height={0.22} color="#ffb347" />
      <TextSprite text="observable region (yellow)" position={[0, -0.35 - observableRadius * S, 0]} height={0.17} color="#ffd34d" />
    </group>
  );
}

function MapScene({ bearsOn, observationLabel }: Pick<TestabilityMap3DProps, 'bearsOn' | 'observationLabel'>) {
  const top: V3 = [0, 1.6, 0];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}><circleGeometry args={[3.4, 48]} /><meshStandardMaterial color="#1b2030" /></mesh>
      <mesh position={top}><octahedronGeometry args={[0.3]} /><meshStandardMaterial color="#ffd34d" emissive="#ffd34d" emissiveIntensity={0.5} /></mesh>
      <TextSprite text={observationLabel.length > 60 ? `${observationLabel.slice(0, 58)}…` : observationLabel} position={[0, 2.25, 0]} height={0.2} color="#ffd34d" />
      {CLAIMS.map((c, i) => {
        const p = claimPos(i, CLAIMS.length), hit = bearsOn.includes(c.id);
        return (
          <group key={c.id}>
            <mesh position={p}><sphereGeometry args={[hit ? 0.3 : 0.2, 20, 14]} /><meshStandardMaterial color={hit ? '#7ee2a8' : '#58627f'} emissive={hit ? '#7ee2a8' : '#000000'} emissiveIntensity={0.5} /></mesh>
            <TextSprite text={c.label} position={[p[0], 0.5, p[2]]} height={0.17} color={hit ? '#b8ffcf' : '#9aa7c7'} />
            {hit && <Line points={[top, p]} color="#7ee2a8" lineWidth={3} />}
          </group>
        );
      })}
      {bearsOn.length === 0 && (
        <group position={[0, 0.6, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.6, 0.05, 12, 40]} /><meshStandardMaterial color="#ff6b6b" emissive="#ff6b6b" emissiveIntensity={0.7} /></mesh>
          <TextSprite text="none: tells none of these claims apart" position={[0, -0.4, 0]} height={0.2} color="#ff8a8a" />
        </group>
      )}
    </group>
  );
}

export default function TestabilityMap3D(props: TestabilityMap3DProps) {
  const { description, fallback, mode } = props;
  return (
    <Scene3D description={description} label="testability map" announce={description.slice(0, 160)} fallback={fallback} cameraPosition={mode === 'bubbles' ? [5, 4, 6.5] : [0, 5, 6.5]} fov={45} minDistance={3} maxDistance={24}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 8, 4]} intensity={1.1} />
      {mode === 'bubbles' ? <BubbleScene {...props} /> : <MapScene bearsOn={props.bearsOn} observationLabel={props.observationLabel} />}
    </Scene3D>
  );
}
