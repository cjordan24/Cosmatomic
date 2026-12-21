/**
 * quantum-bench view (Phase 32, Stage 7, dimensions/quantum). #/dimensions/quantum-bench (also #/sim/quantum-bench)
 *
 * One optical bench: source → apparatus → detector. The apparatus follows `do`:
 *   slit (default) · phase · whichpath · decohere · bell · uncertainty · box · tunnel · photo
 * Each entry has its own control, a scene that changes with it and a text result that changes with it.
 *
 * Address (shareable, nothing personal): do, plus the entry's own controls (d | ph | f | k | a a2 b b2 | sx | L n |
 * E V w | lam phi). Hits, clicks and sampled pairs are React state only (drawn from the model with a fixed seed).
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import {
  DEFAULTS, ENTRIES, ENTRY_KEYS, ENTRY_LABEL, RANGES, boxEnergyEV, chsh, clampParam, clickSource, correlation, densityMatrix, fringeSpacingUm,
  HBAR, hitSource, isScreenEntry, pairSource, photoelectric, portProbabilities, screenInputs, sigmaK, sigmaP, transmission, visibility,
  type Entry, type Params,
} from './quantumModel';
import QuantumFlat, { type BenchView } from './QuantumFlat';
import { ConceptNote, EntryResult, Guide } from './benchPanels';
import './quantumBench.css';

const spec = SPECS.find((s) => s.slug === 'quantum-bench')!;
const QuantumBench3D = lazy(() => import('./QuantumBench3D'));
const SEED = seedFromString('quantum-bench');
const DT = 0.05;
const MAX_HITS = 20000;
const PARAM_KEYS = Object.keys(DEFAULTS) as (keyof Params)[];

const LABEL: Record<keyof Params, [string, string]> = {
  d: ['Slit spacing', 'nm'], ph: ['Phase on arm 2', '°'], f: ['Paths marked', '%'], k: ['Coherence (share kept)', '%'],
  a: ['Analyser a', '°'], a2: ['Analyser a′', '°'], b: ['Analyser b', '°'], b2: ['Analyser b′', '°'],
  sx: ['Packet width σx', 'nm'], L: ['Well width L', 'nm'], n: ['Level n', ''], E: ['Electron energy E', 'eV'], V: ['Barrier height V₀', 'eV'],
  w: ['Barrier width', 'nm'], lam: ['Light wavelength', 'nm'], phi: ['Work function φ (illustrative)', 'eV'],
};
const HINT: Partial<Record<keyof Params, string>> = {
  d: 'Centre-to-centre distance of the two slits. Changing it clears the screen.',
  f: 'Share of electrons whose path is recorded (model: a mixture). Changing it clears the screen.',
  k: 'Share of the off-diagonal element |ρ₀₁| kept (1 = pure superposition, 0 = fully mixed).',
  phi: 'An adjustable value, not the measured work function of any named metal.',
};
const LEGEND: Record<Entry, [string, string][]> = {
  slit: [['#6fd3ff', 'single hits'], ['#ffb347', 'predicted distribution (model)']],
  whichpath: [['#6fd3ff', 'single hits'], ['#ffb347', 'predicted distribution and path markers']],
  decohere: [['#6fd3ff', 'hits; diagonal of ρ'], ['#ffb347', 'predicted distribution; off-diagonal of ρ (coherence)']],
  phase: [['#6fd3ff', 'amplitude a₁ (arm 1)'], ['#ffb347', 'amplitude a₂ (arm 2, turned by φ)'], ['#e6ecff', 'sum a₁ + a₂']],
  bell: [['#ffb347', 'analyser axes a and b (solid); a′ and b′ faint'], ['#5fd09a', 'positive terms of S'], ['#e6ecff', 'marks at 2 and 2√2']],
  uncertainty: [['#6fd3ff', 'ψ(x) as a helix and |ψ(x)|²'], ['#ffb347', 'momentum distribution'], ['#e6ecff', '±σ bars']],
  box: [['#ffb347', 'chosen level'], ['#e6ecff', 'other levels (log energy scale)'], ['#6fd3ff', 'wavefunction ψₙ']],
  tunnel: [['#6fd3ff', 'incoming wave'], ['#f27a7a', 'reflected (√R)'], ['#5fd09a', 'transmitted (√T)']],
  photo: [['#6fd3ff', 'emitted electrons; K_max'], ['#8892b0', 'work function φ']],
};

function readParams(q: ReturnType<typeof useSimQuery>): Params {
  const out = { ...DEFAULTS };
  for (const k of PARAM_KEYS) out[k] = clampParam(k, q.num(k, DEFAULTS[k], RANGES[k][0], RANGES[k][1]));
  return out;
}

function describe(entry: Entry, p: Params, v: BenchView): { long: string; short: string } {
  switch (entry) {
    case 'slit': return { short: `${v.hits.length} hits, fringe spacing ${fringeSpacingUm(p.d).toFixed(1)} µm.`, long: `Electron source, a plate with two slits ${p.d} nm apart, and a detector screen with ${v.hits.length} single hits beside the predicted two-slit curve. Fringe spacing ${fringeSpacingUm(p.d).toFixed(1)} µm (model).` };
    case 'whichpath': return { short: `${p.f}% of paths marked, visibility ${visibility(p.f / 100).toFixed(2)}.`, long: `Two slits with path markers glowing at ${p.f}%. The predicted curve has fringe visibility ${visibility(p.f / 100).toFixed(2)}; ${v.hits.length} hits on the screen.` };
    case 'decohere': { const c = densityMatrix(p.k / 100)[0][1]; return { short: `Coherence ${c.toFixed(2)}, visibility ${(2 * c).toFixed(2)}.`, long: `Two slits and a screen, with the 2 by 2 density matrix as four bars: diagonal 0.5 and 0.5, off-diagonal ${c.toFixed(3)}. Fringe visibility ${(2 * c).toFixed(2)}; ${v.hits.length} hits.` }; }
    case 'phase': { const P = portProbabilities(p.ph); return { short: `Phase ${p.ph}°: port A ${P.A.toFixed(2)}, port B ${P.B.toFixed(2)}.`, long: `A two-path interferometer with a phase dial at ${p.ph}° on arm 2. At each output the two amplitude arrows add head to tail: port A probability ${P.A.toFixed(3)}, port B ${P.B.toFixed(3)}. Detector counts A ${v.clicks[0]}, B ${v.clicks[1]}.` }; }
    case 'bell': { const S = chsh(p).S; return { short: `E(a,b) ${correlation(p.a, p.b).toFixed(2)}, |S| ${Math.abs(S).toFixed(2)}.`, long: `A pair source between two analysers at a = ${p.a}° (a′ = ${p.a2}°) and b = ${p.b}° (b′ = ${p.b2}°). Model correlation E(a,b) = ${correlation(p.a, p.b).toFixed(3)}; CHSH |S| = ${Math.abs(S).toFixed(3)} against marks at 2 and 2√2.` }; }
    case 'uncertainty': return { short: `σx ${p.sx.toFixed(2)} nm, σk ${sigmaK(p.sx).toFixed(2)} per nm.`, long: `A Gaussian wave packet drawn as a helix along x, with its position distribution (σx = ${p.sx.toFixed(2)} nm) on the back wall and its momentum distribution (σk = ${sigmaK(p.sx).toFixed(2)} nm⁻¹) on the side wall.` };
    case 'box': return { short: `L ${p.L.toFixed(1)} nm, n ${p.n}, E ${boxEnergyEV(p.n, p.L).toPrecision(3)} eV.`, long: `An infinite well ${p.L.toFixed(1)} nm wide with levels 1 to 6 on a log energy scale; level ${p.n} at ${boxEnergyEV(p.n, p.L).toPrecision(3)} eV is highlighted with its wavefunction (${p.n - 1} nodes).` };
    case 'tunnel': { const t = transmission(p.E, p.V, p.w); return { short: `T ${t.T.toExponential(2)}.`, long: `A barrier ${p.V} eV high and ${p.w.toFixed(2)} nm wide; an electron at ${p.E} eV. Incoming wave on the left, reflected wave of amplitude ${Math.sqrt(t.R).toFixed(3)}, transmitted wave of amplitude ${Math.sqrt(t.T).toFixed(3)} on the right.` }; }
    case 'photo': { const r = photoelectric(p.lam, p.phi); return { short: r.emitted ? `K max ${r.Kmax.toFixed(2)} eV.` : 'Below threshold: no electrons.', long: `Light of ${p.lam} nm (${r.photonEV.toFixed(2)} eV per photon) on a metal plate with an illustrative work function of ${p.phi.toFixed(1)} eV. ${r.emitted ? `Electrons leave with up to ${r.Kmax.toFixed(2)} eV.` : 'No electrons leave.'} An energy column compares hf with φ plus K max.` }; }
  }
}

export default function QuantumBenchView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry, setEntry] = useState<Entry>(() => q.str('do', 'slit', ENTRIES) as Entry);
  const [p, setP] = useState<Params>(() => readParams(q));
  const [flat, setFlat] = useState(false);
  // transient model samples (not personal, not stored): hits, detector clicks, sampled pairs
  const hitsRef = useRef<{ u: number; v: number }[]>([]);
  const [hitCount, setHitCount] = useState(0);
  const [clicks, setClicks] = useState<[number, number]>([0, 0]);
  const [pairs, setPairs] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    const patch: Record<string, number | string | null> = { do: entry };
    for (const k of PARAM_KEYS) patch[k] = ENTRY_KEYS[entry].includes(k) ? p[k] : null;
    q.write(patch, { do: 'slit', ...DEFAULTS });
  }, [entry, p]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry === 'slit') return;
    const el = document.getElementById('qb-panel-h');
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const scr = screenInputs(entry, p);
  const hitsGen = useMemo(() => hitSource(scr.dNm, scr.f, SEED), [scr.dNm, scr.f]);
  const clickGen = useMemo(() => clickSource(p.ph, SEED), [p.ph]);
  const pairGen = useMemo(() => pairSource(p.a, p.b, SEED), [p.a, p.b]);
  // a change of the physics clears the samples, so every dot comes from one distribution
  useEffect(() => { hitsRef.current = []; setHitCount(0); }, [hitsGen, entry]);
  useEffect(() => { setClicks([0, 0]); }, [clickGen, entry]);
  useEffect(() => { setPairs([0, 0]); }, [pairGen, entry]);

  const fire = (n: number) => {
    if (isScreenEntry(entry)) {
      const H = hitsRef.current;
      for (let i = 0; i < n && H.length < MAX_HITS; i++) H.push(hitsGen());
      setHitCount(H.length);
    } else if (entry === 'phase') {
      let a = 0, b = 0; for (let i = 0; i < n; i++) { if (clickGen() === 0) a++; else b++; }
      setClicks(([x, y]) => [x + a, y + b]);
    } else if (entry === 'bell') {
      let s = 0, d = 0; for (let i = 0; i < n; i++) { if (pairGen()) s++; else d++; }
      setPairs(([x, y]) => [x + s, y + d]);
    }
  };
  const sampling = isScreenEntry(entry) || entry === 'phase' || entry === 'bell';
  const clock = useSimClock({ dt: DT, rate: 1, autoplay: false, onStep: () => fire(isScreenEntry(entry) ? 5 : 1) });
  const clearSamples = () => { hitsRef.current = []; setHitCount(0); setClicks([0, 0]); setPairs([0, 0]); };

  const set = (k: keyof Params) => (v: number) => setP((x) => ({ ...x, [k]: clampParam(k, v) }));
  const reset = () => { clock.pause(); setP({ ...DEFAULTS }); setFlat(false); clearSamples(); };
  const switchEntry = (e: string) => { clock.pause(); setEntry(e as Entry); };

  const hits = useMemo(() => hitsRef.current.slice(), [hitCount]); // eslint-disable-line react-hooks/exhaustive-deps
  const view: BenchView = { entry, p, hits, clicks, pairs };
  const { long, short } = describe(entry, p, view);

  const controls: ControlDef[] = [
    { kind: 'select', id: 'do', label: 'Apparatus', value: entry, options: ENTRIES.map((e) => ({ value: e, label: ENTRY_LABEL[e] })), onChange: switchEntry },
    ...ENTRY_KEYS[entry].map((k): ControlDef => ({ kind: 'slider', id: k, label: LABEL[k][0], min: RANGES[k][0], max: RANGES[k][1], step: RANGES[k][2], value: p[k], unit: LABEL[k][1] || undefined, onChange: set(k), hint: HINT[k] })),
    { kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: (v) => setFlat(v) },
  ];
  const readouts = useMemo((): Readout[] => {
    switch (entry) {
      case 'slit': return [{ label: 'Hits', value: String(hitCount) }, { label: 'Fringe spacing (model)', value: fringeSpacingUm(p.d).toFixed(1), unit: 'µm' }];
      case 'whichpath': return [{ label: 'Hits', value: String(hitCount) }, { label: 'Visibility 1 − f (model)', value: visibility(p.f / 100).toFixed(2) }];
      case 'decohere': { const c = densityMatrix(p.k / 100)[0][1]; return [{ label: 'Hits', value: String(hitCount) }, { label: '|ρ₀₁| (model)', value: c.toFixed(3) }, { label: 'Visibility 2|c|', value: (2 * c).toFixed(2) }]; }
      case 'phase': { const P = portProbabilities(p.ph); return [{ label: 'P(A) (model)', value: P.A.toFixed(3) }, { label: 'P(B) (model)', value: P.B.toFixed(3) }, { label: 'Clicks A / B', value: `${clicks[0]} / ${clicks[1]}` }]; }
      case 'bell': return [{ label: 'E(a, b) (model)', value: correlation(p.a, p.b).toFixed(3) }, { label: 'CHSH S (model)', value: chsh(p).S.toFixed(3) }, { label: 'Reference bounds', value: '2 (LHV), 2√2' }];
      case 'uncertainty': return [{ label: 'σx', value: p.sx.toFixed(2), unit: 'nm' }, { label: 'σk = 1/(2σx)', value: sigmaK(p.sx).toFixed(2), unit: 'nm⁻¹' }, { label: 'σx·σp (model)', value: ((p.sx * 1e-9 * sigmaP(p.sx * 1e-9)) / HBAR).toFixed(3), unit: 'ħ' }];
      case 'box': return [{ label: `E${p.n} (model)`, value: boxEnergyEV(p.n, p.L).toPrecision(4), unit: 'eV' }, { label: 'E₁', value: boxEnergyEV(1, p.L).toPrecision(4), unit: 'eV' }];
      case 'tunnel': { const t = transmission(p.E, p.V, p.w); return [{ label: 'T (model)', value: t.T.toExponential(3) }, { label: 'R', value: t.R.toFixed(4) }, { label: 'Regime', value: t.regime === 'below' ? 'E < V₀' : t.regime === 'equal' ? 'E = V₀' : 'E > V₀' }]; }
      case 'photo': { const r = photoelectric(p.lam, p.phi); return [{ label: 'hf', value: r.photonEV.toFixed(3), unit: 'eV' }, { label: 'K_max (model)', value: r.Kmax.toFixed(3), unit: 'eV' }, { label: 'Threshold f₀', value: (r.f0 / 1e12).toFixed(0), unit: 'THz' }]; }
    }
  }, [entry, p, hitCount, clicks]);

  const presetsFor: Record<Entry, Preset[]> = {
    slit: [{ id: 'close', label: 'Slits close (150 nm)', apply: () => set('d')(150) }, { id: 'far', label: 'Slits far apart (600 nm)', apply: () => set('d')(600) }],
    phase: [{ id: 'p0', label: 'φ = 0°', apply: () => set('ph')(0) }, { id: 'p90', label: 'φ = 90°', apply: () => set('ph')(90) }, { id: 'p180', label: 'φ = 180°', apply: () => set('ph')(180) }],
    whichpath: [{ id: 'none', label: 'No path marked', apply: () => set('f')(0) }, { id: 'half', label: 'Half marked', apply: () => set('f')(50) }, { id: 'all', label: 'Every path marked', apply: () => set('f')(100) }],
    decohere: [{ id: 'pure', label: 'Fully coherent', apply: () => set('k')(100) }, { id: 'part', label: 'Coherence 40%', apply: () => set('k')(40) }, { id: 'mixed', label: 'Fully mixed', apply: () => set('k')(0) }],
    bell: [
      { id: 'chsh', label: 'Standard CHSH angles', apply: () => setP((x) => ({ ...x, a: 0, a2: 90, b: 45, b2: 135 })) },
      { id: 'same', label: 'All four angles 0°', apply: () => setP((x) => ({ ...x, a: 0, a2: 0, b: 0, b2: 0 })) },
      { id: 'cross', label: 'a = 0°, b = 90°', apply: () => setP((x) => ({ ...x, a: 0, b: 90 })) },
    ],
    uncertainty: [{ id: 'narrow', label: 'Narrow packet (0.1 nm)', apply: () => set('sx')(0.1) }, { id: 'wide', label: 'Wide packet (1.5 nm)', apply: () => set('sx')(1.5) }],
    box: [{ id: 'small', label: 'Small box (0.5 nm)', apply: () => set('L')(0.5) }, { id: 'large', label: 'Large box (3 nm)', apply: () => set('L')(3) }, { id: 'n3', label: 'Level n = 3', apply: () => set('n')(3) }],
    tunnel: [{ id: 'thin', label: 'Thin barrier (0.1 nm)', apply: () => set('w')(0.1) }, { id: 'thick', label: 'Thick barrier (1 nm)', apply: () => set('w')(1) }, { id: 'over', label: 'E above V₀ (15 eV)', apply: () => set('E')(15) }],
    photo: [{ id: 'red', label: 'Red light (700 nm)', apply: () => set('lam')(700) }, { id: 'uv', label: 'Ultraviolet (250 nm)', apply: () => set('lam')(250) }],
  };

  const three = has3D && !flat;
  const flatView = <QuantumFlat view={view} label={long} />;
  return (
    <SimShell spec={spec} clock={sampling ? clock : undefined} onReset={reset} controls={controls} readouts={readouts} presets={presetsFor[entry]}
      annotations={[
        'Choose an apparatus (the Apparatus menu); the bench keeps its source and detector and swaps what sits between them.',
        'Change the apparatus control and watch both the scene and the text result below it change.',
        'Every number is the model’s calculation from the equations listed; sampled hits, clicks and pairs are drawn from that model with a fixed seed.',
      ]}>
      <div className="qb-wrap" data-renderer={three ? '3d' : '2d'} data-entry={entry} data-testid="quantum-bench-scene">
        {three ? (
          <Suspense fallback={flatView}>
            <QuantumBench3D view={view} description={long} announce={short} fallback={flatView} />
          </Suspense>
        ) : flatView}
      </div>
      <ul className="qb-legend" aria-label="Colours">
        {LEGEND[entry].map(([c, t]) => <li key={t}><span className="qb-swatch" style={{ background: c }} aria-hidden="true" />{t}</li>)}
      </ul>

      <section className="qb-panel" aria-labelledby="qb-panel-h" data-testid={`qb-panel-${entry}`}>
        <h3 id="qb-panel-h" tabIndex={-1}>{ENTRY_LABEL[entry]}</h3>
        {sampling && (
          <div className="chip-row" role="group" aria-label="Send particles">
            {isScreenEntry(entry) && <>
              <button className="chip" data-testid="qb-fire-10" onClick={() => fire(10)}>Fire 10 electrons</button>
              <button className="chip primary" data-testid="qb-fire-1000" onClick={() => fire(1000)}>Fire 1000 electrons</button>
            </>}
            {entry === 'phase' && <>
              <button className="chip" data-testid="qb-fire-10" onClick={() => fire(10)}>Send 10 particles</button>
              <button className="chip primary" data-testid="qb-fire-1000" onClick={() => fire(1000)}>Send 1000 particles</button>
            </>}
            {entry === 'bell' && <>
              <button className="chip" data-testid="qb-fire-10" onClick={() => fire(10)}>Sample 10 pairs</button>
              <button className="chip primary" data-testid="qb-fire-1000" onClick={() => fire(1000)}>Sample 1000 pairs</button>
            </>}
            <button className="chip" data-testid="qb-clear" onClick={clearSamples}>Clear</button>
          </div>
        )}
        <EntryResult entry={entry} p={p} hits={hitCount} clicks={clicks} pairs={pairs} />
        <Guide entry={entry} />
        <ConceptNote entry={entry} />
      </section>
    </SimShell>
  );
}
