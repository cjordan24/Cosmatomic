/**
 * sense-path view (Phase 32, Stage 7, perception/senses). #/perception/sense-path (also #/sim/sense-path)
 *
 * Seven parts on one 3D stage; the entry `do=` picks the part the page opens on:
 *   light      (default) move a light source; follow light → lens → retina → photoreceptor → signal
 *   adapt      hold a stimulus on; an illustrative adapting response
 *   sync       offset a flash and a beep on one time line; an optional private "simultaneous?" answer
 *   spike      change a current pulse; the Hodgkin–Huxley trace travels along a schematic axon
 *   synapse    step across a synapse; where the signal turns chemical and back
 *   rest       ion concentrations and permeabilities → Nernst and GHK potentials at 37 °C
 *   receptors  a log-wavelength axis: what the eye registers and what needs an instrument
 *
 * Address (shareable, nothing personal): do, az, el, li, st, s, tau, dur, ms, cur, syn, ei, ki, ko, nai, nao, cli,
 * clo, pna, pcl, lam. The "simultaneous?" answers and the synapse question are React state only, inside `data-private`.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import {
  AXON_VELOCITY, BODY_TEMP_C, LIGHT_STAGES, LOG_LAMBDA_MAX, LOG_LAMBDA_MIN, NODAL_TO_RETINA_MM, PULSE, SPIKE_CRITERION_MV, SPIKE_T_MAX, SQUID,
  SYNAPSE_STEPS, TEXTBOOK, TOP_BANDS, VISIBLE_NM, adaptResponse, adaptTrace, bandCentreLog, depAt, formChanges, restingPotentials, retinalSpotMm,
  runSpike, schematicSignal, spectrumAt, spikeThreshold, stimulusAt, syncPair, type AdaptParams,
} from './senseModel';
import { SENSE_MODES, type SenseMode, type SenseScene } from './senseScene';
import { SenseFlat, fmtLambda } from './SenseFlat';
import { ConceptText, conceptBody, conceptMisconceptions, conceptOpen, conceptSentences, conceptSummary } from './ConceptText';
import { sentencesMentioning } from './sleepModel';
import './senses.css';

const spec = SPECS.find((s) => s.slug === 'sense-path')!;
const SensePath3D = lazy(() => import('./SensePath3D'));

const MODE_LABEL: Record<SenseMode, string> = {
  light: 'Light to signal', adapt: 'Adaptation', sync: 'Flash and beep', spike: 'Nerve impulse', synapse: 'Synapse', rest: 'Resting potential', receptors: 'What the eye registers',
};
const D = {
  az: 20, el: 0, li: 3, st: 0, s: 5, tau: 1.5, dur: 5, ms: 0, cur: 20, syn: 0, ei: 'exc' as 'exc' | 'inh',
  ki: TEXTBOOK.inside.K, ko: TEXTBOOK.outside.K, nai: TEXTBOOK.inside.Na, nao: TEXTBOOK.outside.Na, cli: TEXTBOOK.inside.Cl, clo: TEXTBOOK.outside.Cl,
  pna: TEXTBOOK.P.Na, pcl: TEXTBOOK.P.Cl, lam: -6.26,
};
const ADAPT_ON = 1, ADAPT_T_MAX = 12;
const AXON_MM = 120, AXON_SEGS = 60;
const SPIKE_MS_PER_S = 2; // playback: 2 ms of model time per second
const r1 = (x: number) => Math.round(x * 10) / 10, r2 = (x: number) => Math.round(x * 100) / 100;
let THRESHOLD: number | null = null;
const threshold = () => (THRESHOLD ??= spikeThreshold());

export default function SensePathView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState<SenseMode>(() => q.str('do', 'light', SENSE_MODES) as SenseMode);
  const [mode, setMode] = useState<SenseMode>(entry);
  const [az, setAz] = useState(() => q.num('az', D.az, -60, 60));
  const [el, setEl] = useState(() => q.num('el', D.el, -30, 30));
  const [li, setLi] = useState(() => q.num('li', D.li, 0, 6));
  const [st, setSt] = useState(() => Math.round(q.num('st', D.st, 0, 4)));
  const [S, setS] = useState(() => q.num('s', D.s, 1, 10));
  const [tau, setTau] = useState(() => q.num('tau', D.tau, 0.2, 5));
  const [dur, setDur] = useState(() => q.num('dur', D.dur, 1, 9));
  const [ms, setMs] = useState(() => Math.round(q.num('ms', D.ms, -400, 400)));
  const [cur, setCur] = useState(() => q.num('cur', D.cur, 0, 40));
  const [syn, setSyn] = useState(() => Math.round(q.num('syn', D.syn, 0, SYNAPSE_STEPS.length - 1)));
  const [ei, setEi] = useState<'exc' | 'inh'>(() => q.str('ei', D.ei, ['exc', 'inh']) as 'exc' | 'inh');
  const [ki, setKi] = useState(() => q.num('ki', D.ki, 1, 400));
  const [ko, setKo] = useState(() => q.num('ko', D.ko, 1, 400));
  const [nai, setNai] = useState(() => q.num('nai', D.nai, 1, 500));
  const [nao, setNao] = useState(() => q.num('nao', D.nao, 1, 500));
  const [cli, setCli] = useState(() => q.num('cli', D.cli, 1, 600));
  const [clo, setClo] = useState(() => q.num('clo', D.clo, 1, 600));
  const [pna, setPna] = useState(() => q.num('pna', D.pna, 0, 2));
  const [pcl, setPcl] = useState(() => q.num('pcl', D.pcl, 0, 2));
  const [lam, setLam] = useState(() => q.num('lam', D.lam, LOG_LAMBDA_MIN, LOG_LAMBDA_MAX));
  // time cursors (not in the address)
  const [at, setAt] = useState(4);     // adapt, s
  const [tt, setTt] = useState(4);     // spike, ms
  const [flat, setFlat] = useState(false);
  // sync playback flashes (display only)
  const [flash, setFlash] = useState(false);
  const [beep, setBeep] = useState(false);
  // private
  const [answer, setAnswer] = useState<'same' | 'different' | 'unsure' | null>(null);
  const [answers, setAnswers] = useState<{ ms: number; a: 'same' | 'different' | 'unsure' }[]>([]);
  const [guess, setGuess] = useState<number | null>(null);
  const [guessShown, setGuessShown] = useState(false);

  useEffect(() => {
    q.write({ do: mode, az, el, li, st, s: S, tau, dur, ms, cur, syn, ei, ki, ko, nai, nao, cli, clo, pna, pcl, lam }, { do: 'light', ...D });
  }, [mode, az, el, li, st, S, tau, dur, ms, cur, syn, ei, ki, ko, nai, nao, cli, clo, pna, pcl, lam]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry === 'light') return;
    const h = document.getElementById(`sense-${entry}-h`);
    h?.focus({ preventScroll: true }); h?.scrollIntoView({ block: 'start' });
  }, [entry]);

  // clock: one tick drives whichever part is showing
  const acc = useRef(0);
  const modeRef = useRef(mode); modeRef.current = mode;
  const clock = useSimClock({
    dt: 0.05, rate: 1, autoplay: false,
    onStep: (dt) => {
      const m = modeRef.current;
      if (m === 'adapt') setAt((t) => (t + dt > ADAPT_T_MAX ? 0 : t + dt));
      else if (m === 'spike') setTt((t) => (t + dt * SPIKE_MS_PER_S > SPIKE_T_MAX ? 0 : t + dt * SPIKE_MS_PER_S));
      else if (m === 'light' || m === 'synapse') {
        acc.current += dt;
        if (acc.current >= 1.2) {
          acc.current = 0;
          if (m === 'light') setSt((x) => (x + 1) % LIGHT_STAGES.length); else setSyn((x) => (x + 1) % SYNAPSE_STEPS.length);
        }
      }
    },
  });

  // ── computed ──
  const spot = retinalSpotMm(az, el);
  const signal = schematicSignal(li);
  const ap: AdaptParams = { S, tau, on: ADAPT_ON, off: ADAPT_ON + dur };
  const trace = useMemo(() => adaptTrace({ S, tau, on: ADAPT_ON, off: ADAPT_ON + dur }, ADAPT_T_MAX), [S, tau, dur]);
  const R = adaptResponse(at, ap), Snow = stimulusAt(at, ap);
  const pair = syncPair(ms);
  const run = useMemo(() => runSpike(cur), [cur]);
  const xs = useMemo(() => Array.from({ length: AXON_SEGS }, (_, i) => ((i + 0.5) / AXON_SEGS) * AXON_MM), []);
  const deps = xs.map((x) => depAt(run, x, tt));
  const thr = threshold();
  const inside = { K: ki, Na: nai, Cl: cli }, outside = { K: ko, Na: nao, Cl: clo }, P = { K: 1, Na: pna, Cl: pcl };
  const rest = restingPotentials(inside, outside, P);
  const point = spectrumAt(lam);
  const changes = formChanges();

  const sceneState: SenseScene = (() => {
    switch (mode) {
      case 'light': return { mode, az, el, li, st, spot, signal };
      case 'adapt': return { mode, p: ap, t: at, tMax: ADAPT_T_MAX, trace, R };
      case 'sync': return { mode, ms, flash, beep };
      case 'spike': return { mode, run, t: tt, xs, deps, xMax: AXON_MM };
      case 'synapse': return { mode, step: syn, ei };
      case 'rest': return { mode, inside, outside, res: rest };
      case 'receptors': return { mode, logLam: lam, point };
    }
  })();

  const fired = run.fired;
  const front = deps.reduce((m, d, i) => (d > SPIKE_CRITERION_MV ? xs[i] : m), -1);
  const description = (() => {
    switch (mode) {
      case 'light': return `A model eye with a light source ${Math.abs(az)}° to the ${az >= 0 ? 'right' : 'left'} and ${Math.abs(el)}° ${el >= 0 ? 'up' : 'down'}, intensity ${li} log units. Stage ${st + 1} of 5 lit: ${LIGHT_STAGES[st].label}. The image lands ${spot.r.toFixed(1)} mm from the axis on the opposite side. Schematic signal ${Math.round(signal * 100)}%.`;
      case 'adapt': return `Stimulus ${Snow ? `on at ${S}` : 'off'} at t = ${at.toFixed(1)} s; illustrative response ${R.toFixed(2)}. Time constant ${tau} s, stimulus held for ${dur} s.`;
      case 'sync': return `Flash at 0 ms, beep at ${ms} ms on one time line: ${pair.first === 'together' ? 'together' : pair.first === 'flash' ? 'the flash comes first' : 'the beep comes first'}.`;
      case 'spike': return `Axon ${AXON_MM} mm long at t = ${tt.toFixed(2)} ms after a ${cur} µA/cm² pulse. Peak depolarisation ${run.peak.toFixed(0)} mV: ${fired ? 'a full spike' : 'no full spike'}.${fired && front >= 0 ? ` Spike front near ${front.toFixed(0)} mm.` : ''}`;
      case 'synapse': return `Synapse, step ${syn + 1} of ${SYNAPSE_STEPS.length}: ${SYNAPSE_STEPS[syn].label}. Signal form: ${SYNAPSE_STEPS[syn].form}. ${ei === 'exc' ? 'Excitatory' : 'Inhibitory'} receptor channels.`;
      case 'rest': return `Membrane with K, Na, Cl inside ${ki}, ${nai}, ${cli} mM and outside ${ko}, ${nao}, ${clo} mM. E_K ${rest.EK.toFixed(0)}, E_Na ${rest.ENa.toFixed(0)}, E_Cl ${rest.ECl.toFixed(0)}, resting V_m ${rest.Vm.toFixed(1)} mV.`;
      case 'receptors': return `Log-wavelength axis from 1 pm to 1 km. Marker at ${fmtLambda(point.lambdaM)}, ${point.topBand}. Registered by the eye: ${point.eye ? 'yes' : 'no, an instrument is needed'}.`;
    }
  })();
  const announce = mode === 'light' ? `Stage ${st + 1}: ${LIGHT_STAGES[st].label}` : mode === 'synapse' ? `Step ${syn + 1}: ${SYNAPSE_STEPS[syn].label}` : '';

  // ── controls, readouts, presets per part ──
  const controls: ControlDef[] = [];
  const readouts: Readout[] = [];
  let presets: Preset[] = [];
  switch (mode) {
    case 'light':
      controls.push(
        { kind: 'slider', id: 'az', label: 'Light source, left–right', min: -60, max: 60, step: 1, value: az, unit: '°', onChange: setAz },
        { kind: 'slider', id: 'el', label: 'Light source, up–down', min: -30, max: 30, step: 1, value: el, unit: '°', onChange: setEl },
        { kind: 'slider', id: 'li', label: 'Intensity (log units, arbitrary reference)', min: 0, max: 6, step: 0.1, value: li, onChange: setLi },
        { kind: 'slider', id: 'st', label: 'Stage along the path', min: 0, max: 4, step: 1, value: st, onChange: setSt, hint: LIGHT_STAGES[st].label },
      );
      readouts.push({ label: 'Stage lit', value: `${st + 1}. ${LIGHT_STAGES[st].label}` }, { label: 'Image from the axis', value: spot.r.toFixed(2), unit: 'mm', hint: 'reduced eye, (f₂ − r)·tan θ' }, { label: 'Schematic signal', value: `${Math.round(signal * 100)}%`, hint: 'illustrative curve' });
      presets = [
        { id: 'ahead', label: 'Straight ahead', apply: () => { setAz(0); setEl(0); } },
        { id: 'dim', label: 'Dim light', apply: () => setLi(1) },
        { id: 'bright', label: 'Bright light', apply: () => setLi(5.5) },
      ];
      break;
    case 'adapt':
      controls.push(
        { kind: 'slider', id: 't', label: 'Time', min: 0, max: ADAPT_T_MAX, step: 0.05, value: r2(at), unit: 's', onChange: (v) => { clock.pause(); setAt(v); } },
        { kind: 'slider', id: 's', label: 'Stimulus intensity (arbitrary units)', min: 1, max: 10, step: 0.5, value: S, onChange: setS },
        { kind: 'slider', id: 'dur', label: 'Stimulus held on for', min: 1, max: 9, step: 0.5, value: dur, unit: 's', onChange: setDur },
        { kind: 'slider', id: 'tau', label: 'Adaptation time constant τ (illustrative)', min: 0.2, max: 5, step: 0.1, value: tau, unit: 's', onChange: setTau },
      );
      readouts.push({ label: 'Time', value: at.toFixed(1), unit: 's' }, { label: 'Stimulus', value: Snow ? String(S) : 'off' }, { label: 'Response (illustrative)', value: R.toFixed(2) });
      presets = [
        { id: 'fast', label: 'Fast adaptation (τ 0.4 s)', apply: () => setTau(0.4) },
        { id: 'slow', label: 'Slow adaptation (τ 4 s)', apply: () => setTau(4) },
        { id: 'brief', label: 'Brief stimulus (1 s)', apply: () => setDur(1) },
      ];
      break;
    case 'sync':
      controls.push({ kind: 'slider', id: 'ms', label: 'Beep offset from the flash', min: -400, max: 400, step: 10, value: ms, unit: 'ms', onChange: setMs, hint: 'Negative: the beep comes first.' });
      readouts.push({ label: 'Offset', value: String(pair.offsetMs), unit: 'ms' }, { label: 'First', value: pair.first });
      presets = [
        { id: 'zero', label: 'Together (0 ms)', apply: () => setMs(0) },
        { id: 'beepfirst', label: 'Beep 200 ms first', apply: () => setMs(-200) },
        { id: 'flashfirst', label: 'Flash 200 ms first', apply: () => setMs(200) },
      ];
      break;
    case 'spike':
      controls.push(
        { kind: 'slider', id: 'cur', label: 'Stimulus current (0.5 ms pulse)', min: 0, max: 40, step: 0.5, value: cur, unit: 'µA/cm²', onChange: setCur },
        { kind: 'slider', id: 'tt', label: 'Time since the pulse began', min: 0, max: SPIKE_T_MAX, step: 0.05, value: r2(tt), unit: 'ms', onChange: (v) => { clock.pause(); setTt(v); } },
      );
      readouts.push({ label: 'Peak depolarisation', value: run.peak.toFixed(1), unit: 'mV' }, { label: 'Full spike (model)', value: fired ? 'yes' : 'no' }, { label: 'Model threshold for this pulse', value: Number.isFinite(thr) ? thr.toFixed(1) : '—', unit: 'µA/cm²' }, { label: 'Conduction velocity (HH eq. 34)', value: AXON_VELOCITY.toFixed(1), unit: 'm/s' });
      presets = [
        { id: 'below', label: 'Just below threshold', apply: () => setCur(Math.max(0, r1(thr - 1))) },
        { id: 'above', label: 'Just above threshold', apply: () => setCur(r1(thr + 1)) },
        { id: 'strong', label: 'Twice threshold', apply: () => setCur(Math.min(40, r1(thr * 2))) },
      ];
      break;
    case 'synapse':
      controls.push(
        { kind: 'slider', id: 'syn', label: 'Step across the synapse', min: 0, max: SYNAPSE_STEPS.length - 1, step: 1, value: syn, onChange: setSyn, hint: SYNAPSE_STEPS[syn].label },
        { kind: 'select', id: 'ei', label: 'Receptor channels on the next cell', value: ei, onChange: (v) => setEi(v as 'exc' | 'inh'), options: [{ value: 'exc', label: 'Sodium channels (excitatory)' }, { value: 'inh', label: 'Chloride channels (inhibitory)' }] },
      );
      readouts.push({ label: 'Step', value: `${syn + 1}. ${SYNAPSE_STEPS[syn].label}` }, { label: 'Signal form', value: SYNAPSE_STEPS[syn].form });
      presets = [
        { id: 'first', label: 'Back to the impulse', apply: () => setSyn(0) },
        { id: 'release', label: 'Go to release', apply: () => setSyn(2) },
        { id: 'inh', label: 'Inhibitory synapse', apply: () => setEi('inh') },
      ];
      break;
    case 'rest':
      controls.push(
        { kind: 'slider', id: 'ki', label: 'K⁺ inside', min: 1, max: 400, step: 1, value: ki, unit: 'mM', onChange: setKi },
        { kind: 'slider', id: 'ko', label: 'K⁺ outside', min: 1, max: 400, step: 1, value: ko, unit: 'mM', onChange: setKo },
        { kind: 'slider', id: 'nai', label: 'Na⁺ inside', min: 1, max: 500, step: 1, value: nai, unit: 'mM', onChange: setNai },
        { kind: 'slider', id: 'nao', label: 'Na⁺ outside', min: 1, max: 500, step: 1, value: nao, unit: 'mM', onChange: setNao },
        { kind: 'slider', id: 'cli', label: 'Cl⁻ inside', min: 1, max: 600, step: 1, value: cli, unit: 'mM', onChange: setCli },
        { kind: 'slider', id: 'clo', label: 'Cl⁻ outside', min: 1, max: 600, step: 1, value: clo, unit: 'mM', onChange: setClo },
        { kind: 'slider', id: 'pna', label: 'Permeability P_Na / P_K', min: 0, max: 2, step: 0.01, value: pna, onChange: setPna },
        { kind: 'slider', id: 'pcl', label: 'Permeability P_Cl / P_K', min: 0, max: 2, step: 0.01, value: pcl, onChange: setPcl },
      );
      readouts.push({ label: 'E_K (Nernst)', value: rest.EK.toFixed(1), unit: 'mV' }, { label: 'E_Na (Nernst)', value: rest.ENa.toFixed(1), unit: 'mV' }, { label: 'E_Cl (Nernst)', value: rest.ECl.toFixed(1), unit: 'mV' }, { label: 'Resting V_m (GHK)', value: rest.Vm.toFixed(1), unit: 'mV' }, { label: 'Temperature', value: String(BODY_TEMP_C), unit: '°C' });
      presets = [
        { id: 'textbook', label: 'Typical textbook values', apply: () => setIons(TEXTBOOK) },
        { id: 'squid', label: 'Squid axon (Hodgkin & Katz 1949)', apply: () => setIons(SQUID) },
        { id: 'konly', label: 'K⁺ only (P_Na = P_Cl = 0)', apply: () => { setPna(0); setPcl(0); } },
        { id: 'highk', label: 'Raise outside K⁺ to 20 mM', apply: () => setKo(20) },
      ];
      break;
    case 'receptors':
      controls.push({ kind: 'slider', id: 'lam', label: 'Wavelength, log₁₀(λ / m)', min: LOG_LAMBDA_MIN, max: LOG_LAMBDA_MAX, step: 0.01, value: r2(lam), onChange: setLam, hint: fmtLambda(point.lambdaM) });
      readouts.push({ label: 'Wavelength', value: fmtLambda(point.lambdaM) }, { label: 'Frequency', value: point.freqHz.toExponential(3), unit: 'Hz' }, { label: 'Photon energy', value: point.energyEV.toExponential(3), unit: 'eV' }, { label: 'Band (ISO 21348)', value: point.topBand }, { label: 'Registered by the eye', value: point.eye ? 'yes' : 'no' });
      presets = [
        { id: 'green', label: '550 nm (visible)', apply: () => setLam(r2(Math.log10(550e-9))) },
        { id: 'ir', label: '10 µm (infrared)', apply: () => setLam(-5) },
        { id: 'xray', label: '1 nm (X-rays)', apply: () => setLam(-9) },
      ];
      break;
  }
  controls.push({ kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat });

  function setIons(x: typeof TEXTBOOK) {
    setKi(x.inside.K); setNai(x.inside.Na); setCli(x.inside.Cl); setKo(x.outside.K); setNao(x.outside.Na); setClo(x.outside.Cl); setPna(x.P.Na); setPcl(x.P.Cl);
  }
  const reset = () => {
    clock.pause(); clock.reset(); acc.current = 0;
    setAz(D.az); setEl(D.el); setLi(D.li); setSt(D.st); setS(D.s); setTau(D.tau); setDur(D.dur); setMs(D.ms); setCur(D.cur); setSyn(D.syn); setEi(D.ei);
    setIons(TEXTBOOK); setLam(D.lam); setAt(4); setTt(4); setFlat(false);
    setAnswer(null); setAnswers([]); setGuess(null); setGuessShown(false);
  };

  // ── sync playback: a visual flash and a Web Audio beep, offset by `ms` ──
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const playPair = () => {
    timers.current.forEach((t) => window.clearTimeout(t)); timers.current = [];
    const base = 300, fAt = base + Math.max(0, -ms), bAt = base + Math.max(0, ms);
    timers.current.push(window.setTimeout(() => setFlash(true), fAt), window.setTimeout(() => setFlash(false), fAt + 120));
    timers.current.push(window.setTimeout(() => setBeep(true), bAt), window.setTimeout(() => setBeep(false), bAt + 120));
    const AC = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
      ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 1000; g.gain.value = 0.15; o.connect(g); g.connect(ctx.destination);
      const t0 = ctx.currentTime + bAt / 1000;
      o.start(t0); o.stop(t0 + 0.06);
      o.onended = () => { void ctx.close(); };
    } catch { /* audio unavailable: the visual marker still shows */ }
  };

  const three = has3D && !flat;
  const flatView = <SenseFlat s={sceneState} label={description} />;
  const switchMode = (m: SenseMode) => { clock.pause(); setMode(m); };

  return (
    <SimShell spec={spec} clock={clock} timeUnit="s (playback)" onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Pick a part below; each changes the 3D stage and the readouts. Play steps or runs the part that is showing.',
        'Numbers marked “model” come from a stated equation; curves marked “illustrative” or “schematic” do not describe measured cells.',
        'Statements about the senses are quoted from the concept pages (linked under each part).',
      ]}>
      <div className="sns-modes" role="group" aria-label="Part of the path">
        {SENSE_MODES.map((m) => <button key={m} className="chip" aria-pressed={mode === m} onClick={() => switchMode(m)} data-testid={`sense-mode-${m}`}>{MODE_LABEL[m]}</button>)}
      </div>
      <div className="sns-wrap" data-renderer={three ? '3d' : '2d'} data-testid="sense-path-scene" data-mode={mode}>
        {three ? (
          <Suspense fallback={flatView}>
            <SensePath3D s={sceneState} description={description} announce={announce} fallback={flatView} />
          </Suspense>
        ) : flatView}
      </div>

      {mode === 'light' && (
        <section className="sns-panel" aria-labelledby="sense-light-h">
          <h3 id="sense-light-h" tabIndex={-1}>From light to an electrical signal</h3>
          <ol className="sns-steps" aria-label="Stages">
            {LIGHT_STAGES.map((s, i) => <li key={s.id}><button className="chip" aria-current={i === st ? 'step' : undefined} onClick={() => setSt(i)}>{i + 1}. {s.label}</button></li>)}
          </ol>
          <button className="chip primary" data-testid="sense-light-next" onClick={() => setSt((x) => Math.min(4, x + 1))} disabled={st >= 4}>Next step</button>
          <div className="sns-result" role="status" data-testid="sense-light-result">
            <dl>
              <dt>Stage lit</dt><dd>{st + 1}. {LIGHT_STAGES[st].label}</dd>
              <dt>Image on the retina</dt><dd>{spot.r.toFixed(2)} mm from the axis, on the side opposite the source (reduced eye: {NODAL_TO_RETINA_MM.toFixed(1)} mm × tan θ, the model’s calculation)</dd>
              <dt>Stimulus</dt><dd>{li.toFixed(1)} log units above an arbitrary reference</dd>
              <dt>Signal (schematic)</dt><dd>{Math.round(signal * 100)}% of its maximum on an illustrative saturating curve I/(I + σ){st < 3 ? ' — not yet transduced at this stage' : ''}</dd>
            </dl>
          </div>
          <ConceptText slug="sensory-transduction" text={[conceptSummary('sensory-transduction'), conceptBody('sensory-transduction')[0]]} testid="sense-light-concept" />
          <ConceptText slug="sensory-transduction" label="A common misconception, corrected" text={conceptMisconceptions('sensory-transduction').map((m) => m.correction)} />
        </section>
      )}

      {mode === 'adapt' && (
        <section className="sns-panel" aria-labelledby="sense-adapt-h">
          <h3 id="sense-adapt-h" tabIndex={-1}>Hold a stimulus constant</h3>
          <p className="note">The stimulus switches on at {ADAPT_ON} s and stays on for {dur} s. Press Play or drag Time. The response curve is <strong>illustrative</strong>: a first-order equation with the time constant you set, not a recording.</p>
          <div className="sns-result" role="status" data-testid="sense-adapt-result">
            <dl>
              <dt>Time</dt><dd>{at.toFixed(1)} s</dd>
              <dt>Stimulus</dt><dd>{Snow ? `on, ${S}` : 'off'}</dd>
              <dt>Response (illustrative)</dt><dd>{R.toFixed(2)}{Snow ? ` — ${Math.round((R / S) * 100)}% of the response at onset` : R < -0.005 ? ' — below baseline after the stimulus ended (a property of this equation)' : ''}</dd>
              <dt>Time constant</dt><dd>{tau} s (a slider, not a measured value)</dd>
            </dl>
          </div>
          <ConceptText slug="sensory-adaptation" text={conceptBody('sensory-adaptation')} testid="sense-adapt-concept" />
          <ConceptText slug="sensory-adaptation" label="Evidence limits: open question" text={conceptOpen('sensory-adaptation')} />
        </section>
      )}

      {mode === 'sync' && (
        <section className="sns-panel" aria-labelledby="sense-sync-h">
          <h3 id="sense-sync-h" tabIndex={-1}>A flash and a beep on one time line</h3>
          <p className="note">Set the offset, then play the pair. Browser timing is approximate, so the offset you hear and see may differ a little from the number. This page makes no claim about which offsets seem simultaneous.</p>
          <button className="chip primary" data-testid="sense-sync-play" onClick={playPair}>Play the pair</button>
          <div className="sns-result" role="status" data-testid="sense-sync-result">
            <dl><dt>Offset</dt><dd>{pair.offsetMs} ms</dd><dt>Order</dt><dd>{pair.first === 'together' ? 'flash and beep together' : pair.first === 'flash' ? 'flash first, then the beep' : 'beep first, then the flash'}</dd></dl>
          </div>
          <div data-private className="sns-box" data-testid="sense-sync-private">
            <h4>Did they seem simultaneous? (optional, private)</h4>
            <p className="note">Not a test; it diagnoses nothing. Your answers stay in this tab only.</p>
            <div className="sns-radios" role="radiogroup" aria-label="Did they seem simultaneous?">
              {(['same', 'different', 'unsure'] as const).map((a) => (
                <label key={a}><input type="radio" name="sync-answer" checked={answer === a} onChange={() => setAnswer(a)} data-testid={`sense-sync-answer-${a}`} />{a === 'same' ? 'Yes, at the same time' : a === 'different' ? 'No, one came first' : 'Not sure'}</label>
              ))}
            </div>
            <button className="chip" disabled={!answer} onClick={() => { if (answer) { setAnswers((x) => [...x, { ms, a: answer }]); setAnswer(null); } }} data-testid="sense-sync-record">Keep this answer</button>
            {answers.length > 0 && (
              <table className="sns-table" data-testid="sense-sync-answers">
                <thead><tr><th scope="col">Offset</th><th scope="col">Your answer</th></tr></thead>
                <tbody>{answers.map((r, i) => <tr key={i}><td>{r.ms} ms</td><td>{r.a === 'same' ? 'same time' : r.a === 'different' ? 'one first' : 'not sure'}</td></tr>)}</tbody>
              </table>
            )}
          </div>
          <ConceptText slug="multisensory-integration" text={conceptBody('multisensory-integration')} testid="sense-sync-concept" />
          <ConceptText slug="multisensory-integration" label="Evidence limits" text={[...conceptMisconceptions('multisensory-integration').map((m) => m.correction), ...conceptOpen('multisensory-integration')]} />
        </section>
      )}

      {mode === 'spike' && (
        <section className="sns-panel" aria-labelledby="sense-spike-h">
          <h3 id="sense-spike-h" tabIndex={-1}>A nerve impulse along an axon</h3>
          <p className="note">A {PULSE.duration} ms current pulse at the left end. Press Play or drag the time: the height and colour along the axon show the depolarisation from rest (the model’s calculation, Hodgkin–Huxley at 18.5 °C), delayed by distance / {AXON_VELOCITY.toFixed(1)} m/s.</p>
          <div className="sns-result" role="status" data-testid="sense-spike-result">
            <dl>
              <dt>Pulse</dt><dd>{cur} µA/cm² for {PULSE.duration} ms</dd>
              <dt>Peak (model)</dt><dd>{run.peak.toFixed(1)} mV above rest at {run.peakAt.toFixed(2)} ms</dd>
              <dt>Threshold crossed (model)</dt><dd data-testid="sense-spike-fired">{fired ? 'yes: a full spike' : 'no: the membrane returns to rest'}</dd>
              <dt>Smallest pulse that fires (model)</dt><dd>{Number.isFinite(thr) ? `${thr.toFixed(1)} µA/cm²` : '—'}</dd>
              <dt>Now</dt><dd>t = {tt.toFixed(2)} ms{fired && front >= 0 ? `; full spike front near ${front.toFixed(0)} mm` : ''}</dd>
            </dl>
          </div>
          <ConceptText slug="action-potential" text={conceptBody('action-potential')} testid="sense-spike-concept" />
        </section>
      )}

      {mode === 'synapse' && (
        <section className="sns-panel" aria-labelledby="sense-synapse-h">
          <h3 id="sense-synapse-h" tabIndex={-1}>Step across a synapse</h3>
          <ol className="sns-steps" aria-label="Steps">
            {SYNAPSE_STEPS.map((s, i) => <li key={s.id}><button className="chip" aria-current={i === syn ? 'step' : undefined} onClick={() => setSyn(i)}>{i + 1}. {s.label} <span className={`sns-form-${s.form}`}>({s.form})</span></button></li>)}
          </ol>
          <button className="chip primary" data-testid="sense-synapse-next" onClick={() => setSyn((x) => Math.min(SYNAPSE_STEPS.length - 1, x + 1))} disabled={syn >= SYNAPSE_STEPS.length - 1}>Next step</button>
          <div className="sns-result" role="status" data-testid="sense-synapse-result">
            <dl>
              <dt>Step</dt><dd>{syn + 1}. {SYNAPSE_STEPS[syn].label}</dd>
              <dt>Signal form</dt><dd className={`sns-form-${SYNAPSE_STEPS[syn].form}`}>{SYNAPSE_STEPS[syn].form}</dd>
              <dt>Where it changes</dt><dd>{changes.map((c) => `${c.from} → ${c.to} at step ${c.at + 1}`).join('; ')}{changes.some((c) => c.at === syn) ? ' — this step is a change' : ''}</dd>
              <dt>Channels</dt><dd>{ei === 'exc' ? 'sodium (excitatory)' : 'chloride (inhibitory)'}{syn >= 5 ? (ei === 'exc' ? ': the next cell moves toward firing (drawn upward)' : ': the next cell moves away from firing (drawn downward)') : ''}</dd>
            </dl>
          </div>
          <div data-private className="sns-box">
            <h4>Before you look: where does it turn chemical? (private)</h4>
            <label className="slider-row"><span>My answer</span>
              <select value={guess ?? ''} onChange={(e) => { setGuess(e.target.value === '' ? null : Number(e.target.value)); setGuessShown(false); }} data-testid="sense-synapse-guess">
                <option value="">— choose a step —</option>
                {SYNAPSE_STEPS.map((s, i) => <option key={s.id} value={i}>{i + 1}. {s.label}</option>)}
              </select>
            </label>
            <button className="chip" disabled={guess === null} onClick={() => setGuessShown(true)}>Check</button>
            {guessShown && guess !== null && <p role="status">{guess === changes[0].at ? 'Yes: ' : 'Not quite: '}this page counts the signal as chemical from step {changes[0].at + 1} ({SYNAPSE_STEPS[changes[0].at].label}) and electrical again from step {changes[1].at + 1}.</p>}
          </div>
          <ConceptText slug="synaptic-transmission" text={[conceptSummary('synaptic-transmission'), ...sentencesMentioning(conceptSentences('synaptic-transmission'), ['chemical', 'acetylcholine'])]} testid="sense-synapse-concept" />
        </section>
      )}

      {mode === 'rest' && (
        <section className="sns-panel" aria-labelledby="sense-rest-h">
          <h3 id="sense-rest-h" tabIndex={-1}>Resting membrane potential from ion concentrations</h3>
          <p className="note">The model’s calculation at {BODY_TEMP_C} °C (T = 310.15 K), R = N_A·k_B and F = N_A·e (exact SI). The starting concentrations are <strong>typical textbook values</strong> for a mammalian neuron, not from a concept page; the squid preset is Hodgkin and Katz’s (1949).</p>
          <div className="sns-result" role="status" data-testid="sense-rest-result">
            <dl>
              <dt>E_K</dt><dd>{rest.EK.toFixed(1)} mV</dd>
              <dt>E_Na</dt><dd>{rest.ENa.toFixed(1)} mV</dd>
              <dt>E_Cl</dt><dd>{rest.ECl.toFixed(1)} mV</dd>
              <dt>Resting V_m (GHK)</dt><dd data-testid="sense-rest-vm">{rest.Vm.toFixed(1)} mV, inside − outside; nearest to E_{rest.dominant}</dd>
            </dl>
          </div>
          <div className="sns-box">
            <h4>Assumptions</h4>
            <ul className="note">
              <li>Steady state with no net current; no pumps; only K⁺, Na⁺ and Cl⁻.</li>
              <li>Concentrations stand in for activities; constant field across the membrane (Hodgkin and Katz call eq. 4 “a rough approximation”).</li>
              <li>Permeabilities are given relative to P_K = 1.</li>
            </ul>
          </div>
          <ConceptText slug="resting-membrane-potential" text={[...conceptBody('resting-membrane-potential'), ...conceptMisconceptions('resting-membrane-potential').map((m) => m.correction)]} testid="sense-rest-concept" />
        </section>
      )}

      {mode === 'receptors' && (
        <section className="sns-panel" aria-labelledby="sense-receptors-h">
          <h3 id="sense-receptors-h" tabIndex={-1}>What the eye registers, and what needs an instrument</h3>
          <div className="chip-row" role="group" aria-label="Jump to a band">
            {TOP_BANDS.map((b) => { const c = bandCentreLog(b.name)!; return <button key={b.id} className="chip" aria-pressed={point.topBand.includes(b.name)} onClick={() => setLam(r2(Math.min(LOG_LAMBDA_MAX, Math.max(LOG_LAMBDA_MIN, c))))} data-testid={`sense-band-${b.id}`}>{b.name}</button>; })}
          </div>
          <div className="sns-result" role="status" data-testid="sense-receptors-result">
            <dl>
              <dt>Wavelength</dt><dd>{fmtLambda(point.lambdaM)}</dd>
              <dt>Band</dt><dd>{point.topBand}</dd>
              <dt>Registered by the eye</dt><dd data-testid="sense-receptors-eye">{point.eye ? 'yes: inside the visible category' : 'no: outside the visible category, so an instrument is needed'}</dd>
              <dt>Frequency, photon energy</dt><dd>{point.freqHz.toExponential(3)} Hz, {point.energyEV.toExponential(3)} eV (f = c/λ, E = hc/λ)</dd>
            </dl>
          </div>
          <p className="note">The visible category here is {VISIBLE_NM[0]}–{VISIBLE_NM[1]} nm from the ISO 21348 table bundled with the spectral atlas; the CIE notes that visible radiation has no precise limits. The concept page states no range.</p>
          <ConceptText slug="electromagnetic-spectrum" text={conceptBody('electromagnetic-spectrum')} testid="sense-receptors-concept" />
        </section>
      )}
    </SimShell>
  );
}
