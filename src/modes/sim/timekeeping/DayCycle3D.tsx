/**
 * day-cycle, 3D renderer (Phase 32, Stage 7). One ring per day (radius grows with the day), hour of day as angle,
 * sleep pressure S as height; the band between the lower and upper thresholds is a translucent ribbon. Draws what
 * DayCycleView decides; procedural geometry only.
 */
import { useMemo, type ReactNode } from 'react';
import { DoubleSide, BufferGeometry, Float32BufferAttribute } from 'three';
import { Line } from '@react-three/drei';
import { Children } from 'react';
import { TextSprite } from '@/rendering/labels';
import { Scene3D } from '@/rendering/Scene3D';
import { STAGE_COLOUR, hourAngle, type DayDrawProps, type DayPoint } from './dayCycleModel';

const HS = 3; // height per unit of S
const ringR = (t: number) => 2 + (t / 24) * 1.2; // radius grows smoothly so the days form a flat spiral
const at = (t: number, y: number): [number, number, number] => { const a = hourAngle(t); return [Math.sin(a) * ringR(t), y, -Math.cos(a) * ringR(t)]; };

function bandGeometry(run: DayPoint[]): BufferGeometry {
  const pos: number[] = [], idx: number[] = [];
  run.forEach((p, i) => {
    pos.push(...at(p.t, p.L * HS), ...at(p.t, p.H * HS));
    if (i) { const a = 2 * (i - 1); idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const Label = ({ children, position }: { children: ReactNode; position: [number, number, number] }) => (
  <TextSprite text={Children.toArray(children).map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : '')).join('')} position={position} height={0.26}/>
);

export default function DayCycle3D({ description, fallback, run, reading, placement, stage, now }: DayDrawProps & { description: string; fallback: ReactNode }) {
  const band = useMemo(() => bandGeometry(run), [run]);
  // S line split into sleep / wake runs so each can carry its colour
  const runs = useMemo(() => {
    const out: { asleep: boolean; pts: [number, number, number][] }[] = [];
    for (const p of run) {
      const last = out[out.length - 1];
      const pt = at(p.t, p.S * HS);
      if (!last || last.asleep !== p.asleep) { if (last) last.pts.push(pt); out.push({ asleep: p.asleep, pts: [pt] }); } else last.pts.push(pt);
    }
    return out.filter((r) => r.pts.length > 1);
  }, [run]);
  const floor = useMemo(() => run.filter((_, i) => i % 3 === 0).map((p) => at(p.t, 0)), [run]);
  const cur = run[Math.min(run.length - 1, Math.round(now / (run[1].t - run[0].t)))];
  const cross = reading.crossingT === null ? null : run[Math.min(run.length - 1, Math.round(reading.crossingT / (run[1].t - run[0].t)))];
  return (
    <Scene3D description={description} fallback={fallback} cameraPosition={[0, 7, 8]} fov={45} minDistance={4} maxDistance={30} label="day cycle rings" announce="">
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 8, 5]} intensity={0.9} />
      <Line points={floor} color="#3a4566" lineWidth={1} />
      <mesh geometry={band}><meshStandardMaterial color="#f39a4a" transparent opacity={0.22} side={DoubleSide} depthWrite={false} /></mesh>
      {runs.map((r, i) => <Line key={i} points={r.pts} color={r.asleep ? '#7a9cf2' : '#f2e6c8'} lineWidth={2.6} />)}
      {placement.occurrences.map((o) => {
        const pts: [number, number, number][] = [];
        for (let t = o.startHour; t <= o.endHour + 1e-9; t += 0.05) pts.push(at(t, 0.05));
        if (pts.length < 2) pts.push(at(o.endHour, 0.05));
        return <Line key={o.startHour} points={pts} color={STAGE_COLOUR[stage]} lineWidth={7} />;
      })}
      {cross && <mesh position={at(cross.t, cross.S * HS)}><sphereGeometry args={[0.13, 16, 12]} /><meshStandardMaterial color="#ffd34d" emissive="#ffd34d" emissiveIntensity={0.6} /></mesh>}
      <mesh position={at(cur.t, cur.S * HS)}><sphereGeometry args={[0.09, 14, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <Line points={[at(cur.t, 0), at(cur.t, cur.S * HS)]} color="#ffffff" lineWidth={1} dashed dashSize={0.1} gapSize={0.08} />
      {[0, 6, 12, 18].map((h) => <Label key={h} position={at(h + 72, -0.3).map((v, i) => (i === 1 ? v : v * 1.12)) as [number, number, number]}>{String(h).padStart(2, '0')}:00</Label>)}
      {cross && <Label position={at(cross.t, cross.S * HS + 0.5)}>meets upper threshold</Label>}
      <Label position={[0, -0.8, 0]}>day 1 inside → day 3 outside</Label>
    </Scene3D>
  );
}
