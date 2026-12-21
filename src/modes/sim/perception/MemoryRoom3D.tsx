/**
 * memory-room, 3D renderer (Phase 32). Draws what MemoryRoomView decides; holds no state of its own.
 *
 * A GRID × GRID floor (one unit per cell), procedural shapes only (no textures or models). `solid` objects are drawn
 * filled; `ghosts` (the original room in the overlay) as faint wireframes. `links` join a reconstructed object to
 * where its original stood. `marks` put a coloured ring under a cell. Clicking a floor tile calls `onPick`.
 */
import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { COLOUR_HEX, GRID, type Cell, type RoomObject, type Shape } from './roomModel';

export interface RoomMark { cell: Cell; color: string }
export interface MemoryRoom3DProps {
  description: string;
  fallback: ReactNode;
  solid: RoomObject[];
  ghosts?: RoomObject[];
  links?: { from: Cell; to: Cell }[];
  marks?: RoomMark[];
  selected?: Cell | null;
  onPick?: (c: Cell) => void;
  toolbar?: ReactNode;
}

const H = (GRID - 1) / 2;
export const cellX = (c: Cell) => c.col - H;
export const cellZ = (c: Cell) => c.row - H;

function useWedge() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.32, 0); s.lineTo(0.32, 0); s.lineTo(-0.32, 0.55); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false });
    g.translate(0, 0, -0.3);
    return g;
  }, []);
}

function ShapeMesh({ shape, children, wedge }: { shape: Shape; children: ReactNode; wedge: THREE.BufferGeometry }) {
  switch (shape) {
    case 'cube': return <mesh position={[0, 0.27, 0]}><boxGeometry args={[0.54, 0.54, 0.54]} />{children}</mesh>;
    case 'sphere': return <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.3, 24, 16]} />{children}</mesh>;
    case 'cylinder': return <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.26, 0.26, 0.6, 24]} />{children}</mesh>;
    case 'cone': return <mesh position={[0, 0.32, 0]}><coneGeometry args={[0.3, 0.64, 24]} />{children}</mesh>;
    case 'pyramid': return <mesh position={[0, 0.3, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.38, 0.6, 4]} />{children}</mesh>;
    case 'wedge': return <mesh geometry={wedge}>{children}</mesh>;
    case 'lblock': return (
      <group>
        <mesh position={[-0.12, 0.3, 0]}><boxGeometry args={[0.24, 0.6, 0.24]} />{children}</mesh>
        <mesh position={[0.12, 0.12, 0]}><boxGeometry args={[0.24, 0.24, 0.24]} />{children}</mesh>
      </group>
    );
  }
}

function Obj({ o, ghost, wedge }: { o: RoomObject; ghost?: boolean; wedge: THREE.BufferGeometry }) {
  const hex = COLOUR_HEX[o.colour];
  const mat = ghost
    ? <meshBasicMaterial color={hex} wireframe transparent opacity={0.55} />
    : <meshStandardMaterial color={hex} roughness={0.55} />;
  return (
    <group position={[cellX(o.cell), 0, cellZ(o.cell)]} rotation={[0, (-o.turn * Math.PI) / 180, 0]}>
      <ShapeMesh shape={o.shape} wedge={wedge}>{mat}</ShapeMesh>
    </group>
  );
}

export default function MemoryRoom3D(p: MemoryRoom3DProps) {
  const wedge = useWedge();
  const linkGeo = useMemo(() => {
    const pts = (p.links ?? []).flatMap((l) => [new THREE.Vector3(cellX(l.from), 0.05, cellZ(l.from)), new THREE.Vector3(cellX(l.to), 0.05, cellZ(l.to))]);
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [p.links]);
  const tiles = Array.from({ length: GRID * GRID }, (_, i) => ({ col: i % GRID, row: Math.floor(i / GRID) }));
  return (
    <Scene3D description={p.description} fallback={p.fallback} toolbar={p.toolbar} cameraPosition={[3.2, 5.2, 6.2]} minDistance={3} maxDistance={16}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 7, 3]} intensity={1.3} />
      {tiles.map((c) => {
        const sel = p.selected && p.selected.col === c.col && p.selected.row === c.row;
        return (
          <mesh key={`${c.col}-${c.row}`} position={[cellX(c), -0.01, cellZ(c)]} rotation={[-Math.PI / 2, 0, 0]}
            onClick={p.onPick ? (e) => { e.stopPropagation(); p.onPick!(c); } : undefined}>
            <planeGeometry args={[0.94, 0.94]} />
            <meshStandardMaterial color={sel ? '#33506e' : (c.col + c.row) % 2 ? '#1b2030' : '#222838'} />
          </mesh>
        );
      })}
      {/* walls on two sides, so the room has a "back" and a "left" */}
      <mesh position={[0, 0.4, -H - 0.52]}><boxGeometry args={[GRID, 0.8, 0.04]} /><meshStandardMaterial color="#2c3448" /></mesh>
      <mesh position={[-H - 0.52, 0.4, 0]}><boxGeometry args={[0.04, 0.8, GRID]} /><meshStandardMaterial color="#262d40" /></mesh>
      {(p.marks ?? []).map((m, i) => (
        <mesh key={`m${i}`} position={[cellX(m.cell), 0.01, cellZ(m.cell)]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.38, 0.46, 32]} /><meshBasicMaterial color={m.color} />
        </mesh>
      ))}
      {p.solid.map((o) => <Obj key={`s${o.cell.col}-${o.cell.row}`} o={o} wedge={wedge} />)}
      {(p.ghosts ?? []).map((o) => <Obj key={`g${o.cell.col}-${o.cell.row}`} o={o} ghost wedge={wedge} />)}
      {(p.links?.length ?? 0) > 0 && <lineSegments geometry={linkGeo}><lineBasicMaterial color="#f5c76b" /></lineSegments>}
    </Scene3D>
  );
}
