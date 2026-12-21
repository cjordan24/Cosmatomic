/**
 * hidden-evidence view (Phase 32, Stage 7, dimensions/hidden "Evidence beyond visible light"). #/dimensions/hidden-evidence
 *
 * Entries (`do=`):
 *   rotation (default)  SPARC rotation curve: visible mass only vs visible + inferred halo, against the same observed data
 *   expansion           a(t) for matter only and for ΛCDM with adjustable Ω_m, Ω_Λ and H₀; a galaxy grid spreads with a(t)
 *   detector            an illustrative water-Cherenkov tank: which hits support a guessed direction
 *   bands               instrument bands on a log-wavelength axis; what each band's layer shows; coverage gaps
 * Address (shareable, nothing personal): do, g, mm, r, ud, h0, om, ol, fl, tn, sd, e, nz, az, el, b.
 */
import { lazy, Suspense, useEffect, useMemo, useState, type ReactElement } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SourceLinks } from '@/ui/SourcesView';
import { loadSparc, type Sparc } from '@/modes/cosmic/galaxies/galaxies';
import { SPECS } from './specs';
import { GALAXIES, MODEL_LABEL, UPSILON_DEFAULT, discrepancy, fitHalo, makeStars, omega, periodMyr, speedsAt, type GalaxyName, type MassModel } from './rotationModel';
import { aAccel, aAtTime, age0, ageAt, decel, edsA, edsAge, history, hubbleAt, lattice, omegaK, type Cosmo } from './cosmoModel';
import { PMT_COUNT, THETA_C, TANK_H, angleBetween, dirFrom, fitDirection, inRing, makeEvent, makePmts, recordedHits, tally, toAzEl } from './detectorModel';
import { AXIS, BANDS, BAND_IDS, SKY, axisPos, bandById, coverage, detected, evOfLambda, fmtEnergy, fmtFreq, fmtLength, hzOfLambda, type BandId } from './bandsModel';
import { FlatGrid } from './FlatGrid';
import { FromConceptPage } from './FromConceptPage';
import type { HiddenScene } from './HiddenEvidence3D';
import './cosmosSims.css';

const spec = SPECS.find((s) => s.slug === 'hidden-evidence')!;
const HiddenEvidence3D = lazy(() => import('./HiddenEvidence3D'));

type Entry = 'rotation' | 'expansion' | 'detector' | 'bands';
const ENTRIES: Entry[] = ['rotation', 'expansion', 'detector', 'bands'];
const HEAD: Record<Entry, string> = { rotation: 'hidden-rotation-h', expansion: 'hidden-expansion-h', detector: 'hidden-detector-h', bands: 'hidden-bands-h' };
const TAB: Record<Entry, string> = { rotation: 'Dark matter: rotation', expansion: 'Dark energy: expansion', detector: 'Neutrinos: a detector', bands: 'Light: the bands' };
const DEF = { do: 'rotation', g: 'NGC3198', mm: 'visible', r: 0, ud: UPSILON_DEFAULT.disk, h0: 70, om: 0.3, ol: 0.7, fl: true, tn: 0, sd: 7, e: 6, nz: true, az: 0, el: 0, b: 'visible' };
const UNIT = 50, POINTS = lattice(5, UNIT);
const PMTS = makePmts();
const fmt = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '—');
const deg = (r: number) => (r * 180) / Math.PI;

export default function HiddenEvidenceView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [first] = useState(() => q.str('do', 'rotation', ENTRIES) as Entry);
  const [entry, setEntry] = useState<Entry>(first);
  const [flat, setFlat] = useState(false);
  // rotation
  const [g, setG] = useState(() => q.str('g', DEF.g, GALAXIES) as GalaxyName);
  const [mm, setMm] = useState(() => q.str('mm', DEF.mm, ['visible', 'halo']) as MassModel);
  const [r, setR] = useState(() => q.num('r', DEF.r, 0, 100));
  const [ud, setUd] = useState(() => q.num('ud', DEF.ud, 0.2, 1));
  const [tm, setTm] = useState(0);
  const [sparc, setSparc] = useState<Sparc | null>(null);
  // expansion
  const [H0, setH0] = useState(() => q.num('h0', DEF.h0, 50, 90));
  const [Om, setOm] = useState(() => q.num('om', DEF.om, 0.05, 1));
  const [OLraw, setOL] = useState(() => q.num('ol', DEF.ol, 0, 1));
  const [fl, setFl] = useState(() => q.flag('fl', DEF.fl));
  const [tn, setTn] = useState(() => q.num('tn', DEF.tn, -13, 10));
  // detector
  const [sd, setSd] = useState(() => Math.round(q.num('sd', DEF.sd, 1, 999)));
  const [en, setEn] = useState(() => Math.round(q.num('e', DEF.e, 1, 10)));
  const [nz, setNz] = useState(() => q.flag('nz', DEF.nz));
  const [az, setAz] = useState(() => Math.round(q.num('az', DEF.az, 0, 359)));
  const [el, setEl] = useState(() => Math.round(q.num('el', DEF.el, -90, 90)));
  const [truth, setTruth] = useState(false);
  // bands
  const [sel, setSel] = useState<BandId[]>(() => { const v = (q.str('b', DEF.b) || '').split('.').filter((x): x is BandId => (BAND_IDS as string[]).includes(x)); return v; });
  const [focus, setFocus] = useState<BandId | null>(null);

  const OL = fl ? 1 - Om : OLraw;
  useEffect(() => {
    q.write({ do: entry, g, mm, r: Math.round(r * 10) / 10, ud, h0: H0, om: Om, ol: fl ? null : OLraw, fl, tn, sd, e: en, nz, az, el, b: BANDS.filter((x) => sel.includes(x.id)).map((x) => x.id).join('.') || '' }, DEF);
  }, [entry, g, mm, r, ud, H0, Om, OLraw, fl, tn, sd, en, nz, az, el, sel]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (first === 'rotation') return;
    const h = document.getElementById(HEAD[first]);
    h?.focus({ preventScroll: true }); h?.scrollIntoView({ block: 'start' });
  }, [first]);
  useEffect(() => { let live = true; loadSparc().then((s) => { if (live) setSparc(s); }); return () => { live = false; }; }, []);

  // ---- rotation
  const curve = sparc?.curves[g] ?? null;
  const fit = useMemo(() => (curve ? fitHalo(curve, ud, UPSILON_DEFAULT.bul) : null), [curve, ud]);
  const stars = useMemo(() => (curve ? makeStars(curve, 450, seedFromString(g)) : []), [curve, g]);
  const rMin = curve ? curve[0][0] : 0, rMax = curve ? curve[curve.length - 1][0] : 1;
  const probe = r > 0 ? Math.min(rMax, Math.max(rMin, r)) : rMax;
  const sp = curve ? speedsAt(curve, probe, mm, ud, UPSILON_DEFAULT.bul, fit) : null;
  const starPos = useMemo(() => (curve ? stars.map((s) => { const v = speedsAt(curve, s.R, mm, ud, UPSILON_DEFAULT.bul, fit).pred; const th = s.theta0 + omega(v, s.R) * tm; return { x: s.R * Math.cos(th), y: s.R * Math.sin(th), z: s.z }; }) : []), [curve, stars, mm, ud, fit, tm]);
  const beadRadii = useMemo(() => (curve ? curve.filter((_, i) => i % Math.max(1, Math.ceil(curve.length / 10)) === 0).map((p) => p[0]) : []), [curve]);
  const obsBeads = curve ? beadRadii.map((R) => { const th = omega(speedsAt(curve, R, mm, ud, 0.7, fit).obs, R) * tm; return [R * Math.cos(th), R * Math.sin(th)] as [number, number]; }) : [];
  const modelBeads = curve ? beadRadii.map((R) => { const th = omega(speedsAt(curve, R, mm, ud, 0.7, fit).pred, R) * tm; return [R * Math.cos(th), R * Math.sin(th)] as [number, number]; }) : [];

  // ---- expansion
  const m: Cosmo = useMemo(() => ({ H0, Om, OL }), [H0, Om, OL]);
  const t0 = useMemo(() => age0(m), [m]);
  const hist = useMemo(() => history(m, 3), [m]);
  const tE0 = edsAge(H0);
  const tScrub = Math.max(0.01, t0 + tn);
  const aL = aAtTime(tScrub, hist);
  const aE = tE0 + tn > 0 ? edsA(tE0 + tn, H0) : 0;
  const aAcc = aAccel(m);
  const accLookback = aAcc !== null && aAcc < 1 ? t0 - ageAt(aAcc, m) : null;
  const expCurves = useMemo(() => {
    const L: [number, number][] = [], Ep: [number, number][] = [];
    for (let i = 0; i <= 120; i++) { const t = -14 + (24 * i) / 120; if (t0 + t > 0) L.push([t, aAtTime(t0 + t, hist)]); if (tE0 + t > 0) Ep.push([t, edsA(tE0 + t, H0)]); }
    return { L, Ep };
  }, [t0, hist, tE0, H0]);

  // ---- detector
  const ev = useMemo(() => makeEvent(sd, en, 40), [sd, en]);
  const hits = useMemo(() => recordedHits(ev, nz), [ev, nz]);
  const guess = dirFrom(az, el);
  const tl = tally(PMTS, hits, ev.vertex, guess);
  const [tAz, tEl] = toAzEl(ev.dir);
  const offBy = deg(angleBetween(guess, ev.dir));

  // ---- bands
  const cov = coverage(sel);
  const det = detected(sel);
  const fb = focus ? bandById(focus) : sel.length ? bandById(sel[sel.length - 1]) : null;
  const toggleBand = (id: BandId, on: boolean) => { setSel((s) => (on ? [...s.filter((x) => x !== id), id] : s.filter((x) => x !== id))); setFocus(on ? id : null); };

  const clock = useSimClock({
    dt: 1 / 30, rate: 1, autoplay: false,
    onStep: () => {
      if (entry === 'rotation') setTm((v) => v + 2);
      else if (entry === 'expansion') setTn((v) => (v >= 10 ? -13 : Math.min(10, Math.round((v + 0.05) * 100) / 100)));
    },
  });
  useEffect(() => { if (clock.playing && (entry === 'detector' || entry === 'bands' || (entry === 'expansion' && tn >= 10))) clock.pause(); }, [entry, tn, clock]);

  const reset = () => {
    clock.pause(); clock.reset(); setFlat(false);
    setG(DEF.g as GalaxyName); setMm('visible'); setR(0); setUd(DEF.ud); setTm(0);
    setH0(DEF.h0); setOm(DEF.om); setOL(DEF.ol); setFl(true); setTn(0);
    setSd(DEF.sd); setEn(DEF.e); setNz(true); setAz(0); setEl(0); setTruth(false);
    setSel(['visible']); setFocus(null);
  };

  // ---- description, scene, fallback per entry
  let description = '', announce = '', scene: HiddenScene | null = null, flatView: ReactElement = <p className="note">Loading the rotation-curve data…</p>;
  if (entry === 'rotation') {
    if (curve && sp) {
      description = `${g}, drawn from above: ${stars.length} stars on circles at the speed of the model “${MODEL_LABEL[mm]}”, after ${tm} million years. Gold beads move at the observed speed, white beads at the model speed. At ${fmt(probe, 1)} kpc the observed speed is ${fmt(sp.obs, 0)} km/s and the model gives ${fmt(sp.pred, 0)} km/s.`;
      announce = `${MODEL_LABEL[mm]}: ${fmt(sp.pred, 0)} km/s against ${fmt(sp.obs, 0)} observed at ${fmt(probe, 1)} kpc.`;
      scene = { kind: 'rotation', stars: starPos, obsBeads, modelBeads, rMax, probe };
      const S = 150 / rMax, P = (x: number) => 160 + x * S;
      flatView = (
        <svg className="csim-flat" viewBox="0 0 320 320" role="img" aria-label={description}>
          <rect width={320} height={320} fill="#141a28" />
          <circle cx={160} cy={160} r={probe * S} fill="none" stroke="#fff" strokeOpacity={0.4} />
          {starPos.map((s, i) => <circle key={i} cx={P(s.x)} cy={P(-s.y)} r={1.3} fill="#b9c6ff" />)}
          <polyline points={obsBeads.map((b) => `${P(b[0])},${P(-b[1])}`).join(' ')} fill="none" stroke="#f5c76b" strokeWidth={1.5} />
          <polyline points={modelBeads.map((b) => `${P(b[0])},${P(-b[1])}`).join(' ')} fill="none" stroke="#fff" strokeWidth={1.5} strokeDasharray="4 3" />
          {obsBeads.map((b, i) => <circle key={`o${i}`} cx={P(b[0])} cy={P(-b[1])} r={3.5} fill="#f5c76b" />)}
          {modelBeads.map((b, i) => <circle key={`m${i}`} cx={P(b[0])} cy={P(-b[1])} r={3} fill="#fff" />)}
        </svg>
      );
    }
  } else if (entry === 'expansion') {
    description = `A grid of points ${UNIT} Mpc apart today, drawn at ${tn === 0 ? 'today' : `${Math.abs(tn).toFixed(2)} Gyr ${tn < 0 ? 'ago' : 'from now'}`} in the ΛCDM model (Ω_m ${Om}, Ω_Λ ${fmt(OL)}, H0 ${H0}): scale factor ${fmt(aL, 3)}. The matter-only model gives ${aE > 0 ? fmt(aE, 3) : 'no universe yet'} at the same time.`;
    announce = `${fmt(tn)} Gyr: a ${fmt(aL, 3)} with Λ, ${aE > 0 ? fmt(aE, 3) : '0'} matter only.`;
    scene = { kind: 'expansion', points: POINTS, a: aL, unit: UNIT };
    flatView = <FlatGrid points={POINTS} a={aL} unit={UNIT} label={description} />;
  } else if (entry === 'detector') {
    description = `A cut-away tank with ${PMT_COUNT} light sensors. ${hits.length} sensors recorded a hit${nz ? ', noise included' : ''}. The guessed direction (azimuth ${az}°, elevation ${el}°) predicts a ring that ${tl.inRing} of the hits lie on; ${tl.outside} lie off it.${truth ? ` The true direction is azimuth ${fmt(tAz, 0)}°, elevation ${fmt(tEl, 0)}°, ${fmt(offBy, 1)}° from the guess.` : ''}`;
    announce = `${tl.inRing} hits on the ring, ${tl.outside} off it.`;
    scene = { kind: 'detector', pmts: PMTS, hits: hits.map((h) => ({ index: h.index, ring: inRing(PMTS[h.index], ev.vertex, guess) })), vertex: ev.vertex, guess, truth: truth ? ev.dir : null };
    const W = 360, Hh = 180, cx = (p: number[]) => (((Math.atan2(p[1], p[0]) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)) * W;
    const place = (i: number): [number, number] => {
      const p = PMTS[i];
      if (p.part === 'wall') return [cx(p.pos), 70 + ((TANK_H - p.pos[2]) / (2 * TANK_H)) * Hh];
      const ox = p.part === 'top' ? W / 4 : (3 * W) / 4;
      return [ox + p.pos[0] * 32, (p.part === 'top' ? 34 : 70 + Hh + 36) - p.pos[1] * 32];
    };
    flatView = (
      <svg className="csim-flat" viewBox={`0 0 ${W} ${Hh + 110}`} role="img" aria-label={description}>
        <rect width={W} height={Hh + 110} fill="#141a28" />
        <rect x={0} y={70} width={W} height={Hh} fill="none" stroke="#3a4566" />
        <circle cx={W / 4} cy={34} r={32} fill="none" stroke="#3a4566" /><circle cx={(3 * W) / 4} cy={70 + Hh + 36} r={32} fill="none" stroke="#3a4566" />
        {hits.map((h) => { const [x, y] = place(h.index); const on = inRing(PMTS[h.index], ev.vertex, guess); return <circle key={h.index} cx={x} cy={y} r={2.6} fill={on ? '#5fd09a' : '#f39a4a'} />; })}
        <text x={6} y={66} fontSize={10} fill="#c9d3f0">wall, unrolled (left to right: all the way round)</text>
        <text x={W / 4 + 38} y={30} fontSize={10} fill="#c9d3f0">top cap</text>
        <text x={(3 * W) / 4 - 80} y={70 + Hh + 40} fontSize={10} fill="#c9d3f0">bottom cap</text>
      </svg>
    );
  } else {
    description = `A log-wavelength axis from ${fmtLength(AXIS[0])} to ${fmtLength(AXIS[1])}. Bands switched on: ${sel.length ? sel.map((b) => bandById(b).label).join(', ') : 'none'}. They cover ${fmt(cov.fraction * 100, 1)} % of the axis. Invented sources seen: ${det.seen.join(', ') || 'none'}; not seen in any chosen band: ${det.hidden.join(', ') || 'none'}.`;
    announce = `${sel.length} bands; sources seen ${det.seen.length} of ${SKY.length}.`;
    scene = { kind: 'bands', selected: sel, focus: fb?.id ?? null };
    flatView = (
      <svg className="csim-flat" viewBox="0 0 400 240" role="img" aria-label={description}>
        <rect width={400} height={240} fill="#141a28" />
        {BANDS.map((b) => { const x0 = 10 + axisPos(b.min) * 380, x1 = 10 + axisPos(b.max) * 380, on = sel.includes(b.id); return <rect key={b.id} x={x0} y={on ? 196 : 206} width={x1 - x0 - 1} height={on ? 24 : 10} fill={b.colour} fillOpacity={on ? 0.95 : 0.3} />; })}
        {BANDS.filter((b) => sel.includes(b.id)).map((b, k, arr) => {
          const w = Math.min(90, 380 / Math.max(1, arr.length)) - 6, x = 10 + k * (w + 6);
          return (
            <g key={b.id}>
              <rect x={x} y={20} width={w} height={w} fill={b.colour} fillOpacity={0.12} stroke={b.colour} />
              {SKY.filter((s) => s.bands.includes(b.id)).map((s) => <g key={s.id}><circle cx={x + s.x * w} cy={20 + s.y * w} r={4} fill={b.colour} /><text x={x + s.x * w + 5} y={20 + s.y * w - 4} fontSize={9} fill="#e6ecff">{s.id}</text></g>)}
              <text x={x} y={14} fontSize={10} fill="#c9d3f0">{b.label}</text>
            </g>
          );
        })}
        <text x={10} y={236} fontSize={10} fill="#c9d3f0">short wavelength ← log scale → long wavelength</text>
      </svg>
    );
  }

  const controls: ControlDef[] = [];
  const readouts: Readout[] = [];
  let presets: { id: string; label: string; apply(): void }[] = [];
  if (entry === 'rotation') {
    controls.push(
      { kind: 'select', id: 'g', label: 'Galaxy (SPARC)', value: g, options: GALAXIES.map((x) => ({ value: x, label: x })), onChange: (v) => { setG(v as GalaxyName); setR(0); setTm(0); } },
      { kind: 'select', id: 'mm', label: 'Model', value: mm, options: (['visible', 'halo'] as MassModel[]).map((x) => ({ value: x, label: MODEL_LABEL[x] })), onChange: (v) => setMm(v as MassModel) },
      { kind: 'slider', id: 'r', label: 'Radius for the readout', min: Math.floor(rMin * 10) / 10, max: Math.ceil(rMax * 10) / 10, step: 0.1, value: Math.round(probe * 10) / 10, unit: 'kpc', onChange: setR },
      { kind: 'slider', id: 'ud', label: 'Stellar mass-to-light ratio Υ_disk', min: 0.2, max: 1, step: 0.05, value: ud, unit: 'M☉/L☉', onChange: setUd, hint: 'SPARC’s reference value is 0.5. A higher Υ puts more mass in the visible disc.' },
    );
    if (sp) readouts.push({ label: 'Observed speed', value: `${fmt(sp.obs, 0)} ± ${fmt(sp.err, 0)}`, unit: 'km/s' }, { label: 'Model speed', value: fmt(sp.pred, 0), unit: 'km/s' }, { label: 'Time drawn', value: String(tm), unit: 'Myr' });
    presets = [{ id: 'vis', label: 'Visible mass only', apply: () => setMm('visible') }, { id: 'halo', label: 'Add the inferred halo', apply: () => setMm('halo') }, { id: 'maxdisc', label: 'Heavy disc (Υ = 1)', apply: () => setUd(1) }];
  } else if (entry === 'expansion') {
    controls.push(
      { kind: 'slider', id: 'tn', label: 'Time from now', min: -13, max: 10, step: 0.05, value: tn, unit: 'Gyr', onChange: (v) => { clock.pause(); setTn(v); } },
      { kind: 'slider', id: 'h0', label: 'H₀ (illustrative input)', min: 50, max: 90, step: 0.5, value: H0, unit: 'km/s/Mpc', onChange: setH0 },
      { kind: 'slider', id: 'om', label: 'Matter density Ω_m', min: 0.05, max: 1, step: 0.01, value: Om, onChange: setOm },
      { kind: 'toggle', id: 'fl', label: 'Flat (Ω_Λ = 1 − Ω_m)', value: fl, onChange: (v) => { if (!v) setOL(1 - Om); setFl(v); } },
      ...(fl ? [] : [{ kind: 'slider' as const, id: 'ol', label: 'Dark-energy density Ω_Λ', min: 0, max: 1, step: 0.01, value: OLraw, onChange: setOL }]),
    );
    readouts.push({ label: 'a with Λ', value: fmt(aL, 3) }, { label: 'a, matter only', value: aE > 0 ? fmt(aE, 3) : '0 (before its start)' }, { label: 'Ω_k', value: fmt(omegaK(m), 2) });
    presets = [{ id: 'eds', label: 'No dark energy (Ω_m = 1)', apply: () => { setFl(true); setOm(1); } }, { id: 'lcdm', label: 'Ω_m = 0.3, Ω_Λ = 0.7', apply: () => { setFl(true); setOm(0.3); } }, { id: 'ago', label: '8 Gyr ago', apply: () => setTn(-8) }];
  } else if (entry === 'detector') {
    controls.push(
      { kind: 'slider', id: 'az', label: 'Guessed direction: azimuth', min: 0, max: 359, step: 1, value: az, unit: '°', onChange: setAz },
      { kind: 'slider', id: 'el', label: 'Guessed direction: elevation', min: -90, max: 90, step: 1, value: el, unit: '°', onChange: setEl },
      { kind: 'slider', id: 'e', label: 'Event energy (illustrative scale 1 to 10)', min: 1, max: 10, step: 1, value: en, onChange: setEn, hint: 'Sets the track length and so the number of light rays.' },
      { kind: 'toggle', id: 'nz', label: 'Include noise hits (40 random sensors)', value: nz, onChange: setNz },
      { kind: 'slider', id: 'sd', label: 'Event seed', min: 1, max: 999, step: 1, value: sd, onChange: (v) => { setSd(v); setTruth(false); } },
    );
    readouts.push({ label: 'Hits recorded', value: String(hits.length) }, { label: 'On the guessed ring', value: String(tl.inRing) }, { label: 'Off the ring', value: String(tl.outside) });
    presets = [{ id: 'quiet', label: 'No noise', apply: () => setNz(false) }, { id: 'faint', label: 'Faint event (energy 1)', apply: () => setEn(1) }, { id: 'next', label: 'Next event', apply: () => { setSd((v) => (v % 999) + 1); setTruth(false); } }];
  } else {
    readouts.push({ label: 'Bands on', value: String(sel.length) }, { label: 'Axis covered', value: `${fmt(cov.fraction * 100, 1)} %` }, { label: 'Invented sources seen', value: `${det.seen.length} of ${SKY.length}` });
    presets = [{ id: 'eye', label: 'Visible only', apply: () => { setSel(['visible']); setFocus('visible'); } }, { id: 'all', label: 'All seven bands', apply: () => { setSel([...BAND_IDS]); setFocus(null); } }, { id: 'none', label: 'None', apply: () => { setSel([]); setFocus(null); } }];
  }
  controls.push({ kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat });

  const three = has3D && !flat;
  const tab = (e: Entry) => <button key={e} className="chip" aria-pressed={entry === e} onClick={() => { clock.pause(); setEntry(e); }} data-testid={`hidden-evidence-tab-${e}`}>{TAB[e]}</button>;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="frames" onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Rotation: the gold beads move at the measured speed. Switch the model and compare the white beads with them.',
        'Expansion: drag the time; the grid spreads by the scale factor of the model. Turn Λ off and compare.',
        'Detector: turn the guessed direction until most hits sit on the predicted ring, or press “Fit the direction”.',
        'Bands: switch instrument bands on and off; each layer shows only the invented sources that appear in that band.',
      ]}>
      <div className="csim-tabs" role="group" aria-label="Entry">{ENTRIES.map(tab)}</div>
      <div className="csim-wrap" data-renderer={three && scene ? '3d' : '2d'} data-testid="hidden-evidence-scene">
        {three && scene ? (
          <Suspense fallback={flatView}>
            <HiddenEvidence3D description={description} announce={announce} fallback={flatView} scene={scene} />
          </Suspense>
        ) : flatView}
      </div>

      {entry === 'rotation' && (
        <section className="csim-panel" aria-labelledby={HEAD.rotation}>
          <h3 id={HEAD.rotation} tabIndex={-1}>Does the visible mass account for the rotation?</h3>
          {curve && sp ? (
            <>
              <dl className="csim-result" data-testid="hidden-rotation-result">
                <div><dt>Observed at {fmt(probe, 1)} kpc (SPARC)</dt><dd data-testid="hidden-rotation-obs">{fmt(sp.obs, 0)} ± {fmt(sp.err, 0)} km/s</dd></div>
                <div><dt>{MODEL_LABEL[mm]} predicts</dt><dd data-testid="hidden-rotation-pred">{fmt(sp.pred, 0)} km/s</dd></div>
                <div><dt>Gravity needed / gravity supplied (V_obs²/V_model²)</dt><dd data-testid="hidden-rotation-ratio">{fmt(discrepancy(sp), 2)}</dd></div>
                <div><dt>One orbit: observed / model</dt><dd>{fmt(periodMyr(sp.obs, probe), 0)} / {fmt(periodMyr(sp.pred, probe), 0)} Myr</dd></div>
              </dl>
              <LinePlot width={640} height={240} xLabel="radius R (kpc)" yLabel="circular speed (km/s)" legend="br" xDomain={[0, rMax * 1.05]} yDomain={[0, Math.max(...curve.map((p) => p[1] + p[2])) * 1.15]}
                ariaLabel={`Rotation curve of ${g}: observed points and the ${MODEL_LABEL[mm]} curve.`}
                vLines={[{ x: probe, label: `${fmt(probe, 1)} kpc` }]}
                errorBars={curve.map((p) => ({ x: p[0], y: p[1], lo: p[2], hi: p[2], color: '#f5c76b' }))}
                series={[{ points: curve.map((p) => [p[0], p[1]] as [number, number]), color: '#f5c76b', label: 'observed (SPARC)' },
                  { points: curve.map((p) => [p[0], speedsAt(curve, p[0], mm, ud, 0.7, fit).pred] as [number, number]), color: '#ffffff', dashed: true, label: MODEL_LABEL[mm] }]} />
              <p className="note">Data: rotation curve and mass models from <SourceLinks ids={['lelli-2016-sparc']} /> (Υ_bulge = 0.7). Halo: NFW profile <SourceLinks ids={['nfw-1997']} />{fit ? `, fitted to this curve: V₂₀₀ = ${fmt(fit.V200, 0)} km/s, c = ${fmt(fit.c, 1)}` : ''}. The halo is inferred from the same observed speeds, so it fits them by construction; the visible-only curve uses no information from the speeds.</p>
              <ol className="csim-steps"><li>Press Play: the white beads (visible mass only) fall behind the gold ones far out.</li><li>Switch to “Visible + inferred halo”: the two rows keep together.</li><li>Raise Υ to 1: more visible mass narrows the gap, but not far out.</li></ol>
            </>
          ) : <p className="note">Loading the rotation-curve data…</p>}
          <FromConceptPage slug="dark-matter" pick={{ summary: true, body: [0], misconceptions: true }} testId="hidden-concept-dark-matter" />
        </section>
      )}

      {entry === 'expansion' && (
        <section className="csim-panel" aria-labelledby={HEAD.expansion}>
          <h3 id={HEAD.expansion} tabIndex={-1}>Expansion history with and without Λ</h3>
          <dl className="csim-result" data-testid="hidden-expansion-result">
            <div><dt>Scale factor with Λ at {fmt(tn)} Gyr</dt><dd data-testid="hidden-expansion-a">{fmt(aL, 3)}</dd></div>
            <div><dt>Matter only (Einstein–de Sitter), same time</dt><dd data-testid="hidden-expansion-aeds">{aE > 0 ? fmt(aE, 3) : 'before its start'}</dd></div>
            <div><dt>Model age today: with Λ / matter only</dt><dd data-testid="hidden-expansion-ages">{fmt(t0)} / {fmt(tE0)} Gyr</dd></div>
            <div><dt>Deceleration q today (negative: speeding up)</dt><dd>{fmt(decel(1, m), 2)}</dd></div>
            <div><dt>Speeding up since</dt><dd>{accLookback !== null ? `${fmt(accLookback, 1)} Gyr ago (a = ${fmt(aAcc!, 2)})` : aAcc !== null ? 'not yet' : 'never (no Λ)'}</dd></div>
            <div><dt>H at this time</dt><dd>{fmt(hubbleAt(aL, m), 1)} km/s/Mpc</dd></div>
          </dl>
          <LinePlot width={640} height={230} xLabel="time from now (Gyr)" yLabel="scale factor a" legend="tl" xDomain={[-14, 10]} yDomain={[0, Math.max(2, ...expCurves.L.map((p) => p[1]).slice(-1))]}
            ariaLabel={`Scale factor against time for the model with Λ and for matter only; the marker is at ${fmt(tn)} Gyr.`}
            vLines={[{ x: tn, label: 'scrub' }, { x: 0, label: 'now' }]}
            series={[{ points: expCurves.L, color: 'var(--accent)', label: `Ω_m ${Om}, Ω_Λ ${fmt(OL)}` }, { points: expCurves.Ep, color: 'var(--text-dim)', dashed: true, label: 'matter only' }]} />
          <p className="note">The model’s calculation, from the Friedmann equation with matter and Λ only (radiation ignored); H₀ = {H0} km/s/Mpc is an illustrative input. Both curves pass through a = 1 now; the one with Λ is older and curves upward later.</p>
          <ol className="csim-steps"><li>Drag the time into the future: with Λ the grid spreads faster and faster.</li><li>Choose “No dark energy”: both curves become the same.</li><li>Untick “Flat” and set Ω_Λ by hand.</li></ol>
          <FromConceptPage slug="dark-energy" pick={{ body: [0], misconceptions: true }} testId="hidden-concept-dark-energy" />
        </section>
      )}

      {entry === 'detector' && (
        <section className="csim-panel" aria-labelledby={HEAD.detector}>
          <h3 id={HEAD.detector} tabIndex={-1}>Which hits support the inferred event?<span className="csim-tag">illustrative tank</span></h3>
          <dl className="csim-result" data-testid="hidden-detector-result">
            <div><dt>Hits on the guessed ring</dt><dd data-testid="hidden-detector-ring">{tl.inRing}</dd></div>
            <div><dt>Hits off the ring</dt><dd data-testid="hidden-detector-off">{tl.outside}</dd></div>
            <div><dt>Energy proxy: signal hits recorded</dt><dd>{ev.signal.size}</dd></div>
            {truth && <div><dt>Ring hits that were signal / noise</dt><dd data-testid="hidden-detector-split">{tl.inRingSignal} / {tl.inRingNoise}</dd></div>}
            {truth && <div><dt>Guess is off the true direction by</dt><dd data-testid="hidden-detector-error">{fmt(offBy, 1)}°</dd></div>}
          </dl>
          <div className="chip-row">
            <button className="chip primary" data-testid="hidden-detector-fit" onClick={() => { const f = fitDirection(PMTS, hits, ev.vertex); setAz(((f.az % 360) + 360) % 360); setEl(f.el); }}>Fit the direction</button>
            <button className="chip" data-testid="hidden-detector-truth" aria-pressed={truth} onClick={() => setTruth((v) => !v)}>{truth ? 'Hide the true event' : 'Show the true event'}</button>
          </div>
          <p className="note">The model’s calculation: a hit supports the guess when the angle from the vertex to the sensor is within {fmt(deg(THETA_C) - 9, 0)}°–{fmt(deg(THETA_C) + 9, 0)}° of the guessed direction (Cherenkov angle {fmt(deg(THETA_C), 1)}° for n = 1.33). The vertex is taken as known. “Fit the direction” tries directions every 3° and keeps the one with the most ring hits. Green: on the ring; orange: off it.</p>
          <ol className="csim-steps"><li>Turn the azimuth and elevation: the count on the ring peaks near one direction.</li><li>Press “Fit the direction”, then show the true event.</li><li>Choose “Faint event” with noise on: fewer signal hits, and the fit can fail.</li></ol>
          <FromConceptPage slug="neutrinos-and-hard-to-detect-particles" pick={{ body: [1] }} testId="hidden-concept-neutrinos" />
        </section>
      )}

      {entry === 'bands' && (
        <section className="csim-panel" aria-labelledby={HEAD.bands}>
          <h3 id={HEAD.bands} tabIndex={-1}>Which band shows what?</h3>
          <fieldset className="csim-bands" data-testid="hidden-bands-switches">
            <legend>Instrument bands</legend>
            {BANDS.map((b) => <label key={b.id}><input type="checkbox" checked={sel.includes(b.id)} onChange={(e) => toggleBand(b.id, e.target.checked)} data-testid={`hidden-band-${b.id}`} /><span className="csim-dot" style={{ background: b.colour }} aria-hidden="true" />{b.label}</label>)}
          </fieldset>
          <dl className="csim-result" data-testid="hidden-bands-result">
            <div><dt>Share of the axis covered (log scale)</dt><dd data-testid="hidden-bands-coverage">{fmt(cov.fraction * 100, 1)} %</dd></div>
            <div><dt>Invented sources seen</dt><dd data-testid="hidden-bands-seen">{det.seen.join(', ') || 'none'}</dd></div>
            <div><dt>Not seen in any chosen band</dt><dd data-testid="hidden-bands-hidden">{det.hidden.join(', ') || 'none'}</dd></div>
            {fb && <div><dt>{fb.label}: wavelength</dt><dd>{fmtLength(fb.min)} – {fmtLength(fb.max)}</dd></div>}
            {fb && <div><dt>{fb.label}: photon energy E = hc/λ</dt><dd>{fmtEnergy(evOfLambda(fb.max))} – {fmtEnergy(evOfLambda(fb.min))}</dd></div>}
            {fb && <div><dt>{fb.label}: frequency f = c/λ</dt><dd>{fmtFreq(hzOfLambda(fb.max))} – {fmtFreq(hzOfLambda(fb.min))}</dd></div>}
          </dl>
          <p className="note" data-testid="hidden-bands-gaps">Gaps in coverage: {cov.gaps.length ? cov.gaps.map(([a, b]) => `${fmtLength(a)} – ${fmtLength(b)}`).join('; ') : 'none'}.</p>
          <p className="note">Band edges: the gamma-ray edge (about 500 keV, λ = {fmtLength(bandById('gamma').max)}) is from the concept page; {fb ? `${fb.label}: ${fb.edgeNote}` : 'the other edges are approximate conventional values'}. The sources A to H are invented for this page; each is given a set of bands in which it shows.</p>
          <FromConceptPage slug="electromagnetic-spectrum" pick={{ summary: true, misconceptions: true }} testId="hidden-concept-spectrum" />
          <FromConceptPage slug="electromagnetic-spectrum" pick={{ inter: [1], match: 'atmosphere' }} />
        </section>
      )}
    </SimShell>
  );
}
