/**
 * Phase 32, Stage 9 (spectral): the 3D renderer for the shared scene description (spec.ts). Lazy-loaded by S9Panel.
 * Draws what a builder decided; holds no physics. Static (render on demand): nothing moves until a control changes.
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import { heightColour, toScene, type BarsLayer, type Layer, type RadialLayer, type S9Spec, type SurfaceLayer, type V3 } from './spec';

function Surface({ s }: { s: SurfaceLayer }) {
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry(), pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (let j = 0; j < s.nz; j++) for (let i = 0; i < s.nx; i++) {
      const v = s.v[j * s.nx + i], h = s.signed ? 0.5 + v / 2 : v;
      const [x, y, z] = toScene([i / (s.nx - 1), h, j / (s.nz - 1)]);
      pos.push(x, y, z); col.push(...heightColour(v, s.signed));
    }
    for (let j = 0; j + 1 < s.nz; j++) for (let i = 0; i + 1 < s.nx; i++) { const k = j * s.nx + i; idx.push(k, k + s.nx, k + 1, k + 1, k + s.nx, k + s.nx + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [s]);
  useEffect(() => () => geom.dispose(), [geom]);
  return <mesh geometry={geom}><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.75} /></mesh>;
}

function Radial({ r }: { r: RadialLayer }) {
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [], c = toScene([0.5, 0.5, 0.5]);
    for (let a = 0; a < r.nT; a++) for (let b = 0; b <= r.nP; b++) {
      const th = (Math.PI * a) / (r.nT - 1), ph = (2 * Math.PI * (b % r.nP)) / r.nP, rr = r.r[a * r.nP + (b % r.nP)] * 1.3;
      // the pattern's z axis (θ = 0) points up the scene's y axis
      pos.push(c[0] + rr * Math.sin(th) * Math.cos(ph), c[1] + rr * Math.cos(th), c[2] + rr * Math.sin(th) * Math.sin(ph));
    }
    const W = r.nP + 1;
    for (let a = 0; a + 1 < r.nT; a++) for (let b = 0; b < r.nP; b++) { const k = a * W + b; idx.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [r]);
  useEffect(() => () => geom.dispose(), [geom]);
  return <mesh geometry={geom}><meshStandardMaterial color={r.color} side={THREE.DoubleSide} roughness={0.6} transparent opacity={r.opacity ?? 0.9} depthWrite={(r.opacity ?? 0.9) > 0.5} /></mesh>;
}

function Bars({ b }: { b: BarsLayer }) {
  return <>{b.bars.map((bar, i) => {
    const h = Math.max(0.004, bar.h), size = bar.size ?? 0.03, [x, y, z] = toScene([bar.at[0], h / 2, bar.at[1]]);
    return (
      <group key={i}>
        <mesh position={[x, y, z]}><boxGeometry args={[size * 4, h * 1.5, size * 3]} /><meshStandardMaterial color={bar.color} roughness={0.6} /></mesh>
        {bar.label && <TextSprite text={bar.label} position={toScene([bar.at[0], h + 0.06, bar.at[1]])} height={0.13} />}
      </group>
    );
  })}</>;
}

function LayerView({ l }: { l: Layer }) {
  if (l.kind === 'surface') return <Surface s={l} />;
  if (l.kind === 'radial') return <Radial r={l} />;
  if (l.kind === 'bars') return <Bars b={l} />;
  if (l.kind === 'curve') {
    if (l.pts.length < 2) return null;
    const pts = l.pts.map(toScene);
    return <>
      <Line points={pts} color={l.color} lineWidth={l.width ?? 2} />
      {l.label && <TextSprite text={l.label} position={[pts[pts.length - 1][0] + 0.1, pts[pts.length - 1][1] + 0.08, pts[pts.length - 1][2]]} height={0.12} color={l.color} />}
    </>;
  }
  const p = toScene(l.at);
  return <>
    <mesh position={p}><sphereGeometry args={[l.r ?? 0.07, 18, 12]} /><meshStandardMaterial color={l.color} emissive={l.color} emissiveIntensity={0.35} /></mesh>
    {l.label && <TextSprite text={l.label} position={[p[0], p[1] + 0.18, p[2]]} height={0.13} color={l.color} />}
  </>;
}

function Axes({ axes }: { axes: [string, string, string] }) {
  const o = toScene([0, 0, 1]), x = toScene([1, 0, 1]), y = toScene([0, 1, 1]), z = toScene([0, 0, 0]);
  const seg = (a: V3, b: V3) => <Line points={[a, b]} color="#5d6a8c" lineWidth={1} />;
  return <>
    {seg(o, x)}{seg(o, y)}{seg(o, z)}
    <TextSprite text={axes[0]} position={[x[0] - 0.4, x[1] - 0.15, x[2] + 0.2]} height={0.12} color="#9fb0d8" />
    <TextSprite text={axes[1]} position={[y[0], y[1] + 0.15, y[2]]} height={0.12} color="#9fb0d8" />
    <TextSprite text={axes[2]} position={[z[0] - 0.2, z[1] - 0.12, z[2]]} height={0.12} color="#9fb0d8" />
  </>;
}

export default function S9Scene3D({ spec, description, fallback, label }: { spec: S9Spec; description: string; fallback: ReactNode; label: string }) {
  return (
    <Scene3D description={description} fallback={fallback} cameraPosition={[3.2, 3.0, 4.6]} fov={45} minDistance={2.5} maxDistance={14} announce="" label={label}>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 6, 4]} intensity={1.0} />
      <Axes axes={spec.axes} />
      {spec.layers.map((l, i) => <LayerView key={i} l={l} />)}
    </Scene3D>
  );
}
