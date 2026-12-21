/**
 * sense-path, 3D renderer (Phase 32, Stage 7). Draws what SensePathView decides; holds no state of its own.
 * Procedural geometry only (spheres, boxes, cylinders, lines). One sub-scene per entry.
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { DoubleSide } from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { LOG_LAMBDA_MAX, LOG_LAMBDA_MIN, SYNAPSE_STEPS, TOP_BANDS } from './senseModel';
import { COL, wavelengthColour, type SenseScene } from './senseScene';

type V3 = [number, number, number];

export default function SensePath3D({ s, description, announce, fallback }: { s: SenseScene; description: string; announce: string; fallback: ReactNode }) {
  return (
    <Scene3D description={description} announce={announce} label="From stimulus to signal" fallback={fallback} cameraPosition={CAMERA[s.mode]} fov={45} minDistance={3} maxDistance={30}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 6]} intensity={1.1} />
      {scene(s)}
    </Scene3D>
  );
}

const CAMERA: Record<SenseScene['mode'], V3> = {
  light: [1.5, 3, 7.5], adapt: [0, 3, 9], sync: [0, 3.5, 8], spike: [0, 4, 9], synapse: [0, 2.5, 7], rest: [5, 3, 7], receptors: [0, 4, 10],
};

const glow = (c: string, on: boolean, extra = 0) => <meshStandardMaterial color={on ? c : COL.dim} emissive={on ? c : '#000000'} emissiveIntensity={on ? 0.4 + extra : 0} roughness={0.5} />;

function scene(s: SenseScene) {
  switch (s.mode) {
    case 'light': {
      const R = 1.2;
      const az = (s.az * Math.PI) / 180, el = (s.el * Math.PI) / 180;
      // the eye looks toward −x; the source is out in front at (az, el)
      const src: V3 = [-4.5 * Math.cos(el) * Math.cos(az), 4.5 * Math.sin(el), 4.5 * Math.cos(el) * Math.sin(az)];
      const lens: V3 = [-R + 0.05, 0, 0];
      // the ray goes straight through the nodal point (drawn at the eye's centre) and lands opposite the source:
      // the image is inverted. The distance in mm is the view's readout (reduced eye); the drawing is not to scale.
      const spot: V3 = [-src[0] / 4.5 * R * 0.92, -src[1] / 4.5 * R * 0.92, -src[2] / 4.5 * R * 0.92];
      const lit = (i: number) => s.st >= i;
      return (
        <group>
          <mesh><sphereGeometry args={[R, 40, 28]} /><meshStandardMaterial color="#9fb3d8" transparent opacity={0.18} depthWrite={false} /></mesh>
          <mesh position={[R * 0.05, 0, 0]}><sphereGeometry args={[R * 0.96, 40, 28, Math.PI / 2, Math.PI, 0, Math.PI]} /><meshStandardMaterial color={lit(2) ? '#ff8f8f' : COL.dim} emissive={lit(2) ? '#ff8f8f' : '#000'} emissiveIntensity={0.3} transparent opacity={0.45} side={DoubleSide} depthWrite={false} /></mesh>
          <mesh position={lens} scale={[0.35, 1, 1]}><sphereGeometry args={[0.42, 24, 16]} /><meshStandardMaterial color={lit(1) ? '#9fd8ff' : '#2a3350'} transparent opacity={0.85} emissive={lit(1) ? '#4aa8ff' : '#000'} emissiveIntensity={0.3} /></mesh>
          <mesh position={src}><sphereGeometry args={[0.22, 20, 14]} /><meshStandardMaterial color={COL.light} emissive={COL.light} emissiveIntensity={0.3 + s.li / 6} /></mesh>
          {lit(0) && <Line points={[src, lens]} color={COL.light} lineWidth={2 + s.li / 2} />}
          {lit(1) && <Line points={[lens, spot]} color={COL.light} lineWidth={2} dashed dashSize={0.1} gapSize={0.06} />}
          {lit(3) && [-1, 0, 1].map((i) => (
            <mesh key={i} position={[spot[0], spot[1] + i * 0.09, spot[2]]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.22, 8]} />{glow(COL.electrical, true, s.signal)}</mesh>
          ))}
          <mesh position={[R + 0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 1.8, 16]} />{glow(COL.electrical, lit(4), s.signal)}</mesh>
          {lit(4) && Array.from({ length: Math.max(1, Math.round(s.signal * 6)) }, (_, i) => (
            <mesh key={i} position={[R + 0.2 + i * 0.28, 0.2, 0]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color={COL.electrical} /></mesh>
          ))}
        </group>
      );
    }
    case 'adapt': {
      const X = (t: number) => -4.5 + (t / s.tMax) * 9, Y = (v: number) => v * 0.35;
      const S = s.trace.map((p) => [X(p.t), Y(p.S), -0.6] as V3), Rr = s.trace.map((p) => [X(p.t), Y(p.R), 0.6] as V3);
      return (
        <group>
          <gridHelper args={[10, 10, '#3a4566', '#283048']} />
          <Line points={S} color="#5aa7f2" lineWidth={2.5} />
          <Line points={Rr} color={COL.electrical} lineWidth={3} />
          <mesh position={[X(s.t), 1.2, 0]}><boxGeometry args={[0.03, 2.4 + 0.4, 2]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.25} /></mesh>
          <mesh position={[X(s.t), Y(s.R), 0.6]}><sphereGeometry args={[0.14, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
          <mesh position={[-5.6, 1, 0]}><sphereGeometry args={[0.5, 24, 16]} /><meshStandardMaterial color={COL.electrical} emissive={COL.electrical} emissiveIntensity={Math.max(0, s.R) / Math.max(1, s.p.S)} /></mesh>
        </group>
      );
    }
    case 'sync': {
      const X = (ms: number) => (ms / 500) * 5;
      return (
        <group>
          <mesh position={[0, -0.05, 0]}><boxGeometry args={[11, 0.05, 0.12]} /><meshStandardMaterial color="#8fa3c8" /></mesh>
          {[-400, -200, 0, 200, 400].map((m) => <mesh key={m} position={[X(m), 0, 0]}><boxGeometry args={[0.03, 0.3, 0.3]} /><meshBasicMaterial color="#8fa3c8" /></mesh>)}
          <mesh position={[X(0), 0.6, -0.8]}><boxGeometry args={[0.6, 0.6, 0.6]} /><meshStandardMaterial color={COL.light} emissive={COL.light} emissiveIntensity={s.flash ? 1.5 : 0.15} /></mesh>
          <mesh position={[X(s.ms), 0.6, 0.8]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.1, 12, 28]} /><meshStandardMaterial color="#5aa7f2" emissive="#5aa7f2" emissiveIntensity={s.beep ? 1.5 : 0.15} /></mesh>
          <Line points={[[X(0), 0.05, -0.8], [X(0), 0.05, 0.8]]} color={COL.light} lineWidth={1.5} />
          <Line points={[[X(0), 0.08, 0.8], [X(s.ms), 0.08, 0.8]]} color={COL.electrical} lineWidth={4} />
        </group>
      );
    }
    case 'spike': {
      const L = 10, X = (mm: number) => -L / 2 + (mm / s.xMax) * L;
      const seg = L / s.xs.length;
      return (
        <group>
          <mesh position={[-L / 2 - 0.5, 0, 0]}><sphereGeometry args={[0.55, 24, 16]} /><meshStandardMaterial color="#8fa3c8" /></mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, L, 20]} /><meshStandardMaterial color="#2a3350" /></mesh>
          {s.xs.map((x, i) => {
            const d = s.deps[i], hgt = Math.max(0.02, d / 40);
            const c = d > 50 ? COL.electrical : d > 10 ? '#f39a4a' : '#5aa7f2';
            return <mesh key={i} position={[X(x), 0.2 + hgt / 2, 0]}><boxGeometry args={[seg * 0.85, hgt, 0.3]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={d > 10 ? 0.5 : 0.05} /></mesh>;
          })}
          <Line points={[[-L / 2, 0.2 + 50 / 40, -0.3], [L / 2, 0.2 + 50 / 40, -0.3]]} color="#8fa3c8" lineWidth={1} dashed dashSize={0.2} gapSize={0.12} />
        </group>
      );
    }
    case 'synapse': {
      const st = SYNAPSE_STEPS[s.step];
      const c = st.form === 'electrical' ? COL.electrical : COL.chemical;
      return (
        <group>
          <mesh position={[-1.6, 0, 0]} scale={[1, 1.2, 1]}><sphereGeometry args={[1.2, 32, 20, 0, Math.PI * 2, 0, Math.PI]} />{glow(c, st.where === 'pre')}</mesh>
          <mesh position={[-3.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.25, 0.25, 2, 16]} />{glow(COL.electrical, s.step === 0)}</mesh>
          {s.step >= 1 && [-0.6, 0, 0.6].map((z) => <mesh key={z} position={[-0.5, -0.4, z]}><sphereGeometry args={[0.08, 10, 8]} /><meshBasicMaterial color="#ff8f8f" /></mesh>)}
          {[[-1.6, 0.4, -0.4], [-1.4, -0.1, 0.4], [-1.9, 0.1, 0.1]].map((p, i) => (
            <mesh key={i} position={s.step >= 2 ? [-0.45, p[1] * 0.6, p[2]] : (p as V3)}><sphereGeometry args={[0.22, 16, 12]} /><meshStandardMaterial color={COL.chemical} transparent opacity={s.step >= 3 ? 0.25 : 0.8} /></mesh>
          ))}
          {s.step >= 3 && Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0.55, -0.9 + (i % 5) * 0.45, i < 5 ? -0.3 : 0.3]}><sphereGeometry args={[0.06, 8, 6]} /><meshBasicMaterial color={COL.chemical} /></mesh>)}
          <mesh position={[1.4, 0, 0]}><boxGeometry args={[1.4, 3, 2]} />{glow(st.where === 'post' ? c : COL.dim, st.where === 'post')}</mesh>
          {[-0.8, 0, 0.8].map((y) => <mesh key={y} position={[0.68, y, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.2, 10]} /><meshStandardMaterial color={s.step >= 4 ? (s.ei === 'exc' ? COL.Na : COL.Cl) : '#555'} emissive={s.step >= 4 ? (s.ei === 'exc' ? COL.Na : COL.Cl) : '#000'} emissiveIntensity={0.5} /></mesh>)}
          {s.step >= 5 && <mesh position={[2.6, s.ei === 'exc' ? 0.6 : -0.6, 0]}><boxGeometry args={[0.3, 1.2, 0.3]} /><meshStandardMaterial color={COL.electrical} emissive={COL.electrical} emissiveIntensity={0.5} /></mesh>}
        </group>
      );
    }
    case 'rest': {
      const ions: ('K' | 'Na' | 'Cl')[] = ['K', 'Na', 'Cl'];
      const h = (c: number) => Math.max(0.05, Math.log10(Math.max(1, c)) * 0.9);
      const V = (mv: number) => mv / 40;
      return (
        <group>
          <mesh><boxGeometry args={[6, 0.12, 3]} /><meshStandardMaterial color="#8fa3c8" transparent opacity={0.7} /></mesh>
          {ions.map((k, i) => (
            <group key={k} position={[-2 + i * 1.6, 0, 0]}>
              <mesh position={[0, 0.06 + h(s.outside[k]) / 2, 0]}><boxGeometry args={[0.6, h(s.outside[k]), 0.6]} /><meshStandardMaterial color={COL[k]} /></mesh>
              <mesh position={[0, -0.06 - h(s.inside[k]) / 2, 0]}><boxGeometry args={[0.6, h(s.inside[k]), 0.6]} /><meshStandardMaterial color={COL[k]} transparent opacity={0.6} /></mesh>
            </group>
          ))}
          <group position={[3.8, 0, 0]}>
            <mesh position={[0, V(-15), 0]}><boxGeometry args={[0.06, V(190), 0.06]} /><meshBasicMaterial color="#8fa3c8" /></mesh>
            {([[s.res.EK, COL.K], [s.res.ENa, COL.Na], [s.res.ECl, COL.Cl]] as const).map(([v, c], i) => <mesh key={i} position={[0, V(v), 0]}><boxGeometry args={[0.5, 0.05, 0.5]} /><meshBasicMaterial color={c} /></mesh>)}
            <mesh position={[0, V(s.res.Vm), 0]}><sphereGeometry args={[0.2, 16, 12]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} /></mesh>
          </group>
        </group>
      );
    }
    case 'receptors': {
      const X = (l: number) => -7 + ((l - LOG_LAMBDA_MIN) / (LOG_LAMBDA_MAX - LOG_LAMBDA_MIN)) * 14;
      const nmLog = (nm: number) => Math.log10(nm * 1e-9);
      const x = X(s.logLam);
      const col = s.point.eye ? wavelengthColour(s.point.lambdaM * 1e9) : COL.inst;
      return (
        <group>
          {TOP_BANDS.map((b, i) => {
            const a = X(nmLog(b.lo)), z = X(nmLog(b.hi)), w = Math.max(0.04, z - a);
            const vis = b.id === 'iso-vis';
            return <mesh key={b.id} position={[(a + z) / 2, vis ? 0.15 : 0, (i % 2) * 0.5 - 0.25]}><boxGeometry args={[w, vis ? 0.3 : 0.15, 0.45]} /><meshStandardMaterial color={vis ? '#ffffff' : i % 2 ? '#34405f' : '#4a5a80'} emissive={vis ? '#ffffff' : '#000'} emissiveIntensity={vis ? 0.3 : 0} /></mesh>;
          })}
          <mesh position={[x, 0.9, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.2, 0.5, 16]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.5} /></mesh>
          <Line points={[[x, 0.65, 0], [x, 2.2, 0]]} color={col} lineWidth={1.5} />
          <mesh position={[-2.5, 2.6, 0]}><sphereGeometry args={[0.45, 24, 16]} />{glow(COL.eye, s.point.eye)}</mesh>
          <mesh position={[2.5, 2.6, 0]}><boxGeometry args={[0.9, 0.6, 0.6]} />{glow(COL.inst, !s.point.eye)}</mesh>
          <Line points={[[x, 2.2, 0], s.point.eye ? [-2.5, 2.6, 0] : [2.5, 2.6, 0]]} color={col} lineWidth={2} dashed dashSize={0.15} gapSize={0.1} />
        </group>
      );
    }
  }
}
