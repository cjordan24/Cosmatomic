/**
 * clock-chain, 3D renderer (Phase 32, Stage 7). Draws what ClockChainView decides; holds no state of its own.
 * Procedural geometry only; labels are small DOM overlays (drei Html), no fonts or textures are loaded.
 */
import type { ReactNode } from 'react';
import { Line } from '@react-three/drei';
import { Children } from 'react';
import { TextSprite } from '@/rendering/labels';
import { Scene3D } from '@/rendering/Scene3D';
import { CONSTANTS } from '@/core/constants/constants';
import { GPS_A, WEEKDAYS, jdnToGregorian, jdnToJulian, type LeapSign, type ScaleReadings } from './clockChainModel';

export type Part = 'second' | 'utc' | 'gps' | 'calendar' | 'tick';
export interface ChainState {
  part: Part;
  second: { zoom: number; cycles: number; seconds: number; inSecond: number; digits: number[]; phase: number };
  utc: { r: ScaleReadings; sign: LeapSign; showGps: boolean };
  gps: { gravityOn: boolean; motionOn: boolean; gravity: number; motion: number; total: number; days: number };
  calendar: { jd: number; dow: number };
  tick: { timebase: 'pendulum' | 'quartz'; step: number; angle: number; ticks: number; L: number; stages: number; pulses: number };
}

const Label = ({ children, warn, position }: { children: ReactNode; warn?: boolean; position: [number, number, number] }) => (
  <TextSprite text={Children.toArray(children).map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : '')).join('')} position={position} height={0.26} color={warn ? '#ffb36b' : '#e6ecff'}/>
);
const HL = '#ffd34d';

function Dial({ position, seconds, radius = 1, highlight }: { position: [number, number, number]; seconds: number; radius?: number; highlight?: boolean }) {
  const a = ((seconds % 60) / 60) * 2 * Math.PI;
  return (
    <group position={position}>
      <mesh><cylinderGeometry args={[radius, radius, 0.12, 48]} /><meshStandardMaterial color="#1b2030" /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}><torusGeometry args={[radius, 0.04, 8, 48]} /><meshStandardMaterial color={highlight ? HL : '#c8d0e6'} emissive={highlight ? HL : '#000'} emissiveIntensity={0.4} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.sin((i / 12) * 2 * Math.PI) * radius * 0.85, 0.08, -Math.cos((i / 12) * 2 * Math.PI) * radius * 0.85]}><boxGeometry args={[0.05, 0.02, 0.05]} /><meshBasicMaterial color="#9aa4c8" /></mesh>)}
      <group rotation={[0, -a, 0]}><mesh position={[0, 0.1, -radius * 0.42]}><boxGeometry args={[0.05, 0.03, radius * 0.84]} /><meshStandardMaterial color={HL} emissive={HL} emissiveIntensity={0.4} /></mesh></group>
    </group>
  );
}

function Arrow({ from, dir, length, colour }: { from: [number, number, number]; dir: [number, number, number]; length: number; colour: string }) {
  const L = Math.abs(length);
  if (L < 1e-3) return null;
  const s = Math.sign(length) || 1, n = Math.hypot(...dir);
  const d: [number, number, number] = [(dir[0] / n) * s, (dir[1] / n) * s, (dir[2] / n) * s];
  const tip: [number, number, number] = [from[0] + d[0] * L, from[1] + d[1] * L, from[2] + d[2] * L];
  // cone points along +y by default; rotate it to d
  const yaw = Math.atan2(d[0], d[2]), pitch = Math.acos(Math.max(-1, Math.min(1, d[1])));
  return (
    <group>
      <Line points={[from, tip]} color={colour} lineWidth={4} />
      <group position={tip} rotation={[0, yaw, 0]}><mesh rotation={[pitch, 0, 0]}><coneGeometry args={[0.12, 0.3, 14]} /><meshStandardMaterial color={colour} emissive={colour} emissiveIntensity={0.3} /></mesh></group>
    </group>
  );
}

/* ---------------------------------------------------------------------------------------------- second */
function SecondScene({ st }: { st: ChainState['second'] }) {
  const spin = st.cycles % 2 === 0 ? 0 : Math.PI;
  const wave = Array.from({ length: 60 }, (_, i) => [-1.3 + i * 0.044, Math.sin(i / 4 + st.phase * 2 * Math.PI) * 0.5, 0] as [number, number, number]);
  return (
    <group position={[-st.zoom * 4.5, 0, 0]}>
      {/* atom */}
      <group position={[0, 0, 0]} scale={st.zoom === 0 ? 1.3 : 0.8}>
        <mesh><sphereGeometry args={[0.35, 24, 16]} /><meshStandardMaterial color="#f2785a" /></mesh>
        <mesh rotation={[Math.PI / 2.4, 0, 0]}><torusGeometry args={[1.1, 0.02, 8, 64]} /><meshBasicMaterial color="#5aa7f2" /></mesh>
        <group position={[1.1, 0, 0]} rotation={[0, 0, spin]}>
          <mesh><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#5aa7f2" /></mesh>
          <mesh position={[0, 0.25, 0]}><coneGeometry args={[0.08, 0.25, 12]} /><meshStandardMaterial color={HL} emissive={HL} emissiveIntensity={0.4} /></mesh>
        </group>
        <Label position={[0, -1.6, 0]}>caesium-133 atom (spin flip)</Label>
      </group>
      {/* cavity */}
      <group position={[4.5, 0, 0]} scale={st.zoom === 1 ? 1.3 : 0.8}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.9, 0.9, 3, 32, 1, true]} /><meshStandardMaterial color="#5a6788" transparent opacity={0.3} side={2} /></mesh>
        <Line points={wave} color="#5aa7f2" lineWidth={2.5} />
        <Label position={[0, -1.6, 0]}>microwave cavity: 9 192 631 770 Hz</Label>
      </group>
      {/* counter wheels */}
      <group position={[9, 0, 0]} scale={st.zoom === 2 ? 1.3 : 0.8}>
        {st.digits.map((dg, i) => (
          <group key={i} position={[-1.6 + i * 0.36, 0, 0]} rotation={[(dg / 10) * 2 * Math.PI, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.4, 0.4, 0.3, 10]} /><meshStandardMaterial color={i % 3 === 0 ? '#3a4566' : '#283048'} flatShading /></mesh>
            <mesh position={[0, 0.41, 0]}><boxGeometry args={[0.3, 0.04, 0.1]} /><meshStandardMaterial color={HL} /></mesh>
          </group>
        ))}
        <Label position={[0, -1.2, 0]}>counter: {st.digits.join('')}</Label>
      </group>
      {/* display */}
      <group position={[13.5, 0, 0]} scale={st.zoom === 3 ? 1.3 : 0.8}>
        <group rotation={[Math.PI / 2, 0, 0]}><Dial position={[0, 0, 0]} seconds={st.seconds} radius={1.1} highlight={st.zoom === 3} /></group>
        <Label position={[0, -1.6, 0]}>display: {st.seconds} s</Label>
      </group>
      {[0, 1, 2].map((i) => <Line key={i} points={[[2 + i * 4.5, 0, 0], [2.6 + i * 4.5, 0, 0]]} color="#9aa4c8" lineWidth={2} />)}
    </group>
  );
}

/* ---------------------------------------------------------------------------------------------- utc */
function UtcScene({ u }: { u: ChainState['utc'] }) {
  const rails: { name: string; z: number; val: string; colour: string }[] = [
    { name: 'TAI', z: -1.5, val: u.r.tai, colour: '#5aa7f2' },
    { name: 'UTC', z: 0, val: u.r.utc, colour: '#5fd09a' },
    ...(u.showGps ? [{ name: 'GPS-style (illustrative)', z: 1.5, val: u.r.gps, colour: '#b48cf2' }] : []),
  ];
  return (
    <group>
      {rails.map((r) => (
        <group key={r.name} position={[0, 0, r.z]}>
          <mesh><boxGeometry args={[10.4, 0.12, 0.2]} /><meshStandardMaterial color={r.colour} /></mesh>
          {Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[i - 5, 0.15, 0]}><boxGeometry args={[0.04, 0.2, 0.3]} /><meshBasicMaterial color="#e6ecff" /></mesh>)}
          <Label position={[-5.8, 0.3, 0]}>{r.name}</Label>
          <Label position={[u.r.s, 0.75, 0]}>{r.val}</Label>
        </group>
      ))}
      {u.sign === 'positive'
        ? <mesh position={[-0.5, 0.2, 0]}><boxGeometry args={[1, 0.3, 0.5]} /><meshStandardMaterial color="#f2b45a" emissive="#f2b45a" emissiveIntensity={u.r.inLeap ? 0.8 : 0.2} transparent opacity={0.8} /></mesh>
        : <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.22, 16, 12]} /><meshStandardMaterial color="#f2785a" /></mesh>}
      <Label position={[-0.5, -0.5, 0.6]} warn={u.sign === 'negative'}>{u.sign === 'positive' ? '23:59:60 inserted' : '23:59:59 skipped: hypothetical'}</Label>
      <mesh position={[u.r.s, 0.3, 0]}><boxGeometry args={[0.03, 1.2, 4.2]} /><meshBasicMaterial color={HL} transparent opacity={0.6} /></mesh>
    </group>
  );
}

/* ---------------------------------------------------------------------------------------------- gps */
function GpsScene({ g }: { g: ChainState['gps'] }) {
  const R = 1.2, ORBIT = R * (26_559.71 / 6_378.1);
  // orbits per day in the model: 86 400 s ÷ (2π a / √(GM/a))
  const orbitS = 2 * Math.PI * GPS_A / Math.sqrt(CONSTANTS.GMearth.value / GPS_A);
  const a = g.days * 2 * Math.PI * (86_400 / orbitS);
  const sat: [number, number, number] = [Math.cos(a) * ORBIT, 0, -Math.sin(a) * ORBIT];
  const out: [number, number, number] = [Math.cos(a), 0, -Math.sin(a)], tang: [number, number, number] = [-Math.sin(a), 0, -Math.cos(a)];
  const k = 0.05; // arrow length per µs/day
  const offsetSec = (g.total * g.days) / 1e6;
  return (
    <group>
      <mesh><sphereGeometry args={[R, 40, 28]} /><meshStandardMaterial color="#2f6db5" roughness={0.8} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[ORBIT, 0.015, 6, 128]} /><meshBasicMaterial color="#3a4566" /></mesh>
      <group position={sat}>
        <mesh><boxGeometry args={[0.3, 0.3, 0.3]} /><meshStandardMaterial color="#c8d0e6" /></mesh>
        <mesh><boxGeometry args={[1.1, 0.02, 0.25]} /><meshStandardMaterial color="#3a5a9a" /></mesh>
        <group position={[0, 0.9, 0]}><group rotation={[Math.PI / 2, 0, 0]}><Dial position={[0, 0, 0]} seconds={30 + Math.min(29, offsetSec * 1e5)} radius={0.45} highlight /></group></group>
        <Label position={[0, 1.6, 0]}>satellite clock</Label>
      </group>
      {g.gravityOn && <Arrow from={sat} dir={out} length={g.gravity * k} colour="#f39a4a" />}
      {g.motionOn && <Arrow from={sat} dir={tang} length={g.motion * k} colour="#9aa4c8" />}
      <group position={[0, R + 0.1, 0]}>
        <group position={[0, 0.6, 0]}><group rotation={[Math.PI / 2, 0, 0]}><Dial position={[0, 0, 0]} seconds={30} radius={0.45} /></group></group>
        <Label position={[0, 1.3, 0]}>ground clock</Label>
      </group>
      <Label position={[0, -R - 0.8, 0]}>combined {g.total >= 0 ? '+' : ''}{g.total.toFixed(2)} µs/day (hand offset exaggerated)</Label>
    </group>
  );
}

/* ---------------------------------------------------------------------------------------------- calendar */
function CalendarScene({ c }: { c: ChainState['calendar'] }) {
  const R = 3, WEEKS = 8;
  const start = c.jd - c.dow - WEEKS * 7;
  const days = Array.from({ length: (2 * WEEKS + 1) * 7 }, (_, i) => start + i);
  const pos = (j: number): [number, number, number] => {
    const i = j - start, w = Math.floor(i / 7), d = i % 7, ang = (d / 7) * 2 * Math.PI + (i % 7) * 0;
    const y = (w - WEEKS) * 0.32 + (d / 7) * 0.32;
    return [Math.sin(ang) * R, y, -Math.cos(ang) * R];
  };
  return (
    <group>
      {days.map((j) => {
        const g = jdnToGregorian(j), ju = jdnToJulian(j), p = pos(j), ev = j === c.jd;
        const colour = ev ? HL : g.d === 1 ? '#ffffff' : ju.d === 1 ? '#f2b45a' : g.m % 2 ? '#3a5a9a' : '#2f7a6a';
        return <mesh key={j} position={p} rotation={[0, -((j - start) % 7) / 7 * 2 * Math.PI, 0]}><boxGeometry args={[0.55, ev ? 0.5 : 0.22, 0.3]} /><meshStandardMaterial color={colour} emissive={ev ? HL : '#000'} emissiveIntensity={0.5} /></mesh>;
      })}
      {(() => { const p = pos(c.jd); return <><Line points={[[p[0], p[1], p[2]], [p[0] * 1.35, p[1] + 1, p[2] * 1.35]]} color={HL} lineWidth={2} /><Label position={[p[0] * 1.4, p[1] + 1.2, p[2] * 1.4]}>JDN {c.jd}</Label></>; })()}
      {WEEKDAYS.map((w, d) => <Label key={w} position={[Math.sin((d / 7) * 2 * Math.PI) * (R + 0.9), -WEEKS * 0.32 - 0.6, -Math.cos((d / 7) * 2 * Math.PI) * (R + 0.9)]}>{w.slice(0, 3)}</Label>)}
      <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.04, 0.04, (2 * WEEKS + 1) * 0.32, 8]} /><meshBasicMaterial color="#3a4566" /></mesh>
    </group>
  );
}

/* ---------------------------------------------------------------------------------------------- tick */
function TickScene({ t }: { t: ChainState['tick'] }) {
  const pend = t.timebase === 'pendulum';
  const on = (i: number) => t.step === i;
  const rod = 0.8 + t.L * 1.6;
  const teeth = 30;
  return (
    <group>
      <group position={[-3, 1.8, 0]} visible={pend}>
        <mesh><boxGeometry args={[0.8, 0.1, 0.3]} /><meshStandardMaterial color="#9aa4c8" /></mesh>
        <group rotation={[0, 0, t.angle]}>
          <mesh position={[0, -rod / 2, 0]}><cylinderGeometry args={[0.02, 0.02, rod, 8]} /><meshStandardMaterial color="#c8d0e6" /></mesh>
          <mesh position={[0, -rod, 0]}><sphereGeometry args={[0.25, 24, 16]} /><meshStandardMaterial color={on(0) ? HL : '#f39a4a'} emissive={on(0) ? HL : '#000'} emissiveIntensity={0.4} /></mesh>
          <mesh position={[0, -0.35, 0.1]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.25, 0.25, 3]} /><meshStandardMaterial color={on(1) ? HL : '#5a6788'} emissive={on(1) ? HL : '#000'} emissiveIntensity={0.4} /></mesh>
        </group>
        <group position={[0, -0.8, 0.1]} rotation={[0, 0, -(t.ticks / teeth) * 2 * Math.PI]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.35, 0.35, 0.06, 30]} /><meshStandardMaterial color={on(2) ? HL : '#5a6788'} emissive={on(2) ? HL : '#000'} emissiveIntensity={0.4} /></mesh>
          {Array.from({ length: teeth }, (_, i) => <mesh key={i} position={[Math.cos((i / teeth) * 2 * Math.PI) * 0.4, Math.sin((i / teeth) * 2 * Math.PI) * 0.4, 0]} rotation={[0, 0, (i / teeth) * 2 * Math.PI]}><boxGeometry args={[0.1, 0.04, 0.06]} /><meshStandardMaterial color="#9aa4c8" /></mesh>)}
        </group>
        <Label position={[0, 0.5, 0]}>pendulum and escapement · {t.ticks} ticks</Label>
      </group>
      <group position={[-1, 0, 0]} visible={!pend}>
        <mesh position={[-2, 0.6, 0]}><boxGeometry args={[0.6, 0.3, 0.2]} /><meshStandardMaterial color={on(0) ? HL : '#9ad0f2'} emissive={on(0) ? HL : '#000'} emissiveIntensity={0.4} transparent opacity={0.85} /></mesh>
        <Label position={[-2, 1.1, 0]}>quartz crystal (32 768 Hz, illustrative)</Label>
        {Array.from({ length: 15 }, (_, i) => (
          <mesh key={i} position={[-2 + (i % 5) * 0.45, -0.2 - Math.floor(i / 5) * 0.45, 0]}>
            <boxGeometry args={[0.32, 0.32, 0.32]} />
            <meshStandardMaterial color={i < t.stages ? '#5fd09a' : '#283048'} emissive={on(1) && i < t.stages ? HL : '#000'} emissiveIntensity={0.3} />
          </mesh>
        ))}
        <Label position={[-1.1, -1.6, 0]}>divider: {t.stages} of 15 halvings</Label>
        <mesh position={[0.9, -0.6, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.4, 20]} /><meshStandardMaterial color={on(3) || on(2) ? HL : '#5a6788'} emissive={on(3) || on(2) ? HL : '#000'} emissiveIntensity={0.4} /></mesh>
      </group>
      <Line points={pend ? [[-3, 1, 0.1], [0.6, 1, 0.1], [1.6, 1, 0]] : [[0.9, -0.6, 0], [1.6, 1, 0]]} color={on(3) ? HL : '#9aa4c8'} lineWidth={2} dashed dashSize={0.15} gapSize={0.1} />
      {pend && <Label position={[-0.6, 1.3, 0]}>gear train</Label>}
      <group position={[2.6, 1, 0]} rotation={[Math.PI / 2, 0, 0]}><Dial position={[0, 0, 0]} seconds={pend ? t.ticks : t.pulses} radius={1} highlight={on(4)} /></group>
      <Label position={[2.6, -0.3, 0]}>seconds hand</Label>
    </group>
  );
}

export default function ClockChain3D({ description, fallback, state }: { description: string; fallback: ReactNode; state: ChainState }) {
  const cam: Record<Part, [number, number, number]> = { second: [0, 2.5, 7], utc: [0, 5, 7], gps: [0, 7, 7], calendar: [0, 5, 8], tick: [0, 1, 8] };
  return (
    <Scene3D key={state.part} description={description} fallback={fallback} cameraPosition={cam[state.part]} fov={45} minDistance={3} maxDistance={30} label="clock chain" announce="">
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 5]} intensity={1.1} />
      {state.part === 'second' && <SecondScene st={state.second} />}
      {state.part === 'utc' && <UtcScene u={state.utc} />}
      {state.part === 'gps' && <GpsScene g={state.gps} />}
      {state.part === 'calendar' && <CalendarScene c={state.calendar} />}
      {state.part === 'tick' && <TickScene t={state.tick} />}
    </Scene3D>
  );
}
