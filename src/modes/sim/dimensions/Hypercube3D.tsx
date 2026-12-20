/**
 * hypercube-projection, 3D renderer (Phase 32). Draws the geometry HypercubeView computes; holds no model state.
 * Positions arrive already projected to three coordinates (hypercubeModel.project3), so this file never sees w.
 */
import { useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import type { Vec } from './hypercubeModel';

export interface Hypercube3DProps {
  description: string;
  fallback: ReactNode;
  /** projected vertex positions (3 coordinates each) */
  verts: Vec[];
  edges: [number, number][];
  /** per-vertex depth along the dropped axis, for colour (blue = negative, orange = positive) */
  depth: number[];
  depthMax: number;
  showCube: boolean;
  /** cube drawn faint (compare with the shadow while slicing) */
  faint: boolean;
  slice?: { points: Vec[]; segments: [number, number][]; faces: number[][] } | null;
  selected: number | null;
  second: number | null;
  highlight: Set<number>;
  onPick(i: number): void;
  /** true while "Rotate through W" owns dragging */
  rotateMode: boolean;
  onKey(key: string): boolean;
  onDragW(dx: number, dy: number): void;
  toolbar: ReactNode;
}

const col = (w: number, m: number) => {
  const u = Math.max(0, Math.min(1, (w / (m || 1) + 1) / 2));
  return new THREE.Color(`rgb(${Math.round(80 + 175 * u)},${Math.round(150 + 20 * (1 - Math.abs(2 * u - 1)))},${Math.round(255 - 180 * u)})`);
};

function Edges({ verts, edges, depth, depthMax, faint, highlight, selected }: Pick<Hypercube3DProps, 'verts' | 'edges' | 'depth' | 'depthMax' | 'faint' | 'highlight' | 'selected'>) {
  const geom = useMemo(() => {
    const pos: number[] = [], colors: number[] = [];
    for (const [i, j] of edges) {
      const lit = selected !== null && (i === selected || j === selected);
      for (const k of [i, j]) {
        pos.push(verts[k][0], verts[k][1], verts[k][2] ?? 0);
        const c = lit ? new THREE.Color('#ffffff') : col(depth[k], depthMax);
        if (faint) c.multiplyScalar(0.28);
        else if (highlight.size && !(highlight.has(i) && highlight.has(j))) c.multiplyScalar(0.3);
        colors.push(c.r, c.g, c.b);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, [verts, edges, depth, depthMax, faint, highlight, selected]);
  return <lineSegments geometry={geom}><lineBasicMaterial vertexColors transparent opacity={faint ? 0.6 : 1} /></lineSegments>;
}

function Slice({ slice }: { slice: NonNullable<Hypercube3DProps['slice']> }) {
  const { lines, faces } = useMemo(() => {
    const p3 = (p: Vec) => [p[0], p[1], p[2] ?? 0];
    const lines = new THREE.BufferGeometry();
    lines.setAttribute('position', new THREE.Float32BufferAttribute(slice.segments.flatMap(([a, b]) => [...p3(slice.points[a]), ...p3(slice.points[b])]), 3));
    const tri: number[] = [];
    for (const f of slice.faces) for (let k = 1; k + 1 < f.length; k++) tri.push(...p3(slice.points[f[0]]), ...p3(slice.points[f[k]]), ...p3(slice.points[f[k + 1]]));
    const faces = new THREE.BufferGeometry();
    faces.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
    faces.computeVertexNormals();
    return { lines, faces };
  }, [slice]);
  return (
    <group>
      <mesh geometry={faces}><meshBasicMaterial color="#6fd3ff" transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <lineSegments geometry={lines}><lineBasicMaterial color="#6fd3ff" /></lineSegments>
      {slice.points.map((p, i) => <mesh key={i} position={[p[0], p[1], p[2] ?? 0]}><sphereGeometry args={[0.045, 12, 8]} /><meshBasicMaterial color="#6fd3ff" /></mesh>)}
    </group>
  );
}

function Arrow({ from, to }: { from: Vec; to: Vec }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(from[0], from[1], from[2] ?? 0), b = new THREE.Vector3(to[0], to[1], to[2] ?? 0);
    const dir = b.clone().sub(a), len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { pos: a.clone().add(b).multiplyScalar(0.5), quat, len };
  }, [from, to]);
  if (len < 1e-6) return null;
  return (
    <group position={pos} quaternion={quat}>
      <mesh><cylinderGeometry args={[0.025, 0.025, Math.max(0, len - 0.18), 8]} /><meshBasicMaterial color="#5cf2a6" /></mesh>
      <mesh position={[0, len / 2 - 0.09, 0]}><coneGeometry args={[0.07, 0.18, 12]} /><meshBasicMaterial color="#5cf2a6" /></mesh>
    </group>
  );
}

export default function Hypercube3D(p: Hypercube3DProps) {
  const R = Math.max(1, ...p.verts.map((v) => Math.hypot(v[0], v[1], v[2] ?? 0)));
  const drag = useRef<{ x: number; y: number } | null>(null);
  return (
    <div
      onPointerDown={(e) => { if (p.rotateMode && (e.target as HTMLElement).tagName === 'CANVAS') { drag.current = { x: e.clientX, y: e.clientY }; (e.target as HTMLElement).setPointerCapture(e.pointerId); } }}
      onPointerMove={(e) => { if (drag.current) { p.onDragW(e.clientX - drag.current.x, e.clientY - drag.current.y); drag.current = { x: e.clientX, y: e.clientY }; } }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
    >
      <Scene3D description={p.description} fallback={p.fallback} orbit={!p.rotateMode} onKey={p.onKey} toolbar={p.toolbar}
        cameraPosition={[R * 1.9, R * 1.3, R * 2.6]} minDistance={R * 1.2} maxDistance={R * 8}>
        <ambientLight intensity={0.8} />
        {p.showCube && <Edges verts={p.verts} edges={p.edges} depth={p.depth} depthMax={p.depthMax} faint={p.faint} highlight={p.highlight} selected={p.selected} />}
        {p.showCube && p.verts.map((v, i) => {
          const sel = i === p.selected || i === p.second, dim = p.highlight.size > 0 && !p.highlight.has(i);
          return (
            <mesh key={i} position={[v[0], v[1], v[2] ?? 0]} onClick={(e) => { e.stopPropagation(); p.onPick(i); }}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
              <sphereGeometry args={[sel ? 0.09 : 0.055, 14, 10]} />
              <meshBasicMaterial color={sel ? '#ffffff' : col(p.depth[i], p.depthMax)} transparent opacity={p.faint || dim ? 0.35 : 1} />
            </mesh>
          );
        })}
        {p.slice && p.slice.points.length > 0 && <Slice slice={p.slice} />}
        {p.selected !== null && p.second !== null && p.showCube && <Arrow from={p.verts[p.selected]} to={p.verts[p.second]} />}
      </Scene3D>
    </div>
  );
}
