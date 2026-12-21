/**
 * Reaction chamber (Phase 32, atomic) — #/atomic/reactions?do=chamber&rx=<curated id>&n=<amounts>&k=<events>
 *
 * Pick a curated reaction → set whole-number amounts of each reactant → privately predict the limiting reagent and a
 * product count → run, pause or step → compare the chamber before and after in 3D (or the 2D fallback) with a
 * conservation table of atoms per element and total charge.
 *
 * Four model kinds are kept apart and labelled: the curated equation (balancing), stoichiometry arithmetic (amounts and
 * limiting reagent), bookkeeping steps (not time, not kinetics), and a schematic particle view (not a geometry and not
 * motion). Nothing here predicts products or rates.
 *
 * Address (shareable, nothing personal): do, rx, n (amounts, dot-separated), k (events done). The reader's prediction
 * and the typed equation are React state only; the prediction and its result sit inside `data-private`.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { navigate } from '@/shared/router';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { use3DAvailable } from '@/rendering/Scene3D';
import { SourceLinks } from '@/ui/SourcesView';
import { elementBySymbol } from '../atoms/elements';
import { ATOMIC_LIFE_HREF } from '../context';
import { S9LifeLink } from '../s9/S9Panel'; // Phase 32 Stage 9: the route's own Life experiment
import { prettySpecies } from './formula';
import {
  CHAMBER_REACTIONS, DEFAULT_RX, MAX_AMOUNT, chamberConservation, checkAmount, checkChamberInput, defaultAmounts, encodeAmounts, firstProductIndex,
  maxExtent, parseAmounts, reactionOrDefault, scorePrediction, setupOf, stateAt, type ChamberInputCheck, type ChamberSetup, type ChamberState, type Prediction,
} from './chamber';
import { layoutBox } from './chamberLayout';
import './chamber.css';

const Chamber3D = lazy(() => import('./Chamber3D'));
const STEP_S = 0.6; // real seconds per event while running (display pacing only; not a reaction time)

const colourOf = (el: string) => { const h = elementBySymbol(el)?.cpkHex; return h ? `#${h}` : '#c8c8c8'; };
const SPECIES_HUES = ['#7df9ff', '#f5c76b', '#b18cff', '#5cf2a6', '#ff8a6b', '#8fb4ff', '#ff7ac8'];

/** 2D fallback: the same two states as rows of dots, one dot per formula unit. */
function CountsSvg({ s, start, now, label }: { s: ChamberSetup; start: ChamberState; now: ChamberState; label: string }) {
  const rows = [
    ...s.reactants.map((x, i) => ({ x, a: start.reactants[i], b: now.reactants[i], side: 'reactant' })),
    ...s.products.map((x, i) => ({ x, a: start.products[i], b: now.products[i], side: 'product' })),
  ].filter((r) => r.x.counted);
  const PER = 15, D = 11, ROWH = (n: number) => Math.max(1, Math.ceil(n / PER)) * D + 14;
  const heights = rows.map((r) => Math.max(ROWH(r.a), ROWH(r.b)));
  const H = heights.reduce((t, h) => t + h, 0) + 34;
  const W = 520, colA = 120, colB = 330;
  let y = 30;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="chamber-svg">
      <text x={colA} y={16} fontSize={12} fill="#e6ecff">Start (0 events)</text>
      <text x={colB} y={16} fontSize={12} fill="#e6ecff">Now ({now.k} event{now.k === 1 ? '' : 's'})</text>
      {rows.map((r, i) => {
        const top = y; y += heights[i];
        const hue = SPECIES_HUES[i % SPECIES_HUES.length];
        const dots = (n: number, x0: number) => Array.from({ length: n }, (_, k) => <circle key={k} cx={x0 + (k % PER) * D + 5} cy={top + Math.floor(k / PER) * D + 5} r={4} fill={hue} />);
        return (
          <g key={`${r.side}-${r.x.raw}`}>
            <text x={4} y={top + 9} fontSize={12} fill={hue}>{prettySpecies(r.x.raw)}</text>
            <text x={4} y={top + 22} fontSize={9.5} fill="#9aa6c8">{r.side}</text>
            {dots(r.a, colA)}
            <text x={colA + PER * D + 4} y={top + 9} fontSize={10} fill="#9aa6c8">{r.a}</text>
            {dots(r.b, colB)}
            <text x={colB + PER * D + 4} y={top + 9} fontSize={10} fill="#9aa6c8">{r.b}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ReactionChamber({ initialRx }: { initialRx: string | null }) {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [rxId, setRxId] = useState(() => reactionOrDefault(q.str('rx', initialRx ?? DEFAULT_RX)).id);
  const setup = useMemo(() => setupOf(reactionOrDefault(rxId)), [rxId]);
  const [amounts, setAmounts] = useState<number[]>(() => parseAmounts(q.str('n', ''), setupOf(reactionOrDefault(q.str('rx', initialRx ?? DEFAULT_RX)))));
  const [drafts, setDrafts] = useState<string[]>(() => amounts.map(String));
  const [amountNote, setAmountNote] = useState<string | null>(null);
  const extent = useMemo(() => maxExtent(setup, amounts), [setup, amounts]);
  const [k, setK] = useState(() => Math.round(q.num('k', 0, 0, MAX_AMOUNT)));
  const kk = Math.min(k, extent.events);
  // private: the reader's prediction and whether it has been compared
  const [pred, setPred] = useState<Prediction>({ limiting: null, product: null });
  const [revealed, setRevealed] = useState(false);
  // typed equation (work kept; not in the address)
  const [typed, setTyped] = useState('');
  const [typedCheck, setTypedCheck] = useState<ChamberInputCheck | null>(null);
  const [flat, setFlat] = useState(false);

  const clock = useSimClock({ dt: STEP_S, rate: 1, autoplay: false, onStep: () => setK((x) => x + 1) });
  useEffect(() => { if (clock.playing && kk >= extent.events) clock.pause(); }, [kk, extent.events, clock]);
  useEffect(() => { q.write({ do: 'chamber', rx: rxId, n: encodeAmounts(amounts), k: kk }, { rx: DEFAULT_RX, n: encodeAmounts(defaultAmounts(setup)), k: 0 }); }, [rxId, amounts, kk]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = useMemo(() => stateAt(setup, amounts, 0), [setup, amounts]);
  const now = useMemo(() => stateAt(setup, amounts, kk), [setup, amounts, kk]);
  const cons = useMemo(() => chamberConservation(setup, amounts, kk), [setup, amounts, kk]);
  const result = useMemo(() => scorePrediction(setup, amounts, pred), [setup, amounts, pred]);
  const before3D = useMemo(() => layoutBox(setup, start), [setup, start]);
  const after3D = useMemo(() => layoutBox(setup, now), [setup, now]);
  const r = setup.reaction;
  const fp = firstProductIndex(setup);
  const done = kk >= extent.events;

  const clearPrediction = () => { setPred({ limiting: null, product: null }); setRevealed(false); };
  const rewind = () => { clock.pause(); clock.reset(); setK(0); };
  const chooseReaction = (id: string) => {
    const s = setupOf(reactionOrDefault(id));
    const d = defaultAmounts(s);
    rewind(); setRxId(s.reaction.id); setAmounts(d); setDrafts(d.map(String)); setAmountNote(null); clearPrediction();
  };
  const reset = () => { const d = defaultAmounts(setup); rewind(); setAmounts(d); setDrafts(d.map(String)); setAmountNote(null); clearPrediction(); setTypedCheck(null); setFlat(false); };
  const commitAmount = (i: number, raw: string) => {
    const c = checkAmount(raw, amounts[i]);
    if (!c.ok) { setAmountNote(`${prettySpecies(setup.reactants[i].raw)}: ${c.reason} Kept ${amounts[i]}.`); setDrafts((d) => d.map((x, j) => (j === i ? String(amounts[i]) : x))); return; }
    setAmountNote(null);
    if (c.value !== amounts[i]) { rewind(); setAmounts((a) => a.map((x, j) => (j === i ? c.value : x))); setRevealed(false); }
    setDrafts((d) => d.map((x, j) => (j === i ? String(c.value) : x)));
  };
  const tryTyped = () => {
    const c = checkChamberInput(typed);
    setTypedCheck(c);
    if (c.accepted && c.reaction && c.reaction.id !== rxId) chooseReaction(c.reaction.id);
  };

  const name = (x: ChamberSetup['reactants'][number]) => `${prettySpecies(x.raw)}${x.name ? ` (${x.name})` : ''}`;
  const countsText = (st: ChamberState) => [
    ...setup.reactants.map((x, i) => (x.counted ? `${st.reactants[i]} ${prettySpecies(x.raw, false)}` : null)),
    ...setup.products.map((x, i) => (x.counted ? `${st.products[i]} ${prettySpecies(x.raw, false)}` : null)),
  ].filter(Boolean).join(', ');
  const description = `Reaction chamber for ${r.name}. Left box, at the start: ${countsText(start)}. Right box, after ${kk} of ${extent.events} possible events: ${countsText(now)}. Atoms per element and total charge ${cons.pass ? 'are the same in both boxes' : 'differ'}. Each cluster of spheres is one formula unit, drawn schematically.`;
  const announce = `${kk} of ${extent.events} events. ${cons.pass ? 'Conservation check passes.' : 'Conservation check fails.'}`;
  const three = has3D && !flat;
  const fallback = <CountsSvg s={setup} start={start} now={now} label={description} />;

  return (
    <div className="chamber" data-testid="atomic-chamber">
      <div className="stage-head">
        <h1>Reaction chamber</h1>
        <p className="note">Run a curated reaction with your own amounts, predict what runs out, and check that every atom and charge is still there afterwards. <a href={ATOMIC_LIFE_HREF} data-testid="atomic-life-link">Game of Life experiment</a> (mode) · <S9LifeLink route="reactions" /> (is anything conserved?)</p>
      </div>

      <ol className="chamber-steps" aria-label="Guided path">
        <li>Pick a curated reaction.</li>
        <li>Set how many of each reactant go in.</li>
        <li>Predict which reactant runs out first and how many {setup.products[fp] ? prettySpecies(setup.products[fp].raw, false) : 'product'} form.</li>
        <li>Run, pause or step until the chamber stops.</li>
        <li>Compare the boxes, the counts and the conservation check with your prediction.</li>
        <li>Try a rejected case: type an equation that is not in the curated library.</li>
      </ol>

      <div className="chamber-controls">
        <label className="note chamber-field">Curated reaction
          <select value={rxId} onChange={(e) => chooseReaction(e.target.value)} aria-label="Curated reaction" data-testid="chamber-reaction">
            {CHAMBER_REACTIONS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>
        <div className="equation" aria-label="Curated equation" data-testid="chamber-equation">
          {setup.reactants.map((x, i) => <span key={`r${i}`}>{i > 0 && ' + '}{x.coef !== 1 && <span className="eq-coef">{x.coef} </span>}{prettySpecies(x.raw)}</span>)}
          <span className="eq-arrow"> {r.reversible ? '⇌' : '→'} </span>
          {setup.products.map((x, i) => <span key={`p${i}`}>{i > 0 && ' + '}{x.coef !== 1 && <span className="eq-coef">{x.coef} </span>}{prettySpecies(x.raw)}</span>)}
        </div>
        <fieldset className="chamber-amounts">
          <legend>Amounts in (whole formula units, 0–{MAX_AMOUNT})</legend>
          {setup.reactants.map((x, i) => x.counted ? (
            <label key={i} className="note chamber-field">{name(x)}
              <input type="number" inputMode="numeric" min={0} max={MAX_AMOUNT} step={1} value={drafts[i] ?? ''} data-testid={`chamber-amount-${i}`}
                aria-label={`Amount of ${prettySpecies(x.raw, false)}`}
                onChange={(e) => setDrafts((d) => d.map((v, j) => (j === i ? e.target.value : v)))}
                onBlur={(e) => commitAmount(i, e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') commitAmount(i, (e.target as HTMLInputElement).value); }} />
            </label>
          ) : <span key={i} className="note chamber-field">{x.raw === 'M' ? 'M: a third body, present before and after, unchanged; not an input.' : 'hν: one photon per event, assumed available; not an input.'}</span>)}
          <p className="note">Baseline: reactant 1 gets 2 × its coefficient, reactant 2 gets 3 ×, and so on (at most {MAX_AMOUNT}).</p>
          {amountNote && <p className="note warn" role="alert" data-testid="chamber-amount-note">{amountNote}</p>}
        </fieldset>
      </div>

      <div className="chamber-run chip-row" role="group" aria-label="Run the chamber">
        <button className="chip primary" data-testid="chamber-play" onClick={() => { if (done) return; clock.toggle(); }} disabled={done}>{clock.playing ? 'Pause' : 'Run'}</button>
        <button className="chip" data-testid="chamber-step" onClick={() => { clock.pause(); setK((x) => Math.min(extent.events, x + 1)); }} disabled={done}>Step one event</button>
        <button className="chip" data-testid="chamber-rewind" onClick={rewind} disabled={kk === 0}>Back to the start</button>
        <button className="chip" data-testid="chamber-reset" onClick={reset}>Reset</button>
        {has3D && <label className="note"><input type="checkbox" checked={flat} onChange={(e) => setFlat(e.target.checked)} /> Counts view (2D)</label>}
        <span className="note" data-testid="chamber-progress" role="status">{kk} of {extent.events} event{extent.events === 1 ? '' : 's'}{done ? ' · stopped: a reactant has run out' : ''}</span>
      </div>

      <div className="chamber-scene" data-testid="atomic-p32-scene" data-renderer={three ? '3d' : '2d'}>
        {three ? (
          <Suspense fallback={fallback}>
            <Chamber3D description={description} announce={announce} fallback={fallback} before={before3D} after={after3D}
              beforeLabel="Start" afterLabel={`After ${kk} event${kk === 1 ? '' : 's'}`} colourOf={colourOf} />
          </Suspense>
        ) : fallback}
        <p className="note model-tag"><strong>Schematic particle view.</strong> Each cluster is one formula unit with one sphere per atom (CPK colours), placed on a grid. It is not a geometry (bond lengths, angles and packing are not drawn), and nothing moves: the clusters are recounted after each event.</p>
      </div>

      <div className="stage-grid">
        <div>
          <div className="section-title">Counts (formula units)</div>
          <table className="table-mini" aria-label="Chamber counts" data-testid="chamber-counts">
            <thead><tr><th>Species</th><th>Start</th><th>Now</th></tr></thead>
            <tbody>
              {setup.reactants.map((x, i) => x.counted && <tr key={`r${i}`}><td>{prettySpecies(x.raw)}</td><td>{start.reactants[i]}</td><td>{now.reactants[i]}</td></tr>)}
              {setup.products.map((x, i) => x.counted && <tr key={`p${i}`}><td>{prettySpecies(x.raw)}</td><td>{start.products[i]}</td><td>{now.products[i]}</td></tr>)}
              {(now.photonsAbsorbed > 0 || now.photonsEmitted > 0) && <tr><td>hν</td><td>—</td><td>{now.photonsAbsorbed ? `${now.photonsAbsorbed} absorbed` : `${now.photonsEmitted} emitted`}</td></tr>}
            </tbody>
          </table>
        </div>
        <div>
          <div className="section-title">Conservation check: start vs now</div>
          <table className="table-mini" aria-label="Chamber conservation" data-testid="chamber-conservation">
            <thead><tr><th>Element</th><th>Start</th><th>Now</th><th /></tr></thead>
            <tbody>
              {cons.rows.map((x) => <tr key={x.el}><td>{x.el}</td><td>{x.before}</td><td>{x.after}</td><td style={{ color: x.pass ? 'var(--accent-3)' : 'var(--danger)' }}>{x.pass ? 'pass' : 'fail'}</td></tr>)}
              <tr><td>total charge</td><td>{cons.chargeBefore}</td><td>{cons.chargeAfter}</td><td style={{ color: cons.chargePass ? 'var(--accent-3)' : 'var(--danger)' }}>{cons.chargePass ? 'pass' : 'fail'}</td></tr>
            </tbody>
          </table>
          <p className="note" data-testid="chamber-conservation-verdict">{cons.pass ? 'Pass: every element and the total charge are unchanged.' : 'Fail: something is not conserved.'} Photons and the third body M carry no atoms and no charge.</p>
        </div>
      </div>

      <section className="chamber-predict" data-private aria-labelledby="chamber-predict-h">
        <h3 id="chamber-predict-h">Your prediction</h3>
        <p className="note">Stays on this page only: not in the address, not stored, not sent. The app does not predict; it compares your reading with the arithmetic of the curated equation.</p>
        <fieldset>
          <legend className="note">Which reactant runs out first?</legend>
          {setup.reactants.map((x, i) => x.counted && (
            <label key={i} className="note chamber-radio"><input type="radio" name="chamber-limiting" checked={pred.limiting === i} onChange={() => setPred((p) => ({ ...p, limiting: i }))} data-testid={`chamber-predict-limiting-${i}`} />{name(x)}</label>
          ))}
        </fieldset>
        {setup.products[fp]?.counted && (
          <label className="note chamber-field">How many {prettySpecies(setup.products[fp].raw, false)} form when it stops?
            <input type="number" min={0} step={1} value={pred.product ?? ''} data-testid="chamber-predict-product"
              onChange={(e) => { const v = e.target.value === '' ? null : Number(e.target.value); setPred((p) => ({ ...p, product: v !== null && Number.isInteger(v) && v >= 0 ? v : null })); }} />
          </label>
        )}
        <div className="chip-row">
          <button className="chip primary" data-testid="chamber-compare" onClick={() => setRevealed((v) => !v)}>{revealed ? 'Hide the comparison' : 'Compare with the arithmetic'}</button>
          <button className="chip" onClick={clearPrediction}>Clear my prediction</button>
        </div>
        <div role="status" data-testid="chamber-result">
          {revealed ? (
            <>
              <p>Limiting reagent: <strong>{result.limiting.map((i) => prettySpecies(setup.reactants[i].raw, false)).join(' and ') || 'none'}</strong>{result.limitingRight === null ? ' (you did not choose)' : result.limitingRight ? ' — your choice matches.' : ' — your choice differs.'}</p>
              {setup.products[fp]?.counted && <p>{prettySpecies(setup.products[fp].raw, false)} formed when it stops: <strong>{result.firstProductCount}</strong> ({result.events} events × {setup.products[fp].coef}){result.productRight === null ? ' (no number given)' : result.productRight ? ' — your number matches.' : ' — your number differs.'}</p>}
              <p className="note">Events possible = the smallest whole number of (amount ÷ coefficient) over the reactants. {done ? '' : 'Run the chamber to the end to see it in the boxes.'}</p>
            </>
          ) : <p className="note">Make a prediction, then compare. You can compare before or after running.</p>}
        </div>
      </section>

      <section className="chamber-typed" aria-labelledby="chamber-typed-h">
        <h3 id="chamber-typed-h">Try your own equation</h3>
        <form onSubmit={(e) => { e.preventDefault(); tryTyped(); }} className="chip-row">
          <input className="text-input" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="e.g. N2 + O2 -> NO2" aria-label="Equation for the chamber" data-testid="chamber-typed" />
          <button className="chip" type="submit" data-testid="chamber-typed-check">Load into the chamber</button>
        </form>
        {typedCheck && (
          <p className={`note ${typedCheck.accepted ? '' : 'warn'}`} role={typedCheck.accepted ? 'status' : 'alert'} data-testid="chamber-typed-result" data-accepted={typedCheck.accepted ? '1' : '0'}>
            {typedCheck.accepted ? 'Accepted. ' : 'Rejected. '}{typedCheck.reason}{!typedCheck.accepted && ' Your reaction, amounts and prediction are unchanged.'}
          </p>
        )}
      </section>

      <section className="chamber-models" aria-label="Models used on this page">
        <div className="section-title">Which model each panel uses</div>
        <ul className="note">
          <li><strong>Equation (balancing):</strong> curated stoichiometry from the reaction library, machine-checked for atom and charge conservation by the exact balancer. Balancing never invents products.</li>
          <li><strong>Amounts and limiting reagent:</strong> stoichiometry arithmetic. Supported quantities: whole numbers of formula units per reactant (0–{MAX_AMOUNT}). Unit: formula units (molecules, ions, or formula units of a solid); multiplying every amount by the same factor, for example to moles, keeps the same proportions.</li>
          <li><strong>Run, pause, step:</strong> bookkeeping. One step = one event of the balanced equation. Steps are not time: there is no rate, mechanism or time scale. <a href="#/sim/reaction-kinetics">#/sim/reaction-kinetics</a> models a generic reversible A ⇌ B system; its rates are not this reaction's rates.</li>
          <li><strong>3D before/after:</strong> schematic particle clusters. Geometry optimisation (VGFF-1) is in the <a href="#/atomic/lab">3D lab</a>; physical motion (molecular dynamics) is in the molecule viewer.</li>
          <li><strong>Prediction:</strong> yours. The app does not predict which products form.</li>
        </ul>
        <div className="section-title">Assumptions</div>
        <ul className="note">
          <li>The reaction goes only forward and runs until a reactant runs out{r.reversible ? '. This reaction is reversible (⇌): the equilibrium position is not modelled, so a real mixture would stop short of this' : ''}.</li>
          <li>{r.net ? 'This is a net equation: it summarises many steps and says nothing about how they happen.' : r.elementary ? 'This is listed as an elementary step.' : 'Only the overall stoichiometry is used.'}</li>
          {r.conditions && <li>Conditions recorded with the curated reaction: {r.conditions}</li>}
        </ul>
        <div className="section-title">Source</div>
        <p className="note">{r.citation} <button className="link-btn" onClick={() => navigate(`/atomic/reactions/${r.id}`)}>Open the reaction page</button></p>
        <SourceLinks ids={r.sources} />
      </section>
    </div>
  );
}
