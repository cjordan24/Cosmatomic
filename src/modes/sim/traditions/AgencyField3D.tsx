/**
 * agency-field, 3D renderer (Phase 32, Stage 6). Draws what AgencyFieldView decides; holds no state of its own.
 * Procedural shapes only. Trails are the last few seconds of each mover's path. After the rules are revealed, a line
 * joins each chaser to the mover it chases.
 */
import { useMemo, type ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { ARENA, type Frame, type Mover } from './agencyModel';

export interface AgencyField3DProps {
  description: string;
  fallback: ReactNode;
  movers: Mover[];
  frame: Frame;
  trails: Frame[];
  showTargets: boolean;
  /** the mover picked in the reading list (outlined) */
  focus: number | null;
}

function Body({ m }: { m: Mover }) {
  const mat = <meshStandardMaterial color={m.look.colour} emissive={m.look.colour} emissiveIntensity={0.25} roughness={0.5} />;
  switch (m.look.shape) {
    case 'cone': return <mesh rotation={[0, 0, -Math.PI / 2]} position={[0, 0.22, 0]}><coneGeometry args={[0.2, 0.5, 20]} />{mat}</mesh>;
    case 'sphere': return <mesh position={[0, 0.22, 0]}><sphereGeometry args={[0.22, 20, 14]} />{mat}</mesh>;
    case 'cube': return <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.4, 0.4, 0.4]} />{mat}</mesh>;
    case 'cylinder': return <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.2, 0.2, 0.44, 20]} />{mat}</mesh>;
    case 'pyramid': return <mesh position={[0, 0.22, 0]}><coneGeometry args={[0.28, 0.44, 4]} />{mat}</mesh>;
    case 'ring': return <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.18, 0.07, 10, 24]} />{mat}</mesh>;
  }
}

export default function AgencyField3D({ description, fallback, movers, frame, trails, showTargets, focus }: AgencyField3DProps) {
  const paths = useMemo(() => movers.map((m) => trails.map((f) => [f.x[m.id], 0.03, f.z[m.id]] as [number, number, number])), [movers, trails]);
  return (
    <Scene3D description={description} fallback={fallback} cameraPosition={[0, 8.5, 8.5]} fov={45} minDistance={4} maxDistance={24}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 4]} intensity={1.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[ARENA * 2, ARENA * 2]} />
        <meshStandardMaterial color="#1b2030" />
      </mesh>
      <gridHelper args={[ARENA * 2, 9, '#3a4566', '#283048']} position={[0, 0, 0]} />
      {movers.map((m) => (
        <group key={m.id}>
          {paths[m.id].length > 1 && <Line points={paths[m.id]} color={m.look.colour} lineWidth={1.6} transparent opacity={0.55} />}
          <group position={[frame.x[m.id], 0, frame.z[m.id]]} rotation={[0, -frame.h[m.id], 0]}>
            <Body m={m} />
            {focus === m.id && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><ringGeometry args={[0.36, 0.44, 32]} /><meshBasicMaterial color="#ffffff" /></mesh>}
          </group>
        </group>
      ))}
      {showTargets && movers.filter((m) => m.rule === 'chase').map((m) => (
        <Line key={`t${m.id}`} points={[[frame.x[m.id], 0.5, frame.z[m.id]], [frame.x[m.target!], 0.5, frame.z[m.target!]]]} color="#ffd34d" lineWidth={2.4} dashed dashSize={0.18} gapSize={0.1} />
      ))}
    </Scene3D>
  );
}
