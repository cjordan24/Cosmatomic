/**
 * Small 3D helpers shared by the attention-room and pattern-evidence renderers (Phase 32, Stage 7).
 * Procedural shapes only. `CameraRig` moves the camera when the view asks for a viewpoint (a named view or a computed
 * camera); between such requests the reader may orbit freely.
 */
import { useLayoutEffect, type ReactNode } from 'react';
import { useThree } from '@react-three/fiber';
import type * as THREE from 'three';
import type { Shape } from './attentionModel';

type Controls = { target: THREE.Vector3; update(): void; saveState(): void } | null;

export function CameraRig({ pos, target, fov }: { pos: [number, number, number]; target: [number, number, number]; fov?: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const controls = useThree((s) => s.controls) as unknown as Controls;
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    camera.position.set(...pos);
    if (fov) camera.fov = fov;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
    if (controls) { controls.target.set(...target); controls.update(); controls.saveState(); }
    invalidate();
  }, [camera, controls, invalidate, fov, pos[0], pos[1], pos[2], target[0], target[1], target[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function ShapeMesh({ shape, colour, size = 0.5, emissive = 0.2, children }: { shape: Shape; colour: string; size?: number; emissive?: number; children?: ReactNode }) {
  const s = size;
  const mat = <meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={emissive} roughness={0.5} />;
  switch (shape) {
    case 'cube': return <mesh position={[0, s / 2, 0]}><boxGeometry args={[s, s, s]} />{mat}{children}</mesh>;
    case 'sphere': return <mesh position={[0, s / 2, 0]}><sphereGeometry args={[s / 2, 24, 16]} />{mat}{children}</mesh>;
    case 'cylinder': return <mesh position={[0, s / 2, 0]}><cylinderGeometry args={[s / 2, s / 2, s, 24]} />{mat}{children}</mesh>;
    case 'cone': return <mesh position={[0, s / 2, 0]}><coneGeometry args={[s / 2, s, 24]} />{mat}{children}</mesh>;
    case 'pyramid': return <mesh position={[0, s / 2, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[s / Math.SQRT2, s, 4]} />{mat}{children}</mesh>;
  }
}

/** a flat ring on the floor, used to mark an object */
export function FloorRing({ r = 0.45, colour = '#ffffff', y = 0.02 }: { r?: number; colour?: string; y?: number }) {
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}><ringGeometry args={[r, r + 0.08, 40]} /><meshBasicMaterial color={colour} /></mesh>;
}
