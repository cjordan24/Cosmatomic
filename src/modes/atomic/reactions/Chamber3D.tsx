/**
 * Reaction chamber, 3D renderer (Phase 32, atomic). Draws what ReactionChamber decides; holds no state of its own.
 * Two boxes side by side: the chamber at the start (left) and after the current number of events (right). Each formula
 * unit is a schematic cluster of atom spheres in CPK colours (chamberLayout.ts): procedural, not a geometry.
 */
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import type { BoxLayout, PlacedAtom } from './chamberLayout';

export interface Chamber3DProps {
  description: string;
  announce: string;
  fallback: ReactNode;
  before: BoxLayout;
  after: BoxLayout;
  beforeLabel: string;
  afterLabel: string;
  colourOf: (el: string) => string;
}

const ATOM_R = 0.085;

function Atoms({ atoms, offsetX, colour }: { atoms: PlacedAtom[]; offsetX: number; colour: string }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const t = new THREE.Matrix4();
    atoms.forEach((a, i) => { t.makeTranslation(a.x + offsetX, a.y, a.z); m.setMatrixAt(i, t); });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    invalidate();
  }, [atoms, offsetX, invalidate]);
  if (!atoms.length) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, atoms.length]} key={atoms.length}>
      <sphereGeometry args={[ATOM_R, 14, 10]} />
      <meshStandardMaterial color={colour} roughness={0.45} />
    </instancedMesh>
  );
}

function Box({ layout, offsetX, label, colourOf, side }: { layout: BoxLayout; offsetX: number; label: string; colourOf: (el: string) => string; side: number }) {
  const byEl = useMemo(() => {
    const m = new Map<string, PlacedAtom[]>();
    for (const a of layout.atoms) { const l = m.get(a.el) ?? []; l.push(a); m.set(a.el, l); }
    return [...m.entries()];
  }, [layout]);
  return (
    <group>
      <mesh position={[offsetX, 0, 0]}>
        <boxGeometry args={[side, side, side]} />
        <meshBasicMaterial color="#5a6b99" wireframe transparent opacity={0.35} />
      </mesh>
      {byEl.map(([el, atoms]) => <Atoms key={el} atoms={atoms} offsetX={offsetX} colour={colourOf(el)} />)}
      <TextSprite text={label} position={[offsetX, side / 2 + 0.45, 0]} height={0.32} />
    </group>
  );
}

export default function Chamber3D({ description, announce, fallback, before, after, beforeLabel, afterLabel, colourOf }: Chamber3DProps) {
  const side = Math.max(before.side, after.side, 2) + 0.6;
  const gap = side * 0.65 + 0.4;
  const cam = Math.max(7, side * 2.6);
  return (
    <Scene3D description={description} announce={announce} label="reaction chamber, before and after" fallback={fallback}
      cameraPosition={[0, side * 0.6, cam]} fov={45} minDistance={2} maxDistance={cam * 3}>
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 8, 6]} intensity={1.1} />
      <Box layout={before} offsetX={-gap} label={beforeLabel} colourOf={colourOf} side={side} />
      <Box layout={after} offsetX={gap} label={afterLabel} colourOf={colourOf} side={side} />
    </Scene3D>
  );
}
