/**
 * FlatMesh (Phase 34): draws triangle meshes on a 2D canvas with the software rasteriser in project.ts, so a glTF model
 * is shown from its own geometry when there is no WebGL. Loading and decoding a glTF file does not need WebGL. Image
 * textures are not applied: each mesh has its material's base colour.
 */
import { useCallback, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FlatCanvas, type FlatDraw } from './FlatCanvas';
import { boundsOf, fitScale, rasterise, type FlatTriangles, type Raster, type V3 } from './project';

/** every mesh under `root`, with its vertices in world coordinates */
export function trianglesOf(root: THREE.Object3D, name: (m: THREE.Mesh) => string = (m) => m.name): FlatTriangles[] {
  const out: FlatTriangles[] = [], v = new THREE.Vector3();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const m = o as THREE.Mesh, at = m.isMesh ? m.geometry?.attributes.position : null;
    if (!at) return;
    const pos = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at as THREE.BufferAttribute, i).applyMatrix4(m.matrixWorld); pos.set([v.x, v.y, v.z], 3 * i); }
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial | undefined;
    const c = { r: 0.8, g: 0.8, b: 0.8 }; mat?.color?.getRGB(c as THREE.Color, THREE.SRGBColorSpace);
    out.push({ id: name(m), pos, idx: m.geometry.index?.array, color: [c.r * 255, c.g * 255, c.b * 255] });
  });
  return out;
}

export function FlatMesh({ meshes, label, start, light, ambient, wire, fill, onPick, resetKey, testid }: {
  meshes: FlatTriangles[]; label: string; start?: { az: number; el: number }; light?: V3; ambient?: number; wire?: boolean; fill?: 'page' | 'stage'; onPick?: (id: string) => void; resetKey?: unknown; testid?: string;
}) {
  const box = useMemo(() => boundsOf(meshes), [meshes]);
  const last = useRef<{ r: Raster; w: number } | null>(null);
  const draw = useCallback<FlatDraw>((g, w, h, cam) => {
    last.current = null;
    if (!box) return;
    const centre: V3 = [(box.min[0] + box.max[0]) / 2, (box.min[1] + box.max[1]) / 2, (box.min[2] + box.max[2]) / 2];
    const r = rasterise(meshes, cam, w, h, { centre, scale: fitScale(box, w, h, cam.el), light, ambient, wire });
    last.current = { r, w };
    const off = document.createElement('canvas'); off.width = w; off.height = h;
    const img = new ImageData(w, h); img.data.set(r.rgba);
    off.getContext('2d')!.putImageData(img, 0, 0);
    g.drawImage(off, 0, 0, w, h);
  }, [meshes, box, light, ambient, wire]);
  const pick = useCallback((x: number, y: number) => {
    const l = last.current; if (!l || !onPick) return;
    const k = l.r.hit[Math.floor(y) * l.w + Math.floor(x)];
    if (k >= 0) onPick(meshes[k].id);
  }, [meshes, onPick]);
  return <FlatCanvas label={label} draw={draw} start={start} fill={fill} onPick={onPick ? pick : undefined} resetKey={resetKey} testid={testid} />;
}
