/**
 * Heart → vessel → blood cell — #/biologic/zoom?do=journey   (Phase 32, Stage 8, biologic leading experience)
 *
 * Address (shareable, nothing personal): do=journey, z (log10 of the view width in metres; it decides the step),
 * part (selected heart part), show (all | isolate | ghost), hide (comma list), loop (none | pulmonary | systemic).
 * The part selection is kept through the whole journey, so "Return to the heart" comes back to the same organ part,
 * and "Open the heart in the body model" opens #/biologic/body?sel=heart.
 * Starts still; nothing moves unless the reader changes something.
 */
import { lazy, Suspense, useEffect, useMemo } from 'react';
import { navigate, setQuery, useRoute } from '@/shared/router';
import { use3DAvailable } from '@/rendering/Scene3D';
import { ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import {
  HEART_PARTS, JOURNEY, LOOPS, NHLBI_PATH, PATH_QUOTES, PART_IDS, VALVE_QUOTES, Z_RANGE, cellsAcrossVessel, lengthLabel, loopOf, partOf, partState, pathIndex,
  scaleBar, stepAtZ, transition, viewWidth, zOf, type LoopId, type Show, type StepId,
} from './journey';
import { SHAPES } from './journeyShapes';
import './p32bio.css';

const Journey3D = lazy(() => import('./Journey3D'));
const SHOWS: Show[] = ['all', 'isolate', 'ghost'];
const LOOP_IDS: LoopId[] = ['none', 'pulmonary', 'systemic'];
/** scene units: heart ≈ 2.4 units across; aorta and red cell: 1 unit = their radius */
const UNITS_ACROSS: Record<StepId, number> = { heart: 2.4, vessel: 2, cell: 2 };

/** the nested, true-scale strip: every object at its quoted size in one linear scale for the current view width */
function ScaleStrip({ z }: { z: number }) {
  const W = 600, H = 180, viewW = 10 ** z, k = W / viewW;
  const bar = scaleBar(viewW);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`True-scale strip: view ${lengthLabel(viewW)} wide; scale bar ${bar.label}.`} data-testid="biologic-p32-journey-strip" style={{ background: '#0d1220', maxHeight: 200 }}>
      {JOURNEY.map((s) => {
        const r = (s.sizeM * k) / 2;
        if (r < 0.5) return <text key={s.id} x={8} y={16 + 14 * JOURNEY.indexOf(s)} fontSize={11} fill="var(--text-faint)">{s.label}: {(r * 2).toExponential(1)} px — too small to draw at this scale</text>;
        if (r > W * 4) return null;
        return <circle key={s.id} data-strip={s.id} cx={W / 2} cy={H / 2} r={r} fill="none" stroke={s.id === 'heart' ? '#ff5a6e' : s.id === 'vessel' ? '#f5c76b' : '#c9b4ff'} strokeWidth={1.5} />;
      })}
      <g transform={`translate(${W - 20 - bar.frac * W}, ${H - 16})`}>
        <rect width={bar.frac * W} height={4} fill="#fff" />
        <text x={0} y={-5} fontSize={11} fill="#fff">{bar.label}</text>
      </g>
      <text x={8} y={H - 8} fontSize={10} fill="var(--text-faint)">sizes to scale; positions nested at the centre (schematic)</text>
    </svg>
  );
}

/** the flat view (fallback and same state): front view of the schematic parts, or the vessel / cell step */
function JourneyFlat({ step, part, show, hidden, loop, onPick, label }: { step: StepId; part: string | null; show: Show; hidden: ReadonlySet<string>; loop: LoopId; onPick: (id: string) => void; label: string }) {
  const S = 95, X = (x: number) => 300 + x * S, Y = (y: number) => 240 - y * S;
  const members = loop === 'none' ? null : new Set(LOOPS[loop]);
  return (
    <svg className="bio32-flat" viewBox="0 0 600 480" role="img" aria-label={label} data-testid="biologic-p32-journey-flat">
      {step === 'heart' && HEART_PARTS.map((p) => {
        const st = partState(p.id, part, show, hidden);
        if (st === 'hidden') return null;
        const { shape, colour } = SHAPES[p.id];
        const op = st === 'ghost' ? 0.15 : members && !members.has(p.id) ? 0.35 : 0.9;
        const stroke = p.id === part ? '#5cf2a6' : members?.has(p.id) ? '#ffd34d' : 'none';
        const common = { opacity: op, stroke, strokeWidth: 3, onClick: () => onPick(p.id), 'data-part': p.id, 'data-state': st } as const;
        if (shape.kind === 'blob' || shape.kind === 'marker') return <ellipse key={p.id} cx={X(shape.at[0])} cy={Y(shape.at[1])} rx={shape.r[0] * S} ry={shape.r[1] * S} fill={colour} {...common} />;
        if (shape.kind === 'ring') return <ellipse key={p.id} cx={X(shape.at[0])} cy={Y(shape.at[1])} rx={shape.r * S} ry={shape.r * S * 0.35} fill="none" {...common} stroke={p.id === part ? '#5cf2a6' : colour} />;
        return <g key={p.id} {...common}>{shape.paths.map((path, i) => <polyline key={i} points={path.map((v) => `${X(v[0])},${Y(v[1])}`).join(' ')} fill="none" stroke={colour} strokeWidth={shape.r * S * 2} strokeLinecap="round" strokeLinejoin="round" />)}</g>;
      })}
      {step === 'heart' && part && <text x={12} y={24} fill="#5cf2a6" fontSize={15}>{partOf(part)?.label}</text>}
      {step === 'vessel' && <g><circle cx={300} cy={240} r={160} fill="rgba(255,90,110,0.15)" stroke="#ff5a6e" strokeWidth={4} /><circle cx={330} cy={220} r={3} fill="#ffd34d" /><text x={340} y={215} fill="#ffd34d" fontSize={13}>one red blood cell (dot drawn far too large)</text><text x={180} y={430} fill="#e6ecff" fontSize={13}>aorta, cross-section (wall thickness schematic)</text></g>}
      {step === 'cell' && <g><ellipse cx={300} cy={240} rx={170} ry={170} fill="#c94455" /><ellipse cx={300} cy={240} rx={80} ry={80} fill="#a8303f" /><text x={150} y={440} fill="#e6ecff" fontSize={13}>red blood cell, face on (central dip schematic)</text></g>}
    </svg>
  );
}

export default function JourneyView() {
  const { query } = useRoute();
  const has3D = use3DAvailable();
  const zRaw = Number(query.get('z'));
  const z = query.get('z') !== null && Number.isFinite(zRaw) ? Math.min(Z_RANGE[1], Math.max(Z_RANGE[0], zRaw)) : zOf(JOURNEY[0]);
  const step = stepAtZ(z);
  const stepIdx = JOURNEY.indexOf(step);
  const part = PART_IDS.includes(query.get('part') ?? '') ? query.get('part') : null;
  const show = (SHOWS as string[]).includes(query.get('show') ?? '') ? (query.get('show') as Show) : 'all';
  const loop = (LOOP_IDS as string[]).includes(query.get('loop') ?? '') ? (query.get('loop') as LoopId) : 'none';
  const hidden = useMemo(() => new Set((query.get('hide') ?? '').split(',').filter((x) => PART_IDS.includes(x))), [query]);

  useEffect(() => { document.getElementById('bio32-journey-h')?.focus({ preventScroll: true }); }, []);

  const goStep = (i: number) => setQuery({ z: i === 0 ? null : zOf(JOURNEY[i]).toFixed(3) });
  const pick = (id: string) => setQuery({ part: id });
  const toggleHide = (id: string) => { const h = new Set(hidden); h.has(id) ? h.delete(id) : h.add(id); setQuery({ hide: h.size ? [...h].join(',') : null }); };
  const reset = () => setQuery({ z: null, part: null, show: null, hide: null, loop: null });

  const viewW = viewWidth(step.sizeM);
  const bar = scaleBar(10 ** z);
  const mpu = step.sizeM / UNITS_ACROSS[step.id];
  const barStep = scaleBar(viewW);
  const prev = stepIdx > 0 ? transition(JOURNEY[stepIdx - 1], step) : null;
  const sel = partOf(part);
  const pIdx = part ? pathIndex(part) : null;
  const lp = part ? loopOf(part) : null;

  const description = [
    `Step ${stepIdx + 1} of 3: ${step.label}, ${step.sizeText} (${step.quantity}). View ${lengthLabel(10 ** z)} wide; scale bar ${bar.label}.`,
    step.id === 'heart' ? `Schematic heart parts shown: ${HEART_PARTS.filter((p) => partState(p.id, part, show, hidden) !== 'hidden').map((p) => p.label).join(', ')}.` : '',
    sel ? `Selected: ${sel.label} (${show === 'all' ? 'others shown' : show === 'isolate' ? 'others hidden' : 'others ghosted'}).` : 'Nothing selected.',
    loop !== 'none' ? `Highlighted: the ${loop} loop, ${LOOPS[loop].map((id) => partOf(id)!.label).join(' → ')}.` : '',
  ].filter(Boolean).join(' ');
  const announce = `${step.label}. ${sel ? `Selected ${sel.label}.` : ''} ${loop !== 'none' ? `${loop} loop highlighted.` : ''}`;
  const flat = <JourneyFlat step={step.id} part={part} show={show} hidden={hidden} loop={loop} onPick={pick} label={description} />;
  const three = has3D;

  return (
    <div className="center-stage bio32-stage">
      <h1 id="bio32-journey-h" tabIndex={-1}>Heart → vessel → red blood cell <ProvenanceBadge cls="illustrative" title="Sizes quoted; shapes and positions schematic" /></h1>
      <p className="note" style={{ maxWidth: 900 }}>One journey with true scale steps: the size of each object is quoted (or measured on the BodyParts3D model); the 3D shapes are schematic, made in code, not anatomical models. <SourceLinks ids={['bodyparts3d', 'hager-2002-aorta', 'doe-scale-of-things-2006', 'nhlbi']} /></p>
      <div className="bio32-grid">
        <div>
          <ol className="bio32-steps" aria-label="Journey steps">
            {JOURNEY.map((s, i) => (
              <li key={s.id}><button className={`chip ${i === stepIdx ? 'active' : ''}`} aria-current={i === stepIdx ? 'step' : undefined} onClick={() => goStep(i)} data-testid={`biologic-p32-step-${s.id}`}>{i + 1}. {s.label}</button>{i < JOURNEY.length - 1 && <span aria-hidden="true">→</span>}</li>
            ))}
          </ol>
          <div className="bio32-card" style={{ padding: 0 }} data-testid="biologic-p32-scene" data-renderer={three ? '3d' : '2d'} data-step={step.id}>
            {three ? (
              <Suspense fallback={flat}>
                <Journey3D description={description} announce={announce} fallback={flat} step={step.id} part={part} show={show} hidden={hidden} loop={loop} onPick={pick}
                  bar={{ units: barStep.metres / mpu, label: barStep.label }} />
              </Suspense>
            ) : flat}
          </div>
          <div className="bio32-row">
            <label style={{ flex: 1 }}>Zoom (view width)
              <input type="range" style={{ flex: 1 }} min={Z_RANGE[0]} max={Z_RANGE[1]} step={0.01} value={z} onChange={(e) => setQuery({ z: Number(e.target.value).toFixed(3) })}
                aria-valuetext={`${lengthLabel(10 ** z)} wide`} data-testid="biologic-p32-zoom" />
            </label>
            <span data-testid="biologic-p32-viewwidth">{lengthLabel(10 ** z)} wide</span>
          </div>
          <ScaleStrip z={z} />
          <div className="bio32-row">
            {stepIdx < JOURNEY.length - 1 && <button className="chip primary" onClick={() => goStep(stepIdx + 1)} data-testid="biologic-p32-next">Next step: {JOURNEY[stepIdx + 1].label} →</button>}
            {stepIdx > 0 && <button className="chip" onClick={() => goStep(0)} data-testid="biologic-p32-return">← Return to the heart{sel ? ` (${sel.label} still selected)` : ''}</button>}
            <button className="chip" onClick={() => navigate('/biologic/body?sel=heart')} data-testid="biologic-p32-open-body">Open the heart in the body model</button>
            <button className="chip" onClick={reset} data-testid="biologic-p32-reset">Reset</button>
          </div>
        </div>

        <div>
          <section className="bio32-card" aria-labelledby="j-step-h">
            <h2 id="j-step-h">Step {stepIdx + 1}: {step.label}</h2>
            <dl className="kv" aria-label="Step values" data-testid="biologic-p32-readout">
              <dt>Size</dt><dd data-testid="biologic-p32-size">{step.sizeText}</dd>
              <dt>What is measured</dt><dd>{step.quantity}</dd>
              <dt>View width (object at 60 %)</dt><dd>{lengthLabel(viewW)}</dd>
              <dt>Scale bar</dt><dd data-testid="biologic-p32-scalebar">{barStep.label}</dd>
              {prev && <><dt>From the previous step</dt><dd data-testid="biologic-p32-ratio">{Math.round(prev.ratio).toLocaleString('en-GB')} × smaller ({prev.decades.toFixed(1)} powers of ten)</dd></>}
              {step.id !== 'heart' && <><dt>Red cells across the aorta</dt><dd>about {Math.round(cellsAcrossVessel()).toLocaleString('en-GB')} (3.09 cm ÷ 7.5 µm)</dd></>}
            </dl>
            <blockquote className="quote">“{step.quote}” <SourceLinks ids={[step.source]} /></blockquote>
            {step.id === 'vessel' && <p className="note">No capillary or arteriole size is held in the app, so the journey goes straight from the aorta to a red cell: a jump of {transition(JOURNEY[1], JOURNEY[2]).decades.toFixed(1)} powers of ten. At this scale the red cell is far below one pixel; the yellow dot only marks where one would be.</p>}
            {step.id === 'cell' && <p className="note">“Red blood cells, about 8 µm across, are biconcave discs” (the app’s concept text on cell size). The exact disc profile drawn here is schematic. <SourceLinks ids={['mccarty-2025-cell-size', 'kimball-bio-membrane-transport']} /></p>}
          </section>

          <section className="bio32-card" aria-labelledby="j-parts-h">
            <h2 id="j-parts-h">Heart parts</h2>
            <div className="bio32-row">
              <label>Select part <select value={part ?? ''} onChange={(e) => setQuery({ part: e.target.value || null })} data-testid="biologic-p32-part">
                <option value="">— none —</option>
                {HEART_PARTS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select></label>
            </div>
            <div className="bio32-row" role="radiogroup" aria-label="Other parts">
              {SHOWS.map((s) => <label key={s}><input type="radio" name="bio32-show" checked={show === s} disabled={!part && s !== 'all'} onChange={() => setQuery({ show: s === 'all' ? null : s })} data-testid={`biologic-p32-show-${s}`} />{s === 'all' ? 'Show all' : s === 'isolate' ? 'Isolate selected' : 'Ghost the others'}</label>)}
            </div>
            <div className="bio32-row" role="radiogroup" aria-label="Trace circulation">
              {LOOP_IDS.map((l) => <label key={l}><input type="radio" name="bio32-loop" checked={loop === l} onChange={() => setQuery({ loop: l === 'none' ? null : l })} data-testid={`biologic-p32-loop-${l}`} />{l === 'none' ? 'No loop' : l === 'pulmonary' ? 'Pulmonary loop' : 'Systemic loop'}</label>)}
            </div>
            {sel ? (
              <dl className="kv" aria-label="Selected part" data-testid="biologic-p32-part-readout">
                <dt>Part</dt><dd>{sel.label}</dd>
                <dt>Place in NHLBI’s path</dt><dd>{pIdx ? `${pIdx} of ${NHLBI_PATH.length} (${NHLBI_PATH[pIdx - 1]})` : sel.kind === 'valve' ? 'a valve between an atrium and a ventricle' : 'not named in the path'}</dd>
                <dt>Loop</dt><dd>{lp ?? 'joins the two loops'}</dd>
              </dl>
            ) : <p className="note">Pick a part here or click one in the scene. The selection stays when you go to the vessel and the cell, and comes back with you.</p>}
            <details>
              <summary>Hide parts</summary>
              <ul className="life-list" aria-label="Hide parts">
                {HEART_PARTS.map((p) => <li key={p.id}><label><input type="checkbox" checked={!hidden.has(p.id)} onChange={() => toggleHide(p.id)} aria-label={`Show ${p.label}`} /> {p.label}</label></li>)}
              </ul>
            </details>
            <p className="note">Path: {NHLBI_PATH.join(' → ')} (NHLBI). Blue parts carry oxygen-poor blood, red parts oxygen-rich, as NHLBI’s text describes; valves yellow; lungs and body are grey markers. The two loops are this page’s split of that path.</p>
            {[...PATH_QUOTES, ...VALVE_QUOTES].map((q) => <blockquote key={q.quote} className="quote">“{q.quote}” <SourceLinks ids={[q.source]} /></blockquote>)}
          </section>

          <section className="bio32-card" aria-labelledby="j-guide-h">
            <h2 id="j-guide-h">Guided path</h2>
            <ol className="bio32-guide">
              <li>Pick the left ventricle, then “Systemic loop”: the loop it pumps into lights up.</li>
              <li>Ghost or isolate the others to see the part alone.</li>
              <li>Next step: the aorta, {transition(JOURNEY[0], JOURNEY[1]).ratio.toFixed(1)} × smaller than the heart. Next again: a red blood cell, about {Math.round(transition(JOURNEY[1], JOURNEY[2]).ratio).toLocaleString('en-GB')} × smaller still.</li>
              <li>Return to the heart: the same part is still selected.</li>
            </ol>
            <p className="note">Baseline: one adult model heart, mean aorta diameter of adults without aortic disease, a typical red cell size range. Not modelled: blood flow, pressure, heart motion, smaller vessels. Related: <a href="#/biologic/circulation">circulation values</a> · <a href="#/biologic/body?do=coverage">anatomy coverage</a> · <a href="#/biologic/cells?do=division">cell division in 3D</a> · <a href="#/sim/game-of-life?p=biologic" data-testid="biologic-p32-life">Game of Life experiment</a> · <a href="#/sim/game-of-life?p=biologic-journey" data-testid="biologic-s9-journey-life">Game of Life experiment (this page)</a></p>
          </section>
        </div>
      </div>
    </div>
  );
}
