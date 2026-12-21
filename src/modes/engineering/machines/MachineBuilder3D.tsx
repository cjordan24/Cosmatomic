/**
 * Build a working machine, 3D renderer (Phase 32, Stage 8). Draws what MachineBuilder decides; holds no state of its own.
 * Procedural geometry only (extruded tooth outlines, cylinders, boxes). 1 scene unit = 10 mm; planes step back in depth.
 * Clicking a part selects it (the same selection as the picker).
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import { GRID_MM, linkageJoints, partById, pitchR, type Analysis, type Assembly, type Part } from '@/core/engineering/assembly';
import { axleMm, bounds, gearOutline, shaftAngles } from './machineGeometry';

const S = 0.1, LAYER_Z = 0.9, THICK = 0.6;
const PATH = '#ffd34d', COL: Record<string, string> = { gear: '#f5c76b', pulley: '#7df9ff', drum: '#b18cff', lever: '#5cf2a6', linkage: '#ff8a65', ramp: '#9aa6c8' };

function GearMesh({ teeth, module, color, glow }: { teeth: number; module: number; color: string; glow: number }) {
  const geo = useMemo(() => {
    const pts = gearOutline(teeth, module);
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * S, y * S)));
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.15, 0, Math.PI * 2, false); shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, { depth: THICK, bevelEnabled: false, curveSegments: 4 });
    g.translate(0, 0, -THICK / 2);
    return g;
  }, [teeth, module]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo}><meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} metalness={0.3} roughness={0.5} /></mesh>;
}

export interface MachineBuilder3DProps {
  description: string; announce: string; fallback: ReactNode;
  asm: Assembly; an: Analysis; driveDeg: number; trace: boolean; sel: string | null; onPick: (id: string) => void;
}

export default function MachineBuilder3D({ description, announce, fallback, asm, an, driveDeg, trace, sel, onPick }: MachineBuilder3DProps) {
  const [x0, y0, x1, y1] = bounds(asm);
  const cx = ((x0 + x1) / 2) * S, cy = ((y0 + y1) / 2) * S, span = Math.max(x1 - x0, y1 - y0) * S;
  const ang = shaftAngles(asm, an, driveDeg);
  const on = (id: string) => trace && an.pathParts.has(id);
  const colour = (p: Part) => (on(p.id) ? PATH : COL[p.kind]);
  const glow = (p: Part) => (p.id === sel ? 0.7 : on(p.id) ? 0.45 : 0.12);
  const pick = (id: string) => (e: { stopPropagation: () => void }) => { e.stopPropagation(); onPick(id); };
  const rotZ = (axle: string) => (-(ang.get(axle) ?? 0) * Math.PI) / 180; // clockwise from the front = negative about +z
  const drum = asm.load ? partById(asm, asm.load.drum) : undefined;
  const lift = drum && drum.kind === 'drum' ? Math.max(-40, Math.min(40, rotZ(drum.axle) * drum.radius)) : 0; // mm wound in (anticlockwise lifts)

  return (
    <Scene3D description={description} announce={announce} label="machine builder" fallback={fallback} cameraPosition={[span * 0.25, span * 0.2, span * 1.05 + 4]} fov={45} minDistance={3} maxDistance={80}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 10]} intensity={1.2} />
      <group position={[-cx, -cy, 0]}>
        {/* back plate with the grid of axle positions */}
        <mesh position={[cx, cy, -LAYER_Z * 3 - 0.4]}><planeGeometry args={[(x1 - x0) * S + 2, (y1 - y0) * S + 2]} /><meshStandardMaterial color="#1b2030" /></mesh>
        {asm.axles.map((x) => {
          const [ax, ay] = axleMm(asm, x.id);
          const isSel = sel === x.id, path = trace && an.path.includes(x.id);
          return (
            <group key={x.id} position={[ax * S, ay * S, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -LAYER_Z]} onClick={pick(x.id)}>
                <cylinderGeometry args={[0.15, 0.15, LAYER_Z * 3 + 1, 12]} />
                <meshStandardMaterial color={x.locked ? '#ff7a90' : path ? PATH : '#cfd6ea'} emissive={isSel ? '#ffffff' : '#000000'} emissiveIntensity={isSel ? 0.5 : 0} />
              </mesh>
              <TextSprite text={`${asm.axles.indexOf(x) + 1}${x.locked ? ' locked' : ''}`} position={[0.35, 0.35, 0.6]} height={0.35} />
            </group>
          );
        })}
        {asm.parts.map((p) => {
          if (p.kind === 'ramp') {
            const w = p.length * Math.cos((p.angle * Math.PI) / 180) * S, h = p.length * Math.sin((p.angle * Math.PI) / 180) * S;
            const shape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(w, 0), new THREE.Vector2(w, h)]);
            return <mesh key={p.id} position={[p.x * GRID_MM * S, p.y * GRID_MM * S, -0.5]} onClick={pick(p.id)}><extrudeGeometry args={[shape, { depth: 1, bevelEnabled: false }]} /><meshStandardMaterial color={colour(p)} emissive={colour(p)} emissiveIntensity={glow(p)} /></mesh>;
          }
          const [ax, ay] = axleMm(asm, p.axle);
          const z = 'layer' in p ? -p.layer * LAYER_Z : 0.7;
          if (p.kind === 'gear') return <group key={p.id} position={[ax * S, ay * S, z]} rotation={[0, 0, rotZ(p.axle)]} onClick={pick(p.id)}><GearMesh teeth={p.teeth} module={p.module} color={colour(p)} glow={glow(p)} /><mesh position={[pitchR(p) * 0.6 * S, 0, THICK / 2 + 0.01]}><boxGeometry args={[pitchR(p) * 0.8 * S, 0.08, 0.02]} /><meshBasicMaterial color="#1b2030" /></mesh></group>;
          if (p.kind === 'pulley' || p.kind === 'drum') return (
            <group key={p.id} position={[ax * S, ay * S, z]} rotation={[0, 0, rotZ(p.axle)]} onClick={pick(p.id)}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[p.radius * S, p.radius * S, THICK, 32]} /><meshStandardMaterial color={colour(p)} emissive={colour(p)} emissiveIntensity={glow(p)} roughness={0.6} /></mesh>
              <mesh position={[p.radius * S * 0.5, 0, THICK / 2 + 0.01]}><boxGeometry args={[p.radius * S, 0.08, 0.02]} /><meshBasicMaterial color="#1b2030" /></mesh>
            </group>
          );
          if (p.kind === 'lever') {
            const t = (p.angle * Math.PI) / 180, len = (p.effort + p.load) * S, mid = ((p.load - p.effort) / 2) * S;
            return <group key={p.id} position={[ax * S, ay * S, z]} rotation={[0, 0, t]} onClick={pick(p.id)}><mesh position={[mid, 0, 0]}><boxGeometry args={[len, 0.25, 0.25]} /><meshStandardMaterial color={colour(p)} emissive={colour(p)} emissiveIntensity={glow(p)} /></mesh><mesh position={[0, -0.45, 0]}><coneGeometry args={[0.4, 0.7, 3]} /><meshStandardMaterial color={colour(p)} /></mesh></group>;
          }
          if (p.kind === 'linkage') {
            const J = linkageJoints(p, -(ang.get(p.axle) ?? 0));
            const pts = [J.O, J.A, ...(J.C ? [J.C] : []), J.B].map(([x, y]) => [x * S, y * S, 0] as [number, number, number]);
            return <group key={p.id} position={[ax * S, ay * S, z]} rotation={[0, 0, (p.angle * Math.PI) / 180]} onClick={pick(p.id)}><Line points={pts} color={colour(p)} lineWidth={p.id === sel ? 4 : 2.5} /><Line points={[[0, 0, 0], [p.ground * S, 0, 0]]} color={colour(p)} lineWidth={1} dashed dashSize={0.2} gapSize={0.15} /></group>;
          }
          return null;
        })}
        {asm.belts.map((b) => {
          const p = partById(asm, b.a), q = partById(asm, b.b);
          if (!p || !q || p.kind !== 'pulley' || q.kind !== 'pulley') return null;
          const [ax, ay] = axleMm(asm, p.axle), [bx, by] = axleMm(asm, q.axle), d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d, z = -p.layer * LAYER_Z;
          const col = trace && an.pathParts.has(b.id) ? PATH : '#7df9ff';
          return <group key={b.id}>{[1, -1].map((s) => <Line key={s} points={[[(ax + s * nx * p.radius) * S, (ay + s * ny * p.radius) * S, z], [(bx + s * nx * q.radius) * S, (by + s * ny * q.radius) * S, z]]} color={col} lineWidth={2} />)}</group>;
        })}
        {asm.drives.map((d) => {
          const [ax, ay] = axleMm(asm, d.axle);
          return <group key={d.axle} position={[ax * S, ay * S, -LAYER_Z * 3]}>
            {d.type === 'motor' ? <mesh><boxGeometry args={[1.4, 1.4, 0.8]} /><meshStandardMaterial color="#ff8a65" /></mesh> : <mesh rotation={[0, 0, rotZ(d.axle)]} position={[0, 0, 0]}><boxGeometry args={[1.6, 0.2, 0.2]} /><meshStandardMaterial color="#ff8a65" /></mesh>}
            <TextSprite text={`${d.type} ${d.rpm} rpm`} position={[0, -1.1, 0.5]} height={0.32} color="#ffb199" />
          </group>;
        })}
        {drum && drum.kind === 'drum' && asm.load && (() => {
          const [ax, ay] = axleMm(asm, drum.axle), x = (ax + drum.radius) * S, top = ay * S, bot = (ay - 70) * S + (lift * S), z = -drum.layer * LAYER_Z;
          const col = trace && an.pathParts.has(drum.id) ? PATH : '#e8e2d0';
          return <group><Line points={[[x, top, z], [x, bot, z]]} color={col} lineWidth={1.5} /><mesh position={[x, bot - 0.7, z]}><boxGeometry args={[1.8, 1.4, 1.2]} /><meshStandardMaterial color="#55607a" /></mesh><TextSprite text={`${asm.load.mass} kg`} position={[x, bot - 0.7, z + 0.8]} height={0.38} /></group>;
        })()}
      </group>
    </Scene3D>
  );
}
