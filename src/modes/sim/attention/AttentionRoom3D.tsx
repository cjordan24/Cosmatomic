/**
 * attention-room, 3D renderer (Phase 32, Stage 7). Draws what AttentionRoomView decides; holds no state of its own.
 * One room, five set-ups (`scene.kind`). Procedural geometry only.
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import {
  BALL_R, CORRIDOR, ROOM_X, ROOM_Z, colourHex, corridorLines, rodEnds, screenEdge, viewpoint,
  type RodSet, type Shape, type ShelfObject,
} from './attentionModel';
import { CameraRig, FloorRing, ShapeMesh } from './sceneBits';

export type RoomScene =
  | { kind: 'track'; balls: { x: number; z: number; target: boolean }[]; objects: ShelfObject[]; ringed: number[]; ghosts: ShelfObject[] }
  | { kind: 'illusion'; v: number; rods: RodSet; showTruth: boolean }
  | { kind: 'reveal'; shape: Shape; stage: number; uncovered: boolean }
  | { kind: 'hick'; n: number; lit: number }
  | { kind: 'interval'; visible: boolean; busy: boolean; movers: { x: number; z: number }[]; blink: boolean };

export interface AttentionRoom3DProps { description: string; announce?: string; fallback: ReactNode; scene: RoomScene; toolbar?: ReactNode }

function Room({ back = true }: { back?: boolean }) {
  const W = ROOM_X + BALL_R, D = ROOM_Z + BALL_R;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[W * 2 + 2.4, D * 2 + 2]} /><meshStandardMaterial color="#1b2030" /></mesh>
      {/* low walls the balls reflect off */}
      <Line points={[[-W, 0.02, -D], [W, 0.02, -D], [W, 0.02, D], [-W, 0.02, D], [-W, 0.02, -D]]} color="#6f7fae" lineWidth={2} />
      {back && <mesh position={[0, 1.4, -3.5]}><planeGeometry args={[11, 2.8]} /><meshStandardMaterial color="#232a3d" /></mesh>}
    </group>
  );
}

function Shelf({ o, ghost = false, ring = false }: { o: ShelfObject; ghost?: boolean; ring?: boolean }) {
  return (
    <group position={o.pos}>
      <mesh position={[0, -0.04, 0]}><boxGeometry args={[0.9, 0.08, 0.5]} /><meshStandardMaterial color="#3a4566" /></mesh>
      {ghost
        ? <mesh position={[0, 0.25, 0]}><boxGeometry args={[0.5, 0.5, 0.5]} /><meshBasicMaterial color={colourHex(o.colour)} wireframe transparent opacity={0.5} /></mesh>
        : <ShapeMesh shape={o.shape} colour={colourHex(o.colour)} size={0.42} />}
      {ring && <mesh position={[0, 0.25, 0.3]}><torusGeometry args={[0.42, 0.04, 8, 32]} /><meshBasicMaterial color="#ffd34d" /></mesh>}
    </group>
  );
}

function TrackScene({ s }: { s: Extract<RoomScene, { kind: 'track' }> }) {
  return (
    <>
      <CameraRig pos={[0, 6.5, 7.5]} target={[0, 0.4, -0.6]} />
      <Room />
      {s.balls.map((b, i) => (
        <mesh key={i} position={[b.x, BALL_R, b.z]}>
          <sphereGeometry args={[BALL_R, 20, 14]} />
          <meshStandardMaterial color={b.target ? '#f39a4a' : '#7d8db8'} emissive={b.target ? '#f39a4a' : '#000000'} emissiveIntensity={b.target ? 0.35 : 0} />
        </mesh>
      ))}
      {s.objects.map((o) => <Shelf key={o.id} o={o} ring={s.ringed.includes(o.id)} />)}
      {s.ghosts.map((o) => <Shelf key={`g${o.id}`} o={o} ghost />)}
    </>
  );
}

function IllusionScene({ s }: { s: Extract<RoomScene, { kind: 'illusion' }> }) {
  const cam = viewpoint(s.v), ends = rodEnds(s.rods);
  const { halfWidth: w, height: h, near, far } = CORRIDOR;
  return (
    <>
      <CameraRig pos={cam.pos} target={cam.target} fov={50} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, (near + far) / 2]}><planeGeometry args={[w * 2, near - far]} /><meshStandardMaterial color="#1b2030" /></mesh>
      {[-w, w].map((x) => (
        <mesh key={x} position={[x, h / 2, (near + far) / 2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[near - far, h]} /><meshStandardMaterial color="#232a3d" side={2} transparent opacity={0.55} />
        </mesh>
      ))}
      {corridorLines().map((l, i) => <Line key={i} points={l} color="#6f7fae" lineWidth={1.4} />)}
      <Line points={ends.near} color="#f39a4a" lineWidth={7} />
      <Line points={ends.far} color="#5aa7f2" lineWidth={7} />
      {s.showTruth && (
        <>
          {/* the true length of each rod, drawn as a bar standing beside the corridor at the same depth */}
          <Line points={[[w + 0.3, 0, ends.near[0][2]], [w + 0.3, ends.near[1][0] - ends.near[0][0], ends.near[0][2]]]} color="#f39a4a" lineWidth={3} dashed dashSize={0.12} gapSize={0.08} />
          <Line points={[[w + 0.3, 0, ends.far[0][2]], [w + 0.3, ends.far[1][0] - ends.far[0][0], ends.far[0][2]]]} color="#5aa7f2" lineWidth={3} dashed dashSize={0.12} gapSize={0.08} />
        </>
      )}
    </>
  );
}

function RevealScene({ s }: { s: Extract<RoomScene, { kind: 'reveal' }> }) {
  // object of half-width 1 at the origin; the screen stands in front of it and covers x > edge
  // the screen stands nearer the camera, so its edge is scaled to cover the stated share of the object's width as
  // seen from the fixed camera at z = 6 (the object's middle plane is z = 0)
  const CAM_Z = 6, SCREEN_Z = 1.4;
  const edge = (s.uncovered ? 1.6 : screenEdge(s.stage)) * (CAM_Z - SCREEN_Z) / CAM_Z;
  const width = 3.2;
  return (
    <>
      <CameraRig pos={[0, 1, CAM_Z]} target={[0, 1, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[8, 6]} /><meshStandardMaterial color="#1b2030" /></mesh>
      <group position={[0, 0, 0]}><ShapeMesh shape={s.shape} colour="#5fd09a" size={2} emissive={0.15} /></group>
      <mesh position={[edge + width / 2, 1.2, SCREEN_Z]}><boxGeometry args={[width, 2.8, 0.08]} /><meshStandardMaterial color="#3a4566" /></mesh>
    </>
  );
}

function HickScene({ s }: { s: Extract<RoomScene, { kind: 'hick' }> }) {
  const pads = Array.from({ length: s.n }, (_, i) => {
    const a = s.n === 1 ? 0 : -0.9 + (1.8 * i) / (s.n - 1);
    return [Math.sin(a) * 3, 0, -Math.cos(a) * 3 + 1.5] as [number, number, number];
  });
  return (
    <>
      <CameraRig pos={[0, 4.5, 5.5]} target={[0, 0, -0.5]} />
      <Room back={false} />
      {pads.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.42, 0.42, 0.16, 32]} />
            <meshStandardMaterial color={i === s.lit ? '#7df9ff' : '#3a4566'} emissive={i === s.lit ? '#7df9ff' : '#000000'} emissiveIntensity={i === s.lit ? 0.8 : 0} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function IntervalScene({ s }: { s: Extract<RoomScene, { kind: 'interval' }> }) {
  return (
    <>
      <CameraRig pos={[0, 5, 7]} target={[0, 0.5, -0.5]} />
      <Room />
      {s.visible && <group position={[0, 0, -0.4]}><ShapeMesh shape="cube" colour="#f39a4a" size={0.9} emissive={0.35} /><FloorRing r={0.75} colour="#f39a4a" /></group>}
      {s.busy && s.movers.map((m, i) => <mesh key={i} position={[m.x, BALL_R, m.z]}><sphereGeometry args={[BALL_R, 16, 12]} /><meshStandardMaterial color="#7d8db8" /></mesh>)}
      {s.busy && <mesh position={[3, 2.4, -3.4]}><sphereGeometry args={[0.25, 16, 12]} /><meshStandardMaterial color={s.blink ? '#5aa7f2' : '#2a3350'} emissive={s.blink ? '#5aa7f2' : '#000000'} emissiveIntensity={s.blink ? 1 : 0} /></mesh>}
    </>
  );
}

export default function AttentionRoom3D({ description, announce, fallback, scene, toolbar }: AttentionRoom3DProps) {
  // the illusion and the occluder need the computed viewpoint, so dragging the camera away is switched off there
  const orbit = scene.kind !== 'illusion' && scene.kind !== 'reveal';
  return (
    <Scene3D description={description} announce={announce} label="attention room" fallback={fallback} orbit={orbit} toolbar={toolbar} minDistance={3} maxDistance={30}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 5]} intensity={1.1} />
      {scene.kind === 'track' && <TrackScene s={scene} />}
      {scene.kind === 'illusion' && <IllusionScene s={scene} />}
      {scene.kind === 'reveal' && <RevealScene s={scene} />}
      {scene.kind === 'hick' && <HickScene s={scene} />}
      {scene.kind === 'interval' && <IntervalScene s={scene} />}
    </Scene3D>
  );
}
