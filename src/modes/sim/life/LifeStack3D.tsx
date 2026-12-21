/**
 * Life history as a 3D stack (Phase 32, dimensions/geometry experiment): generation g is the layer at height g.
 * The cut plane picks out one layer, which is exactly that past board. One instanced mesh draws every live cell.
 */
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Scene3D } from '@/rendering/Scene3D';
import { liveCells, liveCount, type LifeGrid } from '@/core/simulation/life';

const MAX_LAYERS = 60;
const LAYER = 0.5;

function Cells({ history, cut }: { history: LifeGrid[]; cut: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  const first = Math.max(0, history.length - MAX_LAYERS);
  const shown = history.slice(first);
  const total = shown.reduce((n, g) => n + liveCount(g), 0);
  const w = history[0].w, h = history[0].h;
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D(), cutC = new THREE.Color('#f5c76b'), base = new THREE.Color('#6fd3ff');
    let i = 0;
    shown.forEach((g, k) => {
      const gen = first + k, isCut = gen === cut;
      const col = isCut ? cutC : base.clone().multiplyScalar(0.35 + 0.65 * (k + 1) / shown.length);
      for (const [x, y] of liveCells(g)) {
        o.position.set(x - w / 2 + 0.5, (gen - first) * LAYER, y - h / 2 + 0.5);
        o.scale.setScalar(isCut ? 0.95 : 0.7); o.updateMatrix();
        m.setMatrixAt(i, o.matrix); m.setColorAt(i, col); i++;
      }
    });
    m.count = i; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    invalidate();
  }, [shown, cut, first, w, h, invalidate]);
  const cutY = (cut - first) * LAYER;
  return (
    <group position={[0, -((shown.length - 1) * LAYER) / 2, 0]}>
      <instancedMesh ref={ref} args={[undefined, undefined, Math.max(1, total)]} key={Math.max(1, total)}>
        <boxGeometry args={[1, LAYER * 0.9, 1]} />
        <meshStandardMaterial />
      </instancedMesh>
      {cut >= first && (
        <mesh position={[0, cutY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w + 2, h + 2]} />
          <meshBasicMaterial color="#f5c76b" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      <lineSegments position={[0, ((shown.length - 1) * LAYER) / 2, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(w, Math.max(LAYER, shown.length * LAYER), h)]} />
        <lineBasicMaterial color="#555a70" />
      </lineSegments>
    </group>
  );
}

export default function LifeStack3D({ history, cut, fallback }: { history: LifeGrid[]; cut: number; fallback: ReactNode }) {
  const g = history[0];
  const desc = useMemo(() => `Stack of ${history.length} generation${history.length === 1 ? '' : 's'} of a ${g.w} by ${g.h} board, oldest at the bottom. The cut plane is at generation ${cut}, which has ${liveCount(history[cut] ?? g)} live cells.`, [history, cut, g]);
  return (
    <Scene3D description={desc} fallback={fallback} cameraPosition={[g.w * 0.9, g.w * 0.7, g.w * 1.1]} minDistance={6} maxDistance={g.w * 4}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} />
      <Cells history={history} cut={cut} />
    </Scene3D>
  );
}
