/**
 * quantum-bench, 3D renderer (Phase 32, Stage 7). An optical bench (source → apparatus → detector) drawn with
 * procedural geometry only. The apparatus follows the entry; every size and height comes from quantumModel.ts.
 * Holds no state of its own: QuantumBenchView decides, this draws.
 */
import { useMemo, type ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import {
  LHV_BOUND, TSIRELSON, chsh, correlation, densityMatrix, portAmplitudes, portProbabilities, screenCurve, screenInputs, type Entry, type Phasor,
} from './quantumModel';
import { ACC, Arrow3D, Box3D, Floor, GREY, OK, Photo3D, SourceBox, TXT, Tunnel3D, Uncertainty3D, WARM, type V3 } from './parts3D';
import type { BenchView } from './QuantumFlat';

const CAMERA: Record<Entry, V3> = {
  slit: [-3, 5, 9], whichpath: [-3, 5, 9], decohere: [-3, 5.5, 10], phase: [0, 7, 8], bell: [0, 5, 9],
  uncertainty: [2, 4.5, 9], box: [0, 3, 10], tunnel: [0, 3.5, 9], photo: [0, 4, 9],
};

function Screen({ entry, p, hits }: BenchView) {
  const { dNm, f } = screenInputs(entry, p);
  const curve = useMemo(() => screenCurve(dNm, f, 241).map((q): V3 => [4.85 - q.p * 1.8, 0.03, q.u * 2.5]), [dNm, f]);
  const positions = useMemo(() => {
    const shown = hits.slice(-6000), arr = new Float32Array(shown.length * 3);
    shown.forEach((h, i) => { arr[i * 3] = 4.94; arr[i * 3 + 1] = 0.1 + h.v * 1.8; arr[i * 3 + 2] = h.u * 2.5; });
    return arr;
  }, [hits]);
  const gap = 0.3 + ((dNm - 100) / 700) * 1.2, sw = 0.12;
  const marked = entry === 'whichpath' ? p.f / 100 : 0;
  const rho = entry === 'decohere' ? densityMatrix(p.k / 100) : null;
  const seg = (z0: number, z1: number) => <mesh position={[0, 1, (z0 + z1) / 2]}><boxGeometry args={[0.1, 2, Math.max(0.01, z1 - z0)]} /><meshStandardMaterial color={GREY} /></mesh>;
  return (
    <group>
      <SourceBox position={[-5.5, 1, 0]} />
      <Line points={[[-5, 1, 0], [0, 1, gap / 2]]} color={ACC} lineWidth={1} dashed dashSize={0.15} gapSize={0.1} transparent opacity={0.6} />
      <Line points={[[-5, 1, 0], [0, 1, -gap / 2]]} color={ACC} lineWidth={1} dashed dashSize={0.15} gapSize={0.1} transparent opacity={0.6} />
      {seg(-2.5, -gap / 2 - sw / 2)}{seg(-gap / 2 + sw / 2, gap / 2 - sw / 2)}{seg(gap / 2 + sw / 2, 2.5)}
      {marked > 0 && [-1, 1].map((s) => (
        <mesh key={s} position={[0.15, 1, (s * gap) / 2]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.16, 0.035, 10, 28]} />
          <meshStandardMaterial color={WARM} emissive={WARM} emissiveIntensity={marked} transparent opacity={0.25 + 0.75 * marked} />
        </mesh>
      ))}
      <mesh position={[5, 1, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[5, 2]} /><meshStandardMaterial color="#0b0f1a" /></mesh>
      {positions.length > 0 && (
        <points key={positions.length}>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
          <pointsMaterial color={ACC} size={hits.length > 1500 ? 0.03 : 0.06} sizeAttenuation />
        </points>
      )}
      <Line points={curve} color={WARM} lineWidth={2.5} />
      {rho && ([[0, 0], [0, 1], [1, 0], [1, 1]] as const).map(([i, j]) => {
        const hgt = Math.max(0.01, rho[i][j] * 4);
        return (
          <mesh key={`${i}${j}`} position={[-3.2 + j * 0.7, hgt / 2, 3 + i * 0.7]}>
            <boxGeometry args={[0.5, hgt, 0.5]} />
            <meshStandardMaterial color={i === j ? ACC : WARM} transparent opacity={0.85} />
          </mesh>
        );
      })}
    </group>
  );
}

const PH = 1.6; // scene units per unit amplitude
function Phasors({ origin, pair, prob }: { origin: V3; pair: [Phasor, Phasor]; prob: number }) {
  const [a, b] = pair, [x, y, z] = origin;
  const p1: V3 = [x + a.re * PH, y + a.im * PH, z], p2: V3 = [p1[0] + b.re * PH, p1[1] + b.im * PH, z];
  const ring = useMemo(() => Array.from({ length: 65 }, (_, i): V3 => [x + PH * Math.cos((i / 64) * 2 * Math.PI), y + PH * Math.sin((i / 64) * 2 * Math.PI), z]), [x, y, z]);
  return (
    <group>
      <Line points={ring} color="#3a4566" lineWidth={1} dashed dashSize={0.1} gapSize={0.1} />
      <Arrow3D from={origin} to={p1} colour={ACC} />
      <Arrow3D from={p1} to={p2} colour={WARM} />
      <Arrow3D from={origin} to={p2} colour={TXT} width={1.5} />
      <mesh position={[x, y, z - 0.05]}><circleGeometry args={[Math.max(0.01, Math.sqrt(prob) * PH), 40]} /><meshBasicMaterial color={ACC} transparent opacity={0.12} /></mesh>
    </group>
  );
}

function Interferometer({ p }: BenchView) {
  const amps = portAmplitudes(p.ph), P = portProbabilities(p.ph);
  const bs1: V3 = [-3, 1, 1.5], m1: V3 = [-3, 1, -1.5], m2: V3 = [1, 1, 1.5], bs2: V3 = [1, 1, -1.5], dA: V3 = [3, 1, -1.5], dB: V3 = [1, 1, -3.5];
  const optic = (pos: V3, colour: string, key: string, t = 0.06) => (
    <mesh key={key} position={pos} rotation={[0, Math.PI / 4, 0]}><boxGeometry args={[0.9, 0.9, t]} /><meshStandardMaterial color={colour} transparent opacity={0.75} metalness={0.4} /></mesh>
  );
  return (
    <group>
      <SourceBox position={[-5.3, 1, 1.5]} />
      <Line points={[[-4.8, 1, 1.5], bs1]} color={ACC} lineWidth={2} />
      <Line points={[bs1, m1, bs2]} color={ACC} lineWidth={2} transparent opacity={0.7} />
      <Line points={[bs1, m2, bs2]} color={ACC} lineWidth={2} transparent opacity={0.7} />
      <Line points={[bs2, dA]} color={ACC} lineWidth={1 + 6 * P.A} transparent opacity={0.3 + 0.7 * P.A} />
      <Line points={[bs2, dB]} color={ACC} lineWidth={1 + 6 * P.B} transparent opacity={0.3 + 0.7 * P.B} />
      {optic(bs1, '#c9d3ff', 'bs1')}{optic(bs2, '#c9d3ff', 'bs2')}{optic(m1, GREY, 'm1', 0.12)}{optic(m2, GREY, 'm2', 0.12)}
      {/* the phase dial on arm 2: a glass disc turned by φ about the beam */}
      <group position={[-1, 1, 1.5]} rotation={[(p.ph * Math.PI) / 180, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.45, 0.45, 0.12, 32]} /><meshStandardMaterial color={WARM} transparent opacity={0.55} /></mesh>
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.06, 0.25, 0.06]} /><meshBasicMaterial color={WARM} /></mesh>
      </group>
      {[[dA, P.A], [dB, P.B]].map(([pos, pr], i) => (
        <mesh key={i} position={pos as V3}><boxGeometry args={[0.5, 0.5, 0.5]} /><meshStandardMaterial color={ACC} emissive={ACC} emissiveIntensity={(pr as number) * 1.2} /></mesh>
      ))}
      <Phasors origin={[3.6, 2.6, -1.5]} pair={amps.A} prob={P.A} />
      <Phasors origin={[-0.6, 2.6, -3.5]} pair={amps.B} prob={P.B} />
    </group>
  );
}

function Analyser({ x, main, alt }: { x: number; main: number; alt: number }) {
  const r = (deg: number): [number, number, number] => [(deg * Math.PI) / 180, 0, 0];
  return (
    <group position={[x, 1.4, 0]}>
      <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.8, 0.05, 10, 40]} /><meshStandardMaterial color={GREY} /></mesh>
      <group rotation={r(main)}><mesh><boxGeometry args={[0.08, 1.6, 0.12]} /><meshStandardMaterial color={WARM} emissive={WARM} emissiveIntensity={0.4} /></mesh></group>
      <group rotation={r(alt)}><mesh><boxGeometry args={[0.04, 1.6, 0.06]} /><meshStandardMaterial color={TXT} transparent opacity={0.35} /></mesh></group>
      <mesh position={[Math.sign(x) * 1.1, 0, 0]}><boxGeometry args={[0.4, 0.6, 0.6]} /><meshStandardMaterial color="#28324d" /></mesh>
    </group>
  );
}

function Bell({ p }: BenchView) {
  const { terms, S } = chsh(p);
  const absS = Math.abs(S), L = 2; // scene units per unit of |S|
  return (
    <group>
      <mesh position={[0, 1.4, 0]}><sphereGeometry args={[0.25, 20, 16]} /><meshStandardMaterial color={ACC} emissive={ACC} emissiveIntensity={0.5} /></mesh>
      <Line points={[[-3.2, 1.4, 0], [3.2, 1.4, 0]]} color={ACC} lineWidth={1} dashed dashSize={0.15} gapSize={0.1} />
      <Analyser x={-3.8} main={p.a} alt={p.a2} />
      <Analyser x={3.8} main={p.b} alt={p.b2} />
      {/* the four correlations as columns (up = positive, down into the floor plane = negative, drawn from y = 0.9) */}
      {terms.map((t, i) => {
        const v = t.sign * t.E, hgt = Math.max(0.01, Math.abs(v) * 0.8);
        return <mesh key={t.label} position={[-1.5 + i, 0.9 + (v >= 0 ? hgt / 2 : -hgt / 2), 2.4]}><boxGeometry args={[0.5, hgt, 0.5]} /><meshStandardMaterial color={v >= 0 ? OK : WARM} /></mesh>;
      })}
      <Line points={[[-2.2, 0.9, 2.4], [2.2, 0.9, 2.4]]} color={TXT} lineWidth={1} />
      {/* |S| gauge with the two reference marks */}
      <mesh position={[0, 0.2, -2.4]}><boxGeometry args={[3 * L, 0.2, 0.4]} /><meshStandardMaterial color="#1b2234" /></mesh>
      <mesh position={[-1.5 * L + (absS * L) / 2, 0.35, -2.4]}><boxGeometry args={[Math.max(0.01, absS * L), 0.3, 0.42]} /><meshStandardMaterial color={absS > LHV_BOUND + 1e-9 ? WARM : ACC} emissive={absS > LHV_BOUND + 1e-9 ? WARM : ACC} emissiveIntensity={0.3} /></mesh>
      {[LHV_BOUND, TSIRELSON].map((b) => <mesh key={b} position={[-1.5 * L + b * L, 0.55, -2.4]}><boxGeometry args={[0.04, 0.9, 0.6]} /><meshBasicMaterial color={TXT} /></mesh>)}
      {/* E(a,b) between the analysers: a bar whose height is the correlation */}
      <mesh position={[0, 2.6 + correlation(p.a, p.b) * 0.4, 0]}><boxGeometry args={[0.4, Math.max(0.01, Math.abs(correlation(p.a, p.b)) * 0.8), 0.4]} /><meshStandardMaterial color={correlation(p.a, p.b) >= 0 ? OK : WARM} /></mesh>
    </group>
  );
}

const APPARATUS: Record<Entry, (v: BenchView) => ReactNode> = {
  slit: (v) => <Screen {...v} />, whichpath: (v) => <Screen {...v} />, decohere: (v) => <Screen {...v} />,
  phase: (v) => <Interferometer {...v} />, bell: (v) => <Bell {...v} />,
  uncertainty: (v) => <Uncertainty3D p={v.p} />, box: (v) => <Box3D p={v.p} />, tunnel: (v) => <Tunnel3D p={v.p} />, photo: (v) => <Photo3D p={v.p} />,
};

export interface QuantumBench3DProps { view: BenchView; description: string; announce: string; fallback: ReactNode }

export default function QuantumBench3D({ view, description, announce, fallback }: QuantumBench3DProps) {
  return (
    <Scene3D key={view.entry} description={description} announce={announce} label="Quantum workbench" fallback={fallback} cameraPosition={CAMERA[view.entry]} fov={45} minDistance={3} maxDistance={24}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 5]} intensity={1.1} />
      <Floor />
      {APPARATUS[view.entry](view)}
    </Scene3D>
  );
}
