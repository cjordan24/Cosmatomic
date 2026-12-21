/**
 * Heart → vessel → blood cell, 3D renderer (Phase 32, Stage 8). Draws what JourneyView decides; holds no state.
 * Procedural geometry only (no model files): schematic heart chambers, vessel tubes, an aorta segment and red blood
 * cell discs. A scale bar inside the scene has the true length for the current step.
 */
import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import { SHAPES, type Shape, type V3 } from './journeyShapes';
import { HEART_PARTS, LOOPS, partState, type LoopId, type Show, type StepId } from './journey';

export interface Journey3DProps {
  description: string; announce: string; fallback: ReactNode;
  step: StepId; part: string | null; show: Show; hidden: ReadonlySet<string>; loop: LoopId;
  /** scale bar: its length in scene units and its label */
  bar: { units: number; label: string };
  onPick: (id: string) => void;
}

function Mat({ colour, state, selected, lit, dim }: { colour: string; state: 'solid' | 'ghost'; selected: boolean; lit: boolean; dim: boolean }) {
  const opacity = state === 'ghost' ? 0.14 : dim ? 0.35 : 1;
  return <meshStandardMaterial color={colour} roughness={0.55} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1}
    emissive={selected ? '#5cf2a6' : lit ? '#ffd34d' : '#000000'} emissiveIntensity={selected ? 0.55 : lit ? 0.4 : 0} />;
}

function Tube({ path, r, children, onClick }: { path: V3[]; r: number; children: ReactNode; onClick: (e: { stopPropagation: () => void }) => void }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), 48, r, 14, false), [path, r]);
  return <mesh geometry={geo} onClick={onClick}>{children}</mesh>;
}

function PartMesh({ id, shape, colour, mat, onPick }: { id: string; shape: Shape; colour: string; mat: Omit<Parameters<typeof Mat>[0], 'colour'>; onPick: (id: string) => void }) {
  const click = (e: { stopPropagation: () => void }) => { e.stopPropagation(); onPick(id); };
  const m = <Mat colour={colour} {...mat} />;
  switch (shape.kind) {
    case 'blob': case 'marker':
      return <mesh position={shape.at} scale={shape.r} onClick={click}><sphereGeometry args={[1, 32, 20]} />{m}</mesh>;
    case 'ring':
      return <mesh position={shape.at} rotation={[Math.PI / 2 + shape.tilt, 0, 0]} onClick={click}><torusGeometry args={[shape.r, 0.05, 10, 32]} />{m}</mesh>;
    case 'tube':
      return <group>{shape.paths.map((p, i) => <Tube key={i} path={p} r={shape.r} onClick={click}>{m}</Tube>)}</group>;
  }
}

function Heart({ part, show, hidden, loop, onPick }: Pick<Journey3DProps, 'part' | 'show' | 'hidden' | 'loop' | 'onPick'>) {
  const members = loop === 'none' ? null : new Set(LOOPS[loop]);
  return (
    <group>
      {HEART_PARTS.map((p) => {
        const st = partState(p.id, part, show, hidden);
        if (st === 'hidden') return null;
        const s = SHAPES[p.id];
        return <PartMesh key={p.id} id={p.id} shape={s.shape} colour={s.colour} onPick={onPick}
          mat={{ state: st, selected: p.id === part, lit: !!members?.has(p.id), dim: !!members && !members.has(p.id) }} />;
      })}
      {part && partState(part, part, show, hidden) !== 'hidden' && (() => {
        const s = SHAPES[part].shape;
        const at: V3 = s.kind === 'tube' ? s.paths[0][s.paths[0].length - 1] : s.at;
        return <TextSprite text={HEART_PARTS.find((p) => p.id === part)!.label} position={[at[0], at[1] + 0.35, at[2] + 0.6]} height={0.2} />;
      })()}
      {members && <TextSprite text={loop === 'pulmonary' ? 'Pulmonary loop (to the lungs and back)' : 'Systemic loop (to the body and back)'} position={[0, 2.3, 0]} height={0.18} color="#ffd34d" />}
    </group>
  );
}

function Vessel({ part }: { part: string | null }) {
  // ascending aorta segment, 1 unit = the radius (1.545 cm); the wall is drawn thin and is schematic
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh><cylinderGeometry args={[1, 1, 5, 48, 1, true]} /><meshStandardMaterial color="#ff5a6e" side={THREE.DoubleSide} transparent opacity={0.45} depthWrite={false} emissive={part === 'aorta' ? '#5cf2a6' : '#000'} emissiveIntensity={0.3} /></mesh>
      <mesh><cylinderGeometry args={[1.06, 1.06, 5, 48, 1, true]} /><meshStandardMaterial color="#c43a4d" side={THREE.BackSide} transparent opacity={0.25} depthWrite={false} /></mesh>
      <mesh position={[0, 0.4, 0.3]}><sphereGeometry args={[0.05, 12, 8]} /><meshBasicMaterial color="#ffd34d" /></mesh>
      <group rotation={[0, 0, -Math.PI / 2]}><TextSprite text="● marker: one red blood cell (drawn far too large)" position={[0.4, 0.4, 0.4]} height={0.16} color="#ffd34d" /></group>
    </group>
  );
}

/** a biconcave disc: schematic profile (the concept text says "biconcave discs"; this exact profile is not sourced) */
function useRbcGeometry() {
  return useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const N = 40;
    for (let i = 0; i <= N; i++) { const r = i / N; const t = 0.5 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.2 + 2.0 * r * r - 1.1 * r ** 4); pts.push(new THREE.Vector2(r, t)); }
    for (let i = N; i >= 0; i--) { const r = i / N; const t = 0.5 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.2 + 2.0 * r * r - 1.1 * r ** 4); pts.push(new THREE.Vector2(r, -t)); }
    return new THREE.LatheGeometry(pts, 64);
  }, []);
}
function Cells() {
  const geo = useRbcGeometry();
  return (
    <group>
      <mesh geometry={geo} rotation={[0.5, 0, 0]}><meshStandardMaterial color="#e0505f" roughness={0.6} /></mesh>
      <mesh geometry={geo} position={[2.4, 0.3, -0.6]} rotation={[1.4, 0.3, 0]}><meshStandardMaterial color="#c94455" roughness={0.6} /></mesh>
      <mesh geometry={geo} position={[-2.3, -0.4, -0.5]} rotation={[0.1, 0, 1.2]}><meshStandardMaterial color="#c94455" roughness={0.6} /></mesh>
    </group>
  );
}

export default function Journey3D(p: Journey3DProps) {
  const y = p.step === 'heart' ? -2.6 : p.step === 'vessel' ? -1.6 : -1.3;
  return (
    <Scene3D description={p.description} announce={p.announce} label="Heart, vessel and blood cell" fallback={p.fallback} cameraPosition={[0, 0.6, 6.5]} fov={45} minDistance={2} maxDistance={16}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.3} />
      <directionalLight position={[-4, -2, -3]} intensity={0.4} />
      {p.step === 'heart' && <Heart part={p.part} show={p.show} hidden={p.hidden} loop={p.loop} onPick={p.onPick} />}
      {p.step === 'vessel' && <Vessel part={p.part} />}
      {p.step === 'cell' && <Cells />}
      <group position={[-p.bar.units / 2, y, 0.8]}>
        <mesh position={[p.bar.units / 2, 0, 0]}><boxGeometry args={[p.bar.units, 0.04, 0.04]} /><meshBasicMaterial color="#ffffff" /></mesh>
        <TextSprite text={`scale bar ${p.bar.label}`} position={[p.bar.units / 2, -0.22, 0]} height={0.18} />
      </group>
    </Scene3D>
  );
}
