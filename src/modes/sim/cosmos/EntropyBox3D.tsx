/**
 * entropy-box, 3D renderer (Phase 32, Stage 7). Draws what EntropyBoxView decides; holds no state of its own.
 *   boxes   one or two glass boxes side by side, split into halves; a sphere per particle (left half blue, right orange)
 *   traces  one line per trial in depth (x = step, y = share on the left, z = trial), the mean in yellow, the expected
 *           curve dashed, and the two "≥ X % in one half" levels as faint planes
 * Positions inside a half are fixed per particle for display only (the model tracks only the half).
 */
import { useMemo, type ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { jitter } from './display';

export interface BoxSpec { left: boolean[]; label: string }
export interface EntropyBox3DProps {
  description: string;
  announce: string;
  fallback: ReactNode;
  mode: 'boxes' | 'traces';
  boxes?: BoxSpec[];
  traces?: number[][];
  mean?: number[];
  expected?: number[];
  N: number;
  /** threshold share (0.5 to 1) for the trials view */
  X?: number;
}


const BW = 2.4, BH = 1.4, BD = 1.4; // box size

function Box({ left, x0 }: { left: boolean[]; x0: number }) {
  const r = Math.max(0.025, Math.min(0.06, 0.5 / Math.sqrt(left.length)));
  return (
    <group position={[x0, 0, 0]}>
      <mesh><boxGeometry args={[BW, BH, BD]} /><meshBasicMaterial color="#6fd3ff" wireframe transparent opacity={0.35} /></mesh>
      <mesh><boxGeometry args={[0.01, BH, BD]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.25} /></mesh>
      {left.map((l, i) => {
        const x = (l ? -BW / 2 : 0) + 0.08 + jitter(i, 1) * (BW / 2 - 0.16);
        const y = -BH / 2 + 0.08 + jitter(i, 2) * (BH - 0.16), z = -BD / 2 + 0.08 + jitter(i, 3) * (BD - 0.16);
        return <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 8, 6]} /><meshStandardMaterial color={l ? '#5aa7f2' : '#f39a4a'} emissive={l ? '#5aa7f2' : '#f39a4a'} emissiveIntensity={0.3} /></mesh>;
      })}
    </group>
  );
}

function Traces({ traces, mean, expected, N, X }: { traces: number[][]; mean: number[]; expected: number[]; N: number; X: number }) {
  const L = 6, Hh = 2.4, D = 3;
  const T = Math.max(1, (traces[0]?.length ?? 2) - 1);
  const stride = Math.max(1, Math.ceil(T / 300));
  const pts = (tr: number[], z: number) => { const o: [number, number, number][] = []; for (let t = 0; t <= T; t += stride) o.push([-L / 2 + (t / T) * L, -Hh / 2 + (tr[t] / N) * Hh, z]); return o; };
  const lines = useMemo(() => traces.map((tr, j) => pts(tr, -D / 2 + (traces.length > 1 ? (j / (traces.length - 1)) * D : 0))), [traces, N]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      {lines.map((p, j) => <Line key={j} points={p} color="#8fb4ff" lineWidth={1} transparent opacity={0.6} />)}
      {mean.length > 1 && <Line points={pts(mean, D / 2 + 0.15)} color="#ffd34d" lineWidth={3} />}
      {expected.length > 1 && <Line points={pts(expected, D / 2 + 0.3)} color="#ffffff" lineWidth={1.5} dashed dashSize={0.12} gapSize={0.08} />}
      {[X, 1 - X].map((f, k) => (
        <mesh key={k} position={[0, -Hh / 2 + f * Hh, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[L, D + 0.6]} />
          <meshBasicMaterial color={k ? '#f39a4a' : '#5aa7f2'} transparent opacity={0.12} side={2} />
        </mesh>
      ))}
      <Line points={[[-L / 2, -Hh / 2, -D / 2 - 0.2], [L / 2, -Hh / 2, -D / 2 - 0.2]]} color="#9aa4b2" lineWidth={1} />
      <Line points={[[-L / 2, -Hh / 2, -D / 2 - 0.2], [-L / 2, Hh / 2, -D / 2 - 0.2]]} color="#9aa4b2" lineWidth={1} />
    </group>
  );
}

export default function EntropyBox3D({ description, announce, fallback, mode, boxes = [], traces = [], mean = [], expected = [], N, X = 0.8 }: EntropyBox3DProps) {
  const gap = BW + 0.6;
  return (
    <Scene3D description={description} announce={announce} label={mode === 'boxes' ? 'particle boxes' : 'trial traces'} fallback={fallback}
      cameraPosition={mode === 'boxes' ? [0, 2.2, 5.2] : [2.5, 2.5, 6.5]} fov={45} minDistance={2} maxDistance={18}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 6, 4]} intensity={1.1} />
      {mode === 'boxes'
        ? boxes.map((b, k) => <Box key={k} left={b.left} x0={boxes.length > 1 ? (k - (boxes.length - 1) / 2) * gap : 0} />)
        : <Traces traces={traces} mean={mean} expected={expected} N={N} X={X} />}
    </Scene3D>
  );
}
