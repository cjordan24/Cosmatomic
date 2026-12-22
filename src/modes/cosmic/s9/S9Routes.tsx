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
import { CMB, FIRAS } from '@/modes/cosmic/universe/cmb';
import { BULLET, coma } from '@/modes/cosmic/universe/darkmatter';
import { LADDER, PLACES } from '@/modes/cosmic/universe/ladder';
import { MASS_PRESETS } from '@/modes/cosmic/relativity/presets';
import { EVENTS, RELEASE_COLOR, displayName, eventByName } from '@/modes/cosmic/universe/gw';
import { UPSILON_DEFAULT, loadSparc, vBar, type Sparc } from '@/modes/cosmic/galaxies/galaxies';
import { loadCns5, loadTenParsec, type NearbyObject } from '@/modes/cosmic/star-systems/stars';
import { cmdPoint, hrPoint } from '@/modes/cosmic/star-systems/hr';
import { loadExoplanets, type Exoplanet } from '@/modes/cosmic/star-systems/exoplanets';
import { schwarzschildRadius } from '@/core/physics/relativity';
import { iscoFrequency } from '@/core/physics/gravitationalWaves';
import {
  bulletModel, chirpModel, cmbModel, compactModel, galaxyModel, grLightModel, hrCloudModel, lensCurveModel, lensPlaneModel, nebulaeModel, parallaxModel,
  perihelionModel, planetsModel, plasmaModel, rarModel, relLightModel, relRadiiModel, universeHistoryModel, universeShellModel, BULLET_LABEL,
  type BulletQty, type CmdIn, type PlanetOrbit, type SizedObject,
} from './models';
import { cepheidModel, cmbSpectrumModel, comaShellsModel, galaxyRarModel, gpbModel, gwCatalogModel, hrLtModel, lensRatioGrid, lensRatioModel, orbitModel, CMB_T, COMA_R, LENS_ZL, LENS_ZS, type GwCatIn, type HrLtIn } from './models35';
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
  if (tab === 'orbits') {
    // the tab's own units: r in GM/c² (the address key r is in r_s = 2GM/c², as on the rest of this page), L̃ in GM/c
    const L = num(query, 'L', 4, 0, 8), r0 = clamp(2 * num(query, 'r', 4, 1.01, 1e6), 2.5, 60);
    const preset = MASS_PRESETS.find((p) => p.id === query.get('m')) ?? MASS_PRESETS[0];
    const gm = preset.id === 'custom' ? 10 ** num(query, 'logm', 1, -7, 10.5) * CONSTANTS.GMsun.value : preset.gm;
    return <S9Panel slug="relativity-orbits" title="An orbit and its potential" model={orbitModel(L, r0, gm)} life="cosmic-relativity" kind="Computed: the geodesic of a particle around a non-rotating mass, integrated here from the page's effective potential (Carroll eq. 7.48), in units of GM/c² (any mass). The particle starts with no radial motion." resetKeys={['L', 'r']}
      controls={<>
        <Slider label="Angular momentum L̃ (GM/c)" min={0} max={8} step={0.01} value={L} onChange={(v) => setQuery({ L: v.toFixed(2) })} testid="cosmic-s9-relativity-orbits-l" shown={L.toFixed(2)} />
        <Slider label="Start radius (GM/c²)" min={2.5} max={40} step={0.1} value={Math.min(40, r0)} onChange={(v) => setQuery({ r: Number((v / 2).toFixed(3)) })} testid="cosmic-s9-relativity-orbits-r" shown={r0.toFixed(1)} />
      </>} />;
  }
  const rRel = Math.max(1.01, Math.min(1e6, num(query, 'r', 4, 1.01, 1e6)));
  return <S9Panel slug="relativity" title="Radii and a static clock" model={relRadiiModel(rRel)} life="cosmic-relativity" kind={`Computed: Schwarzschild radii and the static clock rate √(1 − r_s/r), in units of r_s.${tab !== 'radii' ? ` ${NO_TAB('radii and clocks')}` : ''}`} resetKeys={['r']}
    controls={<Slider label="Probe r (log₁₀ r/r_s)" min={0.0043} max={3} step={0.001} value={Math.log10(rRel)} onChange={(v) => setQuery({ r: Number((10 ** v).toPrecision(4)) })} testid="cosmic-s9-relativity-r" shown={`${rRel.toPrecision(4)} r_s`} />} />;
}

// ------------------------------------------------------------------ tests of GR
const MERCURY = (planetElements as unknown as { elements: { id: string; a: number; e: number; LDot: number }[] }).elements.find((p) => p.id === 'mercury')!;
const EXAG = [1e5, 1e6, 1e7];
const GPB = (advanced as unknown as { gr: { gpb: { geodetic: number[]; frame: number[] } } }).gr.gpb;
function GrTests() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'perihelion';
  if (tab === 'light') {
    const b = Math.min(20, Math.max(1, Number(query.get('b')) || 1));
    return <S9Panel slug="grtests-light" title="Starlight passing the Sun" model={grLightModel(b)} life="cosmic-grtests" kind="Computed: Einstein's eq. (74) with the IAU nominal solar values; the drawn bend is enlarged." resetKeys={['b']}
      controls={<Slider label="Closest approach (R☉)" min={1} max={20} step={0.1} value={b} onChange={(v) => setQuery({ b: v.toFixed(1) })} testid="cosmic-s9-grtests-light-b" shown={`${b.toFixed(1)} R☉`} />} />;
  }
  if (tab === 'gpb') {
    const t = num(query, 's9t', 1, 0, 3);
    return <S9Panel slug="grtests-gpb" title="Gravity Probe B: a gyroscope drifts" model={gpbModel(GPB.geodetic, GPB.frame, t)} life="cosmic-grtests" kind="Data and arithmetic: the published drift rates on this page multiplied by the elapsed time, each enlarged by the factor shown. Schematic: the source gives rates, not directions." resetKeys={['s9t']}
      controls={<Slider label="Elapsed time (years)" min={0} max={3} step={0.05} value={t} onChange={(v) => setQuery({ s9t: v.toFixed(2) })} testid="cosmic-s9-grtests-gpb-t" shown={`${t.toFixed(2)} yr`} />} />;
  }
  const n = Math.round(num(query, 's9n', 6, 1, 12)), x = EXAG.includes(Number(query.get('s9x'))) ? Number(query.get('s9x')) : 1e6;
  return <S9Panel slug="grtests" title="Mercury's orbit turns" model={perihelionModel({ aAu: MERCURY.a, e: MERCURY.e, LDot: MERCURY.LDot }, n, x)} life="cosmic-grtests" kind={`Computed: GR advance per orbit 6πGM/(c²a(1 − e²)) with JPL elements; turn enlarged by the factor shown. Planetary perturbations are not modelled.`} resetKeys={['s9n', 's9x']}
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
function UniverseLensing() {
  const { query } = useRoute();
  const c = useCosmology();
  const grid = useMemo(() => lensRatioGrid(c), [c.H0, c.Om, c.Ode, c.Or]); // eslint-disable-line react-hooks/exhaustive-deps
  // the page's own keys and limits
  const logM = num(query, 'M', 11, 8, 15), zl = num(query, 'zl', 0.5, LENS_ZL[0], LENS_ZL[1]), zs = Math.max(num(query, 'zs', 2, LENS_ZS[0], LENS_ZS[1]), zl + 0.01);
  return <S9Panel slug="universe-lensing" title="How much lensing a pair of redshifts gives" model={lensRatioModel(zl, zs, logM, c, grid)} life="cosmic-universe" kind="Computed: angular-diameter distances for the page's cosmological model, with the lens-to-source distance from Hogg eq. (19); the Einstein radius uses the page's lens mass." resetKeys={['zl', 'zs']}
    controls={<>
      <Slider label="Lens redshift (log₁₀)" min={-2} max={Number(Math.log10(LENS_ZL[1]).toFixed(3))} step={0.005} value={Math.log10(zl)} onChange={(v) => setQuery({ zl: (10 ** v).toPrecision(3) })} testid="cosmic-s9-universe-lensing-zl" shown={`z_l = ${zl.toPrecision(3)}`} />
      <Slider label="Source redshift (log₁₀)" min={Number(Math.log10(LENS_ZS[0]).toFixed(3))} max={Number(Math.log10(LENS_ZS[1]).toFixed(3))} step={0.005} value={Math.log10(zs)} onChange={(v) => setQuery({ zs: (10 ** v).toPrecision(3) })} testid="cosmic-s9-universe-lensing-zs" shown={`z_s = ${zs.toPrecision(3)}`} />
    </>} />;
}
function Universe() {
  const { query } = useRoute();
  return (query.get('tab') ?? 'distances') === 'lensing' ? <UniverseLensing /> : <UniverseMain />;
}
function UniverseMain() {
  const { query } = useRoute();
  const c = useCosmology();
  const tab = query.get('tab') ?? 'distances';
  if (tab === 'history') {
    const now = ageGyr(0, c), t = num(query, 's9t', 3, 0.05, now);
    return <S9Panel slug="universe-history" title="A comoving grid through time" model={universeHistoryModel(t, c)} life="cosmic-universe" kind="Computed: the scale factor a = 1/(1 + z) at the chosen age, for the page's cosmological model; the grid is illustrative, its spacing is the model's." resetKeys={['s9t']}
      controls={<Slider label="Cosmic time (Gyr)" min={0.05} max={Number(now.toFixed(2))} step={0.05} value={t} onChange={(v) => setQuery({ s9t: v.toFixed(2) })} testid="cosmic-s9-universe-history-t" shown={`${t.toFixed(2)} Gyr`} />} />;
  }
  const lz = num(query, 's9z', 0, -2, 3.04), z = 10 ** lz;
  return <S9Panel slug="universe" title="How far is redshift z?" model={universeShellModel(z, c)} life="cosmic-universe" kind={`Computed: comoving, luminosity and angular-diameter distances for the page's cosmological model; shells to scale against the particle horizon.`} resetKeys={['s9z']}
    controls={<Slider label="Redshift (log₁₀ z)" min={-2} max={3.04} step={0.01} value={lz} onChange={(v) => setQuery({ s9z: v.toFixed(2) })} testid="cosmic-s9-universe-z" shown={`z = ${z.toPrecision(3)}`} />} />;
}

// ------------------------------------------------------------------ distance ladder
function Ladder() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'overview';
  if (tab === 'cepheids') {
    const lv = LADDER.leavitt, law = { MW1: lv.MW1.value, bW: lv.bW.value, ZW: lv.ZW.value }, [p0, p1] = lv.periodRangeDays;
    const P = num(query, 'P', 30, p0, p1), oh = num(query, 'oh', 0, -0.6, 0.6);
    const place = PLACES.find((x) => x.id === query.get('at')) ?? null;
    const m = place ? place.mu() + law.MW1 + law.bW * (Math.log10(P) - 1) + law.ZW * oh : num(query, 'm', 24, 8, 32);
    return <S9Panel slug="ladder-cepheids" title="The Leavitt law as a plane" model={cepheidModel({ P, oh, m, law, periodRange: [p0, p1], place: place?.label })} life="cosmic-ladder" kind="Computed: the published period–luminosity–metallicity relation on this page (Riess et al. 2022, eq. 1), with the page's own period, metallicity and apparent magnitude." resetKeys={['P', 'oh']}
      controls={<>
        <Slider label="Period (log₁₀ days)" min={Number(Math.log10(p0).toFixed(3))} max={Number(Math.log10(p1).toFixed(3))} step={0.005} value={Math.log10(P)} onChange={(v) => setQuery({ P: (10 ** v).toPrecision(3) })} testid="cosmic-s9-ladder-cepheids-p" shown={`${P.toPrecision(3)} d`} />
        <Slider label="Metallicity [O/H]" min={-0.6} max={0.6} step={0.01} value={oh} onChange={(v) => setQuery({ oh: v.toFixed(2) })} testid="cosmic-s9-ladder-cepheids-oh" shown={oh.toFixed(2)} />
      </>} />;
  }
  const ld = num(query, 's9d', Math.log10(1.3), 0, 4);
  return <S9Panel slug="ladder" title="Parallax: the first rung" model={parallaxModel(10 ** ld)} life="cosmic-ladder" kind={`Geometry: ϖ = 1/d (arcsec, parsecs) with a 1 au baseline (IAU 2015 B2). The drawing compresses distance; the readout is exact.${tab !== 'parallax' ? ` ${NO_TAB('parallax')}` : ''}`} resetKeys={['s9d']}
    controls={<Slider label="Distance (log₁₀ pc)" min={0} max={4} step={0.01} value={ld} onChange={(v) => setQuery({ s9d: v.toFixed(2) })} testid="cosmic-s9-ladder-d" shown={`${(10 ** ld).toPrecision(3)} pc`} />} />;
}

// ------------------------------------------------------------------ CMB
function Cmb() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'spectrum';
  if (tab === 'spectrum') {
    const T = num(query, 'T', CMB.t0.value, CMB_T[0], CMB_T[1]);
    return <S9Panel slug="cmb-spectrum" title="Planck curves over temperature" model={cmbSpectrumModel(T, FIRAS, CMB.firas.referenceT)} life="cosmic-cmb" kind="Computed and data: Planck's law at each temperature, and the FIRAS monopole points of this page (Fixsen et al. 1996, Table 4). Uses the page's own T key." resetKeys={['T']}
      controls={<Slider label="Temperature T (K)" min={CMB_T[0]} max={CMB_T[1]} step={0.0005} value={T} onChange={(v) => setQuery({ T: v.toFixed(4) })} testid="cosmic-s9-cmb-spectrum-t" shown={`${T.toFixed(4)} K`} />} />;
  }
  const z = num(query, 'z', 1089.9, 0, 1e5);
  const lz = Math.log10(1 + z);
  return <S9Panel slug="cmb" title="The background at redshift z" model={cmbModel(Math.min(z, 1089.9), CMB.t0.value, PLANCK18)} life="cosmic-cmb" kind={`Computed: T(z) = T₀(1 + z) with FIRAS T₀ and Wien's law; shells to scale in comoving distance (Planck 2018), up to last scattering. Uses the page's own z key.${tab !== 'history' ? ` ${NO_TAB('temperature history')}` : ''}`} resetKeys={['z']}
    controls={<Slider label="Redshift (log₁₀(1 + z))" min={0} max={3.04} step={0.01} value={Math.min(lz, 3.04)} onChange={(v) => setQuery({ z: (10 ** v - 1).toPrecision(4) })} testid="cosmic-s9-cmb-z" shown={`z = ${z.toPrecision(4)}`} />} />;
}

// ------------------------------------------------------------------ dark matter
const QTY: BulletQty[] = ['MX', 'Mstar', 'kappa'];
const COMA_ALPHA = [0, 0.5, 1, 1.5];
function DarkMatter() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'overview';
  if (tab === 'clusters') {
    const alpha = COMA_ALPHA.includes(Number(query.get('a'))) ? Number(query.get('a')) : 0, r = num(query, 'r', 1000, COMA_R[0], COMA_R[1]);
    return <S9Panel slug="darkmatter-clusters" title="Coma: what is inside a radius?" model={comaShellsModel(coma(alpha), r, alpha)} life="cosmic-darkmatter" kind="Computed: the page's Coma mass model (Łokas & Mamon 2003): stars, hot gas and the fitted dark halo inside the chosen radius." resetKeys={['r', 'a']}
      controls={<>
        <Slider label="Radius (log₁₀ kpc)" min={Number(Math.log10(COMA_R[0]).toFixed(3))} max={Number(Math.log10(COMA_R[1]).toFixed(3))} step={0.005} value={Math.log10(r)} onChange={(v) => setQuery({ r: Math.round(10 ** v) })} testid="cosmic-s9-darkmatter-clusters-r" shown={`${Math.round(r)} kpc`} />
        <div role="radiogroup" aria-label="Inner slope of the dark profile" style={{ display: 'flex', gap: 6 }}>{COMA_ALPHA.map((a) => <button key={a} className={`chip ${a === alpha ? 'active' : ''}`} role="radio" aria-checked={a === alpha} onClick={() => setQuery({ a: a === 0 ? null : a })} data-testid={`cosmic-s9-darkmatter-clusters-a${a}`}>α = {a}</button>)}</div>
      </>} />;
  }
  const q = (QTY as string[]).includes(query.get('s9q') ?? '') ? (query.get('s9q') as BulletQty) : 'MX';
  return <S9Panel slug="darkmatter" title="Bullet Cluster: where is the mass?" model={bulletModel(BULLET.components, q)} life="cosmic-darkmatter" kind={`Data: Clowe et al. (2006) Table 2 positions and masses; sphere size ∝ cube root of the chosen quantity.${tab !== 'lensing' ? ` ${NO_TAB('lensing')}` : ''}`} resetKeys={['s9q']}
    controls={<div role="radiogroup" aria-label="Quantity" style={{ display: 'flex', gap: 6 }}>{QTY.map((k) => <button key={k} className={`chip ${k === q ? 'active' : ''}`} role="radio" aria-checked={k === q} onClick={() => setQuery({ s9q: k === 'MX' ? null : k })} data-testid={`cosmic-s9-darkmatter-${k}`}>{BULLET_LABEL[k]}</button>)}</div>} />;
}

// ------------------------------------------------------------------ models (RAR)
const SP = sparcAll as unknown as { galaxies: { name: string; Q: number; inc: number }[]; curves: Record<string, number[][]> };
const RAR_GALS = SP.galaxies.filter((g) => g.Q < 3 && g.inc >= 30);
function rarPoints() {
  const gals = RAR_GALS;
  return gals.flatMap((g) => (SP.curves[g.name] ?? []).filter((r) => r[1] > 0 && r[2] / r[1] < 0.1).map((r) => rowAccelerations(r)).filter((p): p is { gObs: number; gBar: number } => !!p));
}
function Models() {
  const { query } = useRoute();
  const pts = useMemo(rarPoints, []);
  if (query.get('tab') === 'galaxy') {
    const g = RAR_GALS.find((x) => x.name === query.get('g')) ?? RAR_GALS.find((x) => x.name === 'NGC3198') ?? RAR_GALS[0];
    return <S9Panel slug="models-galaxy" title={`${g.name} against the relation`} model={galaxyRarModel(g.name, SP.curves[g.name] ?? [])} life="cosmic-models" kind="Data and fit: this galaxy's SPARC points, with visible matter at the page's fixed mass-to-light ratios, against McGaugh et al. (2016) eq. (4) with the paper's g†. Nothing is fitted to this galaxy." resetKeys={['g']}
      controls={<label><span>Galaxy</span><select value={g.name} onChange={(e) => setQuery({ g: e.target.value })} aria-label="Galaxy" data-testid="cosmic-s9-models-galaxy-g">{RAR_GALS.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}</select></label>} />;
  }
  const lg = num(query, 's9g', Math.log10(1.2e-10), -10.6, -9.3);
  return <S9Panel slug="models" title="The radial acceleration relation in depth" model={rarModel(pts, 10 ** lg)} life="cosmic-models" kind={`Data and fit: SPARC accelerations (the page's selection); depth shows each point's residual from McGaugh et al. (2016) eq. (4) with your g†.`} resetKeys={['s9g']}
    controls={<Slider label="g† (log₁₀ m/s²)" min={-10.6} max={-9.3} step={0.01} value={lg} onChange={(v) => setQuery({ s9g: v.toFixed(2) })} testid="cosmic-s9-models-g" shown={`${(10 ** lg).toExponential(2)} m/s²`} />} />;
}

// ------------------------------------------------------------------ gravitational waves
const GW_CAT: GwCatIn[] = EVENTS.flatMap((e) => (e.m1 && e.m2 && e.dL ? [{ n: e.n, label: displayName(e), r: e.r, m1: e.m1, m2: e.m2, dL: e.dL }] : []));
function Gw() {
  const { query } = useRoute();
  const tab = query.get('tab') ?? 'catalog';
  const ev = eventByName(query.get('ev')) ?? eventByName('GW150914')!;
  if (tab === 'catalog') {
    const hidden = new Set((query.get('rel') ?? '').split(',').filter(Boolean));
    const shown = GW_CAT.filter((e) => !hidden.has(e.r));
    return <S9Panel slug="gw-catalog" title="The catalogue by mass and distance" model={gwCatalogModel(shown, EVENTS.length, ev.n, RELEASE_COLOR, GW_CAT.length - shown.length)} life="cosmic-gw" kind="Data: the median source-frame masses and luminosity distance of each catalogue event on this page, with the selected event's 90 % ranges. Uses the page's own event and release keys." resetKeys={['ev']}
      controls={<label><span>Event</span><select value={shown.some((e) => e.n === ev.n) ? ev.n : ''} onChange={(e) => setQuery({ ev: e.target.value || null })} aria-label="Event" data-testid="cosmic-s9-gw-catalog-ev">{!shown.some((e) => e.n === ev.n) && <option value="">{displayName(ev)} (not drawn)</option>}{shown.map((e) => <option key={e.n} value={e.n}>{e.label}</option>)}</select></label>} />;
  }
  const base = ev.m1 && ev.m2 ? ev : eventByName('GW150914')!;
  const m1 = num(query, 'm1', base.m1![0], 1, 200), m2 = Math.min(m1, num(query, 'm2', base.m2![0], 1, 200));
  const fIsco = iscoFrequency(m1 + m2);
  const lf = num(query, 's9f', Math.log10(Math.min(30, fIsco * 0.6)), 0.7, Math.log10(fIsco));
  return <S9Panel slug="gw" title="The inspiral, in space" model={chirpModel(m1, m2, 10 ** lf)} life="cosmic-gw" kind={`Computed: Newtonian orbit with quadrupole radiation (0PN), source-frame masses from the page's event or m1/m2 keys; merger and ringdown not modelled. Body sizes are their Schwarzschild radii (min. size for visibility).${tab !== 'chirp' ? ` ${NO_TAB('chirp model')}` : ''}`} resetKeys={['s9f']}
    controls={<Slider label="GW frequency (log₁₀ Hz)" min={0.7} max={Number(Math.log10(fIsco).toFixed(3))} step={0.005} value={lf} onChange={(v) => setQuery({ s9f: v.toFixed(3) })} testid="cosmic-s9-gw-f" shown={`${(10 ** lf).toPrecision(3)} Hz`} />} />;
}

// ------------------------------------------------------------------ HR (colour–magnitude–distance)
function HrLt() {
  const { query } = useRoute();
  const [stars, setStars] = useState<HrLtIn[] | null>(null);
  useEffect(() => { loadTenParsec().then((rows) => setStars(rows.flatMap((o) => { const h = hrPoint(o); return 'reason' in h ? [] : [{ seq: h.seq, name: h.name, teff: h.teff, logL: h.logL, radius: h.radius }]; }))); }, []);
  if (!stars) return <LoadingNote what="the 10 parsec sample" />;
  const selSeq = Number(query.get('sel')) || null, sel = stars.some((s) => s.seq === selSeq) ? selSeq : null;
  return <S9Panel slug="hr-lt" title="Temperature, luminosity and radius" model={hrLtModel(stars, sel)} life="cosmic-stars-hr" kind="Data and arithmetic: the page's luminosity–temperature points (10 parsec sample, temperature from the spectral-class calibration), with the radius each implies through L = 4πR²σT⁴ as depth." resetKeys={['sel']}
    controls={<label><span>Star</span><select value={sel ?? ''} onChange={(e) => setQuery({ sel: e.target.value || null })} aria-label="Star" data-testid="cosmic-s9-hr-lt-sel"><option value="">— none —</option>{[...stars].sort((a, b) => a.name.localeCompare(b.name)).map((s) => <option key={s.seq} value={s.seq}>{s.name}</option>)}</select></label>} />;
}
function Hr() {
  const { query } = useRoute();
  return query.get('d') === 'hr' ? <HrLt /> : <HrCmd />;
}
function HrCmd() {
  const { query } = useRoute();
  const [stars, setStars] = useState<CmdIn[] | null>(null);
  useEffect(() => { loadCns5().then((rows) => setStars(rows.map(cmdPoint).filter((p): p is NonNullable<typeof p> => !!p && p.plx > 0 && Number.isFinite(p.absG)))); }, []);
  if (!stars) return <LoadingNote what="CNS5 stars" />;
  const d = num(query, 's9d', 20, 1, 20);
  return <S9Panel slug="hr" title="Colour, brightness and distance" model={hrCloudModel(stars, d)} life="cosmic-stars-hr" kind={`Data: CNS5 resulting photometry (G − RP and absolute G from the parallax), the page's colour–magnitude data with distance added as depth.${query.get('d') === 'classes' ? ` ${NO_TAB('colour–magnitude')}` : ''}`} resetKeys={['s9d']}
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
