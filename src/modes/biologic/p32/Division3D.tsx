/**
 * Cell division, 3D renderer (Phase 32, Stage 8). Draws the geometry from ./divisionGeometry.ts; holds no state.
 * Chromatids are capsules (colours from the mitosis sim's legend: from mother / from father); a damaged chromosome
 * carries a red band. Everything is schematic and not to scale.
 */
import type { ReactNode } from 'react';
import * as THREE from 'three';
import { Scene3D } from '@/rendering/Scene3D';
import { TextSprite } from '@/rendering/labels';
import type { CellGeom } from './divisionGeometry';
import { ORIGIN_COLOR as ORIGIN_COLOUR } from '@/modes/sim/biology/glyphs';

export interface Division3DProps { description: string; announce: string; fallback: ReactNode; geom: CellGeom; selected: number | null; damagedChrom: number | null; labels: boolean; onPick: (i: number) => void }

export default function Division3D({ description, announce, fallback, geom, selected, damagedChrom, labels, onPick }: Division3DProps) {
  return (
    <Scene3D description={description} announce={announce} label="Dividing cell" fallback={fallback} cameraPosition={[0, 1.2, 7.5]} fov={45} minDistance={3} maxDistance={18}>
      <ambientLight intensity={0.65} />
      <directionalLight position={[3, 5, 6]} intensity={1.2} />
      {geom.cells.map((c, i) => (
        <mesh key={`c${i}`} position={[c.x, 0, 0]} scale={[c.rx, c.ry, 1.6]}>
          <sphereGeometry args={[1, 40, 24]} />
          <meshStandardMaterial color="#7df9ff" transparent opacity={0.08} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {geom.nuclei.map((n, i) => (
        <mesh key={`n${i}`} position={[n.x, 0, 0]}>
          <sphereGeometry args={[n.r, 32, 20]} />
          <meshStandardMaterial color="#c9b4ff" transparent opacity={0.12} depthWrite={false} />
        </mesh>
      ))}
      {geom.poles.map((x) => <mesh key={`p${x}`} position={[x, 0, 0]}><sphereGeometry args={[0.09, 12, 8]} /><meshBasicMaterial color="#f5c76b" /></mesh>)}
      {geom.spindle && geom.poles.flatMap((px) => geom.chromatids.filter((c) => (c.side === 0 ? (px < 0 ? c.sister === 0 : c.sister === 1) : Math.sign(px) === c.side)).map((c) => {
        const a = new THREE.Vector3(px, 0, 0), b = new THREE.Vector3(c.x, c.y, c.z), mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return <mesh key={`s${px}-${c.chrom}-${c.sister}`} position={mid} quaternion={q}><cylinderGeometry args={[0.008, 0.008, len, 4]} /><meshBasicMaterial color="#f5c76b" transparent opacity={0.35} /></mesh>;
      }))}
      {geom.plate && <mesh rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3, 3.2]} /><meshBasicMaterial color="#5cf2a6" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} /></mesh>}
      {geom.chromatids.map((c) => {
        const sel = selected === c.chrom, dmg = damagedChrom === c.chrom;
        return (
          <group key={`${c.chrom}-${c.sister}`} position={[c.x, c.y, c.z]} onClick={(e) => { e.stopPropagation(); onPick(c.chrom); }}>
            <mesh><capsuleGeometry args={[c.radius, Math.max(0.01, c.length - 2 * c.radius), 6, 12]} />
              <meshStandardMaterial color={ORIGIN_COLOUR[c.origin]} emissive={sel ? '#5cf2a6' : '#000'} emissiveIntensity={sel ? 0.6 : 0} roughness={0.5} /></mesh>
            {dmg && <mesh position={[0, c.length * 0.2, 0]}><cylinderGeometry args={[c.radius * 1.35, c.radius * 1.35, Math.max(0.05, c.length * 0.12), 12]} /><meshBasicMaterial color="#ff3344" /></mesh>}
            {c.joined && c.sister === 0 && c.radius > 0.05 && <mesh position={[0.07, 0, 0]}><sphereGeometry args={[c.radius * 0.9, 12, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>}
          </group>
        );
      })}
      {labels && geom.plate && <TextSprite text="metaphase plate" position={[0.2, 1.8, 0]} height={0.2} color="#5cf2a6" />}
      {labels && geom.poles.length > 0 && <TextSprite text="spindle pole" position={[geom.poles[0], 0.35, 0]} height={0.18} color="#f5c76b" />}
      {labels && geom.nuclei.length > 0 && <TextSprite text={geom.nuclei.length > 1 ? 'two nuclei' : 'nucleus'} position={[geom.nuclei[0].x, geom.nuclei[0].r + 0.25, 0]} height={0.18} color="#c9b4ff" />}
    </Scene3D>
  );
}
