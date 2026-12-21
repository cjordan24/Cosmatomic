/**
 * sleep-night, 3D renderer (Phase 32, Stage 7). Draws what SleepNightView decides; holds no state of its own.
 * The night is a stepped ribbon (time along x, deeper stages lower); dream-report flags stand beside it; lit spans
 * mark the parts of the night a concept page links to an experience. The theories entry swaps the ribbon for ONE
 * schematic brain-like shape whose overlay changes with the theory. Procedural geometry only.
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { STAGE_DEPTH } from './sleepModel';
import { HUB, NODES, STAGE_COLOUR, type SleepScene } from './sleepScene';

type V3 = [number, number, number];
const L = 12;

export default function SleepNight3D({ s, description, announce, fallback }: { s: SleepScene; description: string; announce: string; fallback: ReactNode }) {
  return (
    <Scene3D description={description} announce={announce} label="Sleep stages and dream reports" fallback={fallback}
      cameraPosition={s.mode === 'theories' ? [1.5, 2.5, 6] : [0, 4, 10]} fov={45} minDistance={3} maxDistance={30}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 6]} intensity={1.1} />
      {s.mode === 'theories' ? <Brain theory={s.theory} /> : <Night s={s} />}
    </Scene3D>
  );
}

function Night({ s }: { s: SleepScene }) {
  const X = (m: number) => -L / 2 + (m / Math.max(1, s.total)) * L;
  const Y = (d: number) => 1 - d * 0.55;
  const cur = s.night.find((g) => s.t >= g.start && s.t < g.end) ?? s.night[s.night.length - 1];
  return (
    <group>
      {s.night.map((g, i) => {
        const w = X(g.end) - X(g.start), d = STAGE_DEPTH[g.stage];
        const on = g === cur;
        return (
          <group key={i}>
            <mesh position={[X(g.start) + w / 2, Y(d), 0]}>
              <boxGeometry args={[Math.max(0.02, w), 0.14, 1.2]} />
              <meshStandardMaterial color={STAGE_COLOUR[g.stage]} emissive={STAGE_COLOUR[g.stage]} emissiveIntensity={on ? 0.7 : 0.08} />
            </mesh>
            {i > 0 && <mesh position={[X(g.start), (Y(d) + Y(STAGE_DEPTH[s.night[i - 1].stage])) / 2, 0]}><boxGeometry args={[0.03, Math.abs(Y(d) - Y(STAGE_DEPTH[s.night[i - 1].stage])) + 0.14, 1.2]} /><meshStandardMaterial color="#56607e" /></mesh>}
          </group>
        );
      })}
      {s.spans.map(([a, b], i) => (
        <mesh key={`s${i}`} position={[(X(a) + X(b)) / 2, -0.2, 0]}><boxGeometry args={[Math.max(0.08, X(b) - X(a)), 3, 1.5]} /><meshBasicMaterial color="#ffd34d" transparent opacity={0.18} depthWrite={false} /></mesh>
      ))}
      {s.mode === 'compare' && s.spans.length === 0 && (
        <mesh position={[0, 2.2, 0]}><torusGeometry args={[0.35, 0.06, 10, 32]} /><meshBasicMaterial color="#8fa3c8" /></mesh>
      )}
      {s.markers.map((m) => {
        const sel = m.id === s.selected;
        return (
          <group key={m.id} position={[X(m.minute), 0, 1.4]}>
            <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.02, 0.02, 1.6, 6]} /><meshBasicMaterial color="#c9d3f0" /></mesh>
            <mesh position={[0.15, 1.0, 0]}><boxGeometry args={[0.3, 0.2, 0.03]} /><meshStandardMaterial color={sel ? '#ffd34d' : '#b48cf2'} emissive={sel ? '#ffd34d' : '#000'} emissiveIntensity={0.5} /></mesh>
          </group>
        );
      })}
      <mesh position={[X(s.t), -0.2, 0]}><boxGeometry args={[0.03, 3.2, 1.6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5} /></mesh>
      <mesh position={[X(s.t), Y(STAGE_DEPTH[cur.stage]) + 0.2, 0]}><sphereGeometry args={[0.13, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </group>
  );
}

function Brain({ theory }: { theory: SleepScene['theory'] }) {
  const lit = (region: string) => {
    if (theory === 'rpt') return region === 'back';
    if (theory === 'hot') return region === 'front';
    if (theory === 'iit' || theory === 'gwt') return true;
    return theory === 'pp';
  };
  const back = NODES.filter((n) => n.region === 'back');
  const front = NODES.filter((n) => n.region === 'front');
  return (
    <group>
      <mesh scale={[2.3, 1.35, 1.5]}><sphereGeometry args={[1, 40, 28]} /><meshStandardMaterial color="#9fb3d8" transparent opacity={0.12} depthWrite={false} /></mesh>
      {NODES.map((n) => (
        <mesh key={n.id} position={n.p}><sphereGeometry args={[0.17, 18, 12]} /><meshStandardMaterial color={lit(n.region) ? '#ffd34d' : '#56607e'} emissive={lit(n.region) ? '#ffd34d' : '#000'} emissiveIntensity={0.45} /></mesh>
      ))}
      {theory === 'gwt' && (
        <>
          <mesh position={HUB}><sphereGeometry args={[0.3, 24, 16]} /><meshStandardMaterial color="#f39a4a" emissive="#f39a4a" emissiveIntensity={0.7} /></mesh>
          {NODES.map((n) => <Line key={n.id} points={[HUB, n.p]} color="#f39a4a" lineWidth={2.5} />)}
        </>
      )}
      {theory === 'rpt' && back.flatMap((a, i) => back.slice(i + 1).map((b) => {
        const mid: V3 = [(a.p[0] + b.p[0]) / 2 - 0.25, (a.p[1] + b.p[1]) / 2, (a.p[2] + b.p[2]) / 2];
        return <Line key={a.id + b.id} points={[a.p, mid, b.p, [mid[0] + 0.5, mid[1], mid[2]], a.p]} color="#5fd09a" lineWidth={2} />;
      }))}
      {theory === 'hot' && (
        <>
          {back.map((b) => <Line key={b.id} points={[b.p, front[0].p]} color="#b48cf2" lineWidth={1.5} dashed dashSize={0.12} gapSize={0.08} />)}
          <mesh position={front[0].p} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.05, 10, 32]} /><meshStandardMaterial color="#b48cf2" emissive="#b48cf2" emissiveIntensity={0.7} /></mesh>
        </>
      )}
      {theory === 'iit' && NODES.flatMap((a, i) => NODES.slice(i + 1).map((b) => <Line key={a.id + b.id} points={[a.p, b.p]} color="#5aa7f2" lineWidth={1.2} />))}
      {theory === 'pp' && [0, 1, 2].map((k) => (
        <group key={k}>
          <mesh position={[-1.2 + k * 1.2, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.6, 1.4]} /><meshBasicMaterial color="#5aa7f2" transparent opacity={0.18} side={2} depthWrite={false} /></mesh>
          {k < 2 && <Line points={[[-1.2 + (k + 1) * 1.2, 0.35, 0], [-1.2 + k * 1.2, 0.35, 0]]} color="#f39a4a" lineWidth={2.5} />}
          {k < 2 && <Line points={[[-1.2 + k * 1.2, -0.35, 0], [-1.2 + (k + 1) * 1.2, -0.35, 0]]} color="#5fd09a" lineWidth={2.5} />}
        </group>
      ))}
    </group>
  );
}
