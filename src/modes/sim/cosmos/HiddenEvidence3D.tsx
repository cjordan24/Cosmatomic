/**
 * hidden-evidence, 3D renderer (Phase 32, Stage 7). Draws what HiddenEvidenceView decides; holds no state of its own.
 * One scene per entry, procedural geometry only:
 *   rotation   a disk of stars at model speed; gold beads at the observed speed, white beads at the model speed
 *   expansion  the comoving grid at the scale factor of the scrubbed time
 *   detector   a cut-away tank, its sensors, the hits (green: on the guessed ring; orange: off it), guess and true track
 *   bands      a log-wavelength axis with the band slabs, and one layer per chosen band with the invented sources in it
 * Model axes (x, y, z up) are drawn as three.js (x, z, −y) where z is up.
 */
import { useMemo, type ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { BufferAttribute, BufferGeometry, DoubleSide } from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { GalaxyGrid } from './GalaxyGrid3D';
import { BANDS, SKY, axisPos, type BandId } from './bandsModel';
import { TANK_H, TANK_R, THETA_C, type Pmt, type V3 } from './detectorModel';

export interface RotationScene { kind: 'rotation'; stars: { x: number; y: number; z: number }[]; obsBeads: [number, number][]; modelBeads: [number, number][]; rMax: number; probe: number }
export interface ExpansionScene { kind: 'expansion'; points: [number, number, number][]; a: number; unit: number }
export interface DetectorScene { kind: 'detector'; pmts: Pmt[]; hits: { index: number; ring: boolean }[]; vertex: V3; guess: V3; truth: V3 | null }
export interface BandsScene { kind: 'bands'; selected: BandId[]; focus: BandId | null }
export type HiddenScene = RotationScene | ExpansionScene | DetectorScene | BandsScene;

const T = (p: V3): [number, number, number] => [p[0], p[2], -p[1]];

function pointsGeometry(pts: [number, number, number][]) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pts.flat()), 3));
  return g;
}

function Rotation({ s }: { s: RotationScene }) {
  const k = 4 / s.rMax;
  const geom = useMemo(() => pointsGeometry(s.stars.map((p) => [p.x * k, p.z * k, -p.y * k])), [s.stars, k]);
  const bead = (b: [number, number], colour: string, key: string) => <mesh key={key} position={[b[0] * k, 0.06, -b[1] * k]}><sphereGeometry args={[0.07, 12, 8]} /><meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={0.6} /></mesh>;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[s.probe * k - 0.03, s.probe * k + 0.03, 96]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.45} side={DoubleSide} /></mesh>
      <points geometry={geom}><pointsMaterial color="#b9c6ff" size={0.05} sizeAttenuation /></points>
      <mesh><sphereGeometry args={[0.18, 16, 12]} /><meshStandardMaterial color="#fff2c4" emissive="#fff2c4" emissiveIntensity={0.8} /></mesh>
      {s.obsBeads.map((b, i) => bead(b, '#f5c76b', `o${i}`))}
      {s.modelBeads.map((b, i) => bead(b, '#ffffff', `m${i}`))}
      {s.obsBeads.length > 1 && <Line points={s.obsBeads.map((b) => [b[0] * k, 0.06, -b[1] * k] as [number, number, number])} color="#f5c76b" lineWidth={1.5} />}
      {s.modelBeads.length > 1 && <Line points={s.modelBeads.map((b) => [b[0] * k, 0.06, -b[1] * k] as [number, number, number])} color="#ffffff" lineWidth={1.5} dashed dashSize={0.1} gapSize={0.06} />}
    </group>
  );
}

function Detector({ s }: { s: DetectorScene }) {
  const hitSet = useMemo(() => new Set(s.hits.map((h) => h.index)), [s.hits]);
  const idle = useMemo(() => pointsGeometry(s.pmts.filter((_, i) => !hitSet.has(i)).map((p) => T(p.pos))), [s.pmts, hitSet]);
  const on = useMemo(() => pointsGeometry(s.hits.filter((h) => h.ring).map((h) => T(s.pmts[h.index].pos))), [s.hits, s.pmts]);
  const off = useMemo(() => pointsGeometry(s.hits.filter((h) => !h.ring).map((h) => T(s.pmts[h.index].pos))), [s.hits, s.pmts]);
  const v = T(s.vertex);
  const tip = (d: V3, len: number): [number, number, number] => { const t = T(d); return [v[0] + t[0] * len, v[1] + t[1] * len, v[2] + t[2] * len]; };
  // cone of the guess: drawn as 24 rays at θ_c around the guessed direction
  const rays = useMemo(() => {
    const d = s.guess, ref: V3 = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const e1: V3 = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
    const l = Math.hypot(...e1); e1[0] /= l; e1[1] /= l; e1[2] /= l;
    const e2: V3 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]];
    return Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * Math.PI; return [0, 1, 2].map((j) => Math.cos(THETA_C) * d[j] + Math.sin(THETA_C) * (Math.cos(a) * e1[j] + Math.sin(a) * e2[j])) as V3; });
  }, [s.guess]);
  return (
    <group>
      <mesh><cylinderGeometry args={[TANK_R, TANK_R, 2 * TANK_H, 48, 1, true, 0, Math.PI]} /><meshBasicMaterial color="#3a4566" transparent opacity={0.18} side={DoubleSide} /></mesh>
      <mesh><cylinderGeometry args={[TANK_R, TANK_R, 2 * TANK_H, 48, 1, true]} /><meshBasicMaterial color="#6fd3ff" wireframe transparent opacity={0.12} /></mesh>
      <points geometry={idle}><pointsMaterial color="#56607a" size={0.025} sizeAttenuation /></points>
      <points geometry={on}><pointsMaterial color="#5fd09a" size={0.07} sizeAttenuation /></points>
      <points geometry={off}><pointsMaterial color="#f39a4a" size={0.07} sizeAttenuation /></points>
      <mesh position={v}><sphereGeometry args={[0.035, 12, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <Line points={[v, tip(s.guess, 0.5)]} color="#5fd09a" lineWidth={3} />
      {rays.map((r, i) => <Line key={i} points={[v, tip(r, 0.35)]} color="#5fd09a" lineWidth={1} transparent opacity={0.4} />)}
      {s.truth && <Line points={[v, tip(s.truth, 0.6)]} color="#ffd34d" lineWidth={3} dashed dashSize={0.06} gapSize={0.04} />}
    </group>
  );
}

function Bands({ s }: { s: BandsScene }) {
  const L = 9, X = (m: number) => -L / 2 + axisPos(m) * L;
  const layers = BANDS.filter((b) => s.selected.includes(b.id));
  return (
    <group>
      {BANDS.map((b) => {
        const x0 = X(b.min), x1 = X(b.max), on = s.selected.includes(b.id), h = on ? 0.35 : 0.08;
        return (
          <mesh key={b.id} position={[(x0 + x1) / 2, h / 2 - 1.2, 1.6]}>
            <boxGeometry args={[Math.max(0.03, x1 - x0 - 0.02), h, b.id === s.focus ? 0.7 : 0.45]} />
            <meshStandardMaterial color={b.colour} transparent opacity={on ? 0.95 : 0.25} emissive={b.colour} emissiveIntensity={on ? 0.4 : 0} />
          </mesh>
        );
      })}
      <Line points={[[-L / 2, -1.2, 1.95], [L / 2, -1.2, 1.95]]} color="#9aa4b2" lineWidth={1} />
      {layers.map((b, k) => (
        <group key={b.id} position={[0, -0.6 + k * 0.42, -0.4]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3, 3]} /><meshBasicMaterial color={b.colour} transparent opacity={b.id === s.focus ? 0.28 : 0.12} side={DoubleSide} /></mesh>
          {SKY.filter((src) => src.bands.includes(b.id)).map((src) => (
            <mesh key={src.id} position={[(src.x - 0.5) * 3, 0.05, (src.y - 0.5) * 3]}><sphereGeometry args={[0.09, 12, 8]} /><meshStandardMaterial color={b.colour} emissive={b.colour} emissiveIntensity={0.8} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export default function HiddenEvidence3D({ description, announce, fallback, scene }: { description: string; announce: string; fallback: ReactNode; scene: HiddenScene }) {
  const cam: Record<HiddenScene['kind'], [number, number, number]> = { rotation: [0, 5.5, 5.5], expansion: [5.5, 4, 6.5], detector: [0.4, 1.2, 3.6], bands: [0, 2.6, 7] };
  return (
    <Scene3D description={description} announce={announce} label={scene.kind} fallback={fallback} cameraPosition={cam[scene.kind]} fov={45} minDistance={1.5} maxDistance={20}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 6, 4]} intensity={1.1} />
      {scene.kind === 'rotation' && <Rotation s={scene} />}
      {scene.kind === 'expansion' && <GalaxyGrid points={scene.points} a={scene.a} unit={scene.unit} />}
      {scene.kind === 'detector' && <Detector s={scene} />}
      {scene.kind === 'bands' && <Bands s={scene} />}
    </Scene3D>
  );
}
