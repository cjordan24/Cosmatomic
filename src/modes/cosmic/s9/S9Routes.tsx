/**
 * Phase 32, Stage 9 (cosmic): the 3D panel of each route and tab. Every panel reads the SAME address keys and data
 * the page already uses (so the page's own plot and the scene stay in step) plus a few `s9*` keys of its own, and
 * hands them to a pure model in models.ts. Lazy-loaded by CosmicS9 only when the address carries `do=3d`.
 */
import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { CONSTANTS } from '@/core/constants/constants';
import { PLANCK18, ageGyr, type Cosmology } from '@/core/physics/cosmology';
import { rowAccelerations } from '@/core/physics/rar';
import { EV_K } from '@/core/physics/plasma';
import planetElements from '@datasets/astronomical/planet-elements.json';
import advanced from '@datasets/astronomical/advanced.json';
import sparcAll from '@datasets/astronomical/sparc-galaxies.json';
import { COMPACT_OBJECTS, radiusKm } from '@/modes/cosmic/compact/compact';
import { NEBULAE } from '@/modes/cosmic/nebulae/nebulae';
import { PRESETS as COSMO_PRESETS } from '@/modes/cosmic/universe/universe';
import { CMB } from '@/modes/cosmic/universe/cmb';
import { BULLET } from '@/modes/cosmic/universe/darkmatter';
import { eventByName } from '@/modes/cosmic/universe/gw';
import { UPSILON_DEFAULT, loadSparc, vBar, type Sparc } from '@/modes/cosmic/galaxies/galaxies';
import { loadCns5, loadTenParsec, type NearbyObject } from '@/modes/cosmic/star-systems/stars';
import { cmdPoint } from '@/modes/cosmic/star-systems/hr';
import { loadExoplanets, type Exoplanet } from '@/modes/cosmic/star-systems/exoplanets';
import { schwarzschildRadius } from '@/core/physics/relativity';
import { iscoFrequency } from '@/core/physics/gravitationalWaves';
import {
  bulletModel, chirpModel, cmbModel, compactModel, galaxyModel, grLightModel, hrCloudModel, lensCurveModel, lensPlaneModel, nebulaeModel, parallaxModel,
  perihelionModel, planetsModel, plasmaModel, rarModel, relLightModel, relRadiiModel, universeHistoryModel, universeShellModel, BULLET_LABEL,
  type BulletQty, type CmdIn, type PlanetOrbit, type SizedObject,
} from './models';
import { S9Panel } from './S9Panel';
import type { S9Route } from './CosmicS9';

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const num = (q: URLSearchParams, k: string, d: number, a: number, b: number) => { const v = Number(q.get(k)); return q.has(k) && q.get(k) !== '' && Number.isFinite(v) ? clamp(v, a, b) : d; };

function Slider({ label, min, max, step, value, onChange, testid, shown }: { label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void; testid: string; shown: string }) {
  return <label><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} aria-label={label} data-testid={testid} onChange={(e) => onChange(Number(e.target.value))} /><span>{shown}</span></label>;
}
const LoadingNote = ({ what }: { what: string }) => <section className="panel cosmic-s9" role="region" aria-label="3D view"><p className="note">Loading {what}…</p></section>;
const NO_TAB = (t: string) => `This tab has no 3D view of its own; the route's main scene is shown (${t}).`;

// ------------------------------------------------------------------ plasma
function Plasma() {
  const { query } = useRoute();
  const sw = (advanced as unknown as { plasma: { solarWind: { n: number; Te: number; B: number } } }).plasma.solarWind;
  const ln = num(query, 'n', Math.log10(sw.n), -1, 22), lT = num(query, 'T', Math.log10(sw.Te / EV_K), -2, 5), lB = num(query, 'B', Math.log10(sw.B * 1e-5), -7, 5);
  const m = plasmaModel(10 ** ln, 10 ** lT, 10 ** lB);
  return <S9Panel slug="plasma" title="Gyration and Debye shielding" model={m} life="cosmic-plasma" kind="Computed: NRL formulary quantities from the page's density, temperature and field (the same address keys)." resetKeys={['B']}
    controls={<Slider label="Field B (log₁₀ G)" min={-7} max={5} step={0.05} value={lB} onChange={(v) => setQuery({ B: v.toFixed(2) })} testid="cosmic-s9-plasma-b" shown={`${(10 ** lB).toPrecision(2)} G`} />} />;
}

// ------------------------------------------------------------------ relativity
function Relativity() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'radii';
  if (tab === 'light') {
    const b = num(query, 'b', 3, 0.2, 30);
    return <S9Panel slug="relativity-light" title="Light paths around r_s" model={relLightModel(b)} life="cosmic-relativity" kind="Computed: the page's own Schwarzschild photon integrator, in units of r_s (any mass)." resetKeys={['b']}
      controls={<Slider label="Impact parameter b (r_s)" min={0.2} max={10} step={0.01} value={Math.min(10, b)} onChange={(v) => setQuery({ b: v.toFixed(3) })} testid="cosmic-s9-relativity-light-b" shown={b.toFixed(3)} />} />;
  }
  const rRel = Math.max(1.01, Math.min(1e6, num(query, 'r', 4, 1.01, 1e6)));
  return <S9Panel slug="relativity" title="Radii and a static clock" model={relRadiiModel(rRel)} life="cosmic-relativity" kind={`Computed: Schwarzschild radii and the static clock rate √(1 − r_s/r), in units of r_s.${tab !== 'radii' ? ` ${NO_TAB('radii and clocks')}` : ''}`} resetKeys={['r']}
    controls={<Slider label="Probe r (log₁₀ r/r_s)" min={0.0043} max={3} step={0.001} value={Math.log10(rRel)} onChange={(v) => setQuery({ r: Number((10 ** v).toPrecision(4)) })} testid="cosmic-s9-relativity-r" shown={`${rRel.toPrecision(4)} r_s`} />} />;
}

// ------------------------------------------------------------------ tests of GR
const MERCURY = (planetElements as unknown as { elements: { id: string; a: number; e: number; LDot: number }[] }).elements.find((p) => p.id === 'mercury')!;
const EXAG = [1e5, 1e6, 1e7];
function GrTests() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'perihelion';
  if (tab === 'light') {
    const b = Math.min(20, Math.max(1, Number(query.get('b')) || 1));
    return <S9Panel slug="grtests-light" title="Starlight passing the Sun" model={grLightModel(b)} life="cosmic-grtests" kind="Computed: Einstein's eq. (74) with the IAU nominal solar values; the drawn bend is enlarged." resetKeys={['b']}
      controls={<Slider label="Closest approach (R☉)" min={1} max={20} step={0.1} value={b} onChange={(v) => setQuery({ b: v.toFixed(1) })} testid="cosmic-s9-grtests-light-b" shown={`${b.toFixed(1)} R☉`} />} />;
  }
  const n = Math.round(num(query, 's9n', 6, 1, 12)), x = EXAG.includes(Number(query.get('s9x'))) ? Number(query.get('s9x')) : 1e6;
  return <S9Panel slug="grtests" title="Mercury's orbit turns" model={perihelionModel({ aAu: MERCURY.a, e: MERCURY.e, LDot: MERCURY.LDot }, n, x)} life="cosmic-grtests" kind={`Computed: GR advance per orbit 6πGM/(c²a(1 − e²)) with JPL elements; turn enlarged by the factor shown. Planetary perturbations are not modelled.${tab === 'gpb' ? ` ${NO_TAB('Mercury')}` : ''}`} resetKeys={['s9n', 's9x']}
    controls={<>
      <Slider label="Orbits" min={1} max={12} step={1} value={n} onChange={(v) => setQuery({ s9n: v })} testid="cosmic-s9-grtests-n" shown={String(n)} />
      <label><span>Enlarge turn</span><select value={x} onChange={(e) => setQuery({ s9x: e.target.value })} aria-label="Enlarge the turn by" data-testid="cosmic-s9-grtests-x">{EXAG.map((v) => <option key={v} value={v}>× {v.toLocaleString('en-US')}</option>)}</select></label>
    </>} />;
}

// ------------------------------------------------------------------ compact objects
const SIZED: SizedObject[] = COMPACT_OBJECTS.flatMap((o): SizedObject[] => {
  const r = radiusKm(o);
  if (r) return [{ id: o.id, name: o.name, kind: o.kind, radiusKm: r[0], massSun: o.mass[0], horizon: false }];
  if (o.kind === 'black-hole') return [{ id: o.id, name: o.name, kind: o.kind, radiusKm: schwarzschildRadius(o.mass[0] * CONSTANTS.GMsun.value) / 1e3, massSun: o.mass[0], horizon: true }];
  return [];
});
function Compact() {
  const { query } = useRoute();
  const sel = SIZED.find((o) => o.id === query.get('sel'))?.id ?? null;
  return <S9Panel slug="compact" title="Sizes of compact objects" model={compactModel(SIZED, sel)} life="cosmic-compact" kind="Data: published radii; black holes show the non-rotating horizon radius 2GM/c² from their published mass. Radii drawn on a log scale." resetKeys={['sel']}
    controls={<label><span>Object</span><select value={sel ?? ''} onChange={(e) => setQuery({ sel: e.target.value || null })} aria-label="Compact object" data-testid="cosmic-s9-compact-sel"><option value="">— all —</option>{SIZED.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>} />;
}

// ------------------------------------------------------------------ lensing
function Lensing() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'plane';
  if (tab === 'curve') {
    const umin = Math.max(0.01, Math.min(1.5, Number(query.get('umin') ?? 0.3)));
    return <S9Panel slug="lensing-curve" title="A source crossing the lens" model={lensCurveModel(umin)} life="cosmic-lensing" kind="Computed: point-lens magnification (u² + 2)/(u√(u² + 4)); geometry schematic, in Einstein radii." resetKeys={['umin']}
      controls={<Slider label="Impact u_min (θ_E)" min={0.01} max={1.5} step={0.01} value={umin} onChange={(v) => setQuery({ umin: v.toFixed(2) })} testid="cosmic-s9-lensing-curve-umin" shown={umin.toFixed(2)} />} />;
  }
  const bx = Number(query.get('bx') ?? 0.6), by = Number(query.get('by') ?? 0.25);
  const bxs = Number.isFinite(bx) ? bx : 0.6, bys = Number.isFinite(by) ? by : 0.25;
  return <S9Panel slug="lensing" title="Point lens: source, ring and two images" model={lensPlaneModel(bxs, bys)} life="cosmic-lensing" kind={`Computed: point-lens image positions and magnifications; planes and distances schematic, positions in Einstein radii.${tab === 'astrometry' ? ` ${NO_TAB('lens plane')}` : ''}`} resetKeys={['bx', 'by']}
    controls={<Slider label="Source x (θ_E)" min={-1.5} max={1.5} step={0.01} value={clamp(bxs, -1.5, 1.5)} onChange={(v) => setQuery({ bx: v.toFixed(2) })} testid="cosmic-s9-lensing-bx" shown={bxs.toFixed(2)} />} />;
}

// ------------------------------------------------------------------ galaxies
function Galaxies() {
  const { query } = useRoute();
  const [sparc, setSparc] = useState<Sparc | null>(null);
  useEffect(() => { loadSparc().then(setSparc); }, []);
  if (!sparc) return <LoadingNote what="SPARC rotation curves" />;
  const name = sparc.curves[query.get('g') ?? ''] ? query.get('g')! : 'NGC3198';
  const yd = Math.max(0.1, Math.min(1.5, Number(query.get('yd') ?? UPSILON_DEFAULT.disk))), yb = Math.max(0.1, Math.min(2, Number(query.get('yb') ?? UPSILON_DEFAULT.bul)));
  const t = num(query, 's9t', 200, 0, 1000);
  const rings = sparc.curves[name].map((p) => ({ R: p[0], vObs: p[1], vBar: vBar(p, yd, yb) })).filter((r) => r.R > 0);
  return <S9Panel slug="galaxies" title={`${name}: tracers on the measured curve`} model={galaxyModel(name, rings, t)} life="cosmic-galaxies" kind={`Data and arithmetic: SPARC radii and speeds; each tracer moves on a circle at the measured speed (white) or at the visible-matter speed with Υ_disk ${yd}, Υ_bulge ${yb} (amber). Circular orbits assumed.${query.get('tab') === 'mw' ? ` ${NO_TAB('rotation curves')}` : ''}`} resetKeys={['s9t']}
    controls={<Slider label="Time (Myr)" min={0} max={1000} step={10} value={t} onChange={(v) => setQuery({ s9t: v })} testid="cosmic-s9-galaxies-t" shown={`${t} Myr`} />} />;
}

// ------------------------------------------------------------------ nebulae
const PC_LY = 3.261563777;
const NEB = NEBULAE.flatMap((n) => { const d = n.distance; if (!d) return []; const v = Array.isArray(d.value) ? d.value[0] : d.value; return [{ id: n.id, name: n.name, pc: d.unit === 'pc' ? v : v / PC_LY }]; });
function Nebulae() {
  const { query } = useRoute();
  const sel = NEB.find((n) => n.id === query.get('sel'))?.id ?? null, lin = query.get('s9lin') === '1';
  return <S9Panel slug="nebulae" title="Nebulae by distance" model={nebulaeModel(NEB, sel, !lin)} life="cosmic-nebulae" kind="Data: the published distance of each nebula on this page. Directions on the sky are not modelled." resetKeys={['sel', 's9lin']}
    controls={<>
      <label><span>Nebula</span><select value={sel ?? ''} onChange={(e) => setQuery({ sel: e.target.value || null })} aria-label="Nebula" data-testid="cosmic-s9-nebulae-sel"><option value="">— none —</option>{NEB.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}</select></label>
      <label><input type="checkbox" checked={lin} onChange={(e) => setQuery({ s9lin: e.target.checked ? '1' : null })} data-testid="cosmic-s9-nebulae-lin" /> Linear axis</label>
    </>} />;
}

// ------------------------------------------------------------------ universe
function useCosmology(): Cosmology {
  const { query } = useRoute();
  const preset = COSMO_PRESETS.find((p) => p.id === query.get('m')) ?? COSMO_PRESETS[0];
  if (preset.id !== 'custom') return preset.cosmology;
  return { name: 'Custom', H0: num(query, 'H0', PLANCK18.H0, 40, 100), Om: num(query, 'om', PLANCK18.Om, 0, 2), Ode: num(query, 'ol', PLANCK18.Ode, 0, 2), Or: PLANCK18.Or };
}
function Universe() {
  const { query } = useRoute();
  const c = useCosmology();
  const tab = query.get('tab') ?? 'distances';
  if (tab === 'history') {
    const now = ageGyr(0, c), t = num(query, 's9t', 3, 0.05, now);
    return <S9Panel slug="universe-history" title="A comoving grid through time" model={universeHistoryModel(t, c)} life="cosmic-universe" kind="Computed: the scale factor a = 1/(1 + z) at the chosen age, for the page's cosmological model; the grid is illustrative, its spacing is the model's." resetKeys={['s9t']}
      controls={<Slider label="Cosmic time (Gyr)" min={0.05} max={Number(now.toFixed(2))} step={0.05} value={t} onChange={(v) => setQuery({ s9t: v.toFixed(2) })} testid="cosmic-s9-universe-history-t" shown={`${t.toFixed(2)} Gyr`} />} />;
  }
  const lz = num(query, 's9z', 0, -2, 3.04), z = 10 ** lz;
  return <S9Panel slug="universe" title="How far is redshift z?" model={universeShellModel(z, c)} life="cosmic-universe" kind={`Computed: comoving, luminosity and angular-diameter distances for the page's cosmological model; shells to scale against the particle horizon.${tab === 'lensing' ? ` ${NO_TAB('distances')}` : ''}`} resetKeys={['s9z']}
    controls={<Slider label="Redshift (log₁₀ z)" min={-2} max={3.04} step={0.01} value={lz} onChange={(v) => setQuery({ s9z: v.toFixed(2) })} testid="cosmic-s9-universe-z" shown={`z = ${z.toPrecision(3)}`} />} />;
}

// ------------------------------------------------------------------ distance ladder
function Ladder() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'overview';
  const ld = num(query, 's9d', Math.log10(1.3), 0, 4);
  return <S9Panel slug="ladder" title="Parallax: the first rung" model={parallaxModel(10 ** ld)} life="cosmic-ladder" kind={`Geometry: ϖ = 1/d (arcsec, parsecs) with a 1 au baseline (IAU 2015 B2). The drawing compresses distance; the readout is exact.${tab !== 'parallax' ? ` ${NO_TAB('parallax')}` : ''}`} resetKeys={['s9d']}
    controls={<Slider label="Distance (log₁₀ pc)" min={0} max={4} step={0.01} value={ld} onChange={(v) => setQuery({ s9d: v.toFixed(2) })} testid="cosmic-s9-ladder-d" shown={`${(10 ** ld).toPrecision(3)} pc`} />} />;
}

// ------------------------------------------------------------------ CMB
function Cmb() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'spectrum';
  const z = num(query, 'z', 1089.9, 0, 1e5);
  const lz = Math.log10(1 + z);
  return <S9Panel slug="cmb" title="The background at redshift z" model={cmbModel(Math.min(z, 1089.9), CMB.t0.value, PLANCK18)} life="cosmic-cmb" kind={`Computed: T(z) = T₀(1 + z) with FIRAS T₀ and Wien's law; shells to scale in comoving distance (Planck 2018), up to last scattering. Uses the page's own z key.${tab !== 'history' ? ` ${NO_TAB('temperature history')}` : ''}`} resetKeys={['z']}
    controls={<Slider label="Redshift (log₁₀(1 + z))" min={0} max={3.04} step={0.01} value={Math.min(lz, 3.04)} onChange={(v) => setQuery({ z: (10 ** v - 1).toPrecision(4) })} testid="cosmic-s9-cmb-z" shown={`z = ${z.toPrecision(4)}`} />} />;
}

// ------------------------------------------------------------------ dark matter
const QTY: BulletQty[] = ['MX', 'Mstar', 'kappa'];
function DarkMatter() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'overview';
  const q = (QTY as string[]).includes(query.get('s9q') ?? '') ? (query.get('s9q') as BulletQty) : 'MX';
  return <S9Panel slug="darkmatter" title="Bullet Cluster: where is the mass?" model={bulletModel(BULLET.components, q)} life="cosmic-darkmatter" kind={`Data: Clowe et al. (2006) Table 2 positions and masses; sphere size ∝ cube root of the chosen quantity.${tab !== 'lensing' ? ` ${NO_TAB('lensing')}` : ''}`} resetKeys={['s9q']}
    controls={<div role="radiogroup" aria-label="Quantity" style={{ display: 'flex', gap: 6 }}>{QTY.map((k) => <button key={k} className={`chip ${k === q ? 'active' : ''}`} role="radio" aria-checked={k === q} onClick={() => setQuery({ s9q: k === 'MX' ? null : k })} data-testid={`cosmic-s9-darkmatter-${k}`}>{BULLET_LABEL[k]}</button>)}</div>} />;
}

// ------------------------------------------------------------------ models (RAR)
const SP = sparcAll as unknown as { galaxies: { name: string; Q: number; inc: number }[]; curves: Record<string, number[][]> };
function rarPoints() {
  const gals = SP.galaxies.filter((g) => g.Q < 3 && g.inc >= 30);
  return gals.flatMap((g) => (SP.curves[g.name] ?? []).filter((r) => r[1] > 0 && r[2] / r[1] < 0.1).map((r) => rowAccelerations(r)).filter((p): p is { gObs: number; gBar: number } => !!p));
}
function Models() {
  const { query } = useRoute();
  const pts = useMemo(rarPoints, []);
  const lg = num(query, 's9g', Math.log10(1.2e-10), -10.6, -9.3);
  return <S9Panel slug="models" title="The radial acceleration relation in depth" model={rarModel(pts, 10 ** lg)} life="cosmic-models" kind={`Data and fit: SPARC accelerations (the page's selection); depth shows each point's residual from McGaugh et al. (2016) eq. (4) with your g†.${query.get('tab') === 'galaxy' ? ` ${NO_TAB('RAR')}` : ''}`} resetKeys={['s9g']}
    controls={<Slider label="g† (log₁₀ m/s²)" min={-10.6} max={-9.3} step={0.01} value={lg} onChange={(v) => setQuery({ s9g: v.toFixed(2) })} testid="cosmic-s9-models-g" shown={`${(10 ** lg).toExponential(2)} m/s²`} />} />;
}

// ------------------------------------------------------------------ gravitational waves
function Gw() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'catalog';
  const ev = eventByName(query.get('ev')) ?? eventByName('GW150914')!;
  const base = ev.m1 && ev.m2 ? ev : eventByName('GW150914')!;
  const m1 = num(query, 'm1', base.m1![0], 1, 200), m2 = Math.min(m1, num(query, 'm2', base.m2![0], 1, 200));
  const fIsco = iscoFrequency(m1 + m2);
  const lf = num(query, 's9f', Math.log10(Math.min(30, fIsco * 0.6)), 0.7, Math.log10(fIsco));
  return <S9Panel slug="gw" title="The inspiral, in space" model={chirpModel(m1, m2, 10 ** lf)} life="cosmic-gw" kind={`Computed: Newtonian orbit with quadrupole radiation (0PN), source-frame masses from the page's event or m1/m2 keys; merger and ringdown not modelled. Body sizes are their Schwarzschild radii (min. size for visibility).${tab !== 'chirp' ? ` ${NO_TAB('chirp model')}` : ''}`} resetKeys={['s9f']}
    controls={<Slider label="GW frequency (log₁₀ Hz)" min={0.7} max={Number(Math.log10(fIsco).toFixed(3))} step={0.005} value={lf} onChange={(v) => setQuery({ s9f: v.toFixed(3) })} testid="cosmic-s9-gw-f" shown={`${(10 ** lf).toPrecision(3)} Hz`} />} />;
}

// ------------------------------------------------------------------ HR (colour–magnitude–distance)
function Hr() {
  const { query } = useRoute();
  const [stars, setStars] = useState<CmdIn[] | null>(null);
  useEffect(() => { loadCns5().then((rows) => setStars(rows.map(cmdPoint).filter((p): p is NonNullable<typeof p> => !!p && p.plx > 0 && Number.isFinite(p.absG)))); }, []);
  if (!stars) return <LoadingNote what="CNS5 stars" />;
  const d = num(query, 's9d', 20, 1, 20);
  return <S9Panel slug="hr" title="Colour, brightness and distance" model={hrCloudModel(stars, d)} life="cosmic-stars-hr" kind={`Data: CNS5 resulting photometry (G − RP and absolute G from the parallax), the page's colour–magnitude data with distance added as depth.${query.get('d') === 'hr' || query.get('d') === 'classes' ? ` ${NO_TAB('colour–magnitude')}` : ''}`} resetKeys={['s9d']}
    controls={<Slider label="Distance cut (pc)" min={1} max={20} step={0.5} value={d} onChange={(v) => setQuery({ s9d: v })} testid="cosmic-s9-hr-d" shown={`≤ ${d} pc`} />} />;
}

// ------------------------------------------------------------------ exoplanets
function Planets() {
  const { query } = useRoute();
  const [data, setData] = useState<{ exo: Exoplanet[]; ten: NearbyObject[] } | null>(null);
  useEffect(() => { Promise.all([loadExoplanets(), loadTenParsec()]).then(([exo, ten]) => setData({ exo, ten })); }, []);
  if (!data) return <LoadingNote what="exoplanets" />;
  const { exo, ten } = data;
  // the page's own default: systems ordered by the host's distance (1/parallax), nearest first
  const dist = (sys: number) => { const h = ten.find((o) => o.sys === sys && o.type !== 'exoplanet' && o.plx); return h?.plx ? 1000 / h.plx : 99; };
  const order = [...new Set(exo.map((p) => p.sys))].sort((a, b) => dist(a) - dist(b));
  const sysQ = Number(query.get('sys'));
  const sysId = order.includes(sysQ) ? sysQ : order[0];
  const planets = exo.filter((p) => p.sys === sysId && p.eu?.a).map((p): PlanetOrbit => ({ seq: p.seq, name: p.name, a: p.eu!.a![0], e: p.eu!.e?.[0] ?? 0, omega: p.eu!.omega?.[0] ?? 0, iDeg: p.eu!.i?.[0] ?? null, P: p.eu!.P?.[0] ?? null }));
  const selSeq = Number(query.get('pl')) || null, tilt = query.get('s9i') === '1';
  if (!planets.length) return <section className="panel cosmic-s9" role="region" aria-label="3D view" data-testid="cosmic-s9-planets-scene" data-renderer="none"><p className="note">This system has no published semi-major axis, so its orbits cannot be drawn. Choose another system on the page. <a href="#/sim/game-of-life?p=cosmic-stars-planets">Game of Life experiment</a></p></section>;
  return <S9Panel slug="planets" title="Orbits of this system" model={planetsModel(planets, planets.some((p) => p.seq === selSeq) ? selSeq : null, tilt)} life="cosmic-stars-planets" kind="Data: semi-major axis, eccentricity, argument of periastron and inclination from the page's exoplanet catalogue; missing e or ω drawn as 0 (circular / unrotated)." resetKeys={['pl', 's9i']}
    controls={<>
      <label><span>Planet</span><select value={planets.some((p) => p.seq === selSeq) ? String(selSeq) : ''} onChange={(e) => setQuery({ pl: e.target.value || null })} aria-label="Planet" data-testid="cosmic-s9-planets-pl"><option value="">— none —</option>{planets.map((p) => <option key={p.seq} value={p.seq}>{p.name}</option>)}</select></label>
      <label><input type="checkbox" checked={tilt} onChange={(e) => setQuery({ s9i: e.target.checked ? '1' : null })} data-testid="cosmic-s9-planets-tilt" /> Tilt by inclination</label>
    </>} />;
}

const PANELS: Record<S9Route, () => ReactElement> = { plasma: Plasma, relativity: Relativity, grtests: GrTests, compact: Compact, lensing: Lensing, galaxies: Galaxies, nebulae: Nebulae, universe: Universe, ladder: Ladder, cmb: Cmb, darkmatter: DarkMatter, models: Models, gw: Gw, hr: Hr, planets: Planets };

export default function S9Routes({ route }: { route: S9Route }) {
  const P = PANELS[route];
  return <P />;
}
