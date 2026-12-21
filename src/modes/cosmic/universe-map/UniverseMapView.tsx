/**
 * Universe map — #/cosmic/map?z=<log₁₀ view radius in metres>&sel=<object id>&tour=<stop>   (Gate 10.8; Phase 28)
 *
 * A Sun-centred 3D map in the Galactic frame that zooms continuously from the planets' orbits to the last-scattering
 * surface. Everything is placed at its catalogue position in metres; the scene is one group scaled by 1/R (R the view
 * radius), so the camera only orbits and the wheel changes R logarithmically. Layers fade in and out with the scale.
 * Phase 28 fills the scales between: the Voyagers' boundary crossings, the Kuiper Belt and Oort Cloud, the Milky Way's
 * spiral arms, bar and globular clusters, galaxy groups and clusters, Laniakea, the 2MASS Redshift Survey, SDSS quasars
 * and the most distant galaxies, plus a guided tour. Data and sources: mapData.ts, mapDeep.ts.
 * Point sizes, colours and the sampled clouds (disc, bulge, Kuiper Belt, Oort Cloud) are illustrative; positions are not.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { navigate, setQuery, useRoute } from '@/shared/router';
import { Viewport } from '@/rendering/Viewport';
import { LabelAnchor, LabelLayer, LabelOverlay, LabelProjector } from '@/rendering/labels';
import { KV, Panel, ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { SandboxCompareLink } from '@/modes/cosmic/sandbox/SandboxLink';
import { formatSig } from '@/core/units/units';
import { useVoyager } from '@/shared/store';
import { ENTRIES, useEncyclopedia } from '@/shared/encyclopedia/encyclopedia';
import { loadCns5, loadTenParsec, type Vec3 } from '@/modes/cosmic/star-systems/stars';
import { orbitPath } from '@/modes/cosmic/solar-system/ephemeris';
import { AU, LAST_SCATTERING, LY, MILKY_WAY, PC, catalogueObjects, eclipticToGalactic, galacticCoords, sampleDisc, solarSystem, starObjects, type Kind, type MapObject } from './mapData';
import {
  BAR_ANGLE, CMB_DIPOLE, HUDF_DIR, LANIAKEA, LONG_BAR, OORT_RANGE_AU, armSample, barAxis, boundaryCrossings, bulgeSample, clusterObjects, distantObjects,
  fact, fv, galacticUnit, globularObjects, kuiperSample, loadSurvey, oortSample, type Survey,
} from './mapDeep';
import { hasWebGL, webglDisabledByQuery } from '@/rendering/webgl';
import { MapFallback } from '@/modes/cosmic/s9/Fallbacks';

const Z_MIN = 10.6, Z_MAX = 27.2;
/** Visible range of each layer in log₁₀(R / m): fully visible between b and c, fading over a–b and c–d. */
const LAYERS: Record<string, { label: string; range: [number, number, number, number]; color: string; size: number }> = {
  solar: { label: 'Sun, planets, Voyagers', range: [0, 0, 14.8, 16.2], color: '#f5c76b', size: 7 },
  boundary: { label: 'Heliosphere: where the Voyagers crossed', range: [12.3, 12.9, 14.6, 15.4], color: '#ffd27a', size: 8 },
  kuiper: { label: 'Kuiper Belt (30–50 AU, sample)', range: [12.0, 12.5, 13.6, 14.4], color: '#c9a77a', size: 1.6 },
  oort: { label: 'Oort Cloud (sample of NASA’s range)', range: [14.6, 15.4, 17.3, 18.0], color: '#8fb0d8', size: 1.4 },
  star: { label: 'Stars within 20 pc (Gaia)', range: [14.6, 15.4, 18.4, 19.6], color: '#cfe3ff', size: 4 },
  nebula: { label: 'Nebulae and compact objects', range: [17.3, 18.0, 21.2, 22.2], color: '#ff7a90', size: 7 },
  disc: { label: 'Milky Way disc (model)', range: [18.4, 19.6, 22.6, 23.8], color: '#6d7fb8', size: 1.4 },
  arm: { label: 'Spiral arms (Reid et al. 2019 fits)', range: [18.9, 19.7, 21.9, 22.8], color: '#9fd0ff', size: 2.2 },
  bar: { label: 'Bar and bulge (Bland-Hawthorn & Gerhard 2016)', range: [19.2, 19.9, 21.9, 22.8], color: '#ffcf8a', size: 1.8 },
  globular: { label: 'Globular clusters (Baumgardt et al. 2019)', range: [19.5, 20.1, 21.9, 22.6], color: '#ffe066', size: 4 },
  halo: { label: 'Dark-matter halo (virial radius)', range: [20.6, 21.4, 22.6, 23.4], color: '#7a6cff', size: 0 },
  'local-group': { label: 'Local Group (McConnachie 2012)', range: [20.3, 21.0, 23.6, 24.6], color: '#b18cff', size: 5 },
  galaxy: { label: 'SPARC galaxies and NGC 4258', range: [22.3, 23.0, 25.0, 25.8], color: '#7df9ff', size: 5 },
  cluster: { label: 'Galaxy groups, clusters, Laniakea', range: [22.4, 23.0, 25.6, 26.3], color: '#ff9ef0', size: 8 },
  survey: { label: '2MASS Redshift Survey (43,507 galaxies)', range: [23.2, 23.9, 25.5, 26.2], color: '#9ad8ff', size: 1.3 },
  quasar: { label: 'SDSS quasars (1 in 25 of DR16Q)', range: [25.0, 25.7, 30, 30], color: '#ffb3e6', size: 1.5 },
  distant: { label: 'Most distant galaxies and quasars', range: [25.2, 25.8, 30, 30], color: '#ffffff', size: 8 },
  cmb: { label: 'Last-scattering surface (z = 1089.8)', range: [24.8, 25.6, 30, 30], color: '#ff9a5c', size: 0 },
};
const layerOf = (k: Kind): string => (k === 'sun' || k === 'planet' || k === 'spacecraft' ? 'solar' : k === 'star' ? 'star' : k === 'nebula' || k === 'compact' || k === 'galactic-centre' ? 'nebula' : k === 'local-group' ? 'local-group' : k === 'galaxy' ? 'galaxy' : k === 'boundary' || k === 'arm' || k === 'globular' || k === 'cluster' || k === 'distant' ? k : 'cmb');
const fade = (z: number, [a, b, c, d]: [number, number, number, number]) => (z < a || z > d ? 0 : z < b ? (z - a) / (b - a) : z > c ? (d - z) / (d - c) : 1);
const PRESETS: [string, number][] = [['Inner planets', 11.6], ['Kuiper Belt', 13.0], ['Heliopause', 13.55], ['Oort Cloud', 16.4], ['Nearest stars', 17.0], ['Orion Nebula', 19.3], ['Spiral arms', 20.35], ['Milky Way', 20.9], ['Globular clusters', 21.4], ['Local Group', 22.6], ['Virgo Cluster', 23.75], ['Cosmic web', 25.0], ['Quasars', 26.35], ['Observable universe', 26.75]];
const LABELLED_ORDER = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'voyager-1', 'voyager-2', 'boundary-v1-hp', 'boundary-v2-hp', 'boundary-v1-ts', 'boundary-v2-ts', 'compact-sgr-a-star', 'compact-m87-star', 'compact-cyg-x1', 'ladder-ngc4258',
  'arm-local', 'arm-perseus', 'arm-sgr-car', 'arm-sct-cen', 'arm-norma', 'arm-outer', 'arm-3kpc-n', 'gc-NGC 5139', 'gc-NGC 104', 'gc-NGC 6205', 'gc-NGC 6121', 'gc-NGC 7078', 'gc-NGC 6656',
  'lg-Andromeda', 'lg-Triangulum', 'lg-LMC', 'lg-SMC', 'lg-Sagittarius dSph', 'lg-Fornax', 'lg-Sculptor', 'lg-NGC 205', 'lg-M32', 'lg-IC 1613', 'lg-NGC 6822', 'lg-Leo I', 'lg-Carina', 'lg-Draco', 'lg-WLM (Wolf-Lundmark-Melotte)', 'lg-NGC 300', 'lg-NGC 3109', 'lg-NGC 55',
  'cluster-virgo', 'cluster-fornax', 'cluster-coma', 'cluster-perseus', 'cluster-norma', 'cluster-centaurus', 'cluster-hydra', 'cluster-shapley', 'cluster-m81', 'cluster-cen-a', 'cluster-sculptor', 'cluster-m83', 'cluster-ic342', 'cluster-maffei',
  'distant-mom-z14', 'distant-j0313', 'distant-gn-z11', 'distant-3c273', 'distant-jades-gs-z14-0', 'distant-smacs0723',
  'sparc-NGC3198', 'sparc-UGC02885', 'sparc-NGC2403', 'sparc-NGC7331', 'sparc-NGC5055', 'sparc-NGC6503', 'sparc-DDO154', 'sparc-NGC0891', 'sparc-NGC2841', 'sparc-UGC12591'];
const LABELLED = new Set(LABELLED_ORDER);
const labelRank = (id: string) => { const i = LABELLED_ORDER.indexOf(id); return i < 0 ? 999 : i; };

let NEAR_STARS = new Set<string>();
const isLabelled = (o: MapObject) => LABELLED.has(o.id) || o.kind === 'nebula' || o.kind === 'galactic-centre' || o.kind === 'cmb' || o.kind === 'arm' || o.kind === 'boundary' || o.kind === 'cluster' || o.kind === 'distant' || NEAR_STARS.has(o.id);
/** Human-readable distance. */
export function fmtDistance(m: number): string {
  if (m === 0) return '0';
  if (m < 0.5 * LY) return `${formatSig(m / AU, 3)} AU`;
  if (m < 1e3 * LY) return `${formatSig(m / LY, 3)} ly (${formatSig(m / PC, 3)} pc)`;
  if (m < 1e6 * LY) return `${formatSig(m / LY / 1e3, 3)} thousand ly (${formatSig(m / PC / 1e3, 3)} kpc)`;
  if (m < 1e9 * LY) return `${formatSig(m / LY / 1e6, 3)} million ly (${formatSig(m / PC / 1e6, 3)} Mpc)`;
  return `${formatSig(m / LY / 1e9, 3)} billion ly (${formatSig(m / PC / 1e9, 3)} Gpc)`;
}

/** The scale group whose readings fit the view (entity structure:cosmos-<group> in the encyclopedia). */
export const scaleGroup = (z: number): string | null => (z >= 12.3 && z < 16.9 ? 'outer-solar-system' : z >= 18.8 && z < 22.3 ? 'milky-way' : z >= 22.3 && z < 24.4 ? 'clusters' : z >= 24.4 && z < 25.7 ? 'cosmic-web' : z >= 25.7 ? 'deep-universe' : null);
export const GROUP_Z: Record<string, number> = { 'outer-solar-system': 13.55, 'milky-way': 20.9, clusters: 23.75, 'cosmic-web': 25.0, 'deep-universe': 26.6 };

// ------------------------------------------------------------------ tour
interface Stop { z: number; sel?: string; title: string; text: () => string; group?: string }
const TOUR: Stop[] = [
  { z: 11.6, sel: 'earth', title: 'Home', text: () => 'The map is centred on the Sun. Earth and the inner planets sit at their JPL ephemeris positions for the clock date; the axes are Galactic, so the planets’ plane is tilted about 60° to the Milky Way’s.' },
  { z: 13.0, title: 'The Kuiper Belt', group: 'outer-solar-system', text: () => `Beyond Neptune lies the Kuiper Belt, which NASA places from about ${fv('kuiper-belt-inner-edge')} to ${fv('kuiper-belt-main-outer-edge')} AU. The cloud of points is a sample spread over that range, not a map of real objects.` },
  { z: 13.55, sel: 'boundary-v1-hp', title: 'The edge of the heliosphere', group: 'outer-solar-system', text: () => `The Sun’s wind ends at the heliopause. Voyager 1 crossed it on ${fact('voyager1-heliopause-date').value} at about ${fv('voyager1-heliopause-distance')} AU and Voyager 2 on ${fact('voyager2-heliopause-date').value} at ${fv('voyager2-heliopause-distance')} AU. Markers sit on each spacecraft’s trajectory on those dates.` },
  { z: 16.4, title: 'The Oort Cloud', group: 'outer-solar-system', text: () => `The Oort Cloud is a vast shell of icy bodies. NASA gives an inner edge of ${String(fact('oort-cloud-inner-edge').value)} AU and an outer edge of ${String(fact('oort-cloud-outer-edge').value)} AU; the shell drawn spans ${OORT_RANGE_AU[0].toLocaleString('en-US')}–${OORT_RANGE_AU[1].toLocaleString('en-US')} AU.` },
  { z: 17.0, title: 'The nearest stars', text: () => 'Zooming past the Oort Cloud, the nearest stars appear at their Gaia positions and parallaxes (CNS5, within 20 parsecs).' },
  { z: 20.35, sel: 'arm-local', title: 'Our spiral arm', group: 'milky-way', text: () => `The Sun lies in the Local (Orion) arm. The arms are the log-periodic spirals Reid et al. (2019) fitted to parallaxes of star-forming regions, drawn only over the stretch each fit covers.` },
  { z: 20.9, sel: 'compact-sgr-a-star', title: 'The Milky Way', group: 'milky-way', text: () => `The Galaxy’s centre, Sgr A*, is about ${formatSig(fv('reid19-r0') * 3261.56, 2)} light years away. Around it lies a bar inclined ${BAR_ANGLE}° to our line of sight, with a long bar ${fv('bhg16-long-bar-half-length')} kpc in half-length.` },
  { z: 21.4, sel: 'gc-NGC 5139', title: 'Globular clusters and the halo', group: 'milky-way', text: () => `${fv('baumgardt2019-n-clusters')} globular clusters swarm around the Galaxy in a halo. The violet sphere is the dark-matter halo’s virial radius, about ${fv('bhg16-virial-radius')} kpc.` },
  { z: 22.6, sel: 'lg-Andromeda', title: 'The Local Group', text: () => 'The Milky Way and Andromeda dominate the Local Group, with dozens of dwarf galaxies from McConnachie’s catalogue.' },
  { z: 23.75, sel: 'cluster-virgo', title: 'The Virgo Cluster', group: 'clusters', text: () => `Nearby groups give way to the Virgo Cluster, ${fv('virgo-distance-sbf')} Mpc away by surface-brightness fluctuations (Mei et al. 2007).` },
  { z: 24.8, sel: 'cluster-norma', title: 'Laniakea and the cosmic web', group: 'cosmic-web', text: () => `${'43,507'} galaxies of the 2MASS Redshift Survey trace filaments and voids. The circle marks Laniakea’s quoted ${fv('laniakea-diameter')} Mpc diameter around the Great Attractor region; the arrow shows the Sun moving at ${CMB_DIPOLE.v} km/s relative to the CMB.` },
  { z: 26.35, sel: 'distant-3c273', title: 'Quasars', group: 'deep-universe', text: () => 'One in 25 of SDSS DR16’s 750,414 quasars, placed by redshift: the survey’s footprint shows as two great wedges.' },
  { z: 26.75, sel: 'distant-mom-z14', title: 'The edge of what we see', group: 'deep-universe', text: () => `MoM-z14, at z = ${fv('mom-z14-z')}, is the most distant confirmed galaxy. Beyond it lies only the last-scattering surface of the cosmic microwave background.` },
];

// ------------------------------------------------------------------ point layer shader
// Positions are in metres: divide by the view radius before taking a length, or |position|² overflows 32-bit floats.
const vertex = /* glsl */ `
  attribute vec3 color; uniform float uSize; uniform float uR; varying vec3 vColor; varying float vFade;
  void main() { vColor = color; vFade = 1.0 - smoothstep(1.2, 3.0, length(position / uR)); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uSize; gl_Position = projectionMatrix * mv; }`;
const fragment = /* glsl */ `
  varying vec3 vColor; varying float vFade; uniform float uOpacity;
  void main() { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25 || vFade <= 0.0) discard; float a = smoothstep(0.25, 0.0, d); gl_FragColor = vec4(vColor * (0.6 + 0.8 * a), a * uOpacity * vFade); }`;
function makeMaterial(size: number) {
  return new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uOpacity: { value: 1 }, uSize: { value: size }, uR: { value: 1 } } });
}
function pointsGeometry(positions: Float32Array, color: string, jitter = 0, colours?: Float32Array) {
  const g = new THREE.BufferGeometry(), c = new THREE.Color(color), n = positions.length / 3;
  let cols = colours;
  if (!cols) { cols = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 1 - jitter * ((i * 2654435761) % 1000) / 1000; cols[3 * i] = c.r * k; cols[3 * i + 1] = c.g * k; cols[3 * i + 2] = c.b * k; } }
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3)); g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e30);
  return g;
}
const flat = (objs: MapObject[]) => { const a = new Float32Array(objs.length * 3); objs.forEach((o, i) => { a[3 * i] = o.pos[0]; a[3 * i + 1] = o.pos[1]; a[3 * i + 2] = o.pos[2]; }); return a; };
function lineGeometry(pts: number[]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e30); return g; }
/** Circle of radius r around c, in the plane perpendicular to n. */
function circle(c: Vec3, r: number, n: Vec3, seg = 128): number[] {
  const nn = new THREE.Vector3(...n).normalize(), a = new THREE.Vector3(1, 0, 0); if (Math.abs(nn.dot(a)) > 0.9) a.set(0, 1, 0);
  const u = new THREE.Vector3().crossVectors(nn, a).normalize(), v = new THREE.Vector3().crossVectors(nn, u), out: number[] = [];
  for (let i = 0; i <= seg; i++) { const t = (2 * Math.PI * i) / seg; out.push(c[0] + r * (Math.cos(t) * u.x + Math.sin(t) * v.x), c[1] + r * (Math.cos(t) * u.y + Math.sin(t) * v.y), c[2] + r * (Math.cos(t) * u.z + Math.sin(t) * v.z)); }
  return out;
}

// ------------------------------------------------------------------ scene
interface Extras { arms: Float32Array; bulge: Float32Array; kuiper: Float32Array; oort: Float32Array; gc: Vec3; laniakeaCentre: Vec3 | null }
function MapScene({ zRef, objects, orbits, labelLayer, visible, selected, extras, survey }: { zRef: React.MutableRefObject<number>; objects: MapObject[]; orbits: Float32Array[]; labelLayer: LabelLayer; visible: Record<string, boolean>; selected: MapObject | null; extras: Extras; survey: Survey | null }) {
  const group = useRef<THREE.Group>(null);
  const layers = useMemo(() => {
    const byLayer: Record<string, MapObject[]> = {};
    for (const o of objects) { if (o.kind === 'arm') continue; (byLayer[layerOf(o.kind)] ??= []).push(o); }
    return Object.entries(byLayer).filter(([k]) => k !== 'cmb').map(([k, objs]) => ({ key: k, geom: pointsGeometry(flat(objs), LAYERS[k].color, 0.3), mat: makeMaterial(LAYERS[k].size) }));
  }, [objects]);
  const clouds = useMemo(() => {
    const list: { key: string; geom: THREE.BufferGeometry; mat: THREE.ShaderMaterial; k: number; rScale: number }[] = [
      { key: 'disc', geom: pointsGeometry(sampleDisc(40000), LAYERS.disc.color, 0.6), mat: makeMaterial(LAYERS.disc.size), k: 0.4, rScale: 4 },
      { key: 'arm', geom: pointsGeometry(extras.arms, LAYERS.arm.color, 0.4), mat: makeMaterial(LAYERS.arm.size), k: 0.9, rScale: 4 },
      { key: 'bar', geom: pointsGeometry(extras.bulge, LAYERS.bar.color, 0.5), mat: makeMaterial(LAYERS.bar.size), k: 0.7, rScale: 4 },
      { key: 'kuiper', geom: pointsGeometry(extras.kuiper, LAYERS.kuiper.color, 0.5), mat: makeMaterial(LAYERS.kuiper.size), k: 0.8, rScale: 1 },
      { key: 'oort', geom: pointsGeometry(extras.oort, LAYERS.oort.color, 0.5), mat: makeMaterial(LAYERS.oort.size), k: 0.7, rScale: 1 },
    ];
    if (survey) {
      list.push({ key: 'survey', geom: pointsGeometry(survey.galaxies, LAYERS.survey.color, 0, survey.galaxyColour), mat: makeMaterial(LAYERS.survey.size), k: 0.4, rScale: 1 });
      list.push({ key: 'quasar', geom: pointsGeometry(survey.quasars, LAYERS.quasar.color, 0, survey.quasarColour), mat: makeMaterial(LAYERS.quasar.size), k: 0.7, rScale: 1 });
    }
    return list;
  }, [extras, survey]);
  const orbitMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#f5c76b', transparent: true, opacity: 0.35, depthWrite: false }), []);
  const orbitLines = useMemo(() => orbits.map((pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pts, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e30); const l = new THREE.Line(g, orbitMat); l.frustumCulled = false; return l; }), [orbits, orbitMat]);
  const mats = useMemo(() => ({
    cmb: new THREE.MeshBasicMaterial({ color: LAYERS.cmb.color, wireframe: true, transparent: true, opacity: 0.12, depthWrite: false }),
    halo: new THREE.MeshBasicMaterial({ color: LAYERS.halo.color, wireframe: true, transparent: true, opacity: 0.1, depthWrite: false }),
    bar: new THREE.LineBasicMaterial({ color: LAYERS.bar.color, transparent: true, opacity: 0.8, depthWrite: false }),
    lani: new THREE.LineBasicMaterial({ color: LAYERS.cluster.color, transparent: true, opacity: 0.5, depthWrite: false }),
    dipole: new THREE.LineBasicMaterial({ color: '#ff9a5c', transparent: true, opacity: 0.9, depthWrite: false }),
    hudf: new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false }),
  }), []);
  const lines = useMemo(() => {
    const u = barAxis(30.5), h = LONG_BAR.halfLength, c = extras.gc;
    const bar = lineGeometry([c[0] - u[0] * h, c[1] - u[1] * h, c[2], c[0] + u[0] * h, c[1] + u[1] * h, c[2]]);
    const lani = extras.laniakeaCentre ? lineGeometry(circle(extras.laniakeaCentre, LANIAKEA.diameter / 2, [0, 0, 1])) : null;
    const d = galacticUnit(CMB_DIPOLE.l, CMB_DIPOLE.b), dipole = lineGeometry([0, 0, 0, d[0], d[1], d[2]]);
    const hudf = HUDF_DIR ? lineGeometry([0, 0, 0, HUDF_DIR[0] * LAST_SCATTERING.radius, HUDF_DIR[1] * LAST_SCATTERING.radius, HUDF_DIR[2] * LAST_SCATTERING.radius]) : null;
    const mk = (g: THREE.BufferGeometry | null, m: THREE.Material) => { if (!g) return null; const l = new THREE.Line(g, m); l.frustumCulled = false; return l; };
    return { bar, lani: mk(lani, mats.lani), dipole: mk(dipole, mats.dipole)!, hudf: mk(hudf, mats.hudf) };
  }, [extras, mats]);
  const ringMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#557', transparent: true, opacity: 0.5, depthWrite: false }), []);
  const ring = useMemo(() => { const g = new THREE.BufferGeometry(), n = 128, a = new Float32Array((n + 1) * 3); for (let i = 0; i <= n; i++) { a[3 * i] = Math.cos((2 * Math.PI * i) / n); a[3 * i + 1] = Math.sin((2 * Math.PI * i) / n); } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return g; }, []);
  const ringRef = useRef<THREE.LineLoop>(null), selRef = useRef<THREE.Mesh>(null);
  const on = (k: string, z: number) => (visible[k] === false ? 0 : fade(z, LAYERS[k].range));
  useFrame(({ camera }) => {
    const z = zRef.current, R = 10 ** z, s = 1 / R;
    if (group.current) group.current.scale.setScalar(s);
    for (const l of layers) { l.mat.uniforms.uOpacity.value = on(l.key, z); l.mat.uniforms.uR.value = R; }
    for (const c of clouds) { c.mat.uniforms.uR.value = R * c.rScale; c.mat.uniforms.uOpacity.value = c.k * on(c.key, z); }
    orbitMat.opacity = 0.35 * on('solar', z);
    mats.cmb.opacity = 0.12 * on('cmb', z);
    mats.halo.opacity = 0.1 * on('halo', z);
    mats.bar.opacity = 0.8 * on('bar', z);
    mats.lani.opacity = 0.55 * on('cluster', z);
    mats.dipole.opacity = 0.9 * on('cluster', z) * (z < 25.6 ? 1 : 0);
    mats.hudf.opacity = 0.3 * on('distant', z);
    lines.dipole.scale.setScalar(0.35 * R);
    // scale ring: the power of ten just inside the view radius
    if (ringRef.current) { const r = 10 ** Math.floor(z - 0.15); ringRef.current.scale.setScalar(r); }
    if (selRef.current) { selRef.current.visible = !!selected; if (selected) { selRef.current.position.set(...selected.pos); selRef.current.scale.setScalar(0.05 * R); selRef.current.quaternion.copy(camera.quaternion); } }
    // labels: only objects in a visible layer and at a readable scale
    labelLayer.hidden.clear();
    for (const o of objects) {
      if (!labelLayer.anchors.has(o.id)) continue;
      const op = on(layerOf(o.kind), z);
      const rel = o.distance / R;
      if (o.kind === 'sun') continue;
      if (op < 0.35 || rel < 0.04 || rel > 1.6) labelLayer.hidden.add(o.id);
    }
  });
  return (
    <group ref={group}>
      {layers.map((l) => <points key={l.key} geometry={l.geom} material={l.mat} frustumCulled={false} />)}
      {clouds.map((c) => <points key={c.key} geometry={c.geom} material={c.mat} frustumCulled={false} />)}
      {orbitLines.map((l, i) => <primitive key={i} object={l} />)}
      <mesh material={mats.cmb} scale={LAST_SCATTERING.radius} frustumCulled={false}><sphereGeometry args={[1, 24, 12]} /></mesh>
      <mesh material={mats.halo} position={extras.gc} scale={fv('bhg16-virial-radius') * 1e3 * PC} frustumCulled={false}><sphereGeometry args={[1, 24, 12]} /></mesh>
      <lineSegments geometry={lines.bar} material={mats.bar} frustumCulled={false} />
      {lines.lani && <primitive object={lines.lani} />}
      <primitive object={lines.dipole} />
      {lines.hudf && <primitive object={lines.hudf} />}
      <lineLoop ref={ringRef} geometry={ring} material={ringMat} frustumCulled={false} />
      <mesh ref={selRef} frustumCulled={false}><ringGeometry args={[0.7, 1, 48]} /><meshBasicMaterial color="#5cf2a6" transparent opacity={1} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      {objects.filter((o) => isLabelled(o)).map((o) => <group key={o.id} position={o.pos}><LabelAnchor layer={labelLayer} id={o.id} /></group>)}
    </group>
  );
}

// ------------------------------------------------------------------ view
export default function UniverseMapView() {
  const { query } = useRoute();
  const gl3d = !webglDisabledByQuery(query) && hasWebGL(); // Phase 32 S9: flat fallback without WebGL / gl=off
  useEncyclopedia();
  const jd = useVoyager((s) => s.clock.jd);
  const z0 = Number(query.get('z'));
  const zRef = useRef(Number.isFinite(z0) && query.has('z') ? Math.min(Z_MAX, Math.max(Z_MIN, z0)) : 12.9);
  const target = useRef<number | null>(null);
  const [z, setZ] = useState(zRef.current);
  const [stars, setStars] = useState<MapObject[]>([]);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const labelLayer = useMemo(() => { const l = new LabelLayer(); l.declutter = true; return l; }, []);
  useEffect(() => {
    Promise.all([loadTenParsec(), loadCns5()]).then(([ten, cns]) => {
      const named = ten.filter((t) => t.type !== 'exoplanet').map((t) => ({ id: `t${t.seq}`, name: t.name, ra: t.ra, dec: t.dec, plx: t.plx }));
      const far = cns.filter((c) => c.ra !== null && c.dec !== null && 1000 / c.plx > 10).map((c) => ({ id: `c${c.cns5}`, name: c.gj ? `GJ ${c.gj}` : `CNS5 ${c.cns5}`, ra: c.ra!, dec: c.dec!, plx: c.plx }));
      const st = starObjects([...named, ...far] as never);
      NEAR_STARS = new Set(st.filter((x) => !/^(CNS5|GJ) /.test(x.name)).sort((p, q) => p.distance - q.distance).filter((x, i, arr) => arr.findIndex((y) => y.name.split(' ')[0] === x.name.split(' ')[0] && Math.abs(y.distance - x.distance) < 0.05 * PC) === i).slice(0, 14).map((x) => x.id));
      setStars(st);
    }).catch(() => setStars([]));
  }, []);
  // the survey layers (1.5 MB) load once the view is past the Local Group
  const wantSurvey = z > 22.8;
  useEffect(() => { if (wantSurvey && !survey) loadSurvey().then(setSurvey).catch(() => undefined); }, [wantSurvey, survey]);
  const solar = useMemo(() => [...solarSystem(jd), ...boundaryCrossings()], [Math.round(jd)]); // eslint-disable-line react-hooks/exhaustive-deps
  const orbits = useMemo(() => ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'voyager-1', 'voyager-2'].map((id) => {
    try { const pts = orbitPath(id, jd, 256).map((p) => eclipticToGalactic([p[0] * 1000, p[1] * 1000, p[2] * 1000] as Vec3)); return new Float32Array(pts.flat()); } catch { return new Float32Array(0); }
  }).filter((a) => a.length), [Math.round(jd / 30)]); // eslint-disable-line react-hooks/exhaustive-deps
  const { catalogue, extras } = useMemo(() => {
    const base = catalogueObjects(), arms = armSample();
    const gcObj = base.find((o) => o.kind === 'galactic-centre');
    const gc: Vec3 = gcObj ? gcObj.pos : [MILKY_WAY.R0, 0, -MILKY_WAY.z0];
    const clusters = clusterObjects(), norma = clusters.find((o) => o.id === 'cluster-norma');
    const cmb: MapObject = { id: 'cmb', name: 'Last-scattering surface (cosmic microwave background)', kind: 'cmb', pos: [0, 0, LAST_SCATTERING.radius], distance: LAST_SCATTERING.radius, note: `comoving distance today to z∗ = ${LAST_SCATTERING.z} in the Planck 2018 cosmology, computed with the expansion model of the Expansion view`, sources: ['planck-2018-vi'], route: '#/cosmic/cmb' };
    return {
      catalogue: [...base, ...arms.labels, ...globularObjects(), ...clusters, ...distantObjects(), cmb],
      extras: { arms: arms.points, bulge: bulgeSample(gc), kuiper: kuiperSample(), oort: oortSample(), gc, laniakeaCentre: norma ? norma.pos : null } as Extras,
    };
  }, []);
  const objects = useMemo(() => [...solar, ...stars, ...catalogue], [solar, stars, catalogue]);
  const sel = objects.find((o) => o.id === query.get('sel')) ?? null;
  labelLayer.first = sel?.id ?? null;
  // wheel zoom on the canvas; animated flights to presets
  useEffect(() => {
    let raf = 0, lastPush = 0, lastT = 0;
    const loop = (t: number) => {
      const dt = lastT ? Math.min(0.5, (t - lastT) / 1000) : 1 / 60; lastT = t;
      if (target.current !== null) {
        const d = target.current - zRef.current;
        // time-based easing (τ ≈ 0.2 s; was 8 % per frame, which crawled at low frame rates)
        zRef.current += Math.abs(d) < 0.01 ? d : d * (1 - Math.exp(-dt / 0.2));
        if (Math.abs(d) < 0.01) target.current = null;
      }
      if (t - lastPush > 80) { lastPush = t; setZ((old) => (Math.abs(old - zRef.current) > 0.005 ? zRef.current : old)); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => { const h = setTimeout(() => setQuery({ z: z.toFixed(2) }), 400); return () => clearTimeout(h); }, [z]);
  // follow the URL when it changes from outside (links, history): fly to the requested scale
  const qz = Number(query.get('z'));
  useEffect(() => { if (query.has('z') && Number.isFinite(qz) && Math.abs(qz - zRef.current) > 0.05 && target.current === null) flyTo(qz); }, [qz]); // eslint-disable-line react-hooks/exhaustive-deps
  const onWheel = (e: React.WheelEvent) => { target.current = null; zRef.current = Math.min(Z_MAX, Math.max(Z_MIN, zRef.current + e.deltaY * 0.0016)); };
  const flyTo = (zz: number) => { target.current = Math.min(Z_MAX, Math.max(Z_MIN, zz)); };
  const select = (o: MapObject) => { setQuery({ sel: o.id }); if (o.distance > 0) flyTo(Math.log10(o.distance * 2.2)); };
  // ---- tour: ?tour=<index>; each stop flies to its scale and selects its object
  const tourQ = query.get('tour'), tour = tourQ !== null && Number.isInteger(Number(tourQ)) ? Math.min(TOUR.length - 1, Math.max(0, Number(tourQ))) : null;
  const [playing, setPlaying] = useState(false);
  useEffect(() => { if (tour === null) { setPlaying(false); return; } const s = TOUR[tour]; flyTo(s.z); setQuery({ sel: s.sel ?? null, z: s.z.toFixed(2) }); }, [tour]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!playing || tour === null) return; const h = setTimeout(() => (tour < TOUR.length - 1 ? setQuery({ tour: String(tour + 1) }) : setPlaying(false)), 9000); return () => clearTimeout(h); }, [playing, tour]);
  const R = 10 ** z;
  const RANK: Record<string, number> = { sun: 0, 'galactic-centre': 1, planet: 2, spacecraft: 3, boundary: 3, cmb: 3, distant: 3, nebula: 4, compact: 4, arm: 4, cluster: 4, 'local-group': 5, globular: 5, galaxy: 6, star: 7 };
  const labelItems = useMemo(() => objects.filter((o) => isLabelled(o)).sort((a, b) => (RANK[a.kind] ?? 9) - (RANK[b.kind] ?? 9) || labelRank(a.id) - labelRank(b.id) || a.distance - b.distance).map((o) => ({ id: o.id, content: <span style={o.kind === 'arm' ? { color: LAYERS.arm.color, fontStyle: 'italic' } : o.kind === 'cluster' ? { color: LAYERS.cluster.color } : o.kind === 'boundary' ? { color: LAYERS.boundary.color } : undefined}>{o.kind === 'galactic-centre' ? 'Galactic Centre (Sgr A*)' : o.kind === 'sun' ? '☉ Sun — you are here' : o.name}</span>, className: `map-label map-${layerOf(o.kind)}`, onClick: () => select(o) })), [objects]); // eslint-disable-line react-hooks/exhaustive-deps
  const searchList = useMemo(() => [...objects].filter((o) => (o.kind !== 'star' || o.name.indexOf('CNS5') !== 0) && (o.kind !== 'globular' || o.name.includes('('))).sort((a, b) => a.distance - b.distance), [objects]);
  const groupNow = tour !== null ? TOUR[tour].group ?? scaleGroup(z) : scaleGroup(z);
  const readings = groupNow ? ENTRIES.filter((e) => e.entity === `structure:cosmos-${groupNow}`) : [];
  return (
    <>
      <div className="map-stage" onWheel={onWheel} style={{ position: 'absolute', inset: 0 }}>
        {gl3d ? <><Viewport camera={{ fov: 50, near: 0.001, far: 100, position: [0.4, -2.2, 1.3] }}>
          <color attach="background" args={['#02030a']} />
          <MapScene zRef={zRef} objects={objects} orbits={orbits} labelLayer={labelLayer} visible={visible} selected={sel} extras={extras} survey={survey} />
          <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.6} />
          <LabelProjector layer={labelLayer} />
        </Viewport>
        <LabelOverlay layer={labelLayer} labels={labelItems} /></> : <MapFallback objects={objects} R={R} selected={sel} onPick={select} />}
      </div>
      {tour !== null && (
        <div className="panel map-tour" role="region" aria-label="Tour" style={{ position: 'absolute', left: '50%', bottom: 18, transform: 'translateX(-50%)', width: 'min(560px, calc(100vw - 24px))', padding: '10px 14px', zIndex: 5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
            <strong>{tour + 1} / {TOUR.length} · {TOUR[tour].title}</strong>
            <span style={{ fontSize: 11, opacity: 0.75 }}>{fmtDistance(10 ** TOUR[tour].z)} across</span>
          </div>
          <p className="note" style={{ margin: '6px 0' }}>{TOUR[tour].text()}</p>
          <div className="chip-row" style={{ gap: 6, flexWrap: 'wrap' }}>
            <button className="chip" disabled={tour === 0} onClick={() => setQuery({ tour: String(tour - 1) })}>← Back</button>
            <button className="chip" onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>
            <button className="chip" disabled={tour === TOUR.length - 1} onClick={() => setQuery({ tour: String(tour + 1) })}>Next →</button>
            <button className="chip" onClick={() => { setPlaying(false); setQuery({ tour: null }); }}>End tour</button>
          </div>
        </div>
      )}
      <Panel id="map-controls" className="left-panel" title="Scale">
        <dl className="kv" aria-label="Map scale">
          <KV k="view radius" v={fmtDistance(R)} />
          <KV k="ring in the Galactic plane" v={fmtDistance(10 ** Math.floor(z - 0.15))} title="A power of ten of metres just inside the view radius" />
          <KV k="light-travel time across it" v={R / 2.99792458e8 < 3.2e7 ? `${formatSig(R / 2.99792458e8 / 86400, 3)} days` : `${formatSig(R / 2.99792458e8 / 3.15576e7, 3)} years`} title="R / c" />
        </dl>
        <label className="slider-row"><span style={{ minWidth: 50 }}>zoom</span><input type="range" min={Z_MIN} max={Z_MAX} step={0.01} value={z} aria-label="Zoom (log view radius)" onChange={(e) => { target.current = null; zRef.current = Number(e.target.value); }} /></label>
        <button className="chip" style={{ margin: '4px 0' }} onClick={() => { setQuery({ tour: '0' }); setPlaying(true); }}>▶ Tour: from the Sun to the edge of the universe</button>
        <div className="section-title">Go to</div>
        <div className="chip-row" style={{ flexWrap: 'wrap', gap: 4 }}>{PRESETS.map(([l, zz]) => <button key={l} className="chip" onClick={() => flyTo(zz)}>{l}</button>)}</div>
        <div className="section-title">Find an object</div>
        <select className="text-input" aria-label="Find an object" value={sel?.id ?? ''} onChange={(e) => { const o = objects.find((x) => x.id === e.target.value); if (o) select(o); }} style={{ width: '100%' }}>
          <option value="">— choose —</option>
          {searchList.map((o) => <option key={o.id} value={o.id}>{o.name} · {fmtDistance(o.distance)}</option>)}
        </select>
        <div className="section-title">Layers</div>
        {Object.entries(LAYERS).map(([k, l]) => <label key={k} className="check-row" style={{ display: 'flex', gap: 6, fontSize: 11.5, alignItems: 'center' }}><input type="checkbox" checked={visible[k] !== false} onChange={(e) => setVisible((v) => ({ ...v, [k]: e.target.checked }))} /><span style={{ color: l.color }}>●</span> {l.label}</label>)}
        <p className="note" style={{ fontSize: 10.5 }}>Scroll to zoom, drag to turn. Galactic frame: the Galactic Centre lies along +x. Point sizes and colours are illustrative. The disc, bulge, Kuiper Belt and Oort Cloud are point samples of measured or stated sizes, not maps of real objects. Survey galaxies and quasars are placed by redshift (comoving distance, Planck 2018), so clusters look stretched along the line of sight.</p>
        <p className="note" style={{ fontSize: 10.5 }}><a href="#/sim/game-of-life?p=cosmic-map" data-testid="cosmic-s9-map-life">Game of Life experiment</a> (patterns across scales; not catalogue positions)</p>
      </Panel>
      <Panel id="map-info" className="right-panel" title={sel ? sel.name : 'Universe map'}>
        {sel ? <>
          <div className="stage-head" style={{ margin: 0 }}><ProvenanceBadge cls={sel.kind === 'star' || sel.kind === 'planet' || sel.kind === 'spacecraft' || sel.kind === 'globular' ? 'observed' : sel.kind === 'arm' ? 'simulated' : 'derived'} title={sel.kind === 'arm' ? 'A fitted model of the arm' : 'Catalogue position and distance'} /></div>
          <dl className="kv" aria-label="Map object">
            <KV k="distance from the Sun" v={fmtDistance(sel.distance)} />
            {sel.kind === 'distant' || sel.kind === 'cmb'
              ? <KV k="comoving distance ÷ c" v={`${formatSig(sel.distance / 2.99792458e8 / 3.15576e7, 3)} years`} title="Not the time the light travelled: the universe expanded meanwhile. The lookback time is in the note." />
              : <KV k="light-travel time" v={sel.distance / 2.99792458e8 < 3.15576e7 ? `${formatSig(sel.distance / 2.99792458e8 / 3600, 3)} hours` : `${formatSig(sel.distance / 2.99792458e8 / 3.15576e7, 3)} years`} title="distance ÷ c" />}
            {sel.distance > 0 && <KV k="Galactic longitude l" v={galacticCoords(sel.pos).l} unit="°" sig={4} />}
            {sel.distance > 0 && <KV k="Galactic latitude b" v={galacticCoords(sel.pos).b} unit="°" sig={3} />}
          </dl>
          <p className="note" style={{ fontSize: 10.5 }}>{sel.note}. <SourceLinks ids={sel.sources} /></p>
          {sel.route && <button className="chip" onClick={() => navigate(sel.route!.replace(/^#/, ''))}>Open its page →</button>}
          <SandboxCompareLink mapId={sel.id} />
          <button className="chip" onClick={() => setQuery({ sel: null })}>Clear selection</button>
        </> : <>
          <p className="note">From the planets to the edge of the observable universe, every object sits at its catalogue position, centred on the Sun. Scroll out: the Voyagers’ crossings of the heliosphere, the Kuiper Belt and Oort Cloud, the nearest stars, the Milky Way’s spiral arms, bar and globular clusters (the Sun is {formatSig(MILKY_WAY.R0 / PC / 1e3, 2)} kpc from its centre), the Local Group, galaxy clusters, the cosmic web of the 2MASS Redshift Survey, quasars, the most distant galaxies and finally the last-scattering surface of the cosmic microwave background, {fmtDistance(LAST_SCATTERING.radius)} away today (comoving).</p>
          <p className="note" style={{ fontSize: 10.5 }}><SourceLinks ids={['jpl-approx-planets', 'nasa-voyager-interstellar-mission', 'nasa-oort-cloud-facts', 'golovin-2023-cns5', 'reid-2019-arms', 'bland-hawthorn-gerhard-2016', 'baumgardt-2019-gc-vizier', 'mcconnachie-2012', 'lelli-2016-sparc', 'tully-2014-laniakea', 'huchra-2012-2mrs', 'lyke-2020-dr16q', 'naidu-2026-momz14', 'simbad', 'planck-2018-vi']} /></p>
        </>}
        {readings.length > 0 && <>
          <div className="section-title">Readings at this scale ({readings.length})</div>
          <div className="chip-row" style={{ gap: 6, flexWrap: 'wrap' }}>{readings.map((e) => <button key={e.id} className="chip" onClick={() => setQuery({ enc: e.id })}>{e.title}</button>)}</div>
        </>}
        {groupNow === 'cosmic-web' && <p className="note" style={{ fontSize: 10.5 }}>Arrow: the Sun’s motion relative to the cosmic microwave background, {CMB_DIPOLE.v} km/s towards l = {CMB_DIPOLE.l}°, b = {CMB_DIPOLE.b}°. <SourceLinks ids={['planck-2018-i']} /> Circle: Laniakea, {fv('laniakea-diameter')} Mpc across, drawn round the Great Attractor region towards the Norma Cluster where its flows converge; the true boundary is irregular. <SourceLinks ids={['tully-2014-laniakea']} /></p>}
        {groupNow === 'deep-universe' && survey && <p className="note" style={{ fontSize: 10.5 }}>Quasars drawn: {survey.nQuasars.toLocaleString('en-US')} (every {survey.every}th of {survey.total.toLocaleString('en-US')}). The faint line from the Sun runs towards the Hubble Ultra Deep Field, where the JADES galaxies lie.</p>}
        {groupNow === 'milky-way' && <p className="note" style={{ fontSize: 10.5 }}>The long bar is drawn at 30.5°, the middle of the 28°–33° range, with half-length {fv('bhg16-long-bar-half-length')} kpc; the bulge points follow the box/peanut bulge’s scale lengths at {BAR_ANGLE}°. Arms use Reid’s R₀ = {fv('reid19-table2-r0')} kpc. <SourceLinks ids={['bland-hawthorn-gerhard-2016', 'reid-2019-arms']} /></p>}
      </Panel>
    </>
  );
}
