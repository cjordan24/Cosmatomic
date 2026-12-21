/**
 * Probe experiment, 3D renderer (Phase 32, Stage 8, spectral). Draws what ProbeLab decides; holds no physics.
 * The computed field is a height and colour surface; the emitter, obstacle and probe sit on it. With "Drag to place"
 * on, dragging on the surface moves the selected item (orbit then uses the on-screen buttons).
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import type { Item } from './probeModel';
import { colourFor, type Grid } from './probeColour';

export const SW = 8, SH = 5; // scene size of the plane


export interface ProbeField3DProps {
  description: string;
  fallback: ReactNode;
  grid: Grid;
  rects: [number, number, number, number][];
  emitter: [number, number];
  probe: [number, number];
  selected: Item;
  dragMode: boolean;
  toolbar: ReactNode;
  onPlace: (item: Item, fx: number, fy: number) => void;
  onSelect: (item: Item) => void;
}

const toX = (fx: number) => (fx - 0.5) * SW;
const toZ = (fy: number) => (0.5 - fy) * SH;

function Surface({ grid, onDown, onMove, onUp }: { grid: Grid; onDown: (e: ThreeEvent<PointerEvent>) => void; onMove: (e: ThreeEvent<PointerEvent>) => void; onUp: (e: ThreeEvent<PointerEvent>) => void }) {
  const { invalidate } = useThree();
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry(), { w, h } = grid;
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(w * h * 3), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(w * h * 3), 3));
    const idx: number[] = [];
    for (let b = 0; b + 1 < h; b++) for (let a = 0; a + 1 < w; a++) { const k = b * w + a; idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
    g.setIndex(idx);
    return g;
  }, [grid.w, grid.h]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => geom.dispose(), [geom]);
  useEffect(() => {
    const pos = geom.getAttribute('position') as THREE.BufferAttribute, col = geom.getAttribute('color') as THREE.BufferAttribute;
    const { w, h, v, scale, signed } = grid;
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
      const k = b * w + a, t = Math.max(-1.6, Math.min(1.6, v[k] / scale));
      pos.setXYZ(k, toX((a + 0.5) / w), (signed ? t : Math.min(t, 1.6)) * 0.45, toZ((b + 0.5) / h));
      const [r, g, b2] = colourFor(t, signed); col.setXYZ(k, r, g, b2);
    }
    pos.needsUpdate = true; col.needsUpdate = true; geom.computeVertexNormals(); geom.computeBoundingSphere();
    invalidate();
  }, [grid, geom, invalidate]);
  return (
    <mesh geometry={geom} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.7} />
    </mesh>
  );
}

export default function ProbeField3D({ description, fallback, grid, rects, emitter, probe, selected, dragMode, toolbar, onPlace, onSelect }: ProbeField3DProps) {
  const [drag, setDrag] = useState(false);
  useEffect(() => { const end = () => setDrag(false); window.addEventListener('pointerup', end); return () => window.removeEventListener('pointerup', end); }, []);
  const place = (e: ThreeEvent<PointerEvent>) => onPlace(selected, e.point.x / SW + 0.5, 0.5 - e.point.z / SH);
  const down = (e: ThreeEvent<PointerEvent>) => { if (!dragMode) return; e.stopPropagation(); setDrag(true); place(e); };
  const move = (e: ThreeEvent<PointerEvent>) => { if (dragMode && drag) { e.stopPropagation(); place(e); } };
  const up = () => setDrag(false);
  const pick = (item: Item) => (e: ThreeEvent<PointerEvent>) => { if (!dragMode) return; e.stopPropagation(); onSelect(item); setDrag(true); };
  const ring = (fx: number, fy: number) => <mesh position={[toX(fx), 0.02, toZ(fy)]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2, 0.26, 32]} /><meshBasicMaterial color="#ffffff" /></mesh>;
  return (
    <Scene3D description={description} fallback={fallback} cameraPosition={[0, 5.5, 6.5]} fov={45} minDistance={3} maxDistance={20} orbit={!dragMode} toolbar={toolbar} announce="" label="wave field, emitter, obstacle and probe">
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 8, 4]} intensity={1.0} />
      <Surface grid={grid} onDown={down} onMove={move} onUp={up} />
      {/* a flat catch plane under the surface so a drag keeps working off the crests */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, 0]} onPointerMove={move} onPointerUp={up} visible={false}><planeGeometry args={[SW * 3, SH * 3]} /><meshBasicMaterial /></mesh>
      {rects.map(([x0, y0, x1, y1], i) => (
        <mesh key={i} position={[toX((x0 + x1) / 2), 0.35, toZ((y0 + y1) / 2)]} onPointerDown={pick('obstacle')}>
          <boxGeometry args={[Math.max(0.04, (x1 - x0) * SW), 0.7, Math.max(0.02, (y1 - y0) * SH)]} />
          <meshStandardMaterial color={selected === 'obstacle' ? '#c9d3f5' : '#7c86a8'} roughness={0.6} />
        </mesh>
      ))}
      <group onPointerDown={pick('emitter')}>
        <mesh position={[toX(emitter[0]), 0.5, toZ(emitter[1])]}><sphereGeometry args={[0.14, 20, 14]} /><meshStandardMaterial color="#ff7a90" emissive="#ff7a90" emissiveIntensity={0.4} /></mesh>
        <mesh position={[toX(emitter[0]), 0.25, toZ(emitter[1])]}><cylinderGeometry args={[0.025, 0.025, 0.5, 8]} /><meshBasicMaterial color="#ff7a90" /></mesh>
      </group>
      <group onPointerDown={pick('probe')}>
        <mesh position={[toX(probe[0]), 0.55, toZ(probe[1])]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.13, 0.32, 16]} /><meshStandardMaterial color="#7df9ff" emissive="#7df9ff" emissiveIntensity={0.35} /></mesh>
        <mesh position={[toX(probe[0]), 0.2, toZ(probe[1])]}><cylinderGeometry args={[0.02, 0.02, 0.4, 8]} /><meshBasicMaterial color="#7df9ff" /></mesh>
      </group>
      {selected === 'emitter' && ring(emitter[0], emitter[1])}
      {selected === 'probe' && ring(probe[0], probe[1])}
    </Scene3D>
  );
}
