/**
 * Build a working machine (Phase 32, Stage 8): a pure model of a small machine assembled on a grid of axle positions.
 * Used by #/engineering/machines?tab=mechanisms (MachineBuilder).
 *
 * The model is IDEAL unless a per-mesh efficiency is given: rigid parts, teeth and belts that never slip, no friction.
 * Losses are a separate, stated assumption (one efficiency applied at every gear mesh and every belt).
 *
 *  Grid       Axles stand on integer grid positions, GRID_MM millimetres apart. Every length is a whole number of mm.
 *  Gears      pitch radius = module × teeth / 2. Tooth counts are multiples of 6 (12 … 48) and modules are 1 or 2 mm, so
 *             every pair of pitch radii adds up to a whole number of grid steps and meshing gears can sit on the grid.
 *             Two gears in the same plane mesh exactly when their pitch circles touch (centre distance = r₁ + r₂). That
 *             contact is read from the geometry: placing a gear so that it touches another makes them mesh.
 *  Belts      explicit links between two pulleys in the same plane; an open belt keeps the direction and scales the
 *             speed by r₁/r₂.
 *  Kinematics (Rankine's rule for spur wheels) a mesh reverses the direction and scales the speed by z₁/z₂. Ratios are
 *             carried as integer fractions so 12 driving 36 gives exactly one third of the speed and three times the
 *             torque. A closed loop whose ratios disagree (e.g. three gears that each mesh with the other two) locks.
 *  Power      ideal: the same power τω at every shaft; with losses: P_k = P_in × η^(contacts from the drive to shaft k).
 *  Load       a mass on a rope wound on a drum; the rope hangs from the drum's right-hand side, so a drum turning
 *             anticlockwise (seen from the front) winds it in and lifts. Torque needed = m g r.
 *  Levers     on their own fulcrum axle: mechanical advantage = effort arm / load arm (Archimedes).
 *  Ramps      an inclined plane at angle θ: force along the slope m g sin θ, advantage 1 / sin θ.
 *  Linkages   a four-bar crank–rocker on a driven or free axle: it is accepted only if the crank can turn all the way
 *             round (Grashof: shortest + longest ≤ sum of the other two, with the crank the shortest link).
 */

export const GRID_MM = 3;
/** standard gravity, rounded; a stated assumption of the load readout */
export const G = 9.81;
export const TEETH = [12, 18, 24, 30, 36, 42, 48] as const;
export const MODULES = [1, 2] as const;
export const LAYERS = 3;
export const GRID_MAX = 40;
const SHAFT_R = 1.5; // mm, the axle rod

export interface Axle { id: string; x: number; y: number; locked?: boolean }
export interface Gear { id: string; kind: 'gear'; axle: string; teeth: number; module: number; layer: number }
export interface Pulley { id: string; kind: 'pulley'; axle: string; radius: number; layer: number }
export interface Drum { id: string; kind: 'drum'; axle: string; radius: number; layer: number }
export interface Lever { id: string; kind: 'lever'; axle: string; effort: number; load: number; angle: number }
export interface Linkage { id: string; kind: 'linkage'; axle: string; crank: number; coupler: number; rocker: number; ground: number; angle: number }
export interface Ramp { id: string; kind: 'ramp'; x: number; y: number; angle: number; length: number }
export type Part = Gear | Pulley | Drum | Lever | Linkage | Ramp;
export type Disc = Gear | Pulley | Drum;
export interface Belt { id: string; a: string; b: string }
export interface Drive { axle: string; type: 'motor' | 'crank'; rpm: number; torque: number; /** 1 = clockwise seen from the front */ dir: 1 | -1 }
export interface Load { drum: string; mass: number }
export interface Assembly { axles: Axle[]; parts: Part[]; belts: Belt[]; drives: Drive[]; load: Load | null }

export interface Problem { code: string; message: string; ids: string[] }
export type Result = { ok: true; asm: Assembly; note?: string } | { ok: false; reason: string; code: string };

export const EMPTY: Assembly = { axles: [], parts: [], belts: [], drives: [], load: null };

// ------------------------------------------------------------------ geometry
export const isDisc = (p: Part): p is Disc => p.kind === 'gear' || p.kind === 'pulley' || p.kind === 'drum';
export const pitchR = (g: Gear) => (g.module * g.teeth) / 2;
/** radius used for running clearance: tip circle for gears (pitch + one module), rim for pulleys and drums */
export const outerR = (p: Disc) => (p.kind === 'gear' ? pitchR(p) + p.module : p.radius);
export const discR = (p: Disc) => (p.kind === 'gear' ? pitchR(p) : p.radius);
const axleOf = (a: Assembly, id: string) => a.axles.find((x) => x.id === id);
export const partById = (a: Assembly, id: string) => a.parts.find((p) => p.id === id);
/** the axle a part sits on (ramps sit on none) */
export const axleIdOf = (p: Part | undefined): string | null => (p && p.kind !== 'ramp' ? p.axle : null);
/** squared centre distance in mm² (exact integer) */
const d2 = (p: Axle, q: Axle) => ((p.x - q.x) ** 2 + (p.y - q.y) ** 2) * GRID_MM * GRID_MM;
export const distMm = (p: Axle, q: Axle) => Math.sqrt(d2(p, q));

const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
/** signed ratio ω_k / ω_drive as an integer fraction sign × num / den */
export interface Ratio { sign: 1 | -1; num: number; den: number }
const mul = (r: Ratio, sign: 1 | -1, n: number, d: number): Ratio => { const N = r.num * n, D = r.den * d, k = gcd(N, D); return { sign: (r.sign * sign) as 1 | -1, num: N / k, den: D / k }; };
const sameRatio = (a: Ratio, b: Ratio) => a.sign === b.sign && a.num * b.den === b.num * a.den;
export const ratioValue = (r: Ratio) => (r.sign * r.num) / r.den;

const label = (a: Assembly, id: string): string => {
  const p = partById(a, id);
  if (p) return partName(a, p);
  const x = axleOf(a, id); return x ? shaftName(a, x.id) : id;
};
export const shaftName = (a: Assembly, axleId: string) => `shaft ${a.axles.findIndex((x) => x.id === axleId) + 1}`;
export function partName(a: Assembly, p: Part): string {
  const n = a.parts.filter((q) => q.kind === p.kind).findIndex((q) => q.id === p.id) + 1;
  switch (p.kind) {
    case 'gear': return `gear ${n} (${p.teeth} teeth${p.module !== 1 ? `, module ${p.module}` : ''})`;
    case 'pulley': return `pulley ${n} (r ${p.radius} mm)`;
    case 'drum': return `drum ${n} (r ${p.radius} mm)`;
    case 'lever': return `lever ${n}`;
    case 'linkage': return `linkage ${n}`;
    case 'ramp': return `ramp ${n}`;
  }
}

/** pairs of gears that mesh: same plane, pitch circles touching, same module */
export function meshes(a: Assembly): [Gear, Gear][] {
  const gears = a.parts.filter((p): p is Gear => p.kind === 'gear');
  const out: [Gear, Gear][] = [];
  for (let i = 0; i < gears.length; i++) for (let j = i + 1; j < gears.length; j++) {
    const g = gears[i], h = gears[j];
    if (g.axle === h.axle || g.layer !== h.layer || g.module !== h.module) continue;
    const A = axleOf(a, g.axle), B = axleOf(a, h.axle);
    if (A && B && d2(A, B) === (pitchR(g) + pitchR(h)) ** 2) out.push([g, h]);
  }
  return out;
}

// ------------------------------------------------------------------ connectivity and kinematics
interface Edge { to: string; sign: 1 | -1; n: number; d: number; via: string[] }
function edges(a: Assembly): Map<string, Edge[]> {
  const m = new Map<string, Edge[]>(a.axles.map((x) => [x.id, []]));
  for (const [g, h] of meshes(a)) {
    m.get(g.axle)?.push({ to: h.axle, sign: -1, n: g.teeth, d: h.teeth, via: [g.id, h.id] });
    m.get(h.axle)?.push({ to: g.axle, sign: -1, n: h.teeth, d: g.teeth, via: [h.id, g.id] });
  }
  for (const b of a.belts) {
    const p = partById(a, b.a) as Pulley | undefined, q = partById(a, b.b) as Pulley | undefined;
    if (!p || !q || p.kind !== 'pulley' || q.kind !== 'pulley') continue;
    m.get(p.axle)?.push({ to: q.axle, sign: 1, n: p.radius, d: q.radius, via: [p.id, b.id, q.id] });
    m.get(q.axle)?.push({ to: p.axle, sign: 1, n: q.radius, d: p.radius, via: [q.id, b.id, p.id] });
  }
  return m;
}

export interface Reach { ratio: Map<string, Ratio>; contacts: Map<string, number>; parent: Map<string, { from: string; via: string[] } | null>; conflict: { u: string; v: string } | null }
/** breadth-first from one axle, carrying the speed ratio; stops at the first loop whose ratios disagree */
export function reach(a: Assembly, root: string): Reach {
  const E = edges(a);
  const ratio = new Map<string, Ratio>([[root, { sign: 1, num: 1, den: 1 }]]);
  const contacts = new Map<string, number>([[root, 0]]);
  const parent = new Map<string, { from: string; via: string[] } | null>([[root, null]]);
  const queue = [root];
  while (queue.length) {
    const u = queue.shift()!;
    for (const e of E.get(u) ?? []) {
      const r = mul(ratio.get(u)!, e.sign, e.n, e.d);
      const seen = ratio.get(e.to);
      if (seen) { if (!sameRatio(seen, r)) return { ratio, contacts, parent, conflict: { u, v: e.to } }; continue; }
      ratio.set(e.to, r); contacts.set(e.to, contacts.get(u)! + 1); parent.set(e.to, { from: u, via: e.via }); queue.push(e.to);
    }
  }
  return { ratio, contacts, parent, conflict: null };
}
const pathTo = (r: Reach, to: string): string[] => { const out: string[] = []; let k: string | undefined = to; while (k !== undefined) { out.unshift(k); k = r.parent.get(k)?.from; } return out; };

// ------------------------------------------------------------------ validation
export function validate(a: Assembly): Problem[] {
  const P: Problem[] = [];
  const add = (code: string, message: string, ...ids: string[]) => P.push({ code, message, ids });
  const ids = new Set<string>();
  for (const x of [...a.axles, ...a.parts, ...a.belts]) { if (ids.has(x.id)) add('duplicate-id', `Two items share the id ${x.id}.`, x.id); ids.add(x.id); }
  for (const x of a.axles) if (!Number.isInteger(x.x) || !Number.isInteger(x.y) || Math.abs(x.x) > GRID_MAX || Math.abs(x.y) > GRID_MAX) add('off-grid', `${shaftName(a, x.id)} is off the grid: positions are whole grid steps from −${GRID_MAX} to ${GRID_MAX}.`, x.id);
  for (let i = 0; i < a.axles.length; i++) for (let j = i + 1; j < a.axles.length; j++) if (a.axles[i].x === a.axles[j].x && a.axles[i].y === a.axles[j].y) add('same-place', `${shaftName(a, a.axles[i].id)} and ${shaftName(a, a.axles[j].id)} stand on the same grid position.`, a.axles[i].id, a.axles[j].id);

  for (const p of a.parts) {
    if (p.kind !== 'ramp' && !axleOf(a, p.axle)) { add('missing-axle', `${partName(a, p)} sits on an axle that does not exist.`, p.id); continue; }
    switch (p.kind) {
      case 'gear':
        if (!(TEETH as readonly number[]).includes(p.teeth)) add('teeth', `${partName(a, p)}: this grid builder uses ${TEETH.join(', ')} teeth, so that the pitch circles of any two gears land on grid positions.`, p.id);
        if (!(MODULES as readonly number[]).includes(p.module)) add('module-value', `${partName(a, p)}: the module (tooth size) must be 1 or 2 mm.`, p.id);
        break;
      case 'pulley': case 'drum':
        if (!Number.isInteger(p.radius) || p.radius < 6 || p.radius > 60) add('radius', `${partName(a, p)}: radius must be a whole number of mm from 6 to 60.`, p.id);
        break;
      case 'lever':
        if (p.effort < 10 || p.effort > 300 || p.load < 10 || p.load > 300) add('lever-arms', `${partName(a, p)}: each arm must be 10–300 mm.`, p.id);
        break;
      case 'linkage': {
        const L = [p.crank, p.coupler, p.rocker, p.ground], s = Math.min(...L), l = Math.max(...L), sum = L.reduce((x, y) => x + y, 0);
        if (L.some((v) => v < 5 || v > 200)) add('linkage-length', `${partName(a, p)}: each link must be 5–200 mm.`, p.id);
        else if (s + l > sum - s - l) add('grashof', `${partName(a, p)} cannot turn all the way round: its shortest and longest links (${s} + ${l} = ${s + l} mm) are longer than the other two together (${sum - s - l} mm), so the crank would stop and swing back (Grashof's condition fails). Shorten the longest link or lengthen another.`, p.id);
        else if (p.crank !== s) add('crank-not-shortest', `${partName(a, p)}: the crank (${p.crank} mm) must be the shortest link (${s} mm) for it to turn all the way round while the rocker swings.`, p.id);
        break;
      }
      case 'ramp':
        if (p.angle < 5 || p.angle > 60 || p.length < 30 || p.length > 300) add('ramp', `${partName(a, p)}: angle 5–60°, length 30–300 mm.`, p.id);
        break;
    }
  }
  if (P.length) return P;

  // parts on one axle
  const discs = a.parts.filter(isDisc);
  for (let i = 0; i < discs.length; i++) for (let j = i + 1; j < discs.length; j++) {
    const p = discs[i], q = discs[j];
    if (p.axle === q.axle && p.layer === q.layer) add('same-plane', `${partName(a, p)} and ${partName(a, q)} are on the same axle in the same plane; put one in front of or behind the other.`, p.id, q.id);
  }
  for (const x of a.axles) {
    const fixed = a.parts.filter((p) => (p.kind === 'lever' || p.kind === 'linkage') && p.axle === x.id);
    if (fixed.length > 1) add('one-arm', `${shaftName(a, x.id)} carries more than one lever or linkage; give each its own axle.`, ...fixed.map((p) => p.id));
  }

  // running clearance in each plane, and mismatched modules
  for (let i = 0; i < discs.length; i++) for (let j = i + 1; j < discs.length; j++) {
    const p = discs[i], q = discs[j];
    if (p.axle === q.axle || p.layer !== q.layer) continue;
    const A = axleOf(a, p.axle)!, B = axleOf(a, q.axle)!, dd = d2(A, B), d = Math.sqrt(dd);
    if (p.kind === 'gear' && q.kind === 'gear') {
      const s = pitchR(p) + pitchR(q);
      if (dd === s * s) {
        if (p.module !== q.module) add('module', `${partName(a, p)} and ${partName(a, q)} have touching pitch circles but different modules (${p.module} mm and ${q.module} mm teeth). Teeth of different sizes cannot mesh: the pitch must be the same on both wheels. Use the same module.`, p.id, q.id);
        continue;
      }
      if (d < outerR(p) + outerR(q)) add('clash', `${partName(a, p)} and ${partName(a, q)} would collide: their centres are ${fmt(d)} mm apart, but to mesh the pitch radii must add up to exactly ${s} mm, and to run free the tips need more than ${outerR(p) + outerR(q)} mm.`, p.id, q.id);
    } else if (d <= outerR(p) + outerR(q)) {
      add('clash', `${partName(a, p)} and ${partName(a, q)} would rub or collide: centres ${fmt(d)} mm apart, rims need more than ${outerR(p) + outerR(q)} mm. Only gears mesh; join pulleys with a belt.`, p.id, q.id);
    }
  }
  for (const p of discs) for (const x of a.axles) {
    if (x.id === p.axle) continue;
    const d = distMm(axleOf(a, p.axle)!, x);
    if (d < outerR(p) + SHAFT_R) add('hits-shaft', `${partName(a, p)} would hit the rod of ${shaftName(a, x.id)} (${fmt(d)} mm from its centre; it reaches ${outerR(p)} mm).`, p.id, x.id);
  }

  // belts
  for (const b of a.belts) {
    const p = partById(a, b.a), q = partById(a, b.b);
    if (!p || !q) { add('belt-missing', 'A belt joins a part that does not exist.', b.id); continue; }
    if (p.kind !== 'pulley' || q.kind !== 'pulley') { add('belt-kind', `A belt runs only between two pulleys (${partName(a, p)} → ${partName(a, q)}).`, b.id); continue; }
    if (p.axle === q.axle) add('belt-same-axle', `${partName(a, p)} and ${partName(a, q)} are on the same axle; they already turn together.`, b.id);
    else if (p.layer !== q.layer) add('belt-plane', `${partName(a, p)} and ${partName(a, q)} are in different planes; a belt between them would run crooked and come off.`, b.id);
  }

  // drives, loops and locks
  const E = edges(a);
  const comp = new Map<string, number>();
  let c = 0;
  for (const x of a.axles) { if (comp.has(x.id)) continue; const st = [x.id]; comp.set(x.id, c); while (st.length) { const u = st.pop()!; for (const e of E.get(u) ?? []) if (!comp.has(e.to)) { comp.set(e.to, c); st.push(e.to); } } c++; }
  for (const d of a.drives) if (!axleOf(a, d.axle)) add('drive-axle', 'A drive sits on an axle that does not exist.', d.axle);
  for (let i = 0; i < a.drives.length; i++) for (let j = i + 1; j < a.drives.length; j++) {
    const s = a.drives[i], t = a.drives[j];
    if (s.axle === t.axle || comp.get(s.axle) === comp.get(t.axle)) add('two-drives', `Two drives on one train (${shaftName(a, s.axle)} and ${shaftName(a, t.axle)}): the gears tie their speeds together, so unless both were set to exactly matching speeds they would fight each other, and the model could not say which one sets the speed. Remove one drive.`, s.axle, t.axle);
    else add('one-drive', `This builder computes one drive at a time; ${shaftName(a, t.axle)} already has another train with its own drive. Remove one drive.`, s.axle, t.axle);
  }
  for (const d of a.drives) {
    const x = axleOf(a, d.axle);
    if (x?.locked) add('drive-locked', `${shaftName(a, d.axle)} is locked (constrained to the frame), so the drive on it cannot turn. Unlock it or move the drive.`, d.axle);
    if (!(d.rpm >= 1 && d.rpm <= 3000) || !(d.torque > 0 && d.torque <= 500)) add('drive-range', 'Drive speed must be 1–3000 rpm and torque 0.1–500 N·m.', d.axle);
  }
  const roots = new Set<number>();
  for (const x of a.axles) {
    const k = comp.get(x.id)!; if (roots.has(k)) continue; roots.add(k);
    const r = reach(a, x.id);
    if (r.conflict) {
      const pu = pathTo(r, r.conflict.u), pv = pathTo(r, r.conflict.v);
      let i = 0; while (i < pu.length && i < pv.length && pu[i] === pv[i]) i++;
      const ring = [...pu.slice(i - 1), ...pv.slice(i).reverse()];
      const gearsInRing = ring.flatMap((ax) => a.parts.filter((p): p is Gear => p.kind === 'gear' && p.axle === ax && E.get(ax)!.some((e) => e.via[0] === p.id && ring.includes(e.to))));
      const allMesh = ring.every((ax, n) => { const nx = ring[(n + 1) % ring.length]; return (E.get(ax) ?? []).some((e) => e.to === nx && e.sign === -1); });
      const names = gearsInRing.map((g) => partName(a, g)).join(', ');
      add('locked-loop', allMesh && ring.length % 2 === 1
        ? `Locked: ${names} form a closed ring of ${ring.length} meshing gears. Each mesh reverses the direction, so going once round an odd ring the first shaft would have to turn both ways at once. Nothing can turn. Remove one gear from the ring, or move it so it touches only one neighbour.`
        : `Locked: the shafts ${ring.map((ax) => shaftName(a, ax)).join(', ')} form a closed loop whose speed ratios disagree (going round the loop the first shaft would need two different speeds). Nothing can turn. Break the loop.`,
        ...ring);
    }
  }
  // a lever pivots freely on its own fulcrum
  for (const p of a.parts) if (p.kind === 'lever') {
    const k = comp.get(p.axle);
    if (a.drives.some((d) => comp.get(d.axle) === k) || a.parts.some((q) => isDisc(q) && q.axle === p.axle)) add('lever-driven', `${partName(a, p)} needs a free fulcrum of its own: ${shaftName(a, p.axle)} carries ${a.parts.some((q) => isDisc(q) && q.axle === p.axle) ? 'other turning parts' : 'a driven train'}, so the arm would just spin with the shaft. Put the lever on an empty axle.`, p.id);
  }
  // load
  if (a.load) {
    const d = partById(a, a.load.drum);
    if (!d || d.kind !== 'drum') add('load-drum', 'The load hangs on a rope that must be wound on a drum.', a.load.drum);
    if (!(a.load.mass >= 0 && a.load.mass <= 1000)) add('load-range', 'The load mass must be 0–1000 kg.', a.load.drum);
  }
  return P;
}

const fmt = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(1));

// ------------------------------------------------------------------ analysis
export interface ShaftRow {
  axle: string; name: string; parts: string[];
  ratio: Ratio; dir: 'clockwise' | 'anticlockwise';
  rpm: number; torque: number; power: number; workPerTurn: number;
  contacts: number; torqueLoss: number; powerLoss: number; workPerTurnLoss: number;
  onPath: boolean;
}
export type LoadStatus = 'lifts' | 'lowers' | 'stalls' | 'not-connected' | 'jammed' | 'no-drive' | 'no-load';
export interface LoadReport {
  status: LoadStatus; mass: number; drumRadius: number; drumAxle: string | null;
  torqueNeeded: number; torqueIdeal: number; torqueLoss: number;
  liftsIdeal: boolean; liftsLoss: boolean; ropeSpeed: number; liftPower: number; text: string;
}
export interface Analysis {
  problems: Problem[];
  rows: ShaftRow[];
  path: string[]; pathParts: Set<string>;
  load: LoadReport;
  jammedBy: string | null;
  levers: { id: string; name: string; ma: number; effortN: number }[];
  ramps: { id: string; name: string; ma: number; forceN: number; heightMm: number; workJ: number }[];
  linkages: { id: string; name: string; minDeg: number; maxDeg: number; swingDeg: number; driven: boolean; swingsPerMin: number }[];
  eta: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;
export const rpmToRadS = (rpm: number) => (rpm * 2 * Math.PI) / 60;

/** angle of the rocker (deg, from the ground line) for a crank angle, or null where the loop cannot close */
export function rockerAngle(l: Linkage, crankDeg: number): number | null {
  const t = rad(crankDeg);
  const Ax = l.crank * Math.cos(t), Ay = l.crank * Math.sin(t); // crank tip; fixed pivots at (0,0) and (ground,0)
  const Bx = l.ground, dx = Bx - Ax, dy = -Ay, d = Math.hypot(dx, dy);
  if (d > l.coupler + l.rocker || d < Math.abs(l.coupler - l.rocker) || d === 0) return null;
  const aa = (l.rocker ** 2 - l.coupler ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l.rocker ** 2 - aa * aa));
  // point C (rocker tip) measured from B along -d, open configuration (above)
  const ux = -dx / d, uy = -dy / d;
  const Cx = Bx + aa * ux - h * uy, Cy = 0 + aa * uy + h * ux;
  return (Math.atan2(Cy, Cx - Bx) * 180) / Math.PI;
}
export function linkageJoints(l: Linkage, crankDeg: number) {
  const t = rad(crankDeg), A = [l.crank * Math.cos(t), l.crank * Math.sin(t)] as const;
  const phi = rockerAngle(l, crankDeg);
  const C = phi === null ? null : ([l.ground + l.rocker * Math.cos(rad(phi)), l.rocker * Math.sin(rad(phi))] as const);
  return { O: [0, 0] as const, A, C, B: [l.ground, 0] as const };
}

export function analyse(a: Assembly, eta = 1): Analysis {
  const problems = validate(a);
  const empty: Analysis = { problems, rows: [], path: [], pathParts: new Set(), load: loadReport('no-drive'), jammedBy: null, levers: [], ramps: [], linkages: [], eta };
  if (problems.length) return empty;
  const mass = a.load?.mass ?? 10;
  const levers = a.parts.filter((p): p is Lever => p.kind === 'lever').map((p) => ({ id: p.id, name: partName(a, p), ma: p.effort / p.load, effortN: (mass * G * p.load) / p.effort }));
  const ramps = a.parts.filter((p): p is Ramp => p.kind === 'ramp').map((p) => {
    const s = Math.sin(rad(p.angle)), h = p.length * s;
    return { id: p.id, name: partName(a, p), ma: 1 / s, forceN: mass * G * s, heightMm: h, workJ: mass * G * s * (p.length / 1000) };
  });
  const drive = a.drives[0];
  const r = drive ? reach(a, drive.axle) : null;
  const linkages = a.parts.filter((p): p is Linkage => p.kind === 'linkage').map((p) => {
    let mn = Infinity, mx = -Infinity;
    for (let k = 0; k < 360; k++) { const v = rockerAngle(p, k); if (v !== null) { mn = Math.min(mn, v); mx = Math.max(mx, v); } }
    const rr = r?.ratio.get(p.axle);
    const driven = !!(drive && rr);
    return { id: p.id, name: partName(a, p), minDeg: mn, maxDeg: mx, swingDeg: mx - mn, driven, swingsPerMin: driven ? (drive!.rpm * rr!.num) / rr!.den : 0 };
  });
  if (!drive || !r) return { ...empty, levers, ramps, linkages, load: loadReport(a.load ? 'no-drive' : 'no-load', a) };

  const lockedAxle = a.axles.find((x) => x.locked && r.ratio.has(x.id));
  const jammedBy = lockedAxle ? lockedAxle.id : null;
  const drumPart = a.load ? (partById(a, a.load.drum) as Drum) : null;
  const path = drumPart && r.ratio.has(drumPart.axle) ? pathTo(r, drumPart.axle) : [];
  const pathParts = new Set<string>();
  for (const ax of path) { const v = r.parent.get(ax)?.via; v?.forEach((id) => pathParts.add(id)); }
  if (drumPart && path.length) pathParts.add(drumPart.id);
  const Pin = drive.torque * rpmToRadS(drive.rpm);
  const rows: ShaftRow[] = a.axles.filter((x) => r.ratio.has(x.id)).map((x) => {
    const ratio = r.ratio.get(x.id)!, n = r.contacts.get(x.id)!, k = eta ** n;
    const rpm = jammedBy ? 0 : (drive.rpm * ratio.num) / ratio.den;
    const torque = (drive.torque * ratio.den) / ratio.num;
    const dirSign = drive.dir * ratio.sign;
    return {
      axle: x.id, name: shaftName(a, x.id), parts: a.parts.filter((p) => p.kind !== 'ramp' && p.axle === x.id).map((p) => partName(a, p)),
      ratio, dir: dirSign === 1 ? 'clockwise' : 'anticlockwise', rpm,
      torque, power: jammedBy ? 0 : Pin, workPerTurn: drive.torque * 2 * Math.PI,
      contacts: n, torqueLoss: torque * k, powerLoss: jammedBy ? 0 : Pin * k, workPerTurnLoss: drive.torque * 2 * Math.PI * k,
      onPath: path.includes(x.id),
    };
  });
  // order: along the power path first, then the rest by distance from the drive
  rows.sort((p, q) => (p.onPath === q.onPath ? p.contacts - q.contacts : p.onPath ? -1 : 1));
  let load: LoadReport;
  if (!a.load) load = loadReport('no-load', a);
  else if (!path.length) load = loadReport('not-connected', a);
  else if (jammedBy) load = loadReport('jammed', a, rows.find((x) => x.axle === drumPart!.axle), jammedBy);
  else load = loadReport('lifts', a, rows.find((x) => x.axle === drumPart!.axle));
  return { problems, rows, path, pathParts, load, jammedBy, levers, ramps, linkages, eta };
}

function loadReport(status: LoadStatus, a?: Assembly, row?: ShaftRow, jam?: string): LoadReport {
  const mass = a?.load?.mass ?? 0;
  const drum = a?.load ? (partById(a, a.load.drum) as Drum | undefined) : undefined;
  const rM = (drum?.radius ?? 0) / 1000;
  const need = mass * G * rM;
  const base: LoadReport = { status, mass, drumRadius: drum?.radius ?? 0, drumAxle: drum?.axle ?? null, torqueNeeded: need, torqueIdeal: 0, torqueLoss: 0, liftsIdeal: false, liftsLoss: false, ropeSpeed: 0, liftPower: 0, text: '' };
  if (status === 'no-load') return { ...base, text: 'No load: hang a mass on a drum to see whether the machine can lift it.' };
  if (status === 'no-drive') return { ...base, text: 'No drive: add a motor or a hand crank to a shaft.' };
  if (status === 'not-connected') return { ...base, text: 'Power does not reach the load: no chain of meshes or belts joins the drive to the drum.' };
  if (status === 'jammed') return { ...base, torqueIdeal: row!.torque, torqueLoss: row!.torqueLoss, text: `Jammed: ${a ? shaftName(a, jam!) : 'a shaft'} is locked to the frame and is part of the driven train, so nothing turns and the drive stalls.` };
  const r = row!;
  const liftsIdeal = r.torque >= need - 1e-12, liftsLoss = r.torqueLoss >= need - 1e-12;
  const v = rpmToRadS(r.rpm) * rM;
  if (r.dir === 'clockwise') return { ...base, status: 'lowers', torqueIdeal: r.torque, torqueLoss: r.torqueLoss, liftsIdeal, liftsLoss, ropeSpeed: v, text: `The drum turns clockwise and pays the rope out: the drive lowers the load instead of lifting it (the load's weight helps). Reverse the drive, or add or remove an idler, to lift.` };
  const st: LoadStatus = liftsLoss ? 'lifts' : 'stalls';
  return {
    ...base, status: st, torqueIdeal: r.torque, torqueLoss: r.torqueLoss, liftsIdeal, liftsLoss, ropeSpeed: liftsLoss ? v : 0, liftPower: liftsLoss ? mass * G * v : 0,
    text: st === 'lifts'
      ? `Lifts: the drum needs ${need.toFixed(2)} N·m to hold ${mass} kg on a ${drum!.radius} mm radius and gets ${r.torqueLoss.toFixed(2)} N·m${r.contacts ? ' after losses' : ''}. Rope speed ${v.toFixed(3)} m/s.`
      : `Stalls: the drum needs ${need.toFixed(2)} N·m but gets only ${r.torqueLoss.toFixed(2)} N·m${liftsIdeal ? ` after losses (ideally ${r.torque.toFixed(2)} N·m would have been enough)` : ''}. A bigger output gear, a smaller drum or a stronger drive would lift it.`,
  };
}

// ------------------------------------------------------------------ edits (each returns a new assembly or a reason)
const nextId = (a: Assembly, prefix: string) => { let n = 0; for (const x of [...a.axles, ...a.parts, ...a.belts]) { const m = new RegExp(`^${prefix}(\\d+)$`).exec(x.id); if (m) n = Math.max(n, Number(m[1])); } return `${prefix}${n + 1}`; };
const clone = (a: Assembly): Assembly => JSON.parse(JSON.stringify(a));
const meshKey = (g: Gear, h: Gear) => [g.id, h.id].sort().join('|');

/** accept an edited assembly only if it is valid and keeps every mesh listed in `keep` (default: all earlier meshes) */
function commit(before: Assembly, after: Assembly, note?: string, keep?: Set<string>): Result {
  const P = validate(after);
  if (P.length) return { ok: false, reason: P[0].message, code: P[0].code };
  const now = new Set(meshes(after).map(([g, h]) => meshKey(g, h)));
  const lost = meshes(before).filter(([g, h]) => (keep ? keep.has(meshKey(g, h)) : partById(after, g.id) && partById(after, h.id)) && !now.has(meshKey(g, h)));
  if (lost.length) {
    const [g, h] = lost[0];
    const A = axleOf(after, g.axle), B = axleOf(after, h.axle);
    return { ok: false, code: 'breaks-mesh', reason: `That would pull ${partName(before, g)} out of mesh with ${partName(before, h)}${A && B ? ` (centre distance ${fmt(distMm(A, B))} mm instead of ${pitchR(g) + pitchR(h)} mm)` : ''}. Meshed gears constrain their axles: remove one of them first, or use “Snap a gear”.` };
  }
  return { ok: true, asm: after, note };
}

export function addAxle(a: Assembly, x: number, y: number): Result {
  const b = clone(a); b.axles.push({ id: nextId(a, 'x'), x, y });
  return commit(a, b, `Added ${shaftName(b, b.axles[b.axles.length - 1].id)} at (${x}, ${y}).`);
}
type NewPart = Part extends infer P ? (P extends Part ? Omit<P, 'id'> : never) : never;
export function addPart(a: Assembly, part: NewPart): Result {
  const b = clone(a); const p = { ...part, id: nextId(a, 'p') } as Part; b.parts.push(p);
  const r = commit(a, b);
  if (!r.ok) return r;
  const m = meshes(b).filter(([g, h]) => g.id === p.id || h.id === p.id);
  return { ok: true, asm: b, note: `Added ${partName(b, p)}${m.length ? `; it meshes with ${m.map(([g, h]) => partName(b, g.id === p.id ? h : g)).join(' and ')}` : ''}.` };
}

/** grid offsets (i, j) at exactly `mm` millimetres, if any */
export function exactOffsets(mm: number): [number, number][] {
  if (mm % GRID_MM) return [];
  const K = mm / GRID_MM, out: [number, number][] = [];
  for (let i = -K; i <= K; i++) { const j2 = K * K - i * i, j = Math.round(Math.sqrt(j2)); if (j * j === j2) { out.push([i, j]); if (j) out.push([i, -j]); } }
  return out;
}
const angDiff = (p: number, q: number) => { const d = Math.abs(((p - q) % 360 + 360) % 360); return Math.min(d, 360 - d); };

/** place a new gear on a new axle so that its pitch circle touches `target` in the direction `dirDeg` (0 = right, 90 = up) */
export function snapGear(a: Assembly, targetId: string, teeth: number, module: number, dirDeg: number): Result {
  const t = partById(a, targetId);
  if (!t || t.kind !== 'gear') return { ok: false, code: 'snap-target', reason: 'Snap a new gear to an existing gear: select a gear first.' };
  const D = pitchR(t) + (module * teeth) / 2;
  const T = axleOf(a, t.axle)!;
  const offs = exactOffsets(D).sort((p, q) => angDiff((Math.atan2(p[1], p[0]) * 180) / Math.PI, dirDeg) - angDiff((Math.atan2(q[1], q[0]) * 180) / Math.PI, dirDeg));
  const best = offs[0];
  if (!best || angDiff((Math.atan2(best[1], best[0]) * 180) / Math.PI, dirDeg) > 22.5) {
    return { ok: false, code: 'snap-none', reason: `No grid position lies exactly ${fmt(D)} mm from ${partName(a, t)} in that direction, so the pitch circles could not touch there. Try another direction${offs.length ? ` (exact positions exist at ${[...new Set(offs.map((o) => Math.round((Math.atan2(o[1], o[0]) * 180) / Math.PI)))].slice(0, 8).join('°, ')}°)` : ''}.` };
  }
  const x = T.x + best[0], y = T.y + best[1];
  if (a.axles.some((q) => q.x === x && q.y === y)) return { ok: false, code: 'snap-occupied', reason: `The exact meshing position (${x}, ${y}) already has an axle. Add the gear to that shaft instead, or choose another direction.` };
  const b = clone(a); const ax = nextId(a, 'x'); b.axles.push({ id: ax, x, y });
  const g: Gear = { id: nextId(a, 'p'), kind: 'gear', axle: ax, teeth, module, layer: t.layer }; b.parts.push(g);
  const r = commit(a, b);
  if (!r.ok) return r;
  return { ok: true, asm: b, note: `Snapped ${partName(b, g)} onto ${shaftName(b, ax)} at (${x}, ${y}), ${fmt(D)} mm from ${partName(b, t)}: the pitch circles touch and the gears mesh.` };
}

/** place a gear on a new axle at (x, y) and require it to mesh with `targetId` */
export function placeGearMeshing(a: Assembly, targetId: string, x: number, y: number, teeth: number, module: number): Result {
  const t = partById(a, targetId);
  if (!t || t.kind !== 'gear') return { ok: false, code: 'snap-target', reason: 'Choose a gear to mesh with.' };
  const T = axleOf(a, t.axle)!, need = pitchR(t) + (module * teeth) / 2;
  const d = distMm(T, { id: '', x, y });
  if (module !== t.module && Math.abs(d - need) < 1e-9) return { ok: false, code: 'module', reason: `The pitch circles would touch, but ${partName(a, t)} has module ${t.module} mm teeth and the new gear module ${module} mm. Teeth of different sizes cannot mesh: the pitch must be the same on both wheels.` };
  if (Math.abs(d - need) > 1e-9) {
    const alt = snapGear(a, targetId, teeth, module, (Math.atan2(y - T.y, x - T.x) * 180) / Math.PI);
    return { ok: false, code: 'no-touch', reason: `These pitch circles do not touch: the centres would be ${fmt(d)} mm apart, but the pitch radii (${pitchR(t)} + ${fmt((module * teeth) / 2)} mm) add up to ${fmt(need)} mm, so ${d > need ? `there is a ${fmt(d - need)} mm gap and no tooth would engage` : `they overlap by ${fmt(need - d)} mm and the teeth would collide`}.${alt.ok ? ' “Snap a gear” finds an exact position in that direction.' : ''}` };
  }
  const b1 = addAxle(a, x, y); if (!b1.ok) return b1;
  const ax = b1.asm.axles[b1.asm.axles.length - 1].id;
  return addPart(b1.asm, { kind: 'gear', axle: ax, teeth, module, layer: t.layer });
}

/** a quick check of two existing gears */
export function checkMesh(a: Assembly, gId: string, hId: string): { ok: boolean; message: string } {
  const g = partById(a, gId), h = partById(a, hId);
  if (!g || !h || g.kind !== 'gear' || h.kind !== 'gear') return { ok: false, message: 'Only gears mesh; join pulleys with a belt.' };
  if (meshes(a).some(([p, q]) => meshKey(p, q) === meshKey(g, h))) return { ok: true, message: `${partName(a, g)} and ${partName(a, h)} mesh.` };
  if (g.axle === h.axle) return { ok: false, message: `${partName(a, g)} and ${partName(a, h)} share an axle; they already turn together.` };
  if (g.layer !== h.layer) return { ok: false, message: `${partName(a, g)} and ${partName(a, h)} are in different planes; their teeth never meet.` };
  const d = distMm(axleOf(a, g.axle)!, axleOf(a, h.axle)!), s = pitchR(g) + pitchR(h);
  if (Math.abs(d - s) < 1e-9) return { ok: false, message: `The pitch circles touch, but the modules differ (${g.module} and ${h.module} mm). Teeth of different sizes cannot mesh.` };
  return { ok: false, message: `${partName(a, g)} and ${partName(a, h)} do not mesh: their pitch circles do not touch (centres ${fmt(d)} mm apart; the pitch radii add up to ${s} mm).` };
}

export function moveAxle(a: Assembly, axleId: string, dx: number, dy: number): Result {
  const b = clone(a); const x = axleOf(b, axleId); if (!x) return { ok: false, code: 'missing', reason: 'Select a shaft to move.' };
  x.x += dx; x.y += dy;
  return commit(a, b, `Moved ${shaftName(b, axleId)} to (${x.x}, ${x.y}).`);
}

/** swap a gear's tooth count and slide one axle along the line of centres so the mesh is kept */
export function swapGear(a: Assembly, gearId: string, teeth: number): Result {
  const g = partById(a, gearId);
  if (!g || g.kind !== 'gear') return { ok: false, code: 'swap-target', reason: 'Select a gear to swap.' };
  if (g.teeth === teeth) return { ok: false, code: 'swap-same', reason: `${partName(a, g)} already has ${teeth} teeth.` };
  const mates = meshes(a).filter(([p, q]) => p.id === g.id || q.id === g.id).map(([p, q]) => (p.id === g.id ? q : p));
  const b = clone(a); (partById(b, gearId) as Gear).teeth = teeth;
  if (mates.length === 0) return commit(a, b, `Swapped to ${teeth} teeth.`);
  if (mates.length > 1) return { ok: false, code: 'swap-two', reason: `${partName(a, g)} meshes with ${mates.length} gears; changing its size would pull it out of at least one of them. Remove a neighbour first.` };
  const m = mates[0];
  const meshCount = (axle: string) => meshes(a).filter(([p, q]) => p.axle === axle || q.axle === axle).length + a.belts.filter((bl) => [bl.a, bl.b].some((id) => axleIdOf(partById(a, id)) === axle)).length;
  const moveOwn = !a.drives.some((d) => d.axle === g.axle) && meshCount(g.axle) === 1;
  const moving = moveOwn ? g.axle : m.axle, fixed = moveOwn ? m.axle : g.axle;
  if (!moveOwn && (meshCount(m.axle) > 1 || a.drives.some((d) => d.axle === m.axle))) return { ok: false, code: 'swap-fixed', reason: `Both shafts of this mesh are held by other connections, so neither can move to fit a ${teeth}-tooth gear.` };
  const F = axleOf(a, fixed)!, M = axleOf(b, moving)!;
  const D0 = pitchR(g) + pitchR(m), D1 = (g.module * teeth) / 2 + pitchR(m);
  const ux = (M.x - F.x) / (D0 / GRID_MM), uy = (M.y - F.y) / (D0 / GRID_MM);
  const nx = F.x + (ux * D1) / GRID_MM, ny = F.y + (uy * D1) / GRID_MM;
  if (Math.abs(nx - Math.round(nx)) > 1e-9 || Math.abs(ny - Math.round(ny)) > 1e-9) return { ok: false, code: 'swap-grid', reason: `With ${teeth} teeth the shafts would need to be ${fmt(D1)} mm apart along a slanting line that has no grid position. Re-snap the gear instead.` };
  M.x = Math.round(nx); M.y = Math.round(ny);
  return commit(a, b, `Swapped ${partName(a, g)} for ${teeth} teeth; ${shaftName(b, moving)} slid to (${M.x}, ${M.y}) to keep the mesh.`);
}

/** put an idler gear between two meshing gears on the line of centres and slide the far shaft out to make room */
export function addIdler(a: Assembly, gearId: string, teeth = 12): Result {
  const g = partById(a, gearId);
  if (!g || g.kind !== 'gear') return { ok: false, code: 'idler-target', reason: 'Select the driving gear of a mesh to add an idler after it.' };
  const r0 = a.drives[0] ? reach(a, a.drives[0].axle) : null;
  const mates = meshes(a).filter(([p, q]) => p.id === g.id || q.id === g.id).map(([p, q]) => (p.id === g.id ? q : p))
    .filter((m) => !r0 || (r0.contacts.get(m.axle) ?? 0) > (r0.contacts.get(g.axle) ?? 0));
  if (mates.length !== 1) return { ok: false, code: 'idler-mate', reason: `${partName(a, g)} must drive exactly one gear further from the drive for an idler to go between them.` };
  const m = mates[0], G0 = axleOf(a, g.axle)!, M0 = axleOf(a, m.axle)!;
  const ri = (g.module * teeth) / 2, D0 = pitchR(g) + pitchR(m);
  const ux = (M0.x - G0.x) / (D0 / GRID_MM), uy = (M0.y - G0.y) / (D0 / GRID_MM);
  const ix = G0.x + (ux * (pitchR(g) + ri)) / GRID_MM, iy = G0.y + (uy * (pitchR(g) + ri)) / GRID_MM;
  if ([ix, iy].some((v) => Math.abs(v - Math.round(v)) > 1e-9)) return { ok: false, code: 'idler-grid', reason: 'This mesh lies on a slanting line with no grid position for the idler.' };
  // slide the far side (the mate's whole connected branch away from the drive) by the idler's diameter
  const shift = (2 * ri) / GRID_MM;
  const b = clone(a);
  const E = edges(a);
  const branch = new Set<string>([m.axle]); const st = [m.axle];
  while (st.length) { const u = st.pop()!; for (const e of E.get(u) ?? []) if (e.to !== g.axle && !branch.has(e.to)) { branch.add(e.to); st.push(e.to); } }
  if (branch.has(g.axle)) return { ok: false, code: 'idler-loop', reason: 'The far side connects back to the driving gear; there is no room to slide it out.' };
  for (const x of b.axles) if (branch.has(x.id)) { x.x = Math.round(x.x + ux * shift); x.y = Math.round(x.y + uy * shift); }
  const ax = nextId(a, 'x'); b.axles.push({ id: ax, x: Math.round(ix), y: Math.round(iy) });
  const idl: Gear = { id: nextId(a, 'p'), kind: 'gear', axle: ax, teeth, module: g.module, layer: g.layer }; b.parts.push(idl);
  const keep = new Set(meshes(a).filter(([p, q]) => meshKey(p, q) !== meshKey(g, m)).map(([p, q]) => meshKey(p, q)));
  const r = commit(a, b, undefined, keep);
  if (!r.ok) return r;
  return { ok: true, asm: b, note: `Added an idler, ${partName(b, idl)}, between ${partName(b, g)} and ${partName(b, m)}; the far side slid ${fmt(2 * ri)} mm outward.` };
}

/** turn a part: levers and linkages by 15°, ramps by 5°; a gear walks round the gear it meshes with to the next exact grid position */
export function rotatePart(a: Assembly, id: string): Result {
  const p = partById(a, id);
  if (!p) return { ok: false, code: 'missing', reason: 'Select a part to rotate.' };
  const b = clone(a); const q = partById(b, id)!;
  if (q.kind === 'lever' || q.kind === 'linkage') { q.angle = (q.angle + 15) % 360; return commit(a, b, `Turned ${partName(b, q)} to ${q.angle}°.`); }
  if (q.kind === 'ramp') { q.angle = q.angle + 5 > 60 ? 5 : q.angle + 5; return commit(a, b, `Ramp angle ${q.angle}°.`); }
  if (q.kind !== 'gear') return { ok: false, code: 'rotate-kind', reason: 'Pulleys and drums turn with their shaft; rotate the drive instead.' };
  const mates = meshes(a).filter(([u, v]) => u.id === id || v.id === id).map(([u, v]) => (u.id === id ? v : u));
  const own = a.parts.filter((x) => x.kind !== 'ramp' && x.axle === q.axle).length;
  if (mates.length !== 1 || own > 1 || a.drives.some((d) => d.axle === q.axle) || a.load && axleIdOf(partById(a, a.load.drum)) === q.axle) return { ok: false, code: 'rotate-held', reason: 'Only a gear that sits alone on its shaft and meshes with one gear can be walked round it.' };
  const m = mates[0], M = axleOf(a, m.axle)!, P0 = axleOf(a, q.axle)!;
  const cur = (Math.atan2(P0.y - M.y, P0.x - M.x) * 180) / Math.PI;
  const offs = exactOffsets(pitchR(q) + pitchR(m)).map((o) => ({ o, ang: (((Math.atan2(o[1], o[0]) * 180) / Math.PI - cur) % 360 + 360) % 360 })).filter((x) => x.ang > 1e-6).sort((u, v) => u.ang - v.ang);
  for (const { o } of offs) {
    const c = clone(a); const X = axleOf(c, q.axle)!; X.x = M.x + o[0]; X.y = M.y + o[1];
    const r = commit(a, c, `Walked ${partName(c, q)} round ${partName(c, m)} to (${X.x}, ${X.y}).`);
    if (r.ok) return r;
  }
  return { ok: false, code: 'rotate-none', reason: 'No free exact position round that gear.' };
}

export function setDrive(a: Assembly, d: Drive): Result {
  const b = clone(a); b.drives.push(d);
  const r = commit(a, b);
  if (!r.ok) return r;
  return { ok: true, asm: b, note: `A ${d.type} now drives ${shaftName(b, d.axle)} at ${d.rpm} rpm with ${d.torque} N·m, ${d.dir === 1 ? 'clockwise' : 'anticlockwise'}.` };
}
export function replaceDrive(a: Assembly, d: Drive): Result {
  const b = clone(a); b.drives = [d];
  return commit(a, b, `Drive set on ${shaftName(b, d.axle)}.`);
}
export function setLoad(a: Assembly, drumId: string, mass: number): Result {
  const b = clone(a); b.load = { drum: drumId, mass };
  return commit(a, b, `Load ${mass} kg hung on ${label(b, drumId)}.`);
}
export function addBelt(a: Assembly, pId: string, qId: string): Result {
  const b = clone(a); b.belts.push({ id: nextId(a, 'b'), a: pId, b: qId });
  return commit(a, b, 'Belt added.');
}
export function toggleLock(a: Assembly, axleId: string): Result {
  const b = clone(a); const x = axleOf(b, axleId); if (!x) return { ok: false, code: 'missing', reason: 'Select a shaft.' };
  x.locked = !x.locked; if (!x.locked) delete x.locked;
  return commit(a, b, `${shaftName(b, axleId)} ${x.locked ? 'locked to the frame' : 'free to turn'}.`);
}
/** remove a part, an axle (with everything on it), a belt, or the drive/load on a shaft */
export function remove(a: Assembly, id: string): Result {
  const b = clone(a);
  if (axleOf(a, id)) {
    const gone = new Set(a.parts.filter((p) => p.kind !== 'ramp' && p.axle === id).map((p) => p.id));
    b.axles = b.axles.filter((x) => x.id !== id); b.parts = b.parts.filter((p) => !gone.has(p.id));
    b.belts = b.belts.filter((x) => !gone.has(x.a) && !gone.has(x.b)); b.drives = b.drives.filter((d) => d.axle !== id);
    if (b.load && gone.has(b.load.drum)) b.load = null;
    return commit(a, b, `Removed ${shaftName(a, id)} and its parts.`, new Set());
  }
  if (partById(a, id)) {
    b.parts = b.parts.filter((p) => p.id !== id); b.belts = b.belts.filter((x) => x.a !== id && x.b !== id);
    if (b.load?.drum === id) b.load = null;
    return commit(a, b, `Removed ${partName(a, partById(a, id)!)}.`, new Set());
  }
  if (a.belts.some((x) => x.id === id)) { b.belts = b.belts.filter((x) => x.id !== id); return commit(a, b, 'Removed the belt.', new Set()); }
  return { ok: false, code: 'missing', reason: 'Nothing selected to remove.' };
}
export function removeDrive(a: Assembly): Result { const b = clone(a); b.drives = []; return commit(a, b, 'Removed the drive.', new Set()); }

// ------------------------------------------------------------------ description: JSON and a short address string
/**
 * Short form for the address: items joined by "_", fields by ".", whole numbers only.
 *   a x.y | A x.y (locked axle)            g axle.teeth.module.layer      p axle.radius.layer (pulley)
 *   d axle.radius.layer (drum or wheel)    l axle.effort.load.angle      k axle.crank.coupler.rocker.ground.angle
 *   r x.y.angle.length (ramp)             b part.part (belt)            m|c axle.rpm.torque×10.dir (motor | crank; dir 1 cw, 0 ccw)
 *   w part.mass×10 (load on a drum)
 * Axle and part references are positions in their lists.
 */
export function encode(a: Assembly): string {
  const ax = (id: string) => a.axles.findIndex((x) => x.id === id), pt = (id: string) => a.parts.findIndex((x) => x.id === id);
  const out: string[] = a.axles.map((x) => `${x.locked ? 'A' : 'a'}${x.x}.${x.y}`);
  for (const p of a.parts) {
    switch (p.kind) {
      case 'gear': out.push(`g${ax(p.axle)}.${p.teeth}.${p.module}.${p.layer}`); break;
      case 'pulley': out.push(`p${ax(p.axle)}.${p.radius}.${p.layer}`); break;
      case 'drum': out.push(`d${ax(p.axle)}.${p.radius}.${p.layer}`); break;
      case 'lever': out.push(`l${ax(p.axle)}.${p.effort}.${p.load}.${p.angle}`); break;
      case 'linkage': out.push(`k${ax(p.axle)}.${p.crank}.${p.coupler}.${p.rocker}.${p.ground}.${p.angle}`); break;
      case 'ramp': out.push(`r${p.x}.${p.y}.${p.angle}.${p.length}`); break;
    }
  }
  for (const b of a.belts) out.push(`b${pt(b.a)}.${pt(b.b)}`);
  for (const d of a.drives) out.push(`${d.type === 'motor' ? 'm' : 'c'}${ax(d.axle)}.${Math.round(d.rpm)}.${Math.round(d.torque * 10)}.${d.dir === 1 ? 1 : 0}`);
  if (a.load) out.push(`w${pt(a.load.drum)}.${Math.round(a.load.mass * 10)}`);
  return out.join('_');
}

export function decode(s: string): Assembly | null {
  if (!s) return clone(EMPTY);
  if (s.length > 2000 || !/^[aAgpdlkrbmcw0-9.\-_]+$/.test(s)) return null;
  const a: Assembly = clone(EMPTY);
  const items = s.split('_');
  const axIds: string[] = [], ptIds: string[] = [];
  const nums = (t: string, n: number) => { const f = t.split('.'); if (f.length !== n || f.some((v) => !/^-?\d+$/.test(v))) return null; return f.map(Number); };
  for (const it of items) if (it[0] === 'a' || it[0] === 'A') { const f = nums(it.slice(1), 2); if (!f) return null; const id = `x${axIds.length + 1}`; axIds.push(id); a.axles.push({ id, x: f[0], y: f[1], ...(it[0] === 'A' ? { locked: true } : {}) }); }
  const AX = (i: number) => axIds[i];
  for (const it of items) {
    const t = it[0], body = it.slice(1); const id = `p${ptIds.length + 1}`;
    let p: Part | null = null;
    if (t === 'g') { const f = nums(body, 4); if (!f || !AX(f[0])) return null; p = { id, kind: 'gear', axle: AX(f[0]), teeth: f[1], module: f[2], layer: f[3] }; }
    else if (t === 'p' || t === 'd') { const f = nums(body, 3); if (!f || !AX(f[0])) return null; p = { id, kind: t === 'p' ? 'pulley' : 'drum', axle: AX(f[0]), radius: f[1], layer: f[2] }; }
    else if (t === 'l') { const f = nums(body, 4); if (!f || !AX(f[0])) return null; p = { id, kind: 'lever', axle: AX(f[0]), effort: f[1], load: f[2], angle: f[3] }; }
    else if (t === 'k') { const f = nums(body, 6); if (!f || !AX(f[0])) return null; p = { id, kind: 'linkage', axle: AX(f[0]), crank: f[1], coupler: f[2], rocker: f[3], ground: f[4], angle: f[5] }; }
    else if (t === 'r') { const f = nums(body, 4); if (!f) return null; p = { id, kind: 'ramp', x: f[0], y: f[1], angle: f[2], length: f[3] }; }
    if (p) { if ('layer' in p && (p.layer < 0 || p.layer >= LAYERS)) return null; ptIds.push(id); a.parts.push(p); }
  }
  for (const it of items) {
    const t = it[0], body = it.slice(1);
    if (t === 'b') { const f = nums(body, 2); if (!f || !ptIds[f[0]] || !ptIds[f[1]]) return null; a.belts.push({ id: `b${a.belts.length + 1}`, a: ptIds[f[0]], b: ptIds[f[1]] }); }
    else if (t === 'm' || t === 'c') { const f = nums(body, 4); if (!f || !AX(f[0])) return null; a.drives.push({ axle: AX(f[0]), type: t === 'm' ? 'motor' : 'crank', rpm: f[1], torque: f[2] / 10, dir: f[3] === 1 ? 1 : -1 }); }
    else if (t === 'w') { const f = nums(body, 2); if (!f || !ptIds[f[0]]) return null; a.load = { drum: ptIds[f[0]], mass: f[1] / 10 }; }
  }
  return a;
}

/** rebuild from a pasted description: the JSON form or the short address form */
export function parseDescription(text: string): { ok: true; asm: Assembly } | { ok: false; reason: string } {
  const t = text.trim();
  let a: Assembly | null = null;
  if (t.startsWith('{')) {
    try {
      const j = JSON.parse(t);
      if (!j || !Array.isArray(j.axles) || !Array.isArray(j.parts)) return { ok: false, reason: 'The description needs “axles” and “parts” lists.' };
      a = { axles: j.axles, parts: j.parts, belts: Array.isArray(j.belts) ? j.belts : [], drives: Array.isArray(j.drives) ? j.drives : [], load: j.load ?? null };
      // round-trip through the short form: drops unknown fields and checks every reference
      a = decode(encode(a));
      if (!a) return { ok: false, reason: 'A part refers to an axle or part that is not in the description.' };
    } catch { return { ok: false, reason: 'That is not valid JSON.' }; }
  } else a = decode(t.replace(/^asm=/, ''));
  if (!a) return { ok: false, reason: 'The short description could not be read: check the item letters and that every field is a whole number.' };
  const P = validate(a);
  if (P.length) return { ok: false, reason: P[0].message };
  return { ok: true, asm: a };
}
export const toJSON = (a: Assembly) => JSON.stringify(a);

// ------------------------------------------------------------------ presets
/**
 * The geared winch: a motor turns a 12-tooth pinion on shaft 1, which drives a 36-tooth gear on shaft 2; behind that
 * gear, on the same shaft, a 15 mm drum winds the rope of a 20 kg load. The figures are chosen for the lesson, not
 * taken from a real winch.
 */
export const WINCH = 'a0.0_a8.0_g0.12.1.0_g1.36.1.0_d1.15.1_m0.60.15.1_w2.200';
/** two gears and a drive, ready for the third gear that would close a locked ring */
export const RING_START = 'a6.0_a0.0_g0.24.1.0_g1.12.1.0_m0.60.20.1';
export const RING_THIRD = { teeth: 36, x: 0, y: 8 };
export const winch = () => decode(WINCH)!;
