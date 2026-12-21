/**
 * sleep-night view (Phase 32, Stage 7, perception/sleep). #/perception/sleep-night (also #/sim/sleep-night)
 *
 * Entries (`do=`):
 *   scrub     (default) scrub the illustrative hypnogram: stage, time, neighbours, cycle number
 *   theories  switch overlays on ONE schematic; each theory's text is pulled from the concept page
 *   reports   a dream-report layer beside the stage track (invented example markers) with report and proposed
 *             mechanism in separate panels
 *   compare   a reported experience against the accounts and limits on the concept pages
 *
 * Address (shareable, nothing personal): do, c, len, t, th, rep, x. Not a clinical tool.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { firstREMOnset } from '@/modes/sim/perception/hypnogramModel';
import { SPECS } from './specs';
import {
  EXPERIENCES, STAGE_DEPTH, STAGE_NAME, STAGE_ROWS, buildNight, exampleMarkers, linkedSpans, markerAt, nightAt, nightLength, sentencesMentioning, theoriesIn,
  type ExperienceId, type ReportMarker, type TheoryId,
} from './sleepModel';
import { HUB, NODES, SLEEP_MODES, STAGE_COLOUR, type SleepMode, type SleepScene } from './sleepScene';
import { ConceptText, conceptMisconceptions, conceptOpen, conceptSentences } from './ConceptText';
import './senses.css';

const spec = SPECS.find((s) => s.slug === 'sleep-night')!;
const SleepNight3D = lazy(() => import('./SleepNight3D'));

const MODE_LABEL: Record<SleepMode, string> = { scrub: 'Scrub the night', theories: 'Theories of consciousness', reports: 'Dream reports', compare: 'Reported experiences' };
const D = { c: 5, len: 90, t: 100, rep: true, x: 'hypnagogic' as ExperienceId };
const MARKER_SEED = seedFromString('sleep-night');
const fmtHM = (m: number) => `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')} min`;

const THEORY_SENTENCES = conceptSentences('theories-of-consciousness');
const THEORIES = theoriesIn(THEORY_SENTENCES);
const THEORY_IDS = THEORIES.map((t) => t.id);
const DREAM_SENTENCES = conceptSentences('dreaming-rem-and-lucid-dreams');
const ALTERED_SENTENCES = [...conceptSentences('hallucinations-and-altered-states'), ...DREAM_SENTENCES];

/** flat side view (the fallback and the "Flat view" switch): same state as the 3D scene */
function SleepFlat({ s, label }: { s: SleepScene; label: string }) {
  const W = 560, H = 260;
  if (s.mode === 'theories') {
    const P = (p: [number, number, number]) => [280 + p[0] * 100, 130 - p[1] * 100 + p[2] * 30] as const;
    const back = NODES.filter((n) => n.region === 'back'), front = NODES.filter((n) => n.region === 'front');
    const lit = (r: string) => (s.theory === 'rpt' ? r === 'back' : s.theory === 'hot' ? r === 'front' : true);
    const [hx, hy] = P(HUB);
    return (
      <svg className="sns-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} data-mode={s.mode} data-theory={s.theory ?? ''}>
        <rect width={W} height={H} fill="#141a28" />
        <ellipse cx={280} cy={130} rx={230} ry={115} fill="#1e2740" stroke="#3a4566" />
        {s.theory === 'gwt' && NODES.map((n) => { const [x, y] = P(n.p); return <line key={n.id} x1={hx} y1={hy} x2={x} y2={y} stroke="#f39a4a" strokeWidth={2.5} />; })}
        {s.theory === 'gwt' && <circle cx={hx} cy={hy} r={18} fill="#f39a4a" />}
        {s.theory === 'iit' && NODES.flatMap((a, i) => NODES.slice(i + 1).map((b) => { const [x1, y1] = P(a.p), [x2, y2] = P(b.p); return <line key={a.id + b.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5aa7f2" />; }))}
        {s.theory === 'rpt' && back.flatMap((a, i) => back.slice(i + 1).map((b) => { const [x1, y1] = P(a.p), [x2, y2] = P(b.p); return <path key={a.id + b.id} d={`M${x1} ${y1} Q${(x1 + x2) / 2 - 30} ${(y1 + y2) / 2} ${x2} ${y2} Q${(x1 + x2) / 2 + 30} ${(y1 + y2) / 2} ${x1} ${y1}`} fill="none" stroke="#5fd09a" strokeWidth={2} />; }))}
        {s.theory === 'hot' && back.map((b) => { const [x1, y1] = P(b.p), [x2, y2] = P(front[0].p); return <line key={b.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b48cf2" strokeDasharray="6 4" />; })}
        {s.theory === 'hot' && (() => { const [x, y] = P(front[0].p); return <circle cx={x} cy={y} r={24} fill="none" stroke="#b48cf2" strokeWidth={3} />; })()}
        {s.theory === 'pp' && [0, 1, 2].map((k) => <rect key={k} x={140 + k * 120} y={60} width={16} height={140} fill="#5aa7f2" opacity={0.35} />)}
        {s.theory === 'pp' && [0, 1].map((k) => <g key={k}><line x1={268 + k * 120} y1={95} x2={156 + k * 120} y2={95} stroke="#f39a4a" strokeWidth={3} /><line x1={156 + k * 120} y1={165} x2={268 + k * 120} y2={165} stroke="#5fd09a" strokeWidth={3} /></g>)}
        {NODES.map((n) => { const [x, y] = P(n.p); return <circle key={n.id} cx={x} cy={y} r={11} fill={lit(n.region) ? '#ffd34d' : '#56607e'} />; })}
        <text x={20} y={24} fill="#e6ecff" fontSize={13}>Schematic, not anatomy · front of the shape on the right</text>
      </svg>
    );
  }
  const X = (m: number) => 50 + (m / Math.max(1, s.total)) * (W - 70), Y = (d: number) => 40 + d * 36;
  const path = s.night.map((g, i) => `${i ? 'L' : 'M'}${X(g.start).toFixed(1)},${Y(STAGE_DEPTH[g.stage])} L${X(g.end).toFixed(1)},${Y(STAGE_DEPTH[g.stage])}`).join(' ');
  return (
    <svg className="sns-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} data-mode={s.mode}>
      <rect width={W} height={H} fill="#141a28" />
      {s.spans.map(([a, b], i) => <rect key={i} x={X(a)} y={24} width={Math.max(3, X(b) - X(a))} height={196} fill="#ffd34d" opacity={0.2} data-span="" />)}
      {STAGE_ROWS.map((r) => <text key={r} x={44} y={Y(STAGE_DEPTH[r]) + 4} fill={STAGE_COLOUR[r]} fontSize={11} textAnchor="end">{r}</text>)}
      <path d={path} fill="none" stroke="#5aa7f2" strokeWidth={3} />
      {s.markers.map((m) => <g key={m.id} data-marker=""><line x1={X(m.minute)} x2={X(m.minute)} y1={222} y2={244} stroke="#c9d3f0" /><rect x={X(m.minute)} y={222} width={12} height={8} fill={m.id === s.selected ? '#ffd34d' : '#b48cf2'} /></g>)}
      <line x1={X(s.t)} x2={X(s.t)} y1={20} y2={224} stroke="#ffffff" strokeDasharray="4 3" />
      {s.mode === 'compare' && s.spans.length === 0 && <text x={W / 2} y={18} fill="#c9d3f0" fontSize={12} textAnchor="middle">The concept pages tie this experience to no part of the night</text>}
    </svg>
  );
}

export default function SleepNightView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState<SleepMode>(() => q.str('do', 'scrub', SLEEP_MODES) as SleepMode);
  const [mode, setMode] = useState<SleepMode>(entry);
  const [cycles, setCycles] = useState(() => Math.round(q.num('c', D.c, 4, 6)));
  const [len, setLen] = useState(() => Math.round(q.num('len', D.len, 80, 100) / 5) * 5);
  const [t, setT] = useState(() => q.num('t', D.t, 0, 600));
  const [theory, setTheory] = useState<TheoryId | null>(() => (THEORY_IDS.length ? (q.str('th', THEORY_IDS[0], THEORY_IDS) as TheoryId) : null));
  const [rep, setRep] = useState(() => q.flag('rep', D.rep));
  const [x, setX] = useState<ExperienceId>(() => q.str('x', D.x, EXPERIENCES.map((e) => e.id)) as ExperienceId);
  const [flat, setFlat] = useState(false);

  const night = useMemo(() => buildNight(cycles, len), [cycles, len]);
  const total = nightLength(night);
  const [markers, setMarkers] = useState<ReportMarker[]>(() => exampleMarkers(night, MARKER_SEED));
  const [selected, setSelected] = useState<number | null>(0);
  useEffect(() => { setMarkers(exampleMarkers(night, MARKER_SEED)); setSelected(0); setT((m) => Math.min(m, nightLength(night))); }, [night]);

  useEffect(() => {
    q.write({ do: mode, c: cycles, len, t: Math.round(t), th: theory, rep, x }, { do: 'scrub', c: D.c, len: D.len, t: D.t, th: THEORY_IDS[0] ?? '', rep: D.rep, x: D.x });
  }, [mode, cycles, len, t, theory, rep, x]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry === 'scrub') return;
    const h = document.getElementById(`sleep-${entry}-h`);
    h?.focus({ preventScroll: true }); h?.scrollIntoView({ block: 'start' });
  }, [entry]);

  const clock = useSimClock({ dt: 0.05, rate: 1, autoplay: false, onStep: (dt) => setT((m) => (m + dt * 60 > total ? 0 : m + dt * 60)) });
  const p = nightAt(night, t);
  const exp = EXPERIENCES.find((e) => e.id === x)!;
  const spans = mode === 'compare' ? linkedSpans(night, exp.sleepLink) : [];
  const showMarkers = mode === 'reports' && rep;
  const sel = markers.find((m) => m.id === selected) ?? null;
  const th = THEORIES.find((z) => z.id === theory) ?? null;

  const scene: SleepScene = { mode, night, total, t, markers: showMarkers ? markers : [], selected: showMarkers ? selected : null, spans, theory: mode === 'theories' ? theory : null };
  const stageText = `${STAGE_NAME[p.seg.stage]} at ${fmtHM(t)} after sleep onset, cycle ${p.cycle}`;
  const description = mode === 'theories'
    ? `One schematic brain-like shape with ${NODES.length} areas. Overlay: ${th?.name ?? 'none'}. ${theory === 'gwt' ? 'A central workspace joined to every area.' : theory === 'rpt' ? 'Feedback loops among the sensory areas only.' : theory === 'hot' ? 'Sensory areas linked to a front area that is ringed.' : theory === 'iit' ? 'Every area joined to every other.' : theory === 'pp' ? 'Three layers, predictions down and mismatches up.' : ''}`
    : `Illustrative night of ${cycles} cycles of about ${len} minutes, ${fmtHM(total)} long, drawn as a stepped ribbon. Cursor: ${stageText}.`
      + (showMarkers ? ` ${markers.length} invented dream-report markers beside the track.` : '')
      + (mode === 'compare' ? (spans.length ? ` ${spans.length} parts of the night lit for ${exp.label.toLowerCase()}.` : ` ${exp.label}: no part of the night lit.`) : '');
  const announce = mode === 'theories' ? (th?.name ?? '') : `${p.seg.stage}, ${fmtHM(t)}`;

  const controls: ControlDef[] = [];
  const readouts: Readout[] = [];
  let presets: Preset[] = [];
  if (mode !== 'theories') {
    controls.push(
      { kind: 'slider', id: 't', label: 'Time after sleep onset', min: 0, max: total, step: 1, value: Math.round(t), unit: 'min', onChange: (v) => { clock.pause(); setT(v); }, hint: fmtHM(t) },
      { kind: 'slider', id: 'c', label: 'Cycles per night', min: 4, max: 6, step: 1, value: cycles, onChange: setCycles },
      { kind: 'slider', id: 'len', label: 'Cycle length', min: 80, max: 100, step: 5, value: len, unit: 'min', onChange: setLen },
    );
    readouts.push({ label: 'Stage', value: p.seg.stage }, { label: 'Time', value: fmtHM(t) }, { label: 'Cycle', value: `${p.cycle} of ${cycles}` });
    const rem = firstREMOnset(night);
    presets = [
      { id: 'rem1', label: 'First REM period', apply: () => setT((rem ?? 0) + 1) },
      { id: 'deep', label: 'Deep sleep, first cycle', apply: () => setT(night.find((g) => g.stage === 'N3')?.start ?? 0) },
      { id: 'last', label: 'Last cycle', apply: () => setT(total - len / 2) },
    ];
  } else {
    readouts.push({ label: 'Theory overlay', value: th?.name ?? '—' });
    presets = THEORIES.slice(0, 3).map((z) => ({ id: z.id, label: z.name, apply: () => setTheory(z.id) }));
  }
  if (mode === 'reports') {
    controls.push({ kind: 'toggle', id: 'rep', label: 'Show the dream-report layer', value: rep, onChange: setRep });
    readouts.push({ label: 'Report markers', value: rep ? String(markers.length) : 'hidden' });
  }
  if (mode === 'compare') {
    controls.push({ kind: 'select', id: 'x', label: 'Reported experience', value: x, onChange: (v) => setX(v as ExperienceId), options: EXPERIENCES.map((e) => ({ value: e.id, label: e.label })) });
    readouts.push({ label: 'Linked parts of the night', value: String(spans.length) });
  }
  controls.push({ kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat });

  const reset = () => {
    clock.pause(); clock.reset();
    setCycles(D.c); setLen(D.len); setT(D.t); setTheory(THEORY_IDS[0] ?? null); setRep(D.rep); setX(D.x); setFlat(false);
    setMarkers(exampleMarkers(buildNight(D.c, D.len), MARKER_SEED)); setSelected(0);
  };
  const addMarker = () => {
    const id = markers.reduce((a, m) => Math.max(a, m.id), -1) + 1;
    setMarkers((ms) => [...ms, markerAt(night, t, id)].sort((a, b) => a.minute - b.minute)); setSelected(id); setRep(true);
  };

  const stageSentences = (s: ReportMarker['stage']) => s === 'REM'
    ? sentencesMentioning(DREAM_SENTENCES, ['most vivid in REM', 'during REM sleep'])
    : s === 'Wake' ? [] : sentencesMentioning(DREAM_SENTENCES, ['non-REM']);
  const mechanism = [...sentencesMentioning(DREAM_SENTENCES, ['explain']), ...conceptOpen('dreaming-rem-and-lucid-dreams')];
  const pick = (words: readonly string[]) => (words.length ? sentencesMentioning(ALTERED_SENTENCES, [...words]) : []);
  const three = has3D && !flat;
  const flatView = <SleepFlat s={scene} label={description} />;

  return (
    <SimShell spec={spec} clock={mode === 'theories' ? undefined : clock} timeUnit="s (playback, 1 s = 1 h)" onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'The night is illustrative: cycle length and count follow the sleep-stages concept page; stage lengths inside a cycle are not measured.',
        'Statements about theories, dreams and experiences are quoted from the concept pages; dream reports here are invented examples.',
        'Not a clinical tool: it diagnoses nothing and is not a sleep study.',
      ]}>
      <div className="sns-modes" role="group" aria-label="Part of the page">
        {SLEEP_MODES.map((m) => <button key={m} className="chip" aria-pressed={mode === m} onClick={() => { clock.pause(); setMode(m); }} data-testid={`sleep-mode-${m}`}>{MODE_LABEL[m]}</button>)}
      </div>
      <div className="sns-wrap" data-renderer={three ? '3d' : '2d'} data-testid="sleep-night-scene" data-mode={mode}>
        {three ? (
          <Suspense fallback={flatView}><SleepNight3D s={scene} description={description} announce={announce} fallback={flatView} /></Suspense>
        ) : flatView}
      </div>
      <p className="sns-warn">Not a clinical tool: it diagnoses nothing and is not a sleep study.</p>

      {mode === 'scrub' && (
        <section className="sns-panel" aria-labelledby="sleep-scrub-h">
          <h3 id="sleep-scrub-h" tabIndex={-1}>Scrub through the night</h3>
          <div className="sns-result" role="status" data-testid="sleep-scrub-result">
            <dl>
              <dt>Stage now</dt><dd data-testid="sleep-stage">{p.seg.stage}: {STAGE_NAME[p.seg.stage]}</dd>
              <dt>Time</dt><dd>{fmtHM(t)} after sleep onset (of {fmtHM(total)})</dd>
              <dt>Cycle</dt><dd>{p.cycle} of {cycles}</dd>
              <dt>Before / after</dt><dd>{p.prev ?? 'sleep onset'} → <strong>{p.seg.stage}</strong> → {p.next ?? 'end of the night'}</dd>
              <dt>Around</dt><dd>{p.around.map((g) => `${g.stage} (${g.end - g.start} min)`).join(' · ')}</dd>
            </dl>
          </div>
          <ConceptText slug="sleep-stages" text={conceptSentences('sleep-stages').filter((s) => !s.startsWith('Whether'))} testid="sleep-scrub-concept" />
        </section>
      )}

      {mode === 'theories' && (
        <section className="sns-panel" aria-labelledby="sleep-theories-h">
          <h3 id="sleep-theories-h" tabIndex={-1}>One schematic, several theories</h3>
          <p className="note">Each overlay redraws the same shape to show what the theory’s sentence on the concept page describes. The shape and its areas are a drawing, not anatomy. Only theories named on the concept page are offered.</p>
          <div className="chip-row" role="group" aria-label="Theory overlay">
            {THEORIES.map((z) => <button key={z.id} className="chip" aria-pressed={theory === z.id} onClick={() => setTheory(z.id)} data-testid={`sleep-theory-${z.id}`}>{z.name}</button>)}
          </div>
          <div className="sns-result" role="status" data-testid="sleep-theory-result">
            <ConceptText slug="theories-of-consciousness" label={`${th?.name ?? ''}: what it aims to explain`} text={th?.text ?? []} />
          </div>
          <ConceptText slug="theories-of-consciousness" label="The question they share" text={sentencesMentioning(THEORY_SENTENCES, ['no agreed theory', 'hard problem'])} />
          <ConceptText slug="theories-of-consciousness" label="Evidence limits" text={[...conceptMisconceptions('theories-of-consciousness').map((m) => m.correction), ...conceptOpen('theories-of-consciousness')]} />
        </section>
      )}

      {mode === 'reports' && (
        <section className="sns-panel" aria-labelledby="sleep-reports-h">
          <h3 id="sleep-reports-h" tabIndex={-1}>Dream reports beside the stage track</h3>
          <p className="note">The flags are <strong>invented examples</strong>, not data. Move the time and add one: its wording follows the stage at that minute.</p>
          <div className="chip-row">
            <button className="chip primary" onClick={addMarker} data-testid="sleep-add-report">Add an invented report at {fmtHM(t)}</button>
            {markers.map((m) => <button key={m.id} className="chip" aria-pressed={selected === m.id} onClick={() => { setSelected(m.id); setT(m.minute); }} data-testid={`sleep-marker-${m.id}`}>{fmtHM(m.minute)} ({m.stage})</button>)}
          </div>
          <div className="sns-split" role="status" data-testid="sleep-reports-result">
            <div className="sns-box" data-testid="sleep-report-panel">
              <h4>Report (invented example)</h4>
              {sel ? <><p>{sel.text}</p><p className="note">Woken at {fmtHM(sel.minute)}, from {STAGE_NAME[sel.stage]}.</p></> : <p className="note">No marker chosen.</p>}
              {sel && <ConceptText slug="dreaming-rem-and-lucid-dreams" label="What the concept page says about this stage" text={stageSentences(sel.stage)} none="The concept page has no sentence about reports on waking from this stage." />}
            </div>
            <div className="sns-box" data-testid="sleep-mechanism-panel">
              <h4>Proposed mechanism (from the concept page)</h4>
              <ConceptText slug="dreaming-rem-and-lucid-dreams" text={mechanism} />
            </div>
          </div>
        </section>
      )}

      {mode === 'compare' && (
        <section className="sns-panel" aria-labelledby="sleep-compare-h">
          <h3 id="sleep-compare-h" tabIndex={-1}>A reported experience and candidate accounts</h3>
          <div className="sns-radios" role="radiogroup" aria-label="Reported experience">
            {EXPERIENCES.map((e) => <label key={e.id}><input type="radio" name="sleep-exp" checked={x === e.id} onChange={() => setX(e.id)} data-testid={`sleep-exp-${e.id}`} />{e.label}</label>)}
          </div>
          <div className="sns-split" role="status" data-testid="sleep-compare-result">
            <div className="sns-box"><h4>Reported experience</h4><ConceptText slug="hallucinations-and-altered-states" text={pick(exp.report)} /></div>
            <div className="sns-box"><h4>Accounts on the concept pages</h4><ConceptText slug="hallucinations-and-altered-states" text={pick(exp.accounts)} none="The concept pages give no account of this; see the limits." /></div>
            <div className="sns-box"><h4>Evidence limits</h4><ConceptText slug="hallucinations-and-altered-states" text={pick(exp.limits)} none="The concept pages list no specific limit for this." /></div>
          </div>
          <p className="note">On the ribbon: {spans.length ? `${spans.length} lit part${spans.length > 1 ? 's' : ''} of the night that the text ties to this experience (${exp.sleepLink === 'onset' ? 'falling asleep and waking' : 'REM next to waking'}).` : 'nothing lit — the text ties this experience to no part of the night.'} Some quoted sentences come from the dreaming concept page.</p>
        </section>
      )}
    </SimShell>
  );
}
