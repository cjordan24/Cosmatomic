/**
 * Traditions archive, 3D renderer (Phase 32, Stage 5). Draws what TimelinePage decides; holds no state of its own.
 *
 *   x  time, on the same logarithmic scale of years before 2026 as the overview strip (archiveModel.timeU)
 *   z  lanes (theme or region labels)
 *   y  the four record types as four layers. The order is an order for drawing, not a ranking.
 *
 * Each entry is a box from its start to its end, coloured by record type. Entries that would cover one another in
 * the same lane and layer are raised into separate slots. Chosen entries are brighter, outlined and carry a lettered
 * badge A / B with a line down to the time axis. Documented links are thick bright arcs with a dot at each end;
 * same-theme resemblances are thin faint dashed lines.
 *
 * The lanes, the lane width and the height of each layer come from `frame` (the unfiltered collection), so a filter
 * or a layer switch only removes boxes: nothing else moves, and the camera does not need to change. The camera is
 * placed so that this frame, with its labels, fills the canvas at whatever shape the canvas has.
 *
 * Procedural geometry only. Scene3D renders on demand; React Three Fiber asks for a new frame whenever props change.
 * Geometries, materials and textures made by hand here are disposed when they are replaced or the scene unmounts.
 */
import { useEffect, useLayoutEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { Scene3D } from '@/rendering/Scene3D';
import { TIME_TICKS, TIME_TICKS_SHORT, TYPE_LABEL, fmtYear, timeU, type ArchiveLayout } from './archiveModel';
import { LIKE_COLOUR, LINK_COLOUR, PICK_COLOUR, TYPE_COLOUR, placeBars, type ArchiveSceneProps } from './ArchiveFlat';

export interface Archive3DProps extends ArchiveSceneProps {
  fallback: ReactNode;
  /** lane label wording for the axis title: 'theme' or 'region' */
  lanesBy: 'theme' | 'region';
  /** the layout of the whole, unfiltered collection for the same grouping: it fixes lanes, lane width and layer heights */
  frame: ArchiveLayout;
  /** true on a narrow screen: the in-scene names are left out (the page lists them in words) and fewer years are labelled */
  compact?: boolean;
  /** short text for the scene's live region (see Scene3D) */
  announce?: string;
}

const LEN = 14;            // length of the time axis
const DEPTH = 7.5;         // largest depth the lanes may take
const DZ_MAX = 0.9;        // widest lane
const SLOT = 0.34;         // height of one slot inside a layer
const BOX_H = 0.24;
const LAYER_GAP = 0.75;
const LABEL_H = 0.3;
/** smallest drawn length of a box as a share of the time axis: enough to see and click, small enough that two entries 20 years apart stay apart */
const MIN_U_3D = 0.02;
const TEXT = '#e6ecff';
const X = (u: number) => (u - 0.5) * LEN;

/** where the camera stands, as a direction from the middle of the drawing: a little to the right and 30 degrees up */
const AZ = (10 * Math.PI) / 180, EL = (30 * Math.PI) / 180;
const DIR = new THREE.Vector3(Math.sin(AZ) * Math.cos(EL), Math.sin(EL), Math.cos(AZ) * Math.cos(EL));
const RIGHT = new THREE.Vector3(0, 1, 0).cross(DIR).normalize();
const UP = DIR.clone().cross(RIGHT).normalize();

/** dispose hand-made geometries when they are replaced or the scene goes away */
function useDisposable<T extends { dispose(): void }>(make: () => T, deps: unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const v = useMemo(make, deps);
  useEffect(() => () => v.dispose(), [v]);
  return v;
}

const segments = (pts: THREE.Vector3[]) => new THREE.BufferGeometry().setFromPoints(pts);

// ------------------------------------------------------------------ labels
const PX = 64, PAD = 14, SWATCH = 40;
const fontOf = (bold: boolean) => `${bold ? 700 : 500} ${PX}px Inter, system-ui, sans-serif`;
let measurer: CanvasRenderingContext2D | null = null;
const aspects = new Map<string, number>();
/** width over height of a label, measured with the font it is drawn in (so labels can be lined up exactly) */
function labelAspect(text: string, bold = false, swatch = false): number {
  const key = `${bold ? 'b' : 'n'}${swatch ? 's' : ''}${text}`;
  let a = aspects.get(key);
  if (a === undefined) {
    measurer ??= document.createElement('canvas').getContext('2d');
    if (!measurer) return (0.5 * text.length * PX + PAD * 2) / (PX + PAD * 2);
    measurer.font = fontOf(bold);
    a = (Math.ceil(measurer.measureText(text).width) + PAD * 2 + (swatch ? SWATCH : 0)) / (PX + PAD * 2);
    aspects.set(key, a);
  }
  return a;
}
const labelW = (text: string, h: number, bold = false, swatch = false) => h * labelAspect(text, bold, swatch);

interface LabelProps {
  text: string; position: [number, number, number]; height: number; color?: string;
  /** which edge of the label sits on `position` */
  anchor?: 'left' | 'center' | 'right';
  /** a filled plate behind the text (used for the A and B badges) */
  plate?: string;
  /** a colour square before the text (used for the layer names) */
  swatch?: string;
}
/** in-scene text that always faces the camera; drawn once to a texture */
function Label({ text, position, height, color = TEXT, anchor = 'center', plate, swatch }: LabelProps) {
  const texture = useDisposable(() => {
    const c = document.createElement('canvas');
    c.height = PX + PAD * 2;
    c.width = Math.max(1, Math.round(labelAspect(text, !!plate, !!swatch) * c.height));
    const g = c.getContext('2d');
    if (g) {
      if (plate) { g.fillStyle = plate; g.beginPath(); g.roundRect(0, 0, c.width, c.height, 18); g.fill(); }
      if (swatch) { g.fillStyle = swatch; g.fillRect(PAD, c.height / 2 - 15, 30, 30); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2; g.strokeRect(PAD, c.height / 2 - 15, 30, 30); }
      g.font = fontOf(!!plate);
      g.textBaseline = 'middle';
      if (!plate) { g.shadowColor = 'rgba(0,0,0,0.95)'; g.shadowBlur = 10; }
      g.fillStyle = color;
      g.fillText(text, PAD + (swatch ? SWATCH : 0), c.height / 2 + 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [text, color, plate, swatch]);
  return (
    <sprite position={position} center={[anchor === 'left' ? 0 : anchor === 'right' ? 1 : 0.5, 0.5]} scale={[labelW(text, height, !!plate, !!swatch), height, 1]} renderOrder={plate ? 14 : 10}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
}

// ------------------------------------------------------------------ framing
/**
 * Camera distance and a shift of the drawing so that `points` fill a canvas of this shape, seen from DIR.
 * Pure arithmetic on a throwaway camera: the distance is found by bisection, the shift re-centres what is seen.
 */
function fitView(points: THREE.Vector3[], aspect: number, fov: number): { position: THREE.Vector3; offset: THREE.Vector3 } {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.1, 500);
  const offset = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3()).negate();
  const v = new THREE.Vector3();
  const seen = (d: number) => {
    cam.position.copy(DIR).multiplyScalar(d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of points) { v.copy(p).add(offset).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    return { x0, x1, y0, y1 };
  };
  const MX = 0.95, MY = 0.9;
  let dist = 20;
  for (let round = 0; round < 5; round++) {
    let lo = 1, hi = 300;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2, b = seen(mid);
      if (Math.max(-b.x0, b.x1) <= MX && Math.max(-b.y0, b.y1) <= MY) hi = mid; else lo = mid;
    }
    dist = hi;
    const b = seen(dist), half = Math.tan((fov * Math.PI) / 360) * dist;
    offset.addScaledVector(RIGHT, (-(b.x0 + b.x1) / 2) * half * aspect).addScaledVector(UP, (-(b.y0 + b.y1) / 2) * half);
  }
  return { position: DIR.clone().multiplyScalar(dist), offset };
}

/** puts the camera where the frame fills the canvas (at mount, and again when the canvas or the frame changes) and makes that the view "Reset view" returns to */
function Framed({ points, children }: { points: THREE.Vector3[]; children: ReactNode }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const width = useThree((s) => s.size.width), height = useThree((s) => s.size.height);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update(): void; saveState(): void } | null;
  const invalidate = useThree((s) => s.invalidate);
  const fit = useMemo(() => fitView(points, width / Math.max(1, height), camera.fov), [points, width, height, camera.fov]);
  useLayoutEffect(() => {
    camera.position.copy(fit.position); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    if (controls) { controls.target.set(0, 0, 0); controls.update(); controls.saveState(); }
    invalidate();
  }, [fit, camera, controls, invalidate]);
  return <group position={fit.offset}>{children}</group>;
}

const UNIT_EDGES: [number, number, number][] = (() => {
  const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), p = g.getAttribute('position'), out: [number, number, number][] = [];
  for (let i = 0; i < p.count; i++) out.push([p.getX(i), p.getY(i), p.getZ(i)]);
  g.dispose();
  return out;
})();

export default function Archive3D({ description, announce, fallback, layout, frame, hidden, selA, selB, links, likes, onPick, lanesBy, compact, marked }: Archive3DProps) {
  // ---- the fixed frame: lanes, lane width and layer heights of the whole collection
  const geo = useMemo(() => {
    const lanes = frame.lanes.length ? frame.lanes : layout.lanes;
    const nLanes = Math.max(1, lanes.length);
    const dz = Math.min(DZ_MAX, DEPTH / nLanes), depth = dz * nLanes;
    const laneOf = new Map(lanes.map((k, i) => [k, i]));
    const { slots } = placeBars(frame.bars, (b) => `${b.lane}|${b.layer}`, MIN_U_3D);
    const base: number[] = []; let y = 0;
    frame.layers.forEach((_, l) => {
      base[l] = y;
      let most = 1;
      for (const [k, n] of slots) if (Number(k.split('|')[1]) === l) most = Math.max(most, n);
      y += most * SLOT + LAYER_GAP;
    });
    return { lanes, nLanes, dz, depth, laneOf, base, height: Math.max(SLOT + LAYER_GAP, y - LAYER_GAP + 0.3) };
  }, [frame, layout.lanes]);
  const { lanes, nLanes, dz, depth, base } = geo;
  const Z = (lane: number) => (lane - (nLanes - 1) / 2) * dz;

  const placed = useMemo(() => {
    const lane = (i: number) => geo.laneOf.get(layout.lanes[i]) ?? i;
    const shown = layout.bars.filter((b) => !hidden.has(layout.layers[b.layer])).map((b) => ({ ...b, lane: lane(b.lane) }));
    const { bars } = placeBars(shown, (b) => `${b.lane}|${b.layer}`, MIN_U_3D);
    return new Map(bars.map((b) => {
      const x0 = X(b.u0), x1 = X(b.w1);
      return [b.id, { x: (x0 + x1) / 2, w: x1 - x0, y: geo.base[b.layer] + 0.05 + BOX_H / 2 + b.slot * SLOT, z: (b.lane - (geo.nLanes - 1) / 2) * geo.dz, type: layout.layers[b.layer] }] as const;
    }));
  }, [layout, hidden, geo]);

  const LH = LABEL_H;
  const laneH = Math.min(LH, dz * 0.5);
  const ticks = compact ? TIME_TICKS_SHORT : TIME_TICKS;
  const tickZ = (i: number) => depth / 2 + 0.4 + (compact ? 0 : (i % 2) * LH * 1.25);
  const laneTitle = lanesBy === 'theme' ? 'Lanes: theme' : 'Lanes: region';
  const axisTitle = 'Time: logarithmic scale of years before 2026';

  // ---- everything the camera has to keep in view: the frame box and the ends of each label
  const framePoints = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const top = geo.height + 0.95; // room for the A and B badges above the top layer
    for (const x of [-LEN / 2, LEN / 2]) for (const y of [0, top]) for (const z of [-depth / 2, depth / 2]) pts.push(new THREE.Vector3(x, y, z));
    const wide = (at: THREE.Vector3, left: number, right: number, h: number) => {
      for (const dx of [-left, right]) for (const dy of [-h / 2, h / 2]) pts.push(at.clone().addScaledVector(RIGHT, dx).addScaledVector(UP, dy));
    };
    ticks.forEach((t, i) => { const w = labelW(fmtYear(t), LH * 0.85); wide(new THREE.Vector3(X(timeU(t)), 0, tickZ(i)), w / 2, w / 2, LH); });
    if (!compact) {
      const tw = labelW(axisTitle, LH * 0.85);
      wide(new THREE.Vector3(0, 0, depth / 2 + 0.4 + LH * 2.7), tw / 2, tw / 2, LH);
      lanes.forEach((lane, i) => wide(new THREE.Vector3(LEN / 2 + 0.3, 0, (i - (nLanes - 1) / 2) * dz), 0, labelW(lane, laneH), laneH));
      wide(new THREE.Vector3(LEN / 2 + 0.3, 0, -depth / 2 - 0.5), 0, labelW(laneTitle, LH * 0.85), LH);
      frame.layers.forEach((t, l) => wide(new THREE.Vector3(-LEN / 2 - 0.3, geo.base[l] + 0.12, depth / 2), labelW(TYPE_LABEL[t], LH, false, true), 0, LH));
    }
    return pts;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, compact, lanesBy]);

  const unitBox = useDisposable(() => new THREE.BoxGeometry(1, 1, 1), []);
  const hitMaterial = useDisposable(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), []);

  const centre = (id: string) => { const p = placed.get(id); return p ? new THREE.Vector3(p.x, p.y, p.z) : null; };
  // a documented link is an arc that rises above its two ends, so a link between neighbours is still seen as a line
  const linkArcs = useMemo(() => links.flatMap(([a, b]) => {
    const p = centre(a), q = centre(b);
    if (!p || !q) return [];
    p.y += BOX_H / 2; q.y += BOX_H / 2;
    const mid = p.clone().add(q).multiplyScalar(0.5); mid.y = Math.max(p.y, q.y) + 0.7 + p.distanceTo(q) * 0.14;
    const curve = new THREE.QuadraticBezierCurve3(p, mid, q);
    return [{ key: `${a}|${b}`, p, q, points: curve.getPoints(24) }];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [links, placed]);
  // dashed lines need a distance along each segment
  const likeLines = useMemo(() => {
    const pts = likes.flatMap(([a, b]) => { const p = centre(a), q = centre(b); return p && q ? [p, q] : []; });
    const line = new THREE.LineSegments(segments(pts), new THREE.LineDashedMaterial({ color: LIKE_COLOUR, dashSize: 0.14, gapSize: 0.16, transparent: true, opacity: 0.5, depthWrite: false }));
    line.computeLineDistances();
    return line;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [likes, placed]);
  useEffect(() => () => { likeLines.geometry.dispose(); (likeLines.material as THREE.Material).dispose(); }, [likeLines]);

  // floor grid: one line per lane edge and one per year tick
  const gridGeo = useDisposable(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= nLanes; i++) { const z = -depth / 2 + i * dz; pts.push(new THREE.Vector3(-LEN / 2, 0, z), new THREE.Vector3(LEN / 2, 0, z)); }
    for (const t of TIME_TICKS) { const x = X(timeU(t)); pts.push(new THREE.Vector3(x, 0, -depth / 2), new THREE.Vector3(x, 0, depth / 2 + 0.2)); }
    return segments(pts);
  }, [nLanes, dz, depth]);

  const a = selA ? placed.get(selA) : undefined, b = selB ? placed.get(selB) : undefined;
  const anyPicked = !!(a || b); // only a chosen box that is actually drawn dims the others
  const isMarked = (id: string) => !!marked?.has(id);
  const visibleLayers = frame.layers.map((t, l) => ({ t, l })).filter(({ t }) => !hidden.has(t));
  const boxD = dz * 0.62;
  // when the two chosen boxes sit close together their badges go to opposite sides, so both letters can be read
  const close = !!a && !!b && Math.abs(a.x - b.x) < 1.4 && Math.abs(a.z - b.z) < dz * 1.6 && Math.abs(a.y - b.y) < 1.2;
  const aLeft = !!a && !!b && (a.x < b.x || (a.x === b.x && a.z <= b.z));
  const rim = (y: number): [number, number, number][] => [[-LEN / 2, y, -depth / 2], [LEN / 2, y, -depth / 2], [LEN / 2, y, depth / 2], [-LEN / 2, y, depth / 2], [-LEN / 2, y, -depth / 2]];

  return (
    <Scene3D description={description} announce={announce} label="archive of timeline entries" fallback={fallback} cameraPosition={[DIR.x * 22, DIR.y * 22, DIR.z * 22]} fov={40} minDistance={4} maxDistance={90}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 9, 6]} intensity={1.1} />
      <Framed points={framePoints}>
        <lineSegments geometry={gridGeo}><lineBasicMaterial color="#56628f" transparent opacity={0.85} /></lineSegments>
        {/* year ticks along the front edge; alternate ticks sit one row further forward, so neighbouring labels do not run into each other */}
        {ticks.map((t, i) => <Label key={t} text={fmtYear(t)} position={[X(timeU(t)), 0, tickZ(i)]} height={LH * 0.85} color="#c9d3f2" />)}
        {!compact && <Label text={axisTitle} position={[0, 0, depth / 2 + 0.4 + LH * 2.7]} height={LH * 0.85} color="#9aa6c8" />}
        {/* lane names start on one line at the right-hand end */}
        {!compact && lanes.map((lane, i) => <Label key={lane} text={lane} anchor="left" position={[LEN / 2 + 0.3, 0, Z(i)]} height={laneH} color={layout.lanes.includes(lane) ? TEXT : '#8a94b5'} />)}
        {!compact && <Label text={laneTitle} anchor="left" position={[LEN / 2 + 0.3, 0, -depth / 2 - 0.5]} height={LH * 0.85} color="#9aa6c8" />}
        {/* one tinted sheet with a rim in the layer's colour, and one name, per visible layer */}
        {visibleLayers.map(({ t, l }) => (
          <group key={t}>
            <mesh position={[0, base[l], 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[LEN, depth]} />
              <meshBasicMaterial color={TYPE_COLOUR[t]} transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <Line points={rim(base[l])} color={TYPE_COLOUR[t]} lineWidth={compact ? 1.2 : 1.8} transparent opacity={0.9} />
            {!compact && <Label text={TYPE_LABEL[t]} anchor="right" swatch={TYPE_COLOUR[t]} position={[-LEN / 2 - 0.3, base[l] + 0.12, depth / 2]} height={LH} />}
          </group>
        ))}
        {/* the entries */}
        {[...placed].map(([id, p]) => {
          const picked = id === selA || id === selB;
          const lit = picked || isMarked(id); // a traced entry stays bright, like a chosen one
          const click = onPick ? (e: { stopPropagation(): void }) => { e.stopPropagation(); onPick(id); } : undefined;
          return (
            <group key={id} position={[p.x, p.y, p.z]} scale={[p.w, BOX_H, boxD]}>
              <mesh geometry={unitBox} onClick={click}>
                <meshStandardMaterial color={TYPE_COLOUR[p.type]} emissive={TYPE_COLOUR[p.type]} emissiveIntensity={picked ? 0.8 : lit ? 0.55 : 0.22} roughness={0.6} transparent={anyPicked && !lit} opacity={anyPicked && !lit ? 0.4 : 1} depthWrite={!anyPicked || lit} />
              </mesh>
              {/* a larger unseen target, so a short box can be clicked */}
              {click && <mesh geometry={unitBox} material={hitMaterial} scale={[Math.max(1.15, 0.55 / p.w), 1.9, 1.25]} onClick={click} />}
              {picked && <Line points={UNIT_EDGES} segments color={PICK_COLOUR} lineWidth={2.5} scale={[1 + 0.08 / p.w, 1.35, 1.12]} depthTest={false} renderOrder={8} />}
              {!picked && isMarked(id) && <Line points={UNIT_EDGES} segments color={LINK_COLOUR} lineWidth={1.8} scale={[1 + 0.08 / p.w, 1.3, 1.1]} depthTest={false} renderOrder={8} />}
            </group>
          );
        })}
        {([[a, 'A'], [b, 'B']] as const).map(([p, letter]) => {
          if (!p) return null;
          const side = close ? ((letter === 'A') === aLeft ? -1 : 1) : 0;
          const top: [number, number, number] = [p.x + side * 0.42, p.y + BOX_H / 2 + 0.62, p.z];
          return (
            <group key={letter}>
              {/* down to the floor and forward to the time axis, so the entry's date can be read off */}
              <Line points={[[p.x, p.y - BOX_H / 2, p.z], [p.x, 0, p.z], [p.x, 0, depth / 2 + 0.2]]} color={PICK_COLOUR} lineWidth={1.4} transparent opacity={0.75} />
              <Line points={[[p.x, p.y + BOX_H / 2, p.z], top]} color={PICK_COLOUR} lineWidth={1.4} depthTest={false} renderOrder={8} />
              <Label text={letter} plate={PICK_COLOUR} color="#04101a" anchor={side < 0 ? 'right' : side > 0 ? 'left' : 'center'} position={top} height={0.5} />
            </group>
          );
        })}
        {likes.length > 0 && <primitive object={likeLines} />}
        {linkArcs.map(({ key, p, q, points }) => (
          <group key={key}>
            <Line points={points} color={LINK_COLOUR} lineWidth={compact ? 2.4 : 3.2} depthTest={false} renderOrder={6} />
            {[p, q].map((e, i) => <mesh key={i} position={e} renderOrder={7}><sphereGeometry args={[0.09, 12, 8]} /><meshBasicMaterial color={LINK_COLOUR} depthTest={false} /></mesh>)}
          </group>
        ))}
      </Framed>
    </Scene3D>
  );
}
