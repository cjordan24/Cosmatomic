/**
 * quantum-bench, 3D parts (Phase 32, Stage 7): small procedural pieces shared by the apparatus, plus the four
 * apparatus that are not interference set-ups (wave packet, box, barrier, metal surface). Draw only; no state.
 */
import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { Quaternion, Vector3 } from 'three';
import {
  K0, boxEnergyEV, boxPsi, deBroglieNm, gauss, packet, photoelectric, sigmaK, transmission, wavelengthColour, type Params,
} from './quantumModel';

export type V3 = [number, number, number];
export const ACC = '#6fd3ff', WARM = '#ffb347', GREY = '#8892b0', TXT = '#e6ecff', OK = '#5fd09a', BAD = '#f27a7a';

export function Arrow3D({ from, to, colour, width = 3 }: { from: V3; to: V3; colour: string; width?: number }) {
  const { q, len } = useMemo(() => {
    const d = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const l = d.length();
    return { q: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), l > 0 ? d.clone().normalize() : new Vector3(0, 1, 0)), len: l };
  }, [from, to]);
  if (len < 1e-3) return null;
  return (
    <group>
      <Line points={[from, to]} color={colour} lineWidth={width} />
      <mesh position={to} quaternion={q}><coneGeometry args={[0.07, 0.2, 12]} /><meshBasicMaterial color={colour} /></mesh>
    </group>
  );
}

export function Floor() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[14, 9]} /><meshStandardMaterial color="#151a29" /></mesh>
      <gridHelper args={[14, 14, '#2c3550', '#20283c']} />
    </>
  );
}

export function SourceBox({ position, colour = ACC }: { position: V3; colour?: string }) {
  return (
    <group position={position}>
      <mesh><boxGeometry args={[0.8, 0.6, 0.6]} /><meshStandardMaterial color="#28324d" /></mesh>
      <mesh position={[0.45, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.1, 0.14, 0.15, 16]} /><meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={0.6} /></mesh>
    </group>
  );
}

const range = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

/** wave packet: ψ(x) as a helix (Re up, Im sideways) along x, |ψ|² on the back plane, momentum spread on the side plane */
export function Uncertainty3D({ p }: { p: Params }) {
  const s = p.sx, sk = sigmaK(s), X = 1.2;
  const helix = useMemo(() => range(400, -4, 4).map((x): V3 => { const w = packet(x, s); return [x * X, 1.3 + w.re * 0.9, w.im * 0.9]; }), [s]);
  const pmax = gauss(0, 0, 0.1), kmax = gauss(0, 0, sigmaK(1.5));
  const pos = useMemo(() => range(240, -4, 4).map((x): V3 => [x * X, 0.05 + (gauss(x, 0, s) / pmax) * 3, -2]), [s, pmax]);
  const mom = useMemo(() => range(240, K0 - 12, K0 + 12).map((k): V3 => [5.6, 0.05 + (gauss(k, K0, sk) / kmax) * 3, (k - K0) * 0.3]), [sk, kmax]);
  return (
    <group>
      <Line points={[[-4.8, 1.3, 0], [4.8, 1.3, 0]]} color={GREY} lineWidth={1} />
      <Line points={helix} color={ACC} lineWidth={2} />
      <mesh position={[0, 1.5, -2.02]}><planeGeometry args={[9.6, 3]} /><meshBasicMaterial color="#1b2234" transparent opacity={0.6} /></mesh>
      <Line points={pos} color={ACC} lineWidth={3} />
      <Line points={[[-s * X, 0.1, -1.95], [s * X, 0.1, -1.95]]} color={TXT} lineWidth={4} />
      <mesh position={[5.62, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[7.2, 3]} /><meshBasicMaterial color="#1b2234" transparent opacity={0.6} /></mesh>
      <Line points={mom} color={WARM} lineWidth={3} />
      <Line points={[[5.55, 0.1, -sk * 0.3], [5.55, 0.1, sk * 0.3]]} color={TXT} lineWidth={4} />
    </group>
  );
}

const logH = (eV: number) => Math.max(0, Math.min(1, (Math.log10(eV) + 2) / 4)) * 4;
export function Box3D({ p }: { p: Params }) {
  const half = (p.L / 3) * 4;
  const psi = useMemo(() => range(160, 0, 1).map((t): V3 => [-half + t * 2 * half, logH(boxEnergyEV(p.n, p.L)) + boxPsi(p.n, t, 1) * 0.35, 0]), [p.n, p.L, half]);
  return (
    <group>
      {[-1, 1].map((sgn) => <mesh key={sgn} position={[sgn * (half + 0.1), 2.1, 0]}><boxGeometry args={[0.2, 4.2, 2]} /><meshStandardMaterial color={GREY} /></mesh>)}
      {[0.01, 0.1, 1, 10, 100].map((e) => <Line key={e} points={[[-5.5, logH(e), -1.05], [5.5, logH(e), -1.05]]} color="#3a4566" lineWidth={1} dashed dashSize={0.1} gapSize={0.15} />)}
      {Array.from({ length: 6 }, (_, i) => i + 1).map((n) => {
        const on = n === p.n;
        return (
          <mesh key={n} position={[0, logH(boxEnergyEV(n, p.L)), 0]}>
            <boxGeometry args={[2 * half, on ? 0.05 : 0.02, on ? 1.6 : 1.2]} />
            <meshStandardMaterial color={on ? WARM : TXT} transparent opacity={on ? 0.9 : 0.3} emissive={on ? WARM : '#000'} emissiveIntensity={on ? 0.4 : 0} />
          </mesh>
        );
      })}
      <Line points={psi} color={ACC} lineWidth={3} />
    </group>
  );
}

export function Tunnel3D({ p }: { p: Params }) {
  const { T, R, regime } = transmission(p.E, p.V, p.w);
  const S = 3, half = (p.w * S) / 2, hE = p.E * 0.2, lam = deBroglieNm(p.E) * S, A = 0.45;
  const wave = (from: number, to: number, a: number, z: number, phase = 0) => range(160, from, to).map((x): V3 => [x, hE + a * Math.sin((2 * Math.PI * x) / lam + phase), z]);
  const inside = range(50, -half, half).map((x): V3 => {
    const t = (x + half) / (2 * half || 1);
    const env = regime === 'below' ? Math.exp(Math.log(Math.max(1e-6, Math.sqrt(T))) * t) : 1 - t * (1 - Math.sqrt(T));
    return [x, hE + A * env * (regime === 'below' ? 1 : Math.cos((2 * Math.PI * (x + half)) / lam)), 0];
  });
  return (
    <group>
      <mesh position={[0, (p.V * 0.2) / 2, 0]}><boxGeometry args={[Math.max(0.02, 2 * half), p.V * 0.2, 2.4]} /><meshStandardMaterial color={GREY} transparent opacity={0.45} /></mesh>
      <mesh position={[0, hE, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 2.6]} /><meshBasicMaterial color={WARM} transparent opacity={0.12} /></mesh>
      <Line points={wave(-6, -half, A, 0)} color={ACC} lineWidth={2.5} />
      <Line points={wave(-6, -half, A * Math.sqrt(R), 0.9, Math.PI)} color={BAD} lineWidth={2} />
      <Line points={inside} color={ACC} lineWidth={1.5} dashed dashSize={0.08} gapSize={0.06} />
      <Line points={wave(half, 6, A * Math.sqrt(T), 0)} color={OK} lineWidth={2.5} />
    </group>
  );
}

export function Photo3D({ p }: { p: Params }) {
  const r = photoelectric(p.lam, p.phi), col = wavelengthColour(p.lam);
  const lamp: V3 = [-5, 2.6, 0], hit: V3 = [-0.1, 1.2, 0];
  const len = r.emitted ? 0.6 + Math.min(1, r.vMax / 2.2e6) * 2.2 : 0;
  const k = 0.28;
  return (
    <group>
      <SourceBox position={lamp} colour={col} />
      <Line points={[lamp, hit]} color={col} lineWidth={6} transparent opacity={0.6} />
      {[0.2, 0.4, 0.6, 0.8].map((t) => <mesh key={t} position={[lamp[0] + (hit[0] - lamp[0]) * t, lamp[1] + (hit[1] - lamp[1]) * t, 0]}><sphereGeometry args={[0.09, 12, 10]} /><meshBasicMaterial color={col} /></mesh>)}
      <mesh position={[0.1, 1.2, 0]}><boxGeometry args={[0.2, 2.4, 2.4]} /><meshStandardMaterial color={GREY} metalness={0.6} roughness={0.35} /></mesh>
      {r.emitted && [-0.7, 0, 0.7].map((z, i) => <Arrow3D key={z} from={[-0.1, 1.2, z]} to={[-0.1 - len * Math.cos(0.5), 1.2 + len * Math.sin(0.5) * (i === 1 ? 1 : 0.6), z * (1 + len * 0.3)]} colour={ACC} />)}
      {/* energy column: hf beside φ + K_max */}
      <mesh position={[3.2, (r.photonEV * k) / 2, 0]}><boxGeometry args={[0.6, Math.max(0.01, r.photonEV * k), 0.6]} /><meshStandardMaterial color={col} transparent opacity={0.55} /></mesh>
      <mesh position={[4.1, (p.phi * k) / 2, 0]}><boxGeometry args={[0.6, p.phi * k, 0.6]} /><meshStandardMaterial color={GREY} /></mesh>
      {r.emitted && <mesh position={[4.1, p.phi * k + (r.Kmax * k) / 2, 0]}><boxGeometry args={[0.6, r.Kmax * k, 0.6]} /><meshStandardMaterial color={ACC} emissive={ACC} emissiveIntensity={0.3} /></mesh>}
    </group>
  );
}
