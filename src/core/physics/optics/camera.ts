/**
 * Voyager Physics Engine — camera optics (Light section, #/spectral/camera). Lengths in any consistent unit unless a name says
 * otherwise; angles in radians.
 *
 * Derr, Photography for Students of Physics and Chemistry (1906; read in the archive.org text of the Cornell copy):
 *   p. 7, eq. 1: best pin-hole radius r = √(λd); p. 19, eq. 10: two lenses, f = f₁f₂/(f₁ + f₂ − d);
 *   pp. 26–42: spherical aberration, coma, chromatic aberration, curvature of field, astigmatism, distortion;
 *   p. 43: fraction reflected by a surface at perpendicular incidence ((n − 1)/(n + 1))², and p. 44: 6, 15 and 28 twice-reflected
 *   images for 4, 6 and 8 air-to-glass surfaces; p. 52, eq. 11: brightness of the image falls as cos⁴ φ;
 *   pp. 78–79: hyperfocal distance, from the blur circle d of an infinitely distant point;
 *   pp. 170–174: halation by total reflection at the back of the plate; pp. 223–224: distortion by the focal-plane shutter.
 * Drude, The Theory of Optics (1902): p. 69, eq. 54 (achromatic pair); p. 95: a 10 cm and a −5 cm lens 6.35 cm apart have
 *   f = 37 cm in a camera about 20 cm long; p. 282, eq. 24 (reflected amplitudes); pp. 138–139 (thin plates).
 * Southall, Mirrors, Prisms and Lenses (1918): pp. 414–417 (blur circles, stopping down), p. 484 (Jena glasses: n_D, n_F − n_C, ν),
 *   pp. 543–545 (distortion, condition of orthoscopy), p. 148 no. 43 (pentagonal prism), pp. 352–353 no. 5 (Goerz's cemented triplet).
 * Mees, The Fundamentals of Photography (1921): p. 27 (f-number), p. 29 (exposure goes as the square of the f-number),
 *   p. 53 (density; the regions of the exposure curve).
 * Derived here: depth limits and blur circles (thin lens and similar triangles), exact skew-ray traces (the law of refraction in
 *   vector form), coating reflectance (Drude's amplitudes with the thin-plate phase), shutter skew, halation ring 2t tan θ_c.
 * Conventions: axis x, light towards +x; a radius is positive when its centre lies on the +x side (as geometric.ts).
 * Validity: rays only except where diffraction is named; homogeneous glass; spherical centred surfaces; air n = 1.
 */
import { airyRadiusFocal } from './telescopes';
import { reflectVec, refractVec, type Vec2 } from './geometric';

export type P3 = [number, number, number];

// ---------------------------------------------------------------- stops, exposure, depth
/** Relative exposure time needed at f-number N, compared with N₀: the square of the ratio (Mees p. 29). */
export const exposureFactor = (N: number, N0 = 1) => (N / N0) ** 2;
/** Full angle seen across a frame of width w by a lens of focal length f focused far away: 2 atan(w/2f). */
export const angleOfView = (w: number, f: number) => 2 * Math.atan(w / (2 * f));
/** Image distance of a thin lens; null when the object is at or inside the focal length (no real image). */
export const imageDistance = (f: number, s: number): number | null => (s === Infinity ? f : s <= f ? null : (f * s) / (s - f));
/** Diameter of the blur circle on the film or sensor for a point at x when the lens (f, N) is focused at s. */
export function blurDiameter(f: number, N: number, s: number, x: number): number | null {
  const vs = imageDistance(f, s), vx = imageDistance(f, x);
  return vs === null || vx === null ? null : ((f / N) * Math.abs(vx - vs)) / vx;
}
/** Near and far distances whose blur circles do not exceed c, for a lens focused at s; far is Infinity beyond the hyperfocal distance. */
export function depthLimits(f: number, N: number, s: number, c: number): { near: number; far: number } | null {
  const vs = imageDistance(f, s);
  if (vs === null) return null;
  const D = f / N;
  if (c >= D) return { near: f, far: Infinity };
  const obj = (v: number) => (v <= f * (1 + 1e-12) ? Infinity : (f * v) / (v - f));
  return { near: obj(vs / (1 - c / D)), far: obj(vs / (1 + c / D)) };
}
/** Hyperfocal distance f(D + c)/c = f²/(Nc) + f (Derr pp. 78–79, by similar triangles). */
export const hyperfocal = (f: number, N: number, c: number) => (f * f) / (N * c) + f;
/** Brightness of the image at field angle φ relative to the centre (Derr eq. 11). */
export const cos4 = (phi: number) => Math.cos(phi) ** 4;
/** Diameter of Airy's first dark ring on the sensor, 2 × 1.2197 λN. */
export const airyDiameter = (lambda: number, N: number) => 2 * airyRadiusFocal(lambda, N);

// ---------------------------------------------------------------- pin-hole
/** Best pin-hole radius √(λd) (Derr eq. 1). */
export const pinholeRadius = (lambda: number, d: number) => Math.sqrt(lambda * d);
/** Spot of a distant point through a hole of diameter D at distance d: the geometric patch and the diffraction disc (first dark ring). */
export const pinholeSpot = (lambda: number, D: number, d: number) => ({ geometric: D, diffraction: (2.4394 * lambda * d) / D });
/** Image height of a direction θ in a pin-hole camera of depth d filled with a medium of index n (n = 1: empty). */
export const pinholeHeight = (theta: number, d: number, n = 1) => d * Math.tan(Math.asin(Math.sin(theta) / n));

// ---------------------------------------------------------------- lens pairs and colour
/** Two thin lenses d apart: focal length, distance from the second lens to the focus, and length from first lens to focus. Null if telescopic. */
export function lensPair(f1: number, f2: number, d: number): { f: number; back: number; length: number } | null {
  const s = f1 + f2 - d;
  if (Math.abs(s) < 1e-12) return null;
  const back = (f2 * (f1 - d)) / s;
  return { f: (f1 * f2) / s, back, length: d + back };
}
/** Reciprocal dispersive power ν = (n_D − 1)/(n_F − n_C) (Southall p. 484). */
export const abbeNumber = (nD: number, nF: number, nC: number) => (nD - 1) / (nF - nC);
/** Focal lengths of a thin cemented pair of focal length f that brings C and F together (Drude eqs. 54–55); null for equal ν. */
export function achromatPair(f: number, v1: number, v2: number): { f1: number; f2: number } | null {
  return v1 === v2 ? null : { f1: (f * (v1 - v2)) / v1, f2: (-f * (v1 - v2)) / v2 };
}
/** Focal length of thin lenses in contact at another colour: powers scale as (n − 1)/(n_D − 1). */
export const focalAtColour = (parts: { f: number; nD: number; n: number }[]) => 1 / parts.reduce((s, p) => s + (p.n - 1) / ((p.nD - 1) * p.f), 0);

/** Jena glasses with n_D and n_F − n_C as printed by Southall (1918), p. 484. */
export const JENA: { id: string; name: string; nD: number; disp: number; nu: number }[] = [
  { id: 'phosphate-crown', name: 'light phosphate crown', nD: 1.5159, disp: 0.00737, nu: 70.0 },
  { id: 'borosilicate-crown', name: 'boro-silicate crown', nD: 1.5141, disp: 0.00802, nu: 64.1 },
  { id: 'silicate-crown', name: 'silicate crown', nD: 1.5191, disp: 0.0086, nu: 60.4 },
  { id: 'dense-baryta-crown', name: 'dense baryta crown', nD: 1.6130, disp: 0.01087, nu: 56.4 },
  { id: 'light-flint', name: 'ordinary light flint', nD: 1.5660, disp: 0.01319, nu: 42.9 },
  { id: 'silicate-flint', name: 'silicate flint', nD: 1.6138, disp: 0.01664, nu: 36.9 },
  { id: 'dense-flint', name: 'dense silicate flint', nD: 1.7174, disp: 0.02434, nu: 29.5 },
];

// ---------------------------------------------------------------- reflections and coatings
/** Fraction reflected at perpendicular incidence by one surface (Derr p. 43). */
export const surfaceReflectance = (n: number) => ((n - 1) / (n + 1)) ** 2;
/** Light passed straight through m such surfaces, (1 − R)^m; light reflected back and forth is not counted. */
export const throughSurfaces = (R: number, m: number) => (1 - R) ** m;
/** Number of ghost images formed by two reflections among m surfaces, m(m − 1)/2 (Derr p. 44: 6, 15, 28 for m = 4, 6, 8). */
export const ghostCount = (m: number) => (m * (m - 1)) / 2;
/** Reflectance at perpendicular incidence of glass (n_g) with one layer (n_c, thickness t): Drude's two amplitudes added with the plate's phase, all reflections included. */
export function coatedReflectance(nc: number, ng: number, t: number, lambda: number): number {
  const r1 = (1 - nc) / (1 + nc), r2 = (nc - ng) / (nc + ng), c = Math.cos((4 * Math.PI * nc * t) / lambda);
  return (r1 * r1 + r2 * r2 + 2 * r1 * r2 * c) / (1 + r1 * r1 * r2 * r2 + 2 * r1 * r2 * c);
}
/** Quarter-wave thickness λ/4n. */
export const quarterWave = (lambda: number, n: number) => lambda / (4 * n);

// ---------------------------------------------------------------- exact skew-ray trace through centred spherical surfaces
/** One surface: vertex x, radius (Infinity = plane), clear half-aperture, index after it. */
export interface Srf { x: number; r: number; semi: number; n: number }
export interface Ray3 { p: P3; u: P3 }
const norm = (a: P3): P3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const dot3 = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Trace a ray through the surfaces in order. `out` is null when it misses, is stopped by an edge or is totally reflected. */
export function traceSystem(ray: Ray3, S: Srf[]): { path: P3[]; out: Ray3 | null } {
  let { p, u } = ray, n = 1;
  const path: P3[] = [p];
  for (const s of S) {
    let q: P3, N: P3;
    if (!Number.isFinite(s.r)) {
      const t = (s.x - p[0]) / u[0];
      q = [s.x, p[1] + t * u[1], p[2] + t * u[2]]; N = [-1, 0, 0];
    } else {
      const c = s.x + s.r, m: P3 = [p[0] - c, p[1], p[2]], b = dot3(m, u), disc = b * b - (dot3(m, m) - s.r * s.r);
      if (disc < 0) return { path, out: null };
      // the crossing on the vertex side of the sphere
      const t = -b - Math.sign(s.r) * Math.sign(u[0]) * Math.sqrt(disc);
      q = [p[0] + t * u[0], p[1] + t * u[1], p[2] + t * u[2]];
      N = [(q[0] - c) / s.r, q[1] / s.r, q[2] / s.r];
    }
    if (Math.hypot(q[1], q[2]) > s.semi) return { path, out: null };
    path.push(q);
    let c = -dot3(N, u);
    if (c < 0) { N = [-N[0], -N[1], -N[2]]; c = -c; }
    const e = n / s.n, k = 1 - e * e * (1 - c * c);
    if (k < 0) return { path, out: null };
    const a = e * c - Math.sqrt(k);
    u = norm([e * u[0] + a * N[0], e * u[1] + a * N[1], e * u[2] + a * N[2]]);
    p = q; n = s.n;
  }
  return { path, out: { p, u } };
}
/** Point where a ray meets the plane x. */
export const atPlane = (r: Ray3, x: number): P3 => { const t = (x - r.p[0]) / r.u[0]; return [x, r.p[1] + t * r.u[1], r.p[2] + t * r.u[2]]; };

/** Paraxial focal length and position of the focus (x) for light from far away; null for no power. */
export function paraxialFocus(S: Srf[]): { f: number; x: number } | null {
  let y = 1, nu = 0, n = 1;
  S.forEach((s, i) => { nu -= Number.isFinite(s.r) ? (y * (s.n - n)) / s.r : 0; n = s.n; if (i + 1 < S.length) y += ((S[i + 1].x - s.x) * nu) / n; });
  return Math.abs(nu) < 1e-14 ? null : { f: -1 / nu, x: S[S.length - 1].x - y / nu };
}

/** A lens with its stop: stopX is where the stop stands (in air, before the first or after the last surface, or between groups). */
export interface CameraLens { id: string; name: string; S: Srf[]; stopX: number; note: string }

const singlet = (r1: number, r2: number, t: number, n: number, semi: number): Srf[] => [{ x: 0, r: r1, semi, n }, { x: t, r: r2, semi, n: 1 }];
const scaled = (S: Srf[], f: number): Srf[] => { const p = paraxialFocus(S)!, k = f / p.f; return S.map((s) => ({ ...s, x: s.x * k, r: s.r * k, semi: s.semi * k })); };
/** Goerz's cemented cell (one half of the "double anastigmat"), Southall pp. 352–353, focal length 1. */
export const GOERZ_CELL: Srf[] = [
  { x: 0, r: -0.128965, semi: 0.12, n: 1.5117 }, { x: 0.01277, r: -0.049597, semi: 0.0495, n: 1.5478 },
  { x: 0.01941, r: 0.196423, semi: 0.12, n: 1.6125 }, { x: 0.04055, r: -0.1266629, semi: 0.12, n: 1 },
];
const CROWN = JENA[2].nD;
/** Lenses of focal length 100 used by the page. The shapes of the simple lenses are chosen here (Derived); the Goerz cell is a published prescription. */
export function cameraLens(id: string, stop: number): CameraLens {
  const make = (name: string, S: Srf[], note: string): CameraLens => { const T = scaled(S, 100), end = T[T.length - 1].x; return { id, name, S: T, stopX: stop <= 0 ? stop : end + stop, note }; };
  if (id === 'plano-out') return make('plano-convex, flat side to the scene', singlet(Infinity, -52, 6, CROWN, 24), 'flat face towards the object');
  if (id === 'plano-in') return make('plano-convex, curved side to the scene', singlet(52, Infinity, 6, CROWN, 24), 'curved face towards the object');
  if (id === 'meniscus') return make('meniscus, hollow side to the scene', singlet(-90, -34, 5, CROWN, 22), 'the form of a simple landscape lens');
  if (id === 'goerz') return make('Goerz cemented cell (published data)', GOERZ_CELL, 'three cemented glasses');
  return make('double-convex', singlet(103, -103, 6, CROWN, 24), 'equal curves on both sides');
}

/** The ray in field direction w (up) that passes the stop plane at (y, z). A stop behind the lens is reached by a search on the entry point. */
export function rayThroughStop(L: CameraLens, w: number, y: number, z: number): Ray3 | null {
  const u: P3 = [Math.cos(w), Math.sin(w), 0], x0 = Math.min(L.stopX, 0) - 30;
  const from = (a: number, b: number, xRef: number): Ray3 => ({ p: [x0, a + ((x0 - xRef) * u[1]) / u[0], b], u });
  if (L.stopX <= 0) return from(y, z, L.stopX);
  let a = y, b = z;
  for (let i = 0; i < 25; i++) {
    const hit = (p: number, q: number) => { const o = traceSystem(from(p, q, 0), L.S).out; return o && atPlane(o, L.stopX); };
    const h = hit(a, b); if (!h) return null;
    const e1 = h[1] - y, e2 = h[2] - z;
    if (Math.hypot(e1, e2) < 1e-9) return from(a, b, 0);
    const d = 1e-4, hy = hit(a + d, b), hz = hit(a, b + d); if (!hy || !hz) return null;
    const J = [(hy[1] - h[1]) / d, (hz[1] - h[1]) / d, (hy[2] - h[2]) / d, (hz[2] - h[2]) / d], det = J[0] * J[3] - J[1] * J[2];
    if (Math.abs(det) < 1e-9) return null;
    a -= (J[3] * e1 - J[1] * e2) / det; b -= (J[0] * e2 - J[2] * e1) / det;
  }
  return null;
}

/** Spot diagram: where a bundle of parallel rays at field angle w, filling a stop of diameter D, meets the plane x. */
export function spotDiagram(L: CameraLens, w: number, D: number, x: number, rings = 6): { pts: [number, number][]; rms: number; lost: number } {
  const pts: [number, number][] = [];
  let lost = 0;
  for (let i = 0; i <= rings; i++) {
    const m = i === 0 ? 1 : 6 * i;
    for (let k = 0; k < m; k++) {
      const r = ((D / 2) * i) / rings, a = (2 * Math.PI * k) / m, ray = rayThroughStop(L, w, r * Math.cos(a), r * Math.sin(a)), o = ray && traceSystem(ray, L.S).out;
      if (!o) { lost++; continue; }
      const h = atPlane(o, x); pts.push([h[2], h[1]]);
    }
  }
  const cy = pts.reduce((s, p) => s + p[1], 0) / (pts.length || 1), cz = pts.reduce((s, p) => s + p[0], 0) / (pts.length || 1);
  return { pts, lost, rms: pts.length ? Math.sqrt(pts.reduce((s, p) => s + (p[0] - cz) ** 2 + (p[1] - cy) ** 2, 0) / pts.length) : NaN };
}

/** The two foci of a narrow oblique bundle: x of the tangential (rays spread up–down) and sagittal (side to side) focus. */
export function astigmaticFoci(L: CameraLens, w: number): { t: number; s: number } | null {
  const d = 1e-3, at = (y: number, z: number) => { const r = rayThroughStop(L, w, y, z); return r && traceSystem(r, L.S).out; };
  const a = at(d, 0), b = at(-d, 0), c = at(0, d), e = at(0, -d);
  if (!a || !b || !c || !e) return null;
  const sa = a.u[1] / a.u[0], sb = b.u[1] / b.u[0];
  const t = (b.p[1] - sb * b.p[0] - a.p[1] + sa * a.p[0]) / (sa - sb), sc = c.u[2] / c.u[0];
  return { t, s: c.p[0] - c.p[2] / sc };
}

/** Distortion: height of the principal ray on the paraxial focal plane divided by f tan w, minus 1 (0 = orthoscopic). */
export function distortion(L: CameraLens, w: number): number | null {
  const F = paraxialFocus(L.S); if (!F) return null;
  if (w === 0) return 0;
  const r = rayThroughStop(L, w, 0, 0), o = r && traceSystem(r, L.S).out;
  return o ? atPlane(o, F.x)[1] / (F.f * Math.tan(w)) - 1 : null;
}
/** Two equal menisci, hollow sides facing a central stop: Drude's "symmetrical double objective". Focal length 100. */
export function symmetricDoublet(gap: number): { S: Srf[]; stopX: number } {
  const a = singlet(34, 90, 5, CROWN, 22), t = a[1].x;
  const back: Srf[] = [{ x: t + 2 * gap, r: -90, semi: 22, n: CROWN }, { x: 2 * t + 2 * gap, r: -34, semi: 22, n: 1 }];
  const S = [...a, ...back], k = 100 / paraxialFocus(S)!.f;
  return { S: S.map((s) => ({ ...s, x: s.x * k, r: s.r * k, semi: s.semi * k })), stopX: (t + gap) * k };
}
/** Distortion of a system whose stop lies inside it: the principal ray is found by a search on the entry height. */
export function distortionInner(S: Srf[], stopX: number, w: number): number | null {
  const F = paraxialFocus(S); if (!F) return null;
  if (w === 0) return 0;
  const i = S.findIndex((s) => s.x > stopX), front = S.slice(0, i), u: P3 = [Math.cos(w), Math.sin(w), 0];
  const miss = (h: number) => { const o = traceSystem({ p: [-30, h - 30 * Math.tan(w), 0], u }, front).out; return o ? atPlane(o, stopX)[1] : NaN; };
  let a = 0, b = -1;
  for (let k = 0; k < 40; k++) {
    const fa = miss(a), fb = miss(b);
    if (!Number.isFinite(fa) || !Number.isFinite(fb)) return null;
    if (Math.abs(fb) < 1e-11 || fa === fb) break;
    const c = b - (fb * (b - a)) / (fb - fa); a = b; b = c;
  }
  const o = traceSystem({ p: [-30, b - 30 * Math.tan(w), 0], u }, S).out;
  return o ? atPlane(o, F.x)[1] / (F.f * Math.tan(w)) - 1 : null;
}

// ---------------------------------------------------------------- mirrors and prisms
/** The pentagonal prism of Southall p. 148 no. 43, AB = BC = 1: corners A, B, C, D, E with B at the origin; angles 112.5° at A, C, D and E. AE and DC are the mirrors (faces 4 and 2). */
export const PENTA: Vec2[] = [[0, 1], [0, 0], [1, 0], [Math.SQRT2, 1], [1, Math.SQRT2]];
/** Trace a ray through a polygon of index n: refract in at the first face met, reflect at the faces in `mirrors`, refract out elsewhere. Faces are numbered by their first corner. */
export function tracePolygon(P: Vec2[], n: number, p: Vec2, u: Vec2, mirrors: number[]): { path: Vec2[]; u: Vec2; done: boolean; reflections: number } {
  const path: Vec2[] = [p];
  let inside = false, reflections = 0, last = -1;
  for (let k = 0; k < 8; k++) {
    let best = Infinity, face = -1;
    for (let i = 0; i < P.length; i++) {
      if (i === last) continue;
      const a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ey = b[1] - a[1], det = u[0] * -ey + ex * u[1];
      if (Math.abs(det) < 1e-12) continue;
      const t = ((a[0] - p[0]) * -ey + ex * (a[1] - p[1])) / det, s = (u[0] * (a[1] - p[1]) - u[1] * (a[0] - p[0])) / det;
      if (t > 1e-9 && s >= 0 && s <= 1 && t < best) { best = t; face = i; }
    }
    if (face < 0) return { path, u, done: false, reflections };
    p = [p[0] + best * u[0], p[1] + best * u[1]]; path.push(p); last = face;
    const a = P[face], b = P[(face + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), N: Vec2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    if (!inside) { const v = refractVec(u, N, 1 / n); if (!v) return { path, u, done: false, reflections }; u = v; inside = true; continue; }
    const v = mirrors.includes(face) ? null : refractVec(u, N, n);
    if (v) return { path, u: v, done: true, reflections };
    u = reflectVec(u, N); reflections++;
  }
  return { path, u, done: false, reflections };
}

// ---------------------------------------------------------------- shutters, sensor, film
/** Sideways shift of a line of the picture exposed a time t after the first: the object moves at v (image speed). */
export const rowShift = (v: number, y: number, readout: number) => v * readout * y;
/** Longest wavelength that can free an electron across a band gap E (eV): hc/E, in nanometres. */
export const cutoffWavelengthNm = (eV: number) => 1239.841984 / eV;
/** Signal-to-noise ratio of N counted photo-electrons with Poisson statistics and read noise r. */
export const photonSnr = (N: number, read = 0) => N / Math.sqrt(N + read * read);
/** Highest line frequency a grid of pitch p can record: 1/(2p). */
export const nyquist = (p: number) => 1 / (2 * p);
/** Radius at which the halation ring starts: light scattered in the film returns by total reflection from the back of a support of thickness t. */
export const halationRadius = (t: number, n: number) => 2 * t * Math.tan(Math.asin(1 / n));
/** Density of a deposit that passes the fraction T of the light: log₁₀(1/T) (Mees p. 53: density 1 passes one tenth). */
export const density = (T: number) => -Math.log10(T);
/** Schematic exposure curve through Mees's regions (p. 53–54): bends in up to 3.5 units, straight to 128, flat after about 500. gamma is the slope of the straight part. */
export function filmDensity(E: number, gamma = 0.8): number {
  const a = Math.log10(3.5), b = Math.log10(128), top = Math.log10(500), x = Math.log10(Math.max(E, 1e-9));
  const soft = (v: number, w: number) => (v <= 0 ? 0 : v >= w ? v - w / 2 : (v * v) / (2 * w)); // slope 0 → 1 over a width w
  return gamma * (soft(x, a) - soft(x - b, top - b));
}
/**
 * A wheel of radius 1 recorded line by line, top first (y down). While the picture is taken the wheel moves k radii along x and
 * turns by spin·k radians (spin = 1: rolling without slip). Each line y is recorded at the fraction (y + 1)/2 of the readout.
 */
export function recordedWheel(k: number, spin: number, spokes = 8, rows = 500): Vec2[][] {
  const out: Vec2[][] = [], ys = Array.from({ length: rows + 1 }, (_, i) => -1 + (2 * i) / rows), t = (y: number) => (y + 1) / 2;
  for (const s of [1, -1]) out.push(ys.map((y) => [k * t(y) + s * Math.sqrt(Math.max(0, 1 - y * y)), y]));
  for (let j = 0; j < spokes; j++) {
    let line: Vec2[] = [], last = NaN;
    for (const y of ys) {
      const a = 0.2 + (2 * Math.PI * j) / spokes + spin * k * t(y), r = y / Math.sin(a);
      if (r >= 0 && r <= 1 && !(Math.abs(r - last) > 0.4)) { line.push([k * t(y) + r * Math.cos(a), y]); last = r; } else { if (line.length > 1) out.push(line); line = []; last = NaN; }
    }
    if (line.length > 1) out.push(line);
  }
  return out;
}
/** How far a flat glass plate (thickness t, index n) moves the focus of a narrow cone away from the lens: t(n − 1)/n. */
export const plateShift = (t: number, n: number) => (t * (n - 1)) / n;
