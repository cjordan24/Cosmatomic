/**
 * measurement-chain, 3D renderer (Phase 32, Stage 7). Draws what MeasurementChainView decides; holds no state.
 * Procedural shapes only; labels are canvas sprites in the system font (no downloaded font).
 *
 * chain / overlay: source → splitter → detectors A and B → pointer → record, laid out on a bench. Beam thickness
 * follows |amplitude|². branch: a hypothetical branching tree. box: the nested apparatus. friend: a closed lab with
 * the friend inside and Wigner outside.
 */
import { useMemo, type ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import { mulberry32 } from '@/core/simulation/random';
import { BOX_PARTS, branchRecords, pathPrefixes, type Interp, type Observer } from './measurementModel';

type V3 = [number, number, number];
export type ChainMode = 'chain' | 'overlay' | 'branch' | 'box' | 'friend';

export interface MeasurementChain3DProps {
  description: string;
  announce?: string;
  fallback: ReactNode;
  mode: ChainMode;
  stage: number;
  /** probabilities of A and B */
  pA: number;
  pB: number;
  interp: Interp | null;
  outcome: 'A' | 'B';
  pilot: 'A' | 'B';
  levels: number;
  leaf: string;
  boxLevel: number;
  decayed: boolean;
  observer: Observer;
  asked: boolean;
}

const SRC: V3 = [-4.4, 0.4, 0], SPL: V3 = [-2.4, 0.4, 0], DA: V3 = [0, 0.4, 1.3], DB: V3 = [0, 0.4, -1.3], PTR: V3 = [2.2, 0.4, 0], REC: V3 = [4.2, 0.05, 0];
const COL_A = '#6fc3ff', COL_B = '#ff9f6b', DIM = 0.18;

function Mat({ color, opacity = 1, emissive = 0.2 }: { color: string; opacity?: number; emissive?: number }) {
  return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={emissive} transparent={opacity < 1} opacity={opacity} roughness={0.55} />;
}

/** a beam between two points: thickness and opacity follow the probability carried */
function Beam({ from, to, p, color, on, wave = false }: { from: V3; to: V3; p: number; color: string; on: boolean; wave?: boolean }) {
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  const dx = to[0] - from[0], dz = to[2] - from[2], len = Math.hypot(dx, dz);
  const r = wave ? 0.16 : 0.025 + 0.07 * p;
  return (
    <mesh position={mid} rotation={[0, -Math.atan2(dz, dx), Math.PI / 2]}>
      <cylinderGeometry args={[r, r, len, 16, 1, true]} />
      <Mat color={color} opacity={on ? (wave ? 0.28 : 0.35 + 0.6 * p) : DIM * 0.5} emissive={0.5} />
    </mesh>
  );
}

function Needle({ angle, opacity, color }: { angle: number; opacity: number; color: string }) {
  return (
    <mesh position={[PTR[0], PTR[1] + 0.02, PTR[2]]} rotation={[0, angle, 0]}>
      <boxGeometry args={[0.04, 0.05, 0.75]} />
      <Mat color={color} opacity={opacity} emissive={0.6} />
    </mesh>
  );
}

function ChainScene({ stage, pA, pB, interp, outcome, pilot, mode }: Pick<MeasurementChain3DProps, 'stage' | 'pA' | 'pB' | 'interp' | 'outcome' | 'pilot' | 'mode'>) {
  const single = mode === 'overlay' && interp?.singleAt != null ? interp.singleAt : null;
  // after the marked stage only the drawn outcome continues (overlays that single out one result)
  const keep = (branch: 'A' | 'B', at: number) => {
    if (interp?.trajectory) return true;
    if (single === null || at < single) return true;
    return branch === (interp?.trajectory ? pilot : outcome);
  };
  const env = useMemo(() => {
    const r = mulberry32(7);
    return Array.from({ length: 40 }, () => [(r() - 0.5) * 1.6, 0.15 + r() * 0.8, (r() < 0.5 ? 1.3 : -1.3) + (r() - 0.5) * 1.2] as V3);
  }, []);
  const on = (s: number) => stage >= s;
  const twoRecords = mode === 'overlay' ? interp?.records === 2 : false;
  const recordFor = mode === 'overlay' && interp ? (interp.trajectory ? pilot : outcome) : null;
  return (
    <group>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[11, 5]} /><meshStandardMaterial color="#1b2030" /></mesh>
      {/* source */}
      <mesh position={SRC}><boxGeometry args={[0.7, 0.5, 0.5]} /><Mat color="#9aa7c7" /></mesh>
      <TextSprite text="source" position={[SRC[0], 1.0, SRC[2]]} height={0.22} />
      <Beam from={SRC} to={SPL} p={1} color="#d6e2ff" on={on(0)} wave={!!interp?.trajectory} />
      {/* splitter */}
      <mesh position={SPL} rotation={[0, Math.PI / 4, 0]}><boxGeometry args={[0.06, 0.6, 0.7]} /><Mat color="#c9f0ff" opacity={on(1) ? 0.7 : DIM} /></mesh>
      <TextSprite text="beam splitter" position={[SPL[0], 1.0, SPL[2]]} height={0.2} />
      <Beam from={SPL} to={DA} p={pA} color={COL_A} on={on(1) && keep('A', 1)} wave={!!interp?.trajectory} />
      <Beam from={SPL} to={DB} p={pB} color={COL_B} on={on(1) && keep('B', 1)} wave={!!interp?.trajectory} />
      {interp?.trajectory && on(1) && (
        <Line points={[SRC, SPL, pilot === 'A' ? DA : DB].map((p) => [p[0], p[1] + 0.02, p[2]] as V3)} color="#ffffff" lineWidth={3} />
      )}
      {/* detectors */}
      {([['A', DA, COL_A, pA], ['B', DB, COL_B, pB]] as const).map(([k, pos, col, p]) => (
        <group key={k}>
          <mesh position={pos}><cylinderGeometry args={[0.32, 0.32, 0.55, 24]} /><Mat color={col} opacity={on(2) && keep(k, 2) ? 0.4 + 0.6 * p : DIM} /></mesh>
          <TextSprite text={`detector ${k}`} position={[pos[0], 1.0, pos[2]]} height={0.2} />
          <Line points={[pos, PTR]} color={col} lineWidth={1.5} transparent opacity={on(3) && keep(k, 3) ? 0.9 : 0.15} />
        </group>
      ))}
      {/* pointer dial */}
      <mesh position={PTR} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.5, 32]} /><Mat color="#2d3654" opacity={on(3) ? 1 : 0.5} /></mesh>
      {on(3) ? (
        <>
          {keep('A', 3) && <Needle angle={Math.PI / 2 - 0.6} opacity={single !== null && single <= 3 ? 1 : 0.25 + 0.75 * pA} color={COL_A} />}
          {keep('B', 3) && <Needle angle={Math.PI / 2 + 0.6} opacity={single !== null && single <= 3 ? 1 : 0.25 + 0.75 * pB} color={COL_B} />}
        </>
      ) : <Needle angle={Math.PI / 2} opacity={0.4} color="#9aa7c7" />}
      <TextSprite text="pointer" position={[PTR[0], 1.0, PTR[2]]} height={0.2} />
      {/* written record(s) */}
      {twoRecords ? (
        (['A', 'B'] as const).map((k, i) => (
          <group key={k}>
            <mesh position={[REC[0], REC[1], i ? -0.7 : 0.7]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.9, 0.6]} /><Mat color={k === 'A' ? COL_A : COL_B} opacity={on(4) ? (interp?.environment ? 0.55 : 0.85) : DIM} /></mesh>
            <TextSprite text={`record “${k}”`} position={[REC[0], 0.5, i ? -0.7 : 0.7]} height={0.2} />
          </group>
        ))
      ) : (
        <>
          <mesh position={REC} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.9, 1.1]} /><Mat color={recordFor === 'A' ? COL_A : recordFor === 'B' ? COL_B : '#f2efe6'} opacity={on(4) ? 0.95 : DIM} /></mesh>
          <TextSprite text={recordFor && on(4) ? `record “${recordFor}”` : 'record'} position={[REC[0], 0.5, REC[2]]} height={0.2} />
        </>
      )}
      {on(4) && <Line points={[PTR, REC]} color="#f2efe6" lineWidth={1.5} dashed={mode === 'chain'} dashSize={0.12} gapSize={0.08} />}
      {/* the unresolved step (chain) */}
      {mode === 'chain' && stage >= 4 && (
        <group position={[(PTR[0] + REC[0]) / 2, 0.9, 0]}>
          <mesh><torusGeometry args={[0.28, 0.05, 12, 32]} /><Mat color="#ff6b6b" emissive={0.8} /></mesh>
          <TextSprite text="?" position={[0, 0, 0]} height={0.36} color="#ff8a8a" />
          <TextSprite text="unresolved inference: two amplitudes → one record" position={[0, 0.55, 0]} height={0.2} color="#ff8a8a" />
        </group>
      )}
      {/* overlay marker: where this account singles out one result */}
      {mode === 'overlay' && interp && single !== null && (() => {
        const at = [SRC, SPL, outcome === 'A' ? DA : DB, PTR, REC][single];
        return (
          <group position={[at[0], 1.45, at[2]]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.35, 0.05, 12, 32]} /><Mat color="#ffd34d" emissive={0.8} /></mesh>
            <TextSprite text={interp.marker} position={[0, 0.4, 0]} height={0.2} color="#ffd34d" />
          </group>
        );
      })()}
      {mode === 'overlay' && interp && single === null && (
        <TextSprite text={interp.marker} position={[0, 2.0, 0]} height={0.22} color="#ffd34d" />
      )}
      {mode === 'overlay' && interp?.environment && env.map((p, i) => (
        <mesh key={i} position={p}><sphereGeometry args={[0.04, 8, 6]} /><Mat color="#b8ffcf" opacity={0.8} /></mesh>
      ))}
      {mode === 'overlay' && interp && !interp.interpretation && (
        <TextSprite text="not an interpretation" position={[0, 2.4, 0]} height={0.24} color="#b8ffcf" />
      )}
    </group>
  );
}

function BranchScene({ levels, leaf, pA }: { levels: number; leaf: string; pA: number }) {
  const n = Math.max(1, levels);
  const nodes: { rec: string; pos: V3 }[] = [];
  for (let k = 0; k <= n; k++) {
    branchRecords(k).forEach((rec, i) => nodes.push({ rec, pos: [-3.5 + (7 * k) / n, 0.3, ((i + 0.5) / 2 ** k - 0.5) * 5] }));
  }
  const at = new Map(nodes.map((x) => [x.rec, x.pos]));
  const path = new Set(pathPrefixes(leaf));
  return (
    <group>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[9, 6]} /><meshStandardMaterial color="#1b2030" /></mesh>
      <TextSprite text="HYPOTHETICAL: branching has never been observed" position={[0, 1.8, -2.4]} height={0.26} color="#ffb347" />
      {nodes.filter((x) => x.rec.length > 0).map((x) => {
        const parent = at.get(x.rec.slice(0, -1))!;
        const lit = path.has(x.rec);
        const col = x.rec.endsWith('A') ? COL_A : COL_B;
        return <Line key={`l${x.rec}`} points={[parent, x.pos]} color={lit ? '#ffd34d' : col} lineWidth={lit ? 4 : 1.4} transparent opacity={lit ? 1 : 0.35 + 0.5 * (x.rec.endsWith('A') ? pA : 1 - pA)} />;
      })}
      {nodes.map((x) => (
        <mesh key={x.rec || 'root'} position={x.pos}>
          <sphereGeometry args={[path.has(x.rec) ? 0.14 : 0.09, 16, 12]} />
          <Mat color={path.has(x.rec) ? '#ffd34d' : '#9aa7c7'} emissive={path.has(x.rec) ? 0.7 : 0.2} />
        </mesh>
      ))}
      {nodes.filter((x) => x.rec.length === n && (n <= 3 || x.rec === leaf)).map((x) => (
        <TextSprite key={`t${x.rec}`} text={x.rec === leaf ? `record ${x.rec} (tracked)` : x.rec} position={[x.pos[0] + 0.5, 0.55, x.pos[2]]} height={0.18} color={x.rec === leaf ? '#ffd34d' : '#cfd8f0'} />
      ))}
      <TextSprite text="observer before the first measurement" position={[-3.5, 0.75, 0]} height={0.18} />
    </group>
  );
}

const PART_POS: V3[] = [[-0.8, 0.35, 0], [0.35, 0.25, 0.45], [0.35, 0.75, 0.45], [0.95, 0.3, -0.45], [0.95, 0.3, -0.95]];

function BoxPart({ i, decayed }: { i: number; decayed: boolean }) {
  const p = PART_POS[i];
  switch (BOX_PARTS[i].id) {
    case 'box': // the cat: upright when alive, lying when not (schematic)
      return (
        <group position={p} rotation={[decayed ? Math.PI / 2 : 0, 0, 0]}>
          <mesh scale={[0.45, 0.32, 0.28]}><sphereGeometry args={[1, 20, 14]} /><Mat color={decayed ? '#6d6d6d' : '#d9a066'} /></mesh>
          <mesh position={[0.42, 0.25, 0]}><sphereGeometry args={[0.18, 16, 12]} /><Mat color={decayed ? '#6d6d6d' : '#d9a066'} /></mesh>
          <mesh position={[0.48, 0.45, 0.08]}><coneGeometry args={[0.06, 0.14, 4]} /><Mat color={decayed ? '#6d6d6d' : '#d9a066'} /></mesh>
          <mesh position={[0.48, 0.45, -0.08]}><coneGeometry args={[0.06, 0.14, 4]} /><Mat color={decayed ? '#6d6d6d' : '#d9a066'} /></mesh>
        </group>
      );
    case 'flask':
      return decayed ? (
        <group position={p}>{[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.cos(k * 1.3) * 0.2, -0.15, Math.sin(k * 1.3) * 0.2]} rotation={[k, k * 0.7, 0]}><tetrahedronGeometry args={[0.07]} /><Mat color="#b5f2d0" opacity={0.8} /></mesh>)}</group>
      ) : <mesh position={p}><cylinderGeometry args={[0.12, 0.16, 0.36, 18]} /><Mat color="#b5f2d0" opacity={0.6} /></mesh>;
    case 'hammer':
      return (
        <group position={p} rotation={[0, 0, decayed ? 0 : 0.9]}>
          <mesh position={[0.25, 0, 0]}><boxGeometry args={[0.5, 0.05, 0.05]} /><Mat color="#a7a7a7" /></mesh>
          <mesh position={[0, 0, 0]}><boxGeometry args={[0.12, 0.16, 0.16]} /><Mat color="#c9c9c9" /></mesh>
        </group>
      );
    case 'detector':
      return (
        <group position={p}>
          <mesh><boxGeometry args={[0.4, 0.3, 0.3]} /><Mat color="#58627f" /></mesh>
          <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.07, 12, 10]} /><Mat color={decayed ? '#ff5a5a' : '#3a3a3a'} emissive={decayed ? 1 : 0.1} /></mesh>
        </group>
      );
    default:
      return (
        <group position={p}>
          <mesh><sphereGeometry args={[0.1, 16, 12]} /><Mat color={decayed ? '#9b7cff' : '#ffd34d'} emissive={0.6} /></mesh>
          {decayed && <mesh position={[0.22, 0.1, 0]}><sphereGeometry args={[0.04, 10, 8]} /><Mat color="#ffffff" emissive={1} /></mesh>}
        </group>
      );
  }
}

function BoxScene({ boxLevel, decayed }: { boxLevel: number; decayed: boolean }) {
  return (
    <group>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7, 5]} /><meshStandardMaterial color="#1b2030" /></mesh>
      <mesh position={[0, 0.8, -0.3]}><boxGeometry args={[3.2, 1.6, 2.4]} /><Mat color="#7a5a3a" opacity={boxLevel >= 1 ? 0.12 : 1} emissive={0.05} /></mesh>
      {boxLevel === 0 && <TextSprite text="closed box" position={[0, 2.0, -0.3]} height={0.24} />}
      {BOX_PARTS.map((part, i) => (
        <group key={part.id}>
          {boxLevel > i ? <BoxPart i={i} decayed={decayed} /> : boxLevel >= 1 && i >= 1 && (
            <group position={PART_POS[i]}>
              <mesh><boxGeometry args={[0.36, 0.36, 0.36]} /><Mat color="#4a5168" /></mesh>
              {boxLevel === i && <TextSprite text={`${part.label}: closed`} position={[0, 0.4, 0]} height={0.15} />}
            </group>
          )}
          {boxLevel > i && <TextSprite text={`recorded: ${part.outcomes[decayed ? 1 : 0]}`} position={[PART_POS[i][0], PART_POS[i][1] + 0.55, PART_POS[i][2]]} height={0.14} color="#ffd34d" />}
        </group>
      ))}
    </group>
  );
}

function FriendScene({ observer, asked }: { observer: Observer; asked: boolean }) {
  const inside = observer === 'friend';
  const hi = '#ffd34d';
  const ring = (pos: V3, r = 0.35) => <mesh position={[pos[0], 0.03, pos[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.07, 32]} /><meshBasicMaterial color={hi} /></mesh>;
  const det: V3 = [0.6, 0.3, 0.5], book: V3 = [-0.1, 0.55, -0.6], friend: V3 = [-0.7, 0.6, 0], wigner: V3 = [3.2, 0.6, 0];
  return (
    <group>
      <mesh position={[0.6, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[9, 5]} /><meshStandardMaterial color="#1b2030" /></mesh>
      <mesh position={[0, 0.9, 0]}><boxGeometry args={[3, 1.8, 2.6]} /><Mat color="#6c7aa6" opacity={inside ? 0.12 : 0.93} emissive={0.05} /></mesh>
      <TextSprite text={inside ? 'lab walls: seen from inside' : 'lab walls: opaque from outside'} position={[0, 2.1, 0]} height={0.2} />
      <mesh position={friend}><capsuleGeometry args={[0.2, 0.6, 6, 12]} /><Mat color="#7ee2a8" /></mesh>
      <TextSprite text="friend" position={[friend[0], 1.45, friend[2]]} height={0.18} />
      <mesh position={det}><boxGeometry args={[0.4, 0.3, 0.3]} /><Mat color="#58627f" /></mesh>
      <mesh position={[det[0], 0.5, det[2]]}><sphereGeometry args={[0.07, 12, 10]} /><Mat color="#ff5a5a" emissive={0.8} /></mesh>
      <mesh position={book}><boxGeometry args={[0.4, 0.04, 0.3]} /><Mat color="#f2efe6" /></mesh>
      <mesh position={wigner}><capsuleGeometry args={[0.2, 0.6, 6, 12]} /><Mat color="#c79bff" /></mesh>
      <TextSprite text="Wigner" position={[wigner[0], 1.45, wigner[2]]} height={0.18} />
      {asked && <Line points={[[friend[0], 1.0, 0], [1.5, 1.0, 0], [wigner[0], 1.0, 0]]} color={hi} lineWidth={2.5} dashed dashSize={0.15} gapSize={0.1} />}
      {inside ? <>{ring(det)}{ring(book)}{ring(friend, 0.4)}</> : (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.9, 2.0, 48]} /><meshBasicMaterial color={hi} /></mesh>
      )}
      {!inside && ring(wigner, 0.4)}
    </group>
  );
}

export default function MeasurementChain3D(props: MeasurementChain3DProps) {
  const { description, announce, fallback, mode } = props;
  return (
    <Scene3D description={description} announce={announce} label="measurement chain" fallback={fallback} cameraPosition={mode === 'branch' ? [0, 7, 6] : [0.5, 5.2, 7]} fov={45} minDistance={3} maxDistance={22}>
      <ambientLight intensity={0.65} />
      <directionalLight position={[3, 8, 4]} intensity={1.1} />
      {(mode === 'chain' || mode === 'overlay') && <ChainScene {...props} />}
      {mode === 'branch' && <BranchScene levels={props.levels} leaf={props.leaf} pA={props.pA} />}
      {mode === 'box' && <BoxScene boxLevel={props.boxLevel} decayed={props.decayed} />}
      {mode === 'friend' && <FriendScene observer={props.observer} asked={props.asked} />}
    </Scene3D>
  );
}
