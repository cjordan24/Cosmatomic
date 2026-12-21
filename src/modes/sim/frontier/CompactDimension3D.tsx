/**
 * compact-dimension, 3D renderer (Phase 32, Stage 7). Draws what CompactDimensionView decides; holds no state.
 * zoom: a window onto a long thin tube (a line from far away, a tube close up) with a point walking around it.
 * count: one arrow per coordinate a theory diagram uses (counts read from the concept pages).
 * search: a hypothetical tube beside a tested distance read from the concept page. Procedural shapes only.
 */
import { useMemo, type ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import { apparentDiameter, walk, windowLength, type TheoryCount } from './compactModel';

type V3 = [number, number, number];
export type CompactMode = 'zoom' | 'count' | 'search';
const SPAN = 8; // scene units across the window

export interface CompactDimension3DProps {
  description: string;
  fallback: ReactNode;
  mode: CompactMode;
  zoom: number;
  heading: number;
  dist: number;
  theory: TheoryCount;
  circumUm: number;
  scaleUm: number | null;
  scaleText: string | null;
  energyTeV: number | null;
}

function Tube({ radius, length, color = '#6fc3ff' }: { radius: number; length: number; color?: string }) {
  if (radius < 0.02) return <Line points={[[-length / 2, 0, 0], [length / 2, 0, 0]]} color={color} lineWidth={2} />;
  const rings = Array.from({ length: 9 }, (_, i) => -length / 2 + (i * length) / 8);
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius, radius, length, 48, 1, true]} />
        <meshStandardMaterial color={color} transparent opacity={0.35} side={2} />
      </mesh>
      {rings.map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[radius, Math.max(0.006, radius * 0.02), 8, 48]} /><meshBasicMaterial color="#cfe9ff" /></mesh>
      ))}
    </group>
  );
}

function ZoomScene({ zoom, heading, dist }: Pick<CompactDimension3DProps, 'zoom' | 'heading' | 'dist'>) {
  const W = windowLength(zoom), k = SPAN / W;
  const radius = Math.min(1.6, (SPAN * apparentDiameter(zoom)) / 2);
  const end = walk(dist, heading);
  const path = useMemo(() => {
    const pts: V3[] = [];
    const n = 400;
    for (let i = 0; i <= n; i++) {
      const w = walk((dist * i) / n, heading);
      const x = (w.along - end.along) * k;
      if (x < -SPAN / 2) continue;
      const r = Math.max(radius, 0.02) * 1.02;
      pts.push([x, Math.cos(w.angle) * r, Math.sin(w.angle) * r]);
    }
    return pts;
  }, [dist, heading, k, radius, end.along]);
  const r = Math.max(radius, 0.02) * 1.02;
  return (
    <group>
      <Tube radius={radius} length={SPAN} />
      {path.length > 1 && <Line points={path} color="#ffd34d" lineWidth={2.5} />}
      <mesh position={[0, Math.cos(end.angle) * r, Math.sin(end.angle) * r]}><sphereGeometry args={[Math.max(0.05, radius * 0.08), 16, 12]} /><meshStandardMaterial color="#ffd34d" emissive="#ffd34d" emissiveIntensity={0.7} /></mesh>
      <TextSprite text="analogy for compactification (illustrative sizes)" position={[0, 2.2, 0]} height={0.24} color="#ffb347" />
      <TextSprite text={`window: ${W >= 1 ? W.toLocaleString('en') : W.toPrecision(2)} units long`} position={[0, -2.0, 0]} height={0.2} />
    </group>
  );
}

/** points spread evenly on a sphere (for a total with no stated split) */
function spread(n: number): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
}

function CountScene({ theory }: { theory: TheoryCount }) {
  const L = 2.4;
  if (theory.space === undefined && theory.total !== undefined) {
    return (
      <group>
        {spread(theory.total).map((d, i) => (
          <group key={i}>
            <Line points={[[0, 0, 0], [d[0] * L, d[1] * L, d[2] * L]]} color="#c79bff" lineWidth={2.5} />
            <TextSprite text={String(i + 1)} position={[d[0] * (L + 0.25), d[1] * (L + 0.25), d[2] * (L + 0.25)]} height={0.2} color="#e6d6ff" />
          </group>
        ))}
        <TextSprite text={`${theory.total} coordinates (split not stated on the concept page)`} position={[0, 3.2, 0]} height={0.22} color="#e6d6ff" />
      </group>
    );
  }
  const axes: [V3, string][] = [[[L, 0, 0], 'x'], [[0, L, 0], 'y'], [[0, 0, L], 'z']];
  const compact = theory.compact ?? 0;
  return (
    <group>
      {axes.slice(0, theory.space ?? 3).map(([d, n]) => (
        <group key={n}>
          <Line points={[[0, 0, 0], d]} color="#6fc3ff" lineWidth={3} />
          <TextSprite text={n} position={[d[0] * 1.1, d[1] * 1.1, d[2] * 1.1]} height={0.26} />
        </group>
      ))}
      {(theory.time ?? 0) > 0 && (
        <group>
          <Line points={[[0, 0, 0], [-1.7, -1.2, 1.2]]} color="#ff9f6b" lineWidth={3} dashed dashSize={0.15} gapSize={0.08} />
          <TextSprite text="t (time)" position={[-1.95, -1.4, 1.35]} height={0.24} color="#ffc9a8" />
        </group>
      )}
      {Array.from({ length: compact }, (_, i) => {
        const a = (i / Math.max(1, compact)) * Math.PI * 2;
        const c: V3 = [Math.cos(a) * 0.9, 0.9 + Math.sin(a) * 0.3, Math.sin(a) * 0.9];
        return (
          <group key={i} position={c}>
            <mesh rotation={[a, a * 0.5, 0]}><torusGeometry args={[0.14, 0.02, 8, 32]} /><meshStandardMaterial color="#7ee2a8" emissive="#7ee2a8" emissiveIntensity={0.5} /></mesh>
          </group>
        );
      })}
      {compact > 0 && <TextSprite text={`${compact} small circle${compact > 1 ? 's' : ''}: compact coordinate${compact > 1 ? 's' : ''} (hypothetical)`} position={[0, 1.6, 0]} height={0.2} color="#b8ffcf" />}
      <TextSprite text={`${theory.total ?? '?'} coordinates in all`} position={[0, 3.0, 0]} height={0.26} />
    </group>
  );
}

function SearchScene({ circumUm, scaleUm, scaleText, energyTeV }: Pick<CompactDimension3DProps, 'circumUm' | 'scaleUm' | 'scaleText' | 'energyTeV'>) {
  const dUm = circumUm / Math.PI;
  const longest = Math.max(dUm, scaleUm ?? 0, circumUm);
  const k = 6 / longest; // scene units per µm
  return (
    <group>
      <group position={[0, 0.8, 0]}>
        <Tube radius={(dUm * k) / 2} length={SPAN} color="#c79bff" />
        <TextSprite text={`hypothetical tube, circumference ${circumUm} μm (your setting)`} position={[0, 0.6 + (dUm * k) / 2, 0]} height={0.2} color="#e6d6ff" />
      </group>
      {scaleUm !== null ? (
        <group position={[-(scaleUm * k) / 2, -1.2, 0]}>
          <Line points={[[0, 0, 0], [scaleUm * k, 0, 0]]} color="#ffd34d" lineWidth={4} />
          <Line points={[[0, -0.15, 0], [0, 0.15, 0]]} color="#ffd34d" lineWidth={3} />
          <Line points={[[scaleUm * k, -0.15, 0], [scaleUm * k, 0.15, 0]]} color="#ffd34d" lineWidth={3} />
          <TextSprite text={`distance tested: ${scaleText} (from the concept page)`} position={[(scaleUm * k) / 2, -0.45, 0]} height={0.2} color="#ffd34d" />
        </group>
      ) : (
        <TextSprite text={energyTeV !== null ? `stated in energy (about ${energyTeV} TeV), not as a length: no scale drawn` : 'no length scale stated: none drawn'} position={[0, -1.2, 0]} height={0.2} color="#ffd34d" />
      )}
    </group>
  );
}

export default function CompactDimension3D(props: CompactDimension3DProps) {
  const { description, fallback, mode } = props;
  return (
    <Scene3D description={description} label="compact coordinate" announce={description.slice(0, 160)} fallback={fallback} cameraPosition={mode === 'count' ? [4, 3, 6] : [1.5, 2.5, 8]} fov={45} minDistance={2} maxDistance={24}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 8, 4]} intensity={1.1} />
      {mode === 'zoom' && <ZoomScene zoom={props.zoom} heading={props.heading} dist={props.dist} />}
      {mode === 'count' && <CountScene theory={props.theory} />}
      {mode === 'search' && <SearchScene circumUm={props.circumUm} scaleUm={props.scaleUm} scaleText={props.scaleText} energyTeV={props.energyTeV} />}
    </Scene3D>
  );
}
