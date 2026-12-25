/** 3D scenes for #/spectral/camera (one per tab). Placement only: every number comes from core/physics/optics/camera.ts. */
import {
  airyDiameter, atPlane, blurDiameter, cameraLens, coatedReflectance, depthLimits, filmDensity, halationRadius, lensPair, nyquist, paraxialFocus,
  pinholeRadius, pinholeSpot, quarterWave, rayThroughStop, spotDiagram, traceSystem, tracePolygon, type P3,
} from '@/core/physics/optics/camera';
import { airyIntensityFast } from '@/core/physics/optics/telescopes';
import { fresnel } from '@/core/physics/optics/polarisation';
import { aliasFrequency } from '@/core/physics/signals/dsp';
import type { Vec2 } from '@/core/physics/optics/geometric';
import { curveOf, lin, logPos, logSpan, span, surfaceOf, type Layer, type S9Result, type V3 } from './spec';

const f4 = (v: number) => (Number.isFinite(v) ? Number(v.toPrecision(4)).toString() : '∞');
const DEG = Math.PI / 180, GOLD = '#f5c76b', CYAN = '#7df9ff', PINK = '#ff7a90', GREY = '#5d6a8c';
const box = (v: number) => Math.min(1.5, Math.max(-0.5, v));

export function camPinhole(D: number, d: number, wl: number): S9Result {
  const s = pinholeSpot(wl * 1e-6, D, d), layers: Layer[] = [], h = Math.min(0.12, D * 0.1);
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; for (const [y, z] of [[0.85, 0.3], [0.2, 0.6]]) layers.push({ kind: 'curve', color: y > 0.5 ? GOLD : CYAN, pts: [[0, y, z], [0.5, 0.5 + h * Math.cos(a), 0.5 + h * Math.sin(a)], [1, box(1 - y + 2 * h * Math.cos(a)), box(1 - z + 2 * h * Math.sin(a))]] }); }
  layers.push({ kind: 'curve', color: GREY, pts: [[0.5, 0, 0], [0.5, 1, 0], [0.5, 1, 1], [0.5, 0, 1], [0.5, 0, 0]] }, { kind: 'curve', color: '#c9d4e8', pts: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1], [1, 0, 0]] });
  return { spec: { layers, axes: ['scene → hole → film', 'height', 'width'] }, readout: { label: 'Patch through the hole / diffraction disc', value: s.diffraction, text: `${f4(s.geometric)} / ${f4(s.diffraction)} mm (best hole ${f4(2 * pinholeRadius(wl * 1e-6, d))} mm)` }, description: 'Two points of a scene send thin cones of light through one small hole. The rays cross there, so the picture is upside down and left-right reversed. The width of the hole is exaggerated.' };
}
export function camAperture(f: number, N: number, s: number, c: number): S9Result {
  const xs = logSpan(s / 10, s * 10, 60), Ns = logSpan(1.4, 32, 32), b = (x: number, n: number) => Math.min(4 * c, blurDiameter(f, n, s, x) ?? 4 * c), L = depthLimits(f, N, s, c);
  const surf = surfaceOf(60, 32, (u, w) => b(xs[Math.round(u * 59)], Ns[Math.round(w * 31)]), false, 4 * c);
  const row: Layer = { kind: 'curve', color: '#ffffff', pts: xs.map((x, i) => [i / 59, b(x, N) / (4 * c) + 0.01, logPos(N, 1.4, 32)] as V3) };
  return { spec: { layers: [surf, row], axes: ['distance of the object (log)', 'blur circle', 'f-number (log)'] }, readout: { label: `Sharp from … to at f/${f4(N)}`, value: L ? L.near : NaN, text: L ? `${f4(L.near / 1000)} m to ${f4(L.far / 1000)}${L.far === Infinity ? '' : ' m'}` : 'no real image' }, description: 'The valley is the distance in focus. It widens as the f-number grows: a smaller stop makes every blur circle smaller. The white line is the chosen f-number; blur above four times the limit is cut off.' };
}
export function camAberrations(id: string, stop: number, D: number, w: number, shift: number): S9Result {
  const L = cameraLens(id, stop), F = paraxialFocus(L.S)!, x1 = F.x + shift, layers: Layer[] = [], yo = Math.tan(w * DEG) * 50, X = (x: number) => lin(x, -30, x1), Y = (y: number) => box(0.5 + (y - yo) / 60), Z = (z: number) => box(0.5 + z / 60);
  for (const [r, col] of [[1, PINK], [0.5, GOLD]] as [number, string][]) for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6, ray = rayThroughStop(L, w * DEG, (r * D * Math.cos(a)) / 2, (r * D * Math.sin(a)) / 2), t = ray && traceSystem(ray, L.S);
    if (!ray || !t?.out) continue;
    const pts: P3[] = [atPlane(ray, -30), ...t.path.slice(1), atPlane(t.out, x1)];
    layers.push({ kind: 'curve', color: col, width: 1, pts: pts.map((p) => [X(p[0]), Y(p[1]), Z(p[2])] as V3) });
  }
  const sp = spotDiagram(L, w * DEG, D, x1);
  layers.push({ kind: 'curve', color: GREY, pts: [[1, 0.2, 0.2], [1, 0.8, 0.2], [1, 0.8, 0.8], [1, 0.2, 0.8], [1, 0.2, 0.2]] });
  return { spec: { layers, axes: ['along the axis', 'height', 'width'] }, readout: { label: 'Spread of the spot (r.m.s.)', value: sp.rms * 1000, text: `${f4(sp.rms * 1000)} µm for f = 100 mm` }, description: 'Skew rays traced exactly through the lens for one distant point: pink from the edge of the stop, gold from half way in. A perfect lens would bring all of them to one point on the film.' };
}
export function camDistortion(ratio: (r: number) => number, corner: number): S9Result {
  const layers: Layer[] = [], P = (x: number, y: number, k: number, up: number): V3 => [0.5 + 0.42 * x * k, up, 0.5 + 0.42 * y * k];
  for (let i = -4; i <= 4; i++) for (const flip of [false, true]) {
    const line = (warp: boolean, up: number, color: string): Layer => ({ kind: 'curve', color, width: 1, pts: span(-1, 1, 25).map((t) => { const x = flip ? i / 4 : t, y = flip ? t : i / 4; return P(x, y, warp ? ratio(Math.hypot(x, y) / Math.SQRT2) : 1, up); }) });
    layers.push(line(false, 0.05, GREY), line(true, 0.8, GOLD));
  }
  return { spec: { layers, axes: ['width', 'object (below), image (above)', 'height'] }, readout: { label: 'Corner moved by', value: corner * 100, text: `${f4(corner * 100)} %` }, description: 'The grey net below is the true shape; the gold net above is the picture the lens makes of it, from principal rays traced exactly. The picture stays sharp: only the places are wrong.' };
}
export function camColour(rows: { nm: number; single: number; pair: number }[], f: number, colour: (nm: number) => string): S9Result {
  const all = rows.flatMap((r) => [r.single, r.pair]), lo = Math.min(...all), hi = Math.max(...all), layers: Layer[] = [];
  rows.forEach((r) => [r.single, r.pair].forEach((v, j) => { const x = 0.35 + 0.6 * lin(v, lo, hi), z = 0.25 + 0.5 * j; for (const s of [1, -1]) layers.push({ kind: 'curve', color: colour(r.nm), width: 1.2, pts: [[0, 0.5 + 0.4 * s, z], [x, 0.5, z]] }); }));
  const sp = (k: 'single' | 'pair') => Math.max(...rows.map((r) => r[k])) - Math.min(...rows.map((r) => r[k]));
  return { spec: { layers, axes: [`focus (spread enlarged; f = ${f4(f)} mm)`, 'height', 'one glass (front), two glasses (back)'] }, readout: { label: 'Spread of the foci, one glass / pair', value: sp('pair'), text: `${f4(sp('single'))} / ${f4(sp('pair'))} mm` }, description: 'Each colour comes to its own focus. In front, one glass; behind, the pair that brings the C and F lines together. The distances between the foci are greatly enlarged.' };
}
export function camTele(f1: number, f2: number, d: number): S9Result {
  const p = lensPair(f1, f2, d), ok = p && p.f > 0 && p.back > 0, L = Math.max(ok ? p.f : f1, d, ok ? p.length : 0) * 1.05, layers: Layer[] = [], ring = (x: number, r: number, color: string): Layer => ({ kind: 'curve', color, pts: span(0, 2 * Math.PI, 33).map((a) => [x / L, 0.5 + r * Math.cos(a), 0.5 + (r * Math.sin(a)) / 2] as V3) });
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, y = Math.cos(a), z = Math.sin(a) / 2, r1 = 0.4 * (1 - d / f1); const at = (x: number, r: number): V3 => [box(x / L), box(0.5 + r * y), box(0.5 + r * z)]; if (ok) layers.push({ kind: 'curve', color: GOLD, pts: [at(0, 0.4), at(d, r1), at(p.length, 0)] }, { kind: 'curve', color: GREY, pts: [at(d, r1), at(p.length - p.f, 0.4)] }); }
  layers.push(ring(0, 0.42, CYAN), ring(Math.min(d, L), 0.42 * Math.abs(1 - d / f1) + 0.04, PINK));
  return { spec: { layers, axes: ['along the axis', 'height', 'width'] }, readout: { label: 'Focal length / camera length', value: p?.f ?? NaN, text: ok ? `${f4(p.f)} / ${f4(p.length)} mm` : 'no real focus behind the pair' }, description: 'The blue lens gathers the light, the pink one spreads it a little. Carried back (grey), the final cone seems to come from a lens standing far in front: that distance is the focal length.' };
}
export function camCoating(nc: number, ng: number, wl0: number): S9Result {
  const R0 = ((ng - 1) / (ng + 1)) ** 2, tq = quarterWave(wl0, nc), R = (l: number, t: number) => coatedReflectance(nc, ng, t, l), top = Math.max(R0, R(550, tq)) * 1.05;
  const s = surfaceOf(50, 40, (u, w) => R(380 + 370 * u, 2 * tq * w), false, top);
  const c = curveOf(span(380, 750, 60), span(380, 750, 60).map((l) => R(l, tq)), 0.5, (x) => lin(x, 380, 750), top, '#ffffff');
  return { spec: { layers: [s, c], axes: ['wavelength 380–750 nm', 'reflected', 'thickness 0 to ½ wave'] }, readout: { label: `Reflected at ${f4(wl0)} nm, bare / coated`, value: R(wl0, tq) * 100, text: `${f4(R0 * 100)} / ${f4(R(wl0, tq) * 100)} %` }, description: 'Light reflected by one glass surface under a thin layer, against colour and layer thickness. The white line is the quarter-wave layer, where the two reflected waves are half a wave apart and weaken each other.' };
}
export function camPolariser(n: number, phi: number, al: number): S9Result {
  const g = (p: number, a: number) => { const r = fresnel(1, n, p * DEG); return r ? (r.Rs * Math.cos(a * DEG) ** 2 + r.Rp * Math.sin(a * DEG) ** 2) / 2 : 0.5; }, v = g(phi, al);
  const s = surfaceOf(45, 37, (u, w) => g(85 * u, 90 * w), false, 0.35);
  return { spec: { layers: [s, { kind: 'point', at: [lin(phi, 0, 85), Math.min(1, v / 0.35), al / 90], color: '#ffffff', label: 'here' }], axes: ['angle of incidence 0–85°', 'glare passed', 'filter turned 0–90°'] }, readout: { label: 'Glare that passes the filter', value: v * 100, text: `${f4(v * 100)} % of the light falling on the surface` }, description: 'Reflected light that passes a perfect polarising filter, against the angle of incidence and the turn of the filter. At the polarising angle the far edge touches zero: the glare can be removed completely.' };
}
export function camPrism(P: Vec2[] | null, n: number, tilt: number, mirrors: number[]): S9Result {
  const u: Vec2 = [Math.sin(tilt * DEG), Math.cos(tilt * DEG)], layers: Layer[] = [], M = (p: Vec2, z: number): V3 => [box(0.3 + p[0] / 4), box(0.25 + p[1] / 2.6), z];
  let turn = NaN;
  for (const z of [0.35, 0.5, 0.65]) for (const x of [0.35, 0.5, 0.65]) {
    const start: Vec2 = [x - 0.5 * u[0], -0.5 * u[1]];
    const t = P ? tracePolygon(P, n, start, u, mirrors) : { path: [start, [(1 - start[1] + start[0] * (u[1] / u[0] || 0)) / (1 + (u[1] / u[0] || 0)), 0] as Vec2], u: [-u[1], -u[0]] as Vec2, done: true };
    if (!P) { const k = (1 - start[0] - start[1]) / (u[0] + u[1]); t.path[1] = [start[0] + k * u[0], start[1] + k * u[1]]; }
    const e = t.path[t.path.length - 1]; if (t.done) t.path.push([e[0] + 0.8 * t.u[0], e[1] + 0.8 * t.u[1]]);
    layers.push({ kind: 'curve', color: GOLD, width: 1.2, pts: t.path.map((p) => M(p, z)) });
    if (t.done) turn = Math.acos(Math.max(-1, Math.min(1, u[0] * t.u[0] + u[1] * t.u[1]))) / DEG;
  }
  const poly: Vec2[] = P ?? [[1, 0], [0, 1]];
  for (const z of [0.2, 0.8]) layers.push({ kind: 'curve', color: CYAN, pts: [...poly, poly[0]].map((p) => M(p, z)) });
  poly.forEach((p) => layers.push({ kind: 'curve', color: GREY, pts: [M(p, 0.2), M(p, 0.8)] }));
  return { spec: { layers, axes: ['across', 'up', 'depth of the prism'] }, readout: { label: 'The light is turned by', value: turn, text: `${f4(turn)}°` }, description: 'Parallel rays enter from below and are traced through the glass by the laws of refraction and reflection. Tilt the light and see whether the angle of the turn changes.' };
}
export function camShutter(k: number, spin: number, wheel: (k: number, spin: number) => Vec2[][]): S9Result {
  const layers: Layer[] = [];
  for (const [kk, sp, z, color] of [[0, 0, 0.8, GREY], [k, spin, 0.3, GOLD]] as [number, number, number, string][]) for (const l of wheel(kk, sp)) if (l.length > 1) layers.push({ kind: 'curve', color, width: 1.4, pts: l.map((p) => [box(0.4 + 0.3 * p[0]), box(0.5 - 0.45 * p[1]), z] as V3) });
  return { spec: { layers, axes: ['along the motion', 'height', 'recorded (front), true (back)'] }, readout: { label: 'Top and bottom of the picture are apart by', value: k, text: `${f4(k)} wheel radii of motion` }, description: 'A rolling wheel recorded line by line. Behind, the wheel as it is at the first instant; in front, the picture, whose lines were taken one after another while the wheel moved and turned.' };
}
export function camSensor(wl: number, N: number, pitch: number, s: number): S9Result {
  const A = airyDiameter(wl * 1e-3, N), half = Math.max(4 * pitch, A), n = 56;
  const surf = surfaceOf(n, n, (u, w) => { const r = Math.hypot(u - 0.5, w - 0.5) * 2 * half; return airyIntensityFast((3.8317 * r) / (A / 2)); });
  const layers: Layer[] = [surf], m = Math.min(16, Math.floor((2 * half) / pitch));
  for (let i = 0; i <= m; i++) { const q = 0.5 + ((i - m / 2) * pitch) / (2 * half); layers.push({ kind: 'curve', color: GREY, width: 1, pts: [[q, 0.01, 0], [q, 0.01, 1]] }, { kind: 'curve', color: GREY, width: 1, pts: [[0, 0.01, q], [1, 0.01, q]] }); }
  return { spec: { layers, axes: ['across the sensor', 'brightness', 'down the sensor'] }, readout: { label: 'Airy disc across, in pixels', value: A / pitch, text: `${f4(A)} µm = ${f4(A / pitch)} pixels; ${f4(s)} line pairs per pixel are recorded as ${f4(aliasFrequency(s, 1))} (limit ${nyquist(1)})` }, description: 'The image of one bright point made by a faultless round lens, over the net of pixels. Stop down (raise the f-number) and the spot spreads over more pixels: diffraction, which no glass can remove.' };
}
export function camFilm(t: number, n: number, backed: boolean, gamma: number): S9Result {
  const R = halationRadius(t, n), layers: Layer[] = [], a0 = Math.asin(1 / n), S = 0.4 / (4 * t);
  for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, z = (r: number): [number, number] => [box(0.5 + r * S * Math.cos(a)), box(0.5 + r * S * Math.sin(a))]; for (const [th, col] of [[0.6 * a0, GREY], [a0, PINK]] as [number, string][]) { const r = t * Math.tan(th), [x1, z1] = z(r), [x2, z2] = z(2 * r); layers.push({ kind: 'curve', color: col, width: 1, pts: col === PINK && !backed ? [[0.5, 0.9, 0.5], [x1, 0.2, z1], [x2, 0.9, z2]] : [[0.5, 0.9, 0.5], [x1, 0.2, z1]] }); } }
  if (!backed) layers.push({ kind: 'curve', color: GOLD, pts: span(0, 2 * Math.PI, 49).map((a) => [0.5 + R * S * Math.cos(a), 0.92, 0.5 + R * S * Math.sin(a)] as V3) });
  return { spec: { layers, axes: ['across the film', 'emulsion (top) to back of the base', 'down the film'] }, readout: { label: 'Halation ring radius', value: backed ? 0 : R, text: backed ? 'none: the backing absorbs the light' : `${f4(R)} mm for a base ${f4(t)} mm thick` }, description: `Light scattered in the emulsion goes down through the base. Steep rays leave (grey); from the critical angle on they are thrown back (pink) and draw a ring round the bright point. Density of a 10-unit exposure on the curve above: ${f4(filmDensity(10, gamma))}.` };
}
