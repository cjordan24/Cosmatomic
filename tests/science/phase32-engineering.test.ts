/**
 * Phase 32, Stage 8 — Engineering: build a working machine (src/core/engineering/assembly.ts).
 */
import { describe, expect, it } from 'vitest';
import {
  EMPTY, G, RING_START, RING_THIRD, WINCH, addAxle, addBelt, addIdler, addPart, analyse, checkMesh, decode, encode, exactOffsets,
  meshes, moveAxle, parseDescription, placeGearMeshing, remove, rotatePart, rpmToRadS, setDrive, setLoad, snapGear, swapGear,
  toJSON, toggleLock, validate, winch, type Assembly, type Result,
} from '@/core/engineering/assembly';

const ok = (r: Result): Assembly => { if (!r.ok) throw new Error(r.reason); return r.asm; };
const pair = (): Assembly => ok(setDrive(ok(snapGear(ok(addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'gear', axle: 'x1', teeth: 12, module: 1, layer: 0 })), 'p1', 36, 1, 0)), { axle: 'x1', type: 'motor', rpm: 3000, torque: 10, dir: 1 }));

describe('ideal external gears: 12 driving 36', () => {
  it('reverses the direction, turns at exactly one third of the speed and gives exactly three times the torque', () => {
    const a = pair();
    expect(meshes(a)).toHaveLength(1);
    const an = analyse(a);
    const [inp, out] = [an.rows.find((r) => r.axle === 'x1')!, an.rows.find((r) => r.axle === 'x2')!];
    expect(inp.dir).toBe('clockwise'); expect(out.dir).toBe('anticlockwise');
    expect(out.ratio).toEqual({ sign: -1, num: 1, den: 3 });
    expect(out.rpm).toBe(1000); expect(out.rpm * 3).toBe(inp.rpm);
    expect(out.torque).toBe(30); expect(out.torque).toBe(3 * inp.torque);
  });
  it('keeps the power: τω is the same on both shafts, and so is the work per turn of the drive', () => {
    const an = analyse(pair());
    const [i, o] = an.rows;
    expect(o.torque * rpmToRadS(o.rpm)).toBeCloseTo(i.torque * rpmToRadS(i.rpm), 9);
    expect(o.power).toBeCloseTo(10 * rpmToRadS(3000), 9); expect(o.workPerTurn).toBeCloseTo(10 * 2 * Math.PI, 12);
  });
  it('losses are separate: η per mesh scales power and torque but not speed or direction', () => {
    const an = analyse(pair(), 0.9);
    const o = an.rows.find((r) => r.axle === 'x2')!;
    expect(o.rpm).toBe(1000); expect(o.dir).toBe('anticlockwise');
    expect(o.torque).toBe(30); expect(o.torqueLoss).toBeCloseTo(27, 12); expect(o.powerLoss).toBeCloseTo(0.9 * o.power, 9);
  });
});

describe('snapping and the grid', () => {
  it('snap puts the new axle exactly r₁ + r₂ away (24 mm = 8 grid steps for 12 and 36 teeth)', () => {
    const a = pair(); expect(a.axles[1]).toMatchObject({ x: 8, y: 0 });
    expect(exactOffsets(30)).toContainEqual([6, 8]);
  });
  it('snap in a direction with no exact grid position is refused with a reason', () => {
    const a = ok(addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'gear', axle: 'x1', teeth: 12, module: 1, layer: 0 }));
    const r = snapGear(a, 'p1', 12, 1, 45); // 12 mm = 4 steps; no lattice point on the diagonal
    expect(r.ok).toBe(false); if (!r.ok) expect(r.reason).toMatch(/No grid position/);
  });
});

describe('impossible connections are rejected with an explanation', () => {
  it('pitch circles that do not touch', () => {
    const a = ok(addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'gear', axle: 'x1', teeth: 12, module: 1, layer: 0 }));
    const r = placeGearMeshing(a, 'p1', 9, 0, 36, 1);
    expect(r.ok).toBe(false); if (!r.ok) { expect(r.code).toBe('no-touch'); expect(r.reason).toMatch(/27 mm apart.*24 mm.*3 mm gap/); }
    expect(placeGearMeshing(a, 'p1', 8, 0, 36, 1).ok).toBe(true);
  });
  it('mismatched module', () => {
    const a = ok(addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'gear', axle: 'x1', teeth: 12, module: 1, layer: 0 }));
    const r = snapGear(a, 'p1', 12, 2, 0); // 6 + 12 = 18 mm: pitch circles touch, teeth differ
    expect(r.ok).toBe(false); if (!r.ok) { expect(r.code).toBe('module'); expect(r.reason).toMatch(/different modules/); }
  });
  it('two drives on one train', () => {
    const r = setDrive(pair(), { axle: 'x2', type: 'crank', rpm: 60, torque: 5, dir: 1 });
    expect(r.ok).toBe(false); if (!r.ok) { expect(r.code).toBe('two-drives'); expect(r.reason).toMatch(/Two drives on one train/); }
  });
  it('a locked loop of three meshing gears', () => {
    const a = decode(RING_START)!;
    expect(validate(a)).toEqual([]);
    const b = ok(addAxle(a, RING_THIRD.x, RING_THIRD.y));
    const r = addPart(b, { kind: 'gear', axle: b.axles[2].id, teeth: RING_THIRD.teeth, module: 1, layer: 0 });
    expect(r.ok).toBe(false); if (!r.ok) { expect(r.code).toBe('locked-loop'); expect(r.reason).toMatch(/closed ring of 3 meshing gears/); }
  });
  it('gears that would collide, a lever on a driven shaft, and a linkage whose crank cannot turn', () => {
    const a = ok(addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'gear', axle: 'x1', teeth: 36, module: 1, layer: 0 }));
    const r = placeGearMeshing(a, 'p1', 5, 0, 12, 1); expect(r.ok).toBe(false); if (!r.ok) expect(r.reason).toMatch(/overlap/);
    const l = addPart(pair(), { kind: 'lever', axle: 'x2', effort: 100, load: 50, angle: 0 }); expect(l.ok).toBe(false);
    const k = addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'linkage', axle: 'x1', crank: 40, coupler: 100, rocker: 30, ground: 120, angle: 0 });
    expect(k.ok).toBe(false); if (!k.ok) expect(k.code).toBe('grashof');
    expect(addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'linkage', axle: 'x1', crank: 20, coupler: 70, rocker: 50, ground: 60, angle: 0 }).ok).toBe(true);
  });
  it('moving a meshed axle out of mesh is refused (meshes constrain axles)', () => {
    const r = moveAxle(pair(), 'x2', 1, 0); expect(r.ok).toBe(false); if (!r.ok) expect(r.code).toBe('breaks-mesh');
  });
  it('checkMesh explains', () => {
    expect(checkMesh(pair(), 'p1', 'p2').ok).toBe(true);
  });
});

describe('the geared winch (do=winch)', () => {
  it('lifts with 12 → 36; power path runs drive → pinion → gear → drum', () => {
    const an = analyse(winch(), 0.95);
    expect(an.problems).toEqual([]);
    expect(an.path).toEqual(['x1', 'x2']);
    expect([...an.pathParts].sort()).toEqual(['p1', 'p2', 'p3']);
    expect(an.load.status).toBe('lifts');
    expect(an.load.torqueNeeded).toBeCloseTo(20 * G * 0.015, 12);
    expect(an.load.torqueIdeal).toBeCloseTo(4.5, 12);
    expect(an.load.liftPower).toBeCloseTo(20 * G * an.load.ropeSpeed, 12);
  });
  it('swap 36 → 24: twice the speed, ideally still lifts, but stalls after a 95 % mesh', () => {
    const s = ok(swapGear(winch(), 'p2', 24));
    expect(s.axles[1]).toMatchObject({ x: 6, y: 0 });
    const ideal = analyse(s, 1), lossy = analyse(s, 0.95);
    expect(ideal.rows[1].rpm).toBe(30); expect(ideal.load.status).toBe('lifts');
    expect(lossy.load.status).toBe('stalls'); expect(lossy.load.liftsIdeal).toBe(true);
  });
  it('add an idler: same speed and torque as 12 → 36, but the drum turns the other way and lowers', () => {
    const s = ok(addIdler(winch(), 'p1'));
    const an = analyse(s, 1);
    const drum = an.rows.find((r) => r.axle === 'x2')!;
    expect(drum.rpm).toBe(20); expect(drum.torque).toBeCloseTo(4.5, 12); expect(drum.dir).toBe('clockwise');
    expect(an.load.status).toBe('lowers');
    expect(analyse(s, 0.9).rows.find((r) => r.axle === 'x2')!.contacts).toBe(2);
  });
  it('a locked shaft in the train jams it', () => {
    expect(analyse(ok(toggleLock(winch(), 'x2'))).load.status).toBe('jammed');
  });
});

describe('the assembly description', () => {
  it('short address form and JSON both rebuild the same machine', () => {
    const a = winch();
    expect(encode(a)).toBe(WINCH);
    expect(decode(encode(a))).toEqual(a);
    const j = parseDescription(toJSON(a)); expect(j.ok && encode(j.asm)).toBe(WINCH);
    const s = parseDescription(`asm=${WINCH}`); expect(s.ok && encode(s.asm)).toBe(WINCH);
    expect(parseDescription('zz').ok).toBe(false);
    expect(parseDescription('{"axles":[],"parts":[{"kind":"gear","axle":"nope","teeth":12,"module":1,"layer":0}]}').ok).toBe(false);
  });
  it('remove, belts, load, rotate', () => {
    expect(ok(remove(winch(), 'x2')).parts).toHaveLength(1);
    let a = ok(addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'pulley', axle: 'x1', radius: 12, layer: 0 }));
    a = ok(addPart(ok(addAxle(a, 20, 0)), { kind: 'pulley', axle: 'x2', radius: 24, layer: 0 }));
    a = ok(addBelt(a, 'p1', 'p2'));
    a = ok(setDrive(a, { axle: 'x1', type: 'crank', rpm: 60, torque: 2, dir: 1 }));
    const r = analyse(a).rows.find((x) => x.axle === 'x2')!;
    expect(r.dir).toBe('clockwise'); expect(r.rpm).toBe(30); expect(r.torque).toBe(4);
    expect(setLoad(a, 'p1', 5).ok).toBe(false); // a load needs a drum
    const g = ok(snapGear(ok(addPart(ok(addAxle(EMPTY, 0, 0)), { kind: 'gear', axle: 'x1', teeth: 12, module: 1, layer: 0 })), 'p1', 12, 1, 0));
    const turned = ok(rotatePart(g, 'p2')); expect(meshes(turned)).toHaveLength(1); expect(turned.axles[1]).not.toEqual(g.axles[1]);
  });
});
