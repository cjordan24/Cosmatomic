/**
 * pattern-evidence, 3D renderer (Phase 32, Stage 7). Draws what PatternEvidenceView decides; holds no state of its own.
 * Five desks (`scene.kind`), procedural geometry only.
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import type { Pt } from '@/modes/sim/perception/clusteringModel';
import { ARENA, type Frame, type Mover } from '@/modes/sim/traditions/agencyModel';
import { ARMS, DECK_COLS, PARTS, presence } from './patternModel';
import { CameraRig } from './sceneBits';

import { CLUSTER_VIEWS, PART_COLOUR, type ClusterView, type PatternScene } from './patternScene';
export { CLUSTER_VIEWS, PART_COLOUR, type ClusterView, type PatternScene };

export interface PatternEvidence3DProps { description: string; announce?: string; fallback: ReactNode; scene: PatternScene }

const KIND_COLOUR = { supports: '#5fd09a', contradicts: '#e8615a', irrelevant: '#7d8db8' } as const;

function SelectDesk({ s }: { s: Extract<PatternScene, { kind: 'select' }> }) {
  const rows = Math.ceil(s.cards.length / DECK_COLS);
  return (
    <>
      <CameraRig pos={[0, 6.5, 5]} target={[0, 0, 0.3]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[DECK_COLS * 1.1 + 1, rows * 1.3 + 1]} /><meshStandardMaterial color="#1b2030" /></mesh>
      {s.cards.map((c) => {
        const x = (c.id % DECK_COLS - (DECK_COLS - 1) / 2) * 1.1, z = (Math.floor(c.id / DECK_COLS) - (rows - 1) / 2) * 1.3;
        const open = s.open.includes(c.id) || s.showAll;
        const kind = c.front === 'square' ? 'irrelevant' : c.back === 'star' ? 'supports' : 'contradicts';
        const mine = s.open.includes(c.id);
        return (
          <group key={c.id} position={[x, 0, z]}>
            <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.9, 0.06, 1.1]} /><meshStandardMaterial color={open ? KIND_COLOUR[kind] : '#3a4566'} transparent opacity={open && !mine ? 0.55 : 1} /></mesh>
            {/* the front symbol, always visible */}
            {c.front === 'circle'
              ? <mesh position={[0, 0.1, -0.25]}><cylinderGeometry args={[0.18, 0.18, 0.06, 24]} /><meshStandardMaterial color="#e6ecff" /></mesh>
              : <mesh position={[0, 0.1, -0.25]}><boxGeometry args={[0.32, 0.06, 0.32]} /><meshStandardMaterial color="#e6ecff" /></mesh>}
            {/* the back, once uncovered: a star or nothing */}
            {open && c.back === 'star' && <mesh position={[0, 0.2, 0.25]}><octahedronGeometry args={[0.16]} /><meshStandardMaterial color="#ffd34d" emissive="#ffd34d" emissiveIntensity={0.4} /></mesh>}
            {mine && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}><ringGeometry args={[0.55, 0.6, 32]} /><meshBasicMaterial color="#ffffff" /></mesh>}
          </group>
        );
      })}
    </>
  );
}

function PlaceboDesk({ s }: { s: Extract<PatternScene, { kind: 'placebo' }> }) {
  return (
    <>
      <CameraRig pos={[0, 4.5, 7]} target={[0, 1.1, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[9, 5]} /><meshStandardMaterial color="#1b2030" /></mesh>
      {ARMS.map((arm, i) => {
        const x = (i - 1) * 2.6, on = s.compared.includes(arm);
        return (
          <group key={arm} position={[x, 0, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[0.95, 1.05, 4, 1, Math.PI / 4]} /><meshBasicMaterial color={on ? '#ffffff' : '#3a4566'} /></mesh>
            {PARTS.map((p, j) => {
              const pr = presence(arm, p, s.blinded);
              if (pr === 'no') return null;
              const glow = on && s.standing.includes(p);
              return (
                <mesh key={p} position={[0, 0.35 + j * 0.72, 0]}>
                  <boxGeometry args={[1.1, 0.6, 1.1]} />
                  {pr === 'differs'
                    ? <meshBasicMaterial color={PART_COLOUR[p]} wireframe />
                    : <meshStandardMaterial color={PART_COLOUR[p]} emissive={PART_COLOUR[p]} emissiveIntensity={glow ? 0.6 : 0.05} transparent opacity={on ? 1 : 0.45} />}
                </mesh>
              );
            })}
            {/* a blindfold bar across the pill arms when the study is blinded */}
            {s.blinded && arm !== 'none' && <mesh position={[0, 2.45, 0.6]}><boxGeometry args={[1.3, 0.12, 0.05]} /><meshStandardMaterial color="#e6ecff" /></mesh>}
          </group>
        );
      })}
    </>
  );
}

function ClusterDesk({ s }: { s: Extract<PatternScene, { kind: 'cluster' }> }) {
  const S = 6, P = (p: Pt): [number, number, number] => [(p[0] - 0.5) * S, 0.06, (p[1] - 0.5) * S];
  return (
    <>
      <CameraRig pos={CLUSTER_VIEWS[s.view].pos} target={[0, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[S, S]} /><meshStandardMaterial color="#1b2030" /></mesh>
      <Line points={[[-S / 2, 0.01, -S / 2], [S / 2, 0.01, -S / 2], [S / 2, 0.01, S / 2], [-S / 2, 0.01, S / 2], [-S / 2, 0.01, -S / 2]]} color="#6f7fae" lineWidth={1.5} />
      {s.pts.map((p, i) => <mesh key={i} position={P(p)}><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#e6ecff" /></mesh>)}
      {s.links.map(([a, b], i) => <Line key={`l${i}`} points={[P(s.pts[a]), P(s.pts[b])]} color="#7df9ff" lineWidth={1.2} />)}
    </>
  );
}

function Floor({ x, d }: { x: number; d: { movers: Mover[]; frame: Frame; trail: Frame[] } }) {
  const k = 0.5, P = (fx: number, fz: number, y = 0.1): [number, number, number] => [x + fx * k, y, fz * k];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.01, 0]}><planeGeometry args={[ARENA * 2 * k, ARENA * 2 * k]} /><meshStandardMaterial color="#1b2030" /></mesh>
      {d.movers.map((m) => (
        <group key={m.id}>
          {d.trail.length > 1 && <Line points={d.trail.map((f) => P(f.x[m.id], f.z[m.id], 0.03))} color={m.look.colour} lineWidth={1.5} transparent opacity={0.55} />}
          <mesh position={P(d.frame.x[m.id], d.frame.z[m.id], 0.16)}><sphereGeometry args={[0.16, 16, 12]} /><meshStandardMaterial color={m.look.colour} emissive={m.look.colour} emissiveIntensity={0.25} /></mesh>
        </group>
      ))}
    </group>
  );
}

function MotionDesk({ s }: { s: Extract<PatternScene, { kind: 'motion' }> }) {
  const X = 2.7;
  const line = s.targetLine ? (s.targetLine === 'left' ? { x: -X, d: s.left } : { x: X, d: s.right }) : null;
  return (
    <>
      <CameraRig pos={[0, 6.5, 5]} target={[0, 0, 0]} />
      <Floor x={-X} d={s.left} />
      <Floor x={X} d={s.right} />
      {line && <Line points={[[line.x + line.d.frame.x[0] * 0.5, 0.4, line.d.frame.z[0] * 0.5], [line.x + line.d.frame.x[1] * 0.5, 0.4, line.d.frame.z[1] * 0.5]]} color="#ffd34d" lineWidth={2.4} dashed dashSize={0.15} gapSize={0.1} />}
    </>
  );
}

function ImitateDesk({ s }: { s: Extract<PatternScene, { kind: 'imitate' }> }) {
  const H = 3, n = s.finals.length;
  return (
    <>
      <CameraRig pos={[5, 5.5, 7]} target={[0, 1, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[n * 0.9 + 1, 3.5]} /><meshStandardMaterial color="#1b2030" /></mesh>
      {s.finals.map((p, i) => {
        const x = (i - (n - 1) / 2) * 0.9;
        return [{ f: p, z: -0.6, c: '#f39a4a', b: s.baseline[i] }, { f: 1 - p, z: 0.6, c: '#5aa7f2', b: 1 - s.baseline[i] }].map((bar, j) => (
          <group key={`${i}-${j}`} position={[x, 0, bar.z]}>
            {bar.f > 0 && <mesh position={[0, (bar.f * H) / 2, 0]}><boxGeometry args={[0.55, bar.f * H, 0.55]} /><meshStandardMaterial color={bar.c} /></mesh>}
            {bar.b > 0 && <mesh position={[0, (bar.b * H) / 2, 0]}><boxGeometry args={[0.62, bar.b * H, 0.62]} /><meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.35} /></mesh>}
          </group>
        ));
      })}
    </>
  );
}

export default function PatternEvidence3D({ description, announce, fallback, scene }: PatternEvidence3DProps) {
  return (
    <Scene3D description={description} announce={announce} label="pattern desk" fallback={fallback} minDistance={2} maxDistance={24}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 5]} intensity={1.1} />
      {scene.kind === 'select' && <SelectDesk s={scene} />}
      {scene.kind === 'placebo' && <PlaceboDesk s={scene} />}
      {scene.kind === 'cluster' && <ClusterDesk s={scene} />}
      {scene.kind === 'motion' && <MotionDesk s={scene} />}
      {scene.kind === 'imitate' && <ImitateDesk s={scene} />}
    </Scene3D>
  );
}
