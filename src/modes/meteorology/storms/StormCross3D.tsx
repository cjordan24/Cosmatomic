/**
 * Storm cross-section, 3D renderer (Phase 32, Stage 8). Draws what StormCrossLab decides; holds no state of its own.
 * Procedural geometry only (spheres, cylinders, a height-field plane, lines). Units: 1 scene unit = 1 km.
 *  - view "cross": the storm in a 60 km × 30 km box; flow lines lie in the section plane (depth 0).
 *  - view "region": an illustrative 200 km terrain tile, scaled 1:5, with the storm cell at its centre.
 * Clicking a flow line picks it (the keyboard picker in the lab does the same).
 */
import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import { TROPOPAUSE_KM, terrainKm } from '@/core/meteorology/stormCross';
import { FLOW_COLOUR, type StormCrossDrawProps } from './StormCrossFlat';

interface Props extends StormCrossDrawProps { description: string; announce: string; fallback: ReactNode }

function Terrain({ size, scale, vertical }: { size: number; scale: number; vertical: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(size, size, 48, 48);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), y = pos.getY(k);
      pos.setZ(k, terrainKm(x / scale, y / scale) * vertical);
    }
    g.computeVertexNormals();
    return g;
  }, [size, scale, vertical]);
  return <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}><meshStandardMaterial color="#35502f" roughness={0.95} flatShading /></mesh>;
}

function Arrow({ from, to, colour }: { from: [number, number, number]; to: [number, number, number]; colour: string }) {
  const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <group>
      <Line points={[from, to]} color={colour} lineWidth={3} />
      <mesh position={to} quaternion={q}><coneGeometry args={[0.6, 1.4, 12]} /><meshBasicMaterial color={colour} /></mesh>
    </group>
  );
}

function Cross({ geom, flows, flow, parcelKm, parcelX, onPick }: StormCrossDrawProps) {
  const up = flows.find((f) => f.id === 'updraft')!;
  const puffs = up.points.filter(([, z], k) => z >= geom.baseKm && k % 2 === 0);
  const topX = up.points[up.points.length - 1][0];
  const cloudOpacity = 0.12 + 0.2 * geom.updraft;
  return (
    <group position={[-8, 0, 0]}>
      <Terrain size={64} scale={1} vertical={0.4} />
      {/* tropopause sheet */}
      <mesh position={[8, TROPOPAUSE_KM, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 30]} /><meshBasicMaterial color="#9aa6c8" transparent opacity={0.06} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <TextSprite text={`tropopause ${TROPOPAUSE_KM} km`} position={[-18, TROPOPAUSE_KM + 0.6, 0]} height={0.9} color="#9aa6c8" />
      <TextSprite text={`cloud base ${geom.baseKm.toFixed(1)} km`} position={[-16, geom.baseKm, 0]} height={0.8} color="#f5c76b" />
      {/* cloud tower: puffs along the model updraft path */}
      {puffs.map(([x, z], k) => {
        const r = 2 + 1.5 * Math.min(1, geom.stage) - (z / Math.max(1, geom.topKm)) * 0.8;
        return <mesh key={k} position={[x, z, 0]}><sphereGeometry args={[Math.max(0.8, r), 18, 12]} /><meshStandardMaterial color="#e8eef8" transparent opacity={cloudOpacity} depthWrite={false} /></mesh>;
      })}
      {geom.anvil > 0 ? (
        <mesh position={[topX + geom.anvilLengthKm / 2 - 1, geom.anvilKm - 0.5, 0]} scale={[geom.anvilLengthKm / 2 + 3, 0.8, 5 + 2 * geom.anvil]}>
          <sphereGeometry args={[1, 24, 12]} /><meshStandardMaterial color="#e8eef8" transparent opacity={0.22 * geom.anvil} depthWrite={false} />
        </mesh>) : null}
      {geom.downdraft > 0 ? (
        <mesh position={[geom.precipXKm, geom.baseKm / 2, 0]}>
          <cylinderGeometry args={[1.6, 1.8, geom.baseKm, 20, 1, true]} /><meshStandardMaterial color="#82b1ff" transparent opacity={0.3 * geom.downdraft} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>) : null}
      {flows.filter((f) => f.present).map((f) => {
        const pts = f.points.map(([x, z]) => [x, z, 0.05] as [number, number, number]);
        const sel = f.id === flow;
        return (
          <group key={f.id}>
            <Line points={pts} color={FLOW_COLOUR[f.id]} lineWidth={sel ? 5 : 2.5} dashed={f.basis === 'schematic'} dashSize={0.8} gapSize={0.5}
              onClick={(e) => { e.stopPropagation(); onPick(f.id); }} />
            {pts.length > 1 ? <Arrow from={pts[pts.length - 2]} to={pts[pts.length - 1]} colour={FLOW_COLOUR[f.id]} /> : null}
          </group>);
      })}
      {flow === 'updraft' ? <mesh position={[parcelX, parcelKm, 0.2]}><sphereGeometry args={[0.55, 16, 12]} /><meshStandardMaterial color="#ffffff" emissive="#ff7a90" emissiveIntensity={0.6} /></mesh> : null}
      <TextSprite text="idealised model · not to scale in depth" position={[8, -1.2, 10]} height={0.8} color="#9aa6c8" />
    </group>
  );
}

function Region({ geom }: StormCrossDrawProps) {
  const S = 0.2; // 1 km → 0.2 units: the tile is 200 km = 40 units
  return (
    <group>
      <Terrain size={40} scale={S} vertical={2} />
      <group position={[0, 0.5, 0]} scale={[S, S * 2, S]}>
        <mesh position={[0, (geom.baseKm + geom.topKm) / 2, 0]}><cylinderGeometry args={[3, 4, Math.max(0.5, geom.topKm - geom.baseKm), 20]} /><meshStandardMaterial color="#e8eef8" transparent opacity={0.8} /></mesh>
        {geom.anvil > 0 ? <mesh position={[geom.anvilLengthKm / 2, geom.anvilKm, 0]} scale={[geom.anvilLengthKm / 2 + 3, 0.8, 6]}><sphereGeometry args={[1, 20, 10]} /><meshStandardMaterial color="#e8eef8" transparent opacity={0.5} /></mesh> : null}
      </group>
      <Line points={[[-20, 0.6, 0], [20, 0.6, 0]]} color="#ffffff" lineWidth={1.5} dashed dashSize={0.6} gapSize={0.5} />
      <Arrow from={[-18, 1.5, 8]} to={[-8, 1.5, 8]} colour="#ffb15c" />
      <Arrow from={[-18, 6, -8]} to={[-4, 6, -8]} colour="#c7b6ff" />
      <TextSprite text="low-level wind" position={[-13, 2.8, 8]} height={1} color="#ffb15c" />
      <TextSprite text="upper wind (+ shear)" position={[-11, 7.3, -8]} height={1} color="#c7b6ff" />
      <TextSprite text="storm cell" position={[0, 7.5, 0]} height={1.2} color="#e8eef8" />
      <TextSprite text="illustrative tile, 200 km, not a real place" position={[0, -1.5, 21]} height={1} color="#9aa6c8" />
    </group>
  );
}

export default function StormCross3D(props: Props) {
  const { description, announce, fallback, view } = props;
  return (
    <Scene3D description={description} announce={announce} label={view === 'region' ? 'region tile with the storm cell' : 'storm cross-section'} fallback={fallback}
      cameraPosition={view === 'region' ? [0, 26, 34] : [0, 12, 44]} fov={45} minDistance={12} maxDistance={90}>
      <ambientLight intensity={0.65} />
      <directionalLight position={[20, 40, 25]} intensity={1.1} />
      {view === 'region' ? <Region {...props} /> : <Cross {...props} />}
    </Scene3D>
  );
}
