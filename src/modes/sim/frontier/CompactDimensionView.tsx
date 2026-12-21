/**
 * compact-dimension view (Phase 32, Stage 7, dimensions/extra): "Exploring a compact coordinate".
 * #/dimensions/compact-dimension (and #/sim/compact-dimension)
 *
 * Entries (`do=`): zoom (default: a long thin tube, zoom in to find the circle, walk around it), count (coordinates
 * each theory diagram uses, read from the concept pages), search (a search from the searches page: what was
 * constrained, what remains open, and a stated length drawn beside a hypothetical tube).
 *
 * Address (shareable, nothing personal): do, z, th, s, th2 (theory), se (search), c.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { getConcept } from '@/shared/knowledge';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { findStatement } from './registryText';
import { FromConcept } from './FromConcept';
import {
  CIRCUMFERENCE, LENGTH, MAX_ZOOM, THEORIES, THEORY_IDS, apparentDiameter, looksLike, scaleRatio, searchesFrom, theoryCount, walk, windowLength,
  type TheoryId,
} from './compactModel';
import type { CompactMode } from './CompactDimension3D';
import './frontier.css';

const spec = SPECS.find((s) => s.slug === 'compact-dimension')!;
const CompactDimension3D = lazy(() => import('./CompactDimension3D'));
const MODES: { id: CompactMode; label: string }[] = [
  { id: 'zoom', label: 'Zoom in on the tube' },
  { id: 'count', label: 'Count coordinates' },
  { id: 'search', label: 'What searches constrained' },
];
const D = { z: 0, th: 30, s: 3, theory: 'kaluza-klein' as TheoryId, c: 200 };
const fmt = (x: number) => (x >= 1000 || x < 0.01 ? x.toExponential(2) : x.toPrecision(3));

function FlatCompact(p: { mode: CompactMode; zoom: number; heading: number; dist: number; total?: number; space?: number; time?: number; compact?: number; circumUm: number; scaleUm: number | null; scaleText: string | null; label: string }) {
  let body;
  if (p.mode === 'zoom') {
    const h = Math.max(1.5, Math.min(200, 600 * apparentDiameter(p.zoom)));
    const w = walk(p.dist, p.heading);
    const frac = w.angle / (2 * Math.PI);
    body = (
      <g>
        <rect x={0} y={150 - h / 2} width={600} height={h} fill="#6fc3ff" fillOpacity={h > 3 ? 0.35 : 1} stroke="#cfe9ff" strokeWidth={h > 3 ? 1 : 0} />
        <circle cx={300} cy={150 - h / 2 + h * frac} r={5} fill="#ffd34d" />
        <text x={300} y={30} fontSize={13} fill="#ffb347" textAnchor="middle">analogy for compactification (illustrative sizes)</text>
        <text x={300} y={290} fontSize={12} fill="#e6ecff" textAnchor="middle">window {fmt(windowLength(p.zoom))} units long · looks like {looksLike(p.zoom)} · {w.wraps.toFixed(2)} wraps</text>
      </g>
    );
  } else if (p.mode === 'count') {
    const items: [string, number | undefined, string][] = [['large space', p.space, '#6fc3ff'], ['time', p.time, '#ff9f6b'], ['compact', p.compact, '#7ee2a8']];
    body = (
      <g>
        <text x={300} y={40} fontSize={15} fill="#e6ecff" textAnchor="middle">{p.total ?? '?'} coordinates in all</text>
        {p.space === undefined ? Array.from({ length: p.total ?? 0 }, (_, i) => <line key={i} x1={300} y1={170} x2={300 + Math.cos(i * 2 * Math.PI / (p.total ?? 1)) * 100} y2={170 + Math.sin(i * 2 * Math.PI / (p.total ?? 1)) * 100} stroke="#c79bff" strokeWidth={3} />)
          : items.map(([n, v, col], i) => <g key={n}><rect x={90 + i * 150} y={110} width={120} height={110} fill={col} fillOpacity={0.25} stroke={col} /><text x={150 + i * 150} y={170} fontSize={26} fill="#fff" textAnchor="middle">{v ?? '?'}</text><text x={150 + i * 150} y={240} fontSize={12} fill="#e6ecff" textAnchor="middle">{n}</text></g>)}
      </g>
    );
  } else {
    const dUm = p.circumUm / Math.PI, longest = Math.max(dUm, p.scaleUm ?? 0, p.circumUm), k = 500 / longest;
    body = (
      <g>
        <rect x={50} y={110 - (dUm * k) / 2} width={500} height={Math.max(1.5, dUm * k)} fill="#c79bff" fillOpacity={0.35} stroke="#e6d6ff" />
        <text x={300} y={30} fontSize={12} fill="#e6d6ff" textAnchor="middle">hypothetical tube, circumference {p.circumUm} μm (your setting)</text>
        {p.scaleUm !== null
          ? <g><line x1={50} y1={250} x2={50 + p.scaleUm * k} y2={250} stroke="#ffd34d" strokeWidth={4} /><text x={50} y={275} fontSize={12} fill="#ffd34d">distance tested: {p.scaleText} (from the concept page)</text></g>
          : <text x={300} y={260} fontSize={12} fill="#ffd34d" textAnchor="middle">this search is not stated as a length: no scale drawn</text>}
      </g>
    );
  }
  return <svg className="fr-flat" viewBox="0 0 600 300" role="img" aria-label={p.label}><rect width={600} height={300} fill="#1b2030" />{body}</svg>;
}

export default function CompactDimensionView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState(() => q.str('do', 'zoom', MODES.map((m) => m.id)) as CompactMode);
  const [mode, setMode] = useState<CompactMode>(entry);
  const [zoom, setZoom] = useState(() => q.num('z', D.z, 0, MAX_ZOOM));
  const [heading, setHeading] = useState(() => Math.round(q.num('th', D.th, 0, 90)));
  const [dist, setDist] = useState(() => q.num('s', D.s, 0, 20));
  const [theoryId, setTheoryId] = useState(() => q.str('th2', D.theory, THEORY_IDS) as TheoryId);
  const kk = getConcept('kaluza-klein-and-extra-dimensions'), st = getConcept('string-theory-and-m-theory'), se = getConcept('searches-for-extra-dimensions');
  const searches = useMemo(() => searchesFrom(se), [se]);
  const defaultSearch = (searches.find((x) => x.scaleUm !== null) ?? searches[0])?.id ?? 's1';
  const [searchId, setSearchId] = useState(() => q.str('se', defaultSearch, searches.map((x) => x.id)));
  const [circum, setCircum] = useState(() => Math.round(q.num('c', D.c, 10, 2000)));
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    q.write({ do: mode, z: Number(zoom.toFixed(1)), th: heading, s: Number(dist.toFixed(1)), th2: theoryId, se: searchId, c: circum },
      { do: 'zoom', z: D.z, th: D.th, s: D.s, th2: D.theory, se: defaultSearch, c: D.c });
  }, [mode, zoom, heading, dist, theoryId, searchId, circum]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry === 'zoom') return;
    const el = document.getElementById(`cd-${entry}-h`);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [entry]);

  const w = walk(dist, heading);
  const theory = theoryCount(theoryId, kk, st);
  const search = searches.find((x) => x.id === searchId) ?? searches[0];
  const reset = () => { setMode('zoom'); setZoom(D.z); setHeading(D.th); setDist(D.s); setTheoryId(D.theory); setSearchId(defaultSearch); setCircum(D.c); setFlat(false); };

  const description = mode === 'zoom'
    ? `A tube of circumference ${CIRCUMFERENCE} unit and length ${LENGTH.toLocaleString('en')} units (illustrative), seen at magnification 10^${zoom.toFixed(1)}: the window is ${fmt(windowLength(zoom))} units long and the tube looks like ${looksLike(zoom)}. A point has walked ${dist.toFixed(1)} units at ${heading}° from the length and wrapped ${w.wraps.toFixed(2)} times around the circle.`
    : mode === 'count'
      ? `${theory.label}: ${theory.total ?? 'unknown'} coordinates in all${theory.space !== undefined ? `: ${theory.space} large space, ${theory.time ?? '?'} time, ${theory.compact ?? '?'} compact` : ', split not stated on the concept page'}.`
      : `Search: ${search?.label ?? 'none'}. ${search?.scaleUm != null ? `A tested distance of ${search.scaleText} is drawn beside a hypothetical tube of circumference ${circum} μm.` : 'No length scale is stated for this search, so none is drawn.'}`;

  const controls: ControlDef[] = [];
  if (mode === 'zoom') controls.push(
    { kind: 'slider', id: 'z', label: 'Zoom (log₁₀ of magnification)', min: 0, max: MAX_ZOOM, step: 0.1, value: zoom, onChange: setZoom, hint: `×${fmt(10 ** zoom)}` },
    { kind: 'slider', id: 'th', label: 'Walking direction from the tube’s length', min: 0, max: 90, step: 5, value: heading, unit: '°', onChange: setHeading, hint: '0° walks along the tube; 90° walks around it.' },
    { kind: 'slider', id: 's', label: 'Distance walked', min: 0, max: 20, step: 0.1, value: dist, unit: 'unit', onChange: setDist },
  );
  if (mode === 'count') controls.push({ kind: 'select', id: 'th2', label: 'Theory diagram', value: theoryId, options: THEORIES.map((t) => ({ value: t.id, label: t.label })), onChange: (v) => setTheoryId(v as TheoryId) });
  if (mode === 'search') controls.push({ kind: 'slider', id: 'c', label: 'Hypothetical circumference (your setting)', min: 10, max: 2000, step: 10, value: circum, unit: 'μm', onChange: setCircum });
  controls.push({ kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat });

  const readouts: Readout[] = mode === 'zoom' ? [
    { label: 'Magnification', value: `×${fmt(10 ** zoom)}` },
    { label: 'Window length', value: fmt(windowLength(zoom)), unit: 'unit' },
    { label: 'Circumference (illustrative)', value: String(CIRCUMFERENCE), unit: 'unit' },
    { label: 'Apparent circumference / window', value: fmt(Math.PI * apparentDiameter(zoom)) },
    { label: 'Looks like', value: looksLike(zoom) },
    { label: 'Wraps around the circle', value: w.wraps.toFixed(2) },
  ] : mode === 'count' ? [
    { label: 'Coordinates in all', value: String(theory.total ?? '—') },
    { label: 'Large space', value: theory.space !== undefined ? String(theory.space) : 'not stated' },
    { label: 'Time', value: theory.time !== undefined ? String(theory.time) : 'not stated' },
    { label: 'Compact (hypothetical)', value: theory.compact !== undefined ? String(theory.compact) : 'not stated' },
  ] : [
    { label: 'Search', value: search?.label ?? '—' },
    { label: 'Length stated', value: search?.scaleText ?? 'none' },
    { label: 'Energy stated', value: search?.energyTeV != null ? `about ${search.energyTeV} TeV` : 'none' },
    { label: 'Your circumference / tested distance', value: search?.scaleUm != null ? scaleRatio(circum, search.scaleUm).toFixed(2) : '—' },
  ];
  const presets: Preset[] = [
    { id: 'far', label: 'From far away (a line)', apply: () => { setMode('zoom'); setZoom(0); } },
    { id: 'close', label: 'Close up (a tube)', apply: () => { setMode('zoom'); setZoom(6); } },
    { id: 'around', label: 'Walk straight around', apply: () => { setMode('zoom'); setZoom(6); setHeading(90); setDist(2); } },
  ];

  const three = has3D && !flat;
  const flatView = <FlatCompact mode={mode} zoom={zoom} heading={heading} dist={dist} total={theory.total} space={theory.space} time={theory.time} compact={theory.compact} circumUm={circum} scaleUm={search?.scaleUm ?? null} scaleText={search?.scaleText ?? null} label={description} />;

  return (
    <SimShell spec={spec} onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        '1. From far away the tube is a line. 2. Raise the zoom until the circle appears. 3. Turn the walking direction and watch the point wrap around.',
        'Then count the coordinates each theory diagram uses, and see what searches have constrained.',
        'The tube is an analogy; extra dimensions remain hypothetical (see the concept pages).',
      ]}>
      <div className="fr-modes" role="group" aria-label="Views">
        {MODES.map((m) => <button key={m.id} className="chip" aria-pressed={mode === m.id} data-testid={`cd-mode-${m.id}`} onClick={() => setMode(m.id)}>{m.label}</button>)}
      </div>
      <div className="fr-wrap" data-renderer={three ? '3d' : '2d'} data-testid="compact-dimension-scene" data-mode={mode}>
        {three ? (
          <Suspense fallback={flatView}>
            <CompactDimension3D description={description} fallback={flatView} mode={mode} zoom={zoom} heading={heading} dist={dist} theory={theory} circumUm={circum}
              scaleUm={search?.scaleUm ?? null} scaleText={search?.scaleText ?? null} energyTeV={search?.energyTeV ?? null} />
          </Suspense>
        ) : flatView}
      </div>

      {mode === 'zoom' && (
        <section className="fr-panel" aria-labelledby="cd-zoom-h">
          <h3 id="cd-zoom-h" tabIndex={-1}>A line from far away, a circle close up <span className="fr-hypo">analogy</span></h3>
          <p data-testid="cd-zoom-readout">At ×{fmt(10 ** zoom)} the window is {fmt(windowLength(zoom))} units long and the tube looks like <strong>{looksLike(zoom)}</strong>. The walking point has gone {Math.abs(w.along).toFixed(2)} units along and wrapped <strong>{w.wraps.toFixed(2)}</strong> times around a circle of circumference {CIRCUMFERENCE}.</p>
          <div className="chip-row">
            <button className="chip" data-testid="cd-zoom-in" disabled={zoom >= MAX_ZOOM} onClick={() => setZoom(Math.min(MAX_ZOOM, Math.round((zoom + 1) * 10) / 10))}>Zoom in ×10</button>
            <button className="chip" disabled={zoom <= 0} onClick={() => setZoom(Math.max(0, Math.round((zoom - 1) * 10) / 10))}>Zoom out ×10</button>
          </div>
          <FromConcept slug="kaluza-klein-and-extra-dimensions" testid="cd-zoom-quote" text={[findStatement(kk, /tightrope/), findStatement(kk, /is called compactification/), findStatement(kk, /remain hypothetical/)].filter((s): s is string => !!s)} />
        </section>
      )}

      {mode === 'count' && (
        <section className="fr-panel" aria-labelledby="cd-count-h">
          <h3 id="cd-count-h" tabIndex={-1}>How many coordinates does each diagram use?</h3>
          <fieldset className="fr-row">
            <legend>Theory diagram</legend>
            {THEORIES.map((t) => <label key={t.id}><input type="radio" name="cd-theory" checked={theoryId === t.id} onChange={() => setTheoryId(t.id)} data-testid={`cd-theory-${t.id}`} />{t.label}</label>)}
          </fieldset>
          <p data-testid="cd-count">{theory.label}: <strong>{theory.total ?? '—'}</strong> coordinates in all{theory.space !== undefined ? ` (${theory.space} large space, ${theory.time ?? '?'} time, ${theory.compact ?? '?'} compact)` : '; the concept page gives the total only, so the axes are not split'}. The count is read from the sentence below.</p>
          <FromConcept slug={theory.concept} testid="cd-count-quote" text={[theory.sentence, theory.id === 'superstring' ? findStatement(st, /beyond the \w+ we observe/) : undefined, theory.id === 'm-theory' ? findStatement(st, /largely conjecture/) : undefined].filter((s): s is string => !!s)} />
          {(theory.id === 'superstring' || theory.id === 'm-theory') && <FromConcept slug="string-theory-and-m-theory" text={findStatement(st, /lacks experimentally testable predictions/)} />}
        </section>
      )}

      {mode === 'search' && search && (
        <section className="fr-panel" aria-labelledby="cd-search-h">
          <h3 id="cd-search-h" tabIndex={-1}>What a search constrained, and what remains open</h3>
          <label className="fr-row">Search (from the concept page)
            <select value={searchId} onChange={(e) => setSearchId(e.target.value)} data-testid="cd-search">
              {searches.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          </label>
          <h4>What was constrained</h4>
          <FromConcept slug="searches-for-extra-dimensions" testid="cd-constrained" text={[search.text, search.caveat].filter((s): s is string => !!s)} />
          <p className="note" data-testid="cd-scale">{search.scaleUm !== null
            ? `Drawn in the scene: the tested distance (${search.scaleText}) beside a hypothetical tube of circumference ${circum} μm; ratio ${scaleRatio(circum, search.scaleUm).toFixed(2)}. The ratio is arithmetic only; what a given size would imply is on the concept page, not computed here.`
            : search.energyTeV !== null ? `This search is stated in energy (about ${search.energyTeV} TeV), not as a length, so no scale is drawn.` : 'No length is stated for this search, so no scale is drawn.'}</p>
          <h4>What remains open</h4>
          <FromConcept slug="kaluza-klein-and-extra-dimensions" testid="cd-open" text={[...(kk?.openQuestions ?? []), findStatement(kk, /only limit their possible size/)].filter((s): s is string => !!s)} />
          <FromConcept slug="searches-for-extra-dimensions" text={findStatement(se, /Null searches constrain/)} />
        </section>
      )}
    </SimShell>
  );
}
