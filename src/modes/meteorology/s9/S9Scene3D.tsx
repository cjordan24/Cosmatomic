/**
 * Phase 32, Stage 9 — the 3D renderer of a Meteorology route scene (lazy). Draws the primitives the pure model
 * computed; holds no state. Procedural geometry only. Renders on demand through Scene3D (no passive motion).
 */
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import { sceneBounds, type Prim, type S9Scene, type V3 } from './model';

function Shape({ p }: { p: Prim }) {
  if (p.k === 'box' || p.k === 'ball') {
    const o = p.o ?? 1, see = o < 1;
    return (
      <mesh position={p.p}>
        {p.k === 'box' ? <boxGeometry args={p.s} /> : <sphereGeometry args={[p.r, 20, 14]} />}
        <meshStandardMaterial color={p.c} transparent={see} opacity={o} depthWrite={!see} side={see ? THREE.DoubleSide : THREE.FrontSide} roughness={0.8} />
      </mesh>
    );
  }
  if (p.k === 'line') return <Line points={p.pts} color={p.c} lineWidth={p.w ?? 2} dashed={!!p.dash} dashSize={0.25} gapSize={0.18} />;
  return <TextSprite text={p.t} position={p.p} height={p.h ?? 0.45} color={p.c ?? '#9aa6c8'} />;
}

/**
 * Phase 33: frames the scene once, when it opens. The drawing is moved so its bounds are centred on the origin (where
 * the camera looks), and the camera is moved back along the scene's own viewing direction until the bounding sphere
 * fits the narrower of the two fields of view (so a phone in portrait sees all of it). "Reset view" returns here.
 * Later control changes keep the framing, so the view does not jump while a slider moves.
 */
function Framed({ scene, children }: { scene: S9Scene; children: ReactNode }) {
  const first = useRef<{ center: V3; radius: number } | null>(null);
  if (first.current === null) first.current = sceneBounds(scene.prims);
  const { center, radius } = first.current;
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void; saveState: () => void } | null;
  const size = useThree((s) => s.size), invalidate = useThree((s) => s.invalidate);
  const done = useRef(false);
  useLayoutEffect(() => {
    if (done.current || !controls || size.width < 2 || size.height < 2) return;
    done.current = true;
    const v = (camera.fov * Math.PI) / 180, h = 2 * Math.atan(Math.tan(v / 2) * (size.width / size.height));
    const dist = Math.min(40, Math.max(3, (radius * 1.04) / Math.sin(Math.min(v, h) / 2)));
    const dir = new THREE.Vector3(...(scene.camera ?? [6, 5, 12])).normalize();
    camera.position.copy(dir.multiplyScalar(dist));
    controls.target.set(0, 0, 0); controls.update(); controls.saveState();
    invalidate();
  }, [camera, controls, size, radius, scene.camera, invalidate]);
  return <group position={[-center[0], -center[1], -center[2]]}>{children}</group>;
}

export default function S9Scene3D({ scene, fallback, announce }: { scene: S9Scene; fallback: ReactNode; announce: string }) {
  return (
    <Scene3D description={scene.description} announce={announce} label={scene.title} fallback={fallback} cameraPosition={scene.camera ?? [6, 5, 12]} minDistance={3} maxDistance={40}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, 14, 10]} intensity={1.1} />
      <Framed key={scene.id} scene={scene}>{scene.prims.map((p, i) => <Shape key={i} p={p} />)}</Framed>
    </Scene3D>
  );
}
