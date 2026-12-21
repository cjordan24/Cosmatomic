/**
 * Phase 32, Stage 9 (atomic): one small 3D renderer for every new Atomic route view. Draws an S9Spec (s9model.ts)
 * through Scene3D: on-demand frames, camera buttons, text description, 2D fallback. Procedural geometry only. Holds no
 * state; picking a column or ball calls `onPick` with its key.
 */
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import type { Column, S9Spec, Surface3 } from './s9model';

function Columns({ cols, selected, onPick }: { cols: Column[]; selected?: string | null; onPick?: (k: string) => void }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D(), c = new THREE.Color();
    cols.forEach((k, i) => {
      const s = k.size ?? 0.5;
      o.position.set(k.x, k.h / 2, k.z); o.scale.set(s, Math.max(0.001, k.h), s); o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(k.key === selected ? '#ffd84a' : k.color));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    invalidate();
  }, [cols, selected, invalidate]);
  const click = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.instanceId !== undefined && onPick) onPick(cols[e.instanceId].key); };
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, cols.length]} key={cols.length} onClick={click}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.6} />
    </instancedMesh>
  );
}

function Surface({ s }: { s: Surface3 }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [];
    for (let j = 0; j < s.nz; j++) for (let i = 0; i < s.nx; i++) {
      pos.push(s.x[0] + ((s.x[1] - s.x[0]) * i) / (s.nx - 1), s.y[j * s.nx + i], s.z[0] + ((s.z[1] - s.z[0]) * j) / (s.nz - 1));
      if (i < s.nx - 1 && j < s.nz - 1) { const a = j * s.nx + i; idx.push(a, a + s.nx, a + 1, a + 1, a + s.nx, a + s.nx + 1); }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [s]);
  return (
    <group>
      <mesh geometry={geo}><meshStandardMaterial color={s.color} side={THREE.DoubleSide} transparent opacity={0.75} roughness={0.7} /></mesh>
      <mesh geometry={geo}><meshBasicMaterial color="#0b1020" wireframe transparent opacity={0.25} /></mesh>
    </group>
  );
}

export interface S9Scene3DProps { spec: S9Spec; description: string; announce?: string; label: string; fallback: ReactNode; onPick?: (key: string) => void; toolbar?: ReactNode }

export default function S9Scene3D({ spec, description, announce, label, fallback, onPick, toolbar }: S9Scene3DProps) {
  const e = spec.extent;
  return (
    <Scene3D description={description} announce={announce ?? ''} label={label} fallback={fallback} toolbar={toolbar}
      cameraPosition={spec.camera ?? [e * 0.9, e * 1.1, e * 1.9]} fov={45} minDistance={0.5} maxDistance={e * 8}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 9, 6]} intensity={1.1} />
      {spec.columns && <Columns cols={spec.columns} selected={spec.selected} onPick={onPick} />}
      {spec.surface && <Surface s={spec.surface} />}
      {spec.lines?.map((l, i) => l.pts.length > 1 && <Line key={i} points={l.pts} color={l.color} lineWidth={l.width ?? 1.5} />)}
      {spec.balls?.map((b, i) => (
        <mesh key={`${b.key ?? i}-${i}`} position={b.p} onClick={onPick && b.key ? (ev) => { ev.stopPropagation(); onPick(b.key!); } : undefined}>
          <sphereGeometry args={[b.r, 20, 14]} />
          <meshStandardMaterial color={b.color} roughness={0.45} transparent={b.r > 1} opacity={b.r > 1 ? 0.35 : 1} />
        </mesh>
      ))}
      {spec.boxes?.map((b, i) => (
        <mesh key={i} position={b.p}>
          <boxGeometry args={b.size} />
          <meshBasicMaterial color={b.color} wireframe={b.wire} transparent opacity={b.opacity ?? 1} />
        </mesh>
      ))}
      {spec.labels?.map((l, i) => <TextSprite key={`${l.text}-${i}`} text={l.text} position={l.p} height={l.h ?? 0.25} color={l.color} />)}
      <gridHelper args={[e * 2, 10, '#2a3556', '#1a2340']} position={[0, -0.01, 0]} />
    </Scene3D>
  );
}
