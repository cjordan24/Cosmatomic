/**
 * Interactive 3D spacecraft model for the fleet tab (#/engineering/space?craft=<id>).
 *
 * Models come from NASA 3D Resources (github.com/nasa/NASA-3D-Resources, “free and without copyright”), except the
 * Voyager model, which this project builds in Blender from published dimensions. They are Draco-compressed; the
 * decoder is served from public/vendor/draco (copied by scripts/build/copy-vendor.mjs), so nothing loads from a CDN.
 *
 * Model units are whatever each modeller used, so every model is framed to fit the view: sizes are NOT comparable
 * between craft. Sizes quoted from NASA pages are shown beside the model instead.
 */
import { Suspense, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Viewport } from '@/rendering/Viewport';
import { Loading } from '@/ui/components';

const BASE = import.meta.env.BASE_URL;
export const DRACO_PATH = `${BASE}vendor/draco/`;

export interface ModelStats { meshes: number; triangles: number; extent: [number, number, number] }

/** Centre a model on the origin and scale it so its bounding sphere has radius 1; count meshes and triangles. */
export function frameModel(root: THREE.Object3D): ModelStats {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  const r = size.length() / 2 || 1;
  root.position.sub(c);
  let meshes = 0, triangles = 0;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    meshes += 1;
    const g = m.geometry;
    triangles += g.index ? g.index.count / 3 : (g.attributes.position?.count ?? 0) / 3;
  });
  return { meshes, triangles: Math.round(triangles), extent: [size.x / r, size.y / r, size.z / r] };
}

function Model({ file, wire, onStats }: { file: string; wire: boolean; onStats: (s: ModelStats) => void }) {
  const { scene } = useGLTF(`${BASE}${file}`, DRACO_PATH);
  const { root, stats } = useMemo(() => {
    const inner = scene.clone(true);
    const s = frameModel(inner);
    const box = new THREE.Box3().setFromObject(inner);
    const r = box.getSize(new THREE.Vector3()).length() / 2 || 1;
    const outer = new THREE.Group();
    outer.add(inner);
    outer.scale.setScalar(1 / r);
    return { root: outer, stats: s };
  }, [scene]);
  useEffect(() => { onStats(stats); }, [stats, onStats]);
  useEffect(() => {
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) if (mat && 'wireframe' in mat) (mat as THREE.MeshStandardMaterial).wireframe = wire;
    });
  }, [root, wire]);
  return <primitive object={root} />;
}

function Sun({ azimuth }: { azimuth: number }) {
  const a = (azimuth * Math.PI) / 180;
  return <directionalLight position={[Math.cos(a) * 4, 2, Math.sin(a) * 4]} intensity={2.6} />;
}

function ResetOnChange({ k }: { k: string }) {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3; update: () => void } | null };
  useEffect(() => {
    camera.position.set(1.9, 1.0, 2.3);
    controls?.target.set(0, 0, 0);
    controls?.update();
  }, [k, camera, controls]);
  return null;
}

export function SpacecraftModel({ file, title, craftId }: { file: string; title: string; craftId: string }) {
  const [spin, setSpin] = useState(true);
  const [wire, setWire] = useState(false);
  const [sun, setSun] = useState(40);
  const [stats, setStats] = useState<ModelStats | null>(null);
  const [view, setView] = useState(0);
  useEffect(() => { setStats(null); }, [file]);
  return (
    <figure className="craft-model" aria-label={`Interactive 3D model of ${title}`} data-craft={craftId} style={{ margin: '8px 0', maxWidth: 640 }}>
      <Viewport className="viewport craft-viewport" camera={{ position: [1.9, 1.0, 2.3], fov: 40, near: 0.01, far: 100 }} style={{ height: 340, borderRadius: 8, background: 'radial-gradient(circle at 50% 40%, #121a33, #03050c)' }}>
        <ambientLight intensity={0.35} />
        <hemisphereLight args={['#bcd2ff', '#1a1208', 0.5]} />
        <Sun azimuth={sun} />
        <Suspense fallback={null}>
          <Model key={file} file={file} wire={wire} onStats={setStats} />
        </Suspense>
        <OrbitControls makeDefault enableDamping autoRotate={spin} autoRotateSpeed={0.8} minDistance={0.6} maxDistance={8} />
        <ResetOnChange k={`${file}:${view}`} />
      </Viewport>
      {!stats ? <Loading label="Loading 3D model…" /> : null}
      <div className="craft-model-controls" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 6 }}>
        <button className={`chip ${spin ? 'active' : ''}`} aria-pressed={spin} onClick={() => setSpin((s) => !s)}>Auto-rotate</button>
        <button className={`chip ${wire ? 'active' : ''}`} aria-pressed={wire} onClick={() => setWire((w) => !w)}>Wireframe</button>
        <button className="chip" onClick={() => setView((v) => v + 1)}>Reset view</button>
        <label className="slider-row" style={{ margin: 0 }}><span style={{ minWidth: 70 }}>Sunlight</span>
          <input type="range" min={0} max={360} step={5} value={sun} aria-label="Direction of the light" onChange={(e) => setSun(Number(e.target.value))} /><span>{sun}°</span></label>
      </div>
      <figcaption className="note">Drag to turn, scroll or pinch to zoom, right-drag to pan.{stats ? ` ${stats.meshes} meshes, ${stats.triangles.toLocaleString('en-US')} triangles.` : ''} Framed to fit the view, so sizes are not comparable between craft.</figcaption>
    </figure>
  );
}

export default SpacecraftModel;
