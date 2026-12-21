/**
 * Simulation shell (Expansion T-C1). Contract: ./contract.ts (SimShellProps).
 *
 * Layout: the simulation's canvas/SVG (children) sits in `center-stage` under a heading with the fidelity badge;
 * beneath it come the stage stepper, "what to notice" annotations, limitations, equations and concept links.
 * A right `Panel` holds playback (play/pause/step/reset/speed), the labels toggle, controls, presets and readouts.
 *
 * The shell never invents content: everything it shows comes from the SimulationSpec or the props.
 */
import { useId } from 'react';
import type { Fidelity } from '@/shared/knowledge/schema';
import { conceptRoute } from '@/shared/knowledge/schema';
import { KV, Panel } from '@/ui/components';
import { formatSig } from '@/core/units/units';
import type { ControlDef, SimShellProps } from './contract';
import { SIM_SPEEDS } from './useSimClock';
import './sim.css';

export const FIDELITY_INFO: Record<Fidelity, { label: string; tooltip: string }> = {
  quantitative: { label: 'Quantitative', tooltip: 'Quantitative: solves the stated equations; the numbers on screen follow from your inputs.' },
  qualitative: { label: 'Qualitative', tooltip: 'Qualitative: real relationships (signs, trends, ratios), but simplified and not to scale.' },
  conceptual: { label: 'Conceptual', tooltip: 'Conceptual: a labelled illustration of a sequence or mechanism, not a predictive model.' },
};

export function FidelityBadge({ fidelity }: { fidelity: Fidelity }) {
  const info = FIDELITY_INFO[fidelity];
  const id = useId();
  return (
    <span className={`badge sim-fidelity sim-fidelity-${fidelity}`} title={info.tooltip} tabIndex={0} aria-describedby={id}>
      <span className="dot" />{info.label}
      <span id={id} role="tooltip" className="sim-tooltip">{info.tooltip}</span>
    </span>
  );
}

/** "cell-cycle" → "cell cycle" (concept titles live in the knowledge index; the shell does not depend on it) */
const slugLabel = (s: string) => s.replace(/-/g, ' ');

const fmtTime = (t: number) => (Math.abs(t) >= 1e4 || (t !== 0 && Math.abs(t) < 1e-2) ? t.toExponential(2) : t.toFixed(2));

function Control({ c }: { c: ControlDef }) {
  const hintId = useId();
  const hint = c.hint ? <div id={hintId} className="note sim-hint">{c.hint}</div> : null;
  const described = c.hint ? hintId : undefined;
  if (c.kind === 'slider') {
    return (
      <div className="sim-control">
        <label className="slider-row">
          <span className="sim-control-label">{c.label}</span>
          <input type="range" min={c.min} max={c.max} step={c.step} value={c.value} aria-describedby={described}
            aria-valuetext={`${c.value}${c.unit ? ` ${c.unit}` : ''}`} onChange={(e) => c.onChange(Number(e.target.value))} />
          <span className="sim-control-value">{formatSig(c.value, 4)}{c.unit ? ` ${c.unit}` : ''}</span>
        </label>
        {hint}
      </div>
    );
  }
  if (c.kind === 'select') {
    return (
      <div className="sim-control">
        <label className="slider-row">
          <span className="sim-control-label">{c.label}</span>
          <select value={c.value} aria-describedby={described} onChange={(e) => c.onChange(e.target.value)}>
            {c.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        {hint}
      </div>
    );
  }
  return (
    <div className="sim-control">
      <label className="slider-row sim-toggle">
        <input type="checkbox" checked={c.value} aria-describedby={described} onChange={(e) => c.onChange(e.target.checked)} />
        <span>{c.label}</span>
      </label>
      {hint}
    </div>
  );
}

export function SimShell({ spec, clock, timeUnit = 's', onReset, controls = [], readouts = [], presets = [], stages, labels, annotations = [], personal = false, children }: SimShellProps) {
  const reset = () => { clock?.reset(); onReset?.(); };
  const stage = stages ? stages.list[stages.current] : undefined;
  const nStages = stages?.list.length ?? 0;

  return (
    <>
      <div className="center-stage sim-stage">
        <div className="stage-head">
          <h1>{spec.title} <FidelityBadge fidelity={spec.fidelity} /></h1>
          <p className="note">{spec.summary}</p>
        </div>

        <div className="sim-canvas-wrap" data-private={personal ? '' : undefined}>{children}</div>

        {stages && nStages > 0 && (
          <section className="sim-stages" aria-label="Stages">
            <div className="sim-stage-nav">
              <button className="chip" disabled={stages.current <= 0} onClick={() => stages.onSelect(stages.current - 1)} aria-label="Previous stage">◂ Prev</button>
              <span className="sim-stage-count" aria-live="polite">Stage {stages.current + 1} of {nStages}: <strong>{stage?.label}</strong></span>
              <button className="chip" disabled={stages.current >= nStages - 1} onClick={() => stages.onSelect(stages.current + 1)} aria-label="Next stage">Next ▸</button>
            </div>
            <ol className="sim-stage-list">
              {stages.list.map((s, i) => (
                <li key={s.id}>
                  <button className={`chip ${i === stages.current ? 'active' : ''}`} aria-current={i === stages.current ? 'step' : undefined} onClick={() => stages.onSelect(i)}>{i + 1}. {s.label}</button>
                </li>
              ))}
            </ol>
            {stage && <p className="note sim-stage-desc">{stage.description}</p>}
          </section>
        )}

        {annotations.length > 0 && (
          <section className="sim-section" aria-label="What to notice">
            <div className="section-title">What to notice</div>
            <ul className="note sim-list">{annotations.map((a, i) => <li key={i}>{a}</li>)}</ul>
          </section>
        )}

        <section className="sim-section" aria-label="Limitations">
          <div className="section-title">Limitations</div>
          {spec.limitations.length > 0
            ? <ul className="note sim-list">{spec.limitations.map((l, i) => <li key={i}>{l}</li>)}</ul>
            : <p className="note">No limitations listed.</p>}
        </section>

        {spec.equations && spec.equations.length > 0 && (
          <section className="sim-section" aria-label="Equations">
            <div className="section-title">Equations used</div>
            {spec.equations.map((eq, i) => (
              <div key={i} className="sim-equation">
                {eq.name && <div className="note sim-eq-name">{eq.name}</div>}
                <div className="equation">{eq.expr}</div>
                {eq.variables.length > 0 && (
                  <dl className="kv sim-eq-vars">
                    {eq.variables.map((v) => <KV key={v.symbol} k={v.symbol} v={v.meaning} unit={v.unit ? `(${v.unit})` : undefined} />)}
                  </dl>
                )}
                {eq.validity && <p className="note">Valid when: {eq.validity}</p>}
              </div>
            ))}
          </section>
        )}

        {spec.concepts.length > 0 && (
          <section className="sim-section" aria-label="Concepts">
            <div className="section-title">Concepts</div>
            <div className="chip-row">{spec.concepts.map((c) => <a key={c} className="chip" href={conceptRoute(c)}>{slugLabel(c)}</a>)}</div>
          </section>
        )}
      </div>

      <Panel id={`sim-${spec.slug}`} className="right-panel sim-panel" title="Simulation">
        {clock && (
          <div className="sim-transport" role="group" aria-label="Playback">
            <div className="chip-row">
              <button className="chip" onClick={clock.toggle} aria-pressed={clock.playing}>{clock.playing ? '❚❚ Pause' : '▶ Play'}</button>
              <button className="chip" onClick={clock.step} aria-label="Advance one step">Step</button>
              <button className="chip" onClick={reset}>Reset</button>
            </div>
            <label className="slider-row">
              <span>speed</span>
              <select value={clock.speed} onChange={(e) => clock.setSpeed(Number(e.target.value))} aria-label="Playback speed">
                {SIM_SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
              </select>
              <span className="sim-time">t = {fmtTime(clock.t)} {timeUnit}</span>
            </label>
          </div>
        )}
        {!clock && onReset && <div className="chip-row"><button className="chip" onClick={reset}>Reset</button></div>}

        {labels && (
          <label className="slider-row sim-toggle">
            <input type="checkbox" checked={labels.value} onChange={(e) => labels.onChange(e.target.checked)} />
            <span>Show labels</span>
          </label>
        )}

        {controls.length > 0 && (
          <>
            <div className="section-title">Controls</div>
            {controls.map((c) => <Control key={c.id} c={c} />)}
          </>
        )}

        {presets.length > 0 && (
          <>
            <div className="section-title">Presets</div>
            <div className="chip-row">
              {presets.map((p) => <button key={p.id} className="chip" title={p.description} onClick={p.apply}>{p.label}</button>)}
            </div>
          </>
        )}

        {readouts.length > 0 && (
          <>
            <div className="section-title">Readouts</div>
            <dl className="kv" data-private={personal ? '' : undefined}>
              {readouts.map((r) => <KV key={r.label} k={r.label} v={r.value} unit={r.unit} title={r.hint} />)}
            </dl>
          </>
        )}
      </Panel>
    </>
  );
}

export default SimShell;
