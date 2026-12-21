/**
 * Phase 32, Stage 9 (atomic): the 3D view of each Atomic route that had no 3D scene. Each is mounted with one line
 * from its existing view, takes that view's own model or data as props, and opens with `do=3d` in the address.
 * Shareable state uses the route's existing query keys (color/sel, sel, pot/L/V/hw, V0/a/E, z/a, chain, s/T/p,
 * item/z) plus `lvl` (quantum level) and `st` (decay or fusion step).
 */
import { useMemo } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { PHASE_DATA, type Substance } from '../phases/phase';
import { barrierTransmission } from '@/core/physics/quantum';
import { formatSig } from '@/core/units/units';
import {
  PP_PIECES, chainMoves, chainSpec, coexistenceSpec, countNodes, nuclideColumns, particleColumns, ppSpec, quantumStatesSpec,
  scaleNest, tally, tunnelPoint, tunnelSurface, type ChainStep, type NucIn, type ParticleIn, type RungIn, type S9Spec,
} from './s9model';
import { S9Panel } from './S9Panel';

export const clampInt = (v: string | null, d: number, a: number, b: number) => { const n = Number(v); return v !== null && Number.isFinite(n) ? Math.min(b, Math.max(a, Math.round(n))) : d; };

/* ---------- #/atomic/particles?do=3d : mass columns ---------- */
export function ParticlesS9({ particles, colourOf, sel, massLabel }: { particles: ParticleIn[]; colourOf: (g: ParticleIn['group']) => string; sel: string; massLabel: string }) {
  const spec: S9Spec = useMemo(() => ({ columns: particleColumns(particles, colourOf), selected: sel, extent: 3.2 }), [particles, colourOf, sel]);
  const p = particles.find((x) => x.id === sel) ?? particles[0];
  return (
    <S9Panel route="particles" title="Masses as columns" view="top" spec={spec} onPick={(k) => setQuery({ sel: k })}
      note="Rows: quarks, leptons, gauge bosons, scalar boson (as PDG groups them). Height: log₁₀ of the PDG mass in MeV (one unit of height per factor of 100). Flat tiles: no single mass listed (photon, gluon, neutrinos). A data view; columns are not particle sizes."
      description={`Standard Model particles as columns of log mass. Selected: ${p.symbol}, mass ${massLabel}.`}
      controls={<label>Particle <select value={p.id} onChange={(ev) => setQuery({ sel: ev.target.value })} data-testid="atomic-s9-particles-pick" aria-label="Particle">{particles.map((x) => <option key={x.id} value={x.id}>{x.symbol}</option>)}</select></label>}
      readout={<><strong>{p.symbol}</strong>: mass {massLabel}{p.massMeV ? <> · log₁₀(m / MeV) = {Math.log10(p.massMeV).toFixed(2)}</> : ' · drawn flat'}</>}
    />
  );
}

/* ---------- #/atomic/quantum?do=3d : levels in depth ---------- */
export function QuantumStatesS9({ x, V, E, psi }: { x: number[]; V: number[]; E: number[]; psi: number[][] }) {
  const { query } = useRoute();
  const lvl = clampInt(query.get('lvl'), 1, 1, E.length);
  const spec = useMemo(() => quantumStatesSpec(x, V, E, psi, lvl - 1), [x, V, E, psi, lvl]);
  const nodes = countNodes(psi[lvl - 1]);
  return (
    <S9Panel route="quantum-states" title="Levels in depth" view="front" spec={spec}
      note="The same numerical solution as the plot: position across, energy up, one slice per level (ground state in front), the potential on the back slice. Each ψ is drawn on its energy line; its height is not to scale."
      description={`Wavefunctions of the four lowest levels in depth. Level ${lvl}: E = ${formatSig(E[lvl - 1], 4)} eV, ${nodes} nodes.`}
      controls={<div role="group" aria-label="Level" style={{ display: 'flex', gap: 6 }}>{E.map((_, n) => <button key={n} className={`chip ${n + 1 === lvl ? 'active' : ''}`} aria-pressed={n + 1 === lvl} onClick={() => setQuery({ lvl: n + 1 === 1 ? null : n + 1 })} data-testid={`atomic-s9-quantum-states-lvl-${n + 1}`}>n = {n + 1}</button>)}</div>}
      readout={<>Level n = {lvl}: E = <span className="mono">{formatSig(E[lvl - 1], 5)} eV</span> · nodes (sign changes of ψ) = <span className="mono" data-testid="atomic-s9-quantum-states-nodes">{nodes}</span> (n − 1 = {lvl - 1}){lvl > 1 ? <> · gap to the level below {formatSig(E[lvl - 1] - E[lvl - 2], 4)} eV</> : null}</>}
    />
  );
}

/* ---------- #/atomic/quantum?tab=tunnel&do=3d : T over energy and width ---------- */
export function TunnelS9({ V0, a, E }: { V0: number; a: number; E: number }) {
  const surf = useMemo(() => tunnelSurface(V0), [V0]);
  const P = tunnelPoint(V0, a, E);
  const spec: S9Spec = { surface: surf, balls: [{ p: P, r: 0.1, color: '#f5c76b' }], lines: [{ pts: Array.from({ length: 48 }, (_, i) => tunnelPoint(V0, a, ((i + 1) * 3 * V0) / 48)), color: '#f5c76b', width: 2.5 }], extent: 3.4 };
  const T = barrierTransmission(E, V0, a), T2 = barrierTransmission(E, V0, Math.min(3, 2 * a));
  return (
    <S9Panel route="quantum-tunnel" title="Transmission surface" view="front" spec={spec}
      note={<>Height = 2 × T from the same exact rectangular-barrier formula as the plot. Across: electron energy E (up to 3V₀); depth: barrier width a from 0.05 to 3 nm. The amber line is the plot’s curve at the current width; the dot is the current energy.</>}
      description={`Transmission surface for V0 = ${V0} eV. At E = ${E} eV and a = ${a} nm, T = ${formatSig(T, 3)}.`}
      controls={<label>width a <input type="range" min={0.05} max={3} step={0.05} value={a} onChange={(ev) => setQuery({ a: ev.target.value })} aria-label="Barrier width (3D view)" data-testid="atomic-s9-quantum-tunnel-width" /> <span className="mono">{a} nm</span></label>}
      readout={<>T(E = {E} eV, a = {a} nm) = <span className="mono">{formatSig(T, 4)}</span>{a < 3 ? <> · with the barrier twice as wide: <span className="mono">{formatSig(T2, 4)}</span></> : null}{E < V0 ? ' · below the top, T falls as the barrier widens' : ' · above the top, T oscillates with width'}</>}
    />
  );
}

/* ---------- #/atomic/nuclei?do=3d (binding) and ?tab=chart&do=3d ---------- */
const PRESET_NUCS: [number, number][] = [[1, 2], [2, 4], [6, 12], [26, 56], [28, 62], [82, 208], [92, 235], [92, 238]];
export function NuclideS9({ nucs, metric, Z, A, label }: { nucs: NucIn[]; metric: 'perA' | 'halflife'; Z: number; A: number; label: (n: { Z: number; A: number }) => string }) {
  const cols = useMemo(() => nuclideColumns(nucs, metric), [nucs, metric]);
  const key = `${Z}-${A}`;
  // seen from well above, so the chart's top surface (not its front row) fills a phone screen
  const spec: S9Spec = { columns: cols, selected: key, extent: 5, camera: [1.6, 9.5, 6.4] };
  const n = nucs.find((x) => x.Z === Z && x.A === A);
  const route = metric === 'perA' ? 'nuclei-binding' : 'nuclei-chart';
  return (
    <S9Panel route={route} title={metric === 'perA' ? 'Binding landscape' : 'Chart of nuclides in 3D'} view="top" spec={spec} onPick={(k) => { const [z, a] = k.split('-'); setQuery({ z, a }); }}
      note={metric === 'perA'
        ? 'Every ground state with a NUBASE2020 mass, at its place on the chart (neutrons across, protons into the view); height = binding energy per nucleon B/A (0.3 units per MeV); colour runs from dark blue (7 MeV or less) to green (8.8 MeV). White: stable. A view of the page’s own numbers.'
        : 'Every ground state at its place on the chart (neutrons across, protons into the view); height = log of the NUBASE2020 half-life, from 10⁻⁹ s (low) to 10²⁰ s, stable nuclides tallest; colours as in the legend. A view of the data.'}
      description={`${nucs.length} nuclides as columns. Selected ${n ? label(n) : key}.`}
      controls={<label>Nuclide <select value={PRESET_NUCS.some(([z, a]) => z === Z && a === A) ? key : ''} onChange={(ev) => { const [z, a] = ev.target.value.split('-'); if (z) setQuery({ z, a }); }} data-testid={`atomic-s9-${route}-pick`} aria-label="Nuclide">
        <option value="">(picked on the chart)</option>
        {PRESET_NUCS.map(([z, a]) => <option key={`${z}-${a}`} value={`${z}-${a}`}>{label({ Z: z, A: a })}</option>)}
      </select></label>}
      readout={n ? <><strong>{label(n)}</strong>: Z = {n.Z}, N = {n.N} · {metric === 'perA' ? <>B/A = <span className="mono">{n.perA.toFixed(4)} MeV</span></> : <>{n.stable ? 'stable' : n.halfLifeS !== null ? <>half-life <span className="mono">{formatSig(n.halfLifeS, 3)} s</span></> : 'half-life not specified'}</>}</> : 'Pick a column.'}
    />
  );
}

/* ---------- #/atomic/nuclei?tab=decay&do=3d : the series as a path ---------- */
export function DecayS9({ steps, label }: { steps: (ChainStep & { stable: boolean; halfLifeS: number | null; halfLife: string })[]; label: (n: { Z: number; A: number }) => string }) {
  const { query } = useRoute();
  const st = clampInt(query.get('st'), 0, 0, steps.length - 1);
  const spec = useMemo(() => chainSpec(steps, st), [steps, st]);
  const moves = useMemo(() => chainMoves(steps), [steps]);
  const s = steps[st], mv = moves[st];
  return (
    <S9Panel route="nuclei-decay" title="The series on the chart" view="top" spec={spec} onPick={(k) => setQuery({ st: k })}
      note="Each step stands at its place on the chart (neutrons across, protons into the view); the height of each ball is the log of its NUBASE2020 half-life (stable = tallest). Each move is checked against its mode: α takes 2 protons and 2 neutrons, β⁻ turns a neutron into a proton."
      description={`Decay series path, ${steps.length} steps. Step ${st + 1}: ${label(s)}.`}
      controls={<label>step <input type="range" min={0} max={steps.length - 1} step={1} value={st} onChange={(ev) => setQuery({ st: ev.target.value })} aria-label="Decay step" data-testid="atomic-s9-nuclei-decay-step" /> <span className="mono">{st + 1} / {steps.length}</span></label>}
      readout={<>Step {st + 1}: <strong>{label(s)}</strong> ({s.stable ? 'stable, end of the series' : s.halfLife}){mv ? <> → {s.mode} → {label(mv.to)}: ΔZ = {mv.dZ}, ΔN = {mv.dN}, ΔA = {mv.dA} {mv.consistent ? '(matches the mode)' : '(does not match the listed mode)'}</> : null}</>}
    />
  );
}

/* ---------- #/atomic/nuclei?tab=stars&do=3d : nucleons in and out ---------- */
export function StarsS9({ steps }: { steps: { label: string; q: number }[] }) {
  const { query } = useRoute();
  const st = clampInt(query.get('st'), 0, 0, PP_PIECES.length - 1);
  const spec = useMemo(() => ppSpec(st), [st]);
  const i = tally(PP_PIECES[st].inp), o = tally(PP_PIECES[st].out);
  return (
    <S9Panel route="nuclei-stars" title="One step of the pp chain" view="top" spec={spec}
      note="Schematic clusters: protons red, neutrons grey, positrons, neutrinos and photons as small amber dots. Positions are not geometry. The energy release is the page’s own value from the NUBASE2020 masses."
      description={`pp chain step ${st + 1}: ${steps[st].label}. ${i.nucleons} nucleons in, ${o.nucleons} out.`}
      controls={<div role="group" aria-label="Step" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{steps.map((p, k) => <button key={p.label} className={`chip ${k === st ? 'active' : ''}`} aria-pressed={k === st} onClick={() => setQuery({ st: k === 0 ? null : k })} data-testid={`atomic-s9-nuclei-stars-step-${k + 1}`}>{p.label}</button>)}</div>}
      readout={<>{steps[st].label}: Q = <span className="mono">{steps[st].q.toFixed(3)} MeV</span> · nucleons in {i.nucleons}, out {o.nucleons} · charge in {i.charge}, out {o.charge} (e)</>}
    />
  );
}

/* ---------- #/atomic/phases?do=3d : coexistence with density ---------- */
export function PhasesS9({ s, T }: { s: Substance; T: number | null }) {
  const rows = useMemo(() => PHASE_DATA[s].saturationTable.rows.map((r) => ({ T: r.T, p: r.pMPa * 1e6, rhoL: r.rhoL, rhoV: r.rhoV })), [s]);
  const T0 = rows[0].T, T1 = rows[rows.length - 1].T;
  const Tsel = T !== null && T >= T0 && T <= T1 ? T : Math.round((T0 + T1) / 2);
  const spec = useMemo(() => coexistenceSpec(rows, Tsel), [rows, Tsel]);
  const at = spec.at!;
  return (
    <S9Panel route="phases" title="Liquid and vapour apart" view="front" spec={spec}
      note={<>The liquid–vapour coexistence curve from the page’s reference-equation-of-state table: temperature across, log pressure into the view, log density up. The liquid (cyan) and vapour (orange) branches start far apart and close in towards the critical point; the table stops just below it. Table values, interpolated between rows.</>}
      description={`${PHASE_DATA[s].name} coexistence: at ${Tsel} K, liquid ${formatSig(at.rhoL, 4)} and vapour ${formatSig(at.rhoV, 4)} kg per cubic metre.`}
      controls={<label>T on the curve <input type="range" min={Math.ceil(T0)} max={Math.floor(T1)} step={1} value={Math.round(Tsel)} onChange={(ev) => { const t = Number(ev.target.value); const a = coexistenceSpec(rows, t).at; setQuery({ T: t, p: a ? Number(a.p.toPrecision(6)) : null }); }} aria-label="Temperature on the coexistence curve" data-testid="atomic-s9-phases-T" /> <span className="mono">{Math.round(Tsel)} K</span></label>}
      readout={<>At {Tsel} K: saturation pressure <span className="mono">{formatSig(at.p, 5)} Pa</span> · liquid <span className="mono">{formatSig(at.rhoL, 5)}</span> vs vapour <span className="mono">{formatSig(at.rhoV, 4)}</span> kg/m³ · the liquid is {formatSig(at.rhoL / at.rhoV, 3)}× denser. The probe on the right follows this temperature.</>}
    />
  );
}

/* ---------- #/atomic/scale?do=3d : nested sizes at one zoom ---------- */
export function ScaleS9({ name, rungs, z, zMin, zMax, fmt }: { name: string; rungs: RungIn[]; z: number; zMin: number; zMax: number; fmt: (m: number) => string }) {
  const nest = useMemo(() => scaleNest(rungs, z), [rungs, z]);
  return (
    <S9Panel route="scale" title="Nested to scale" view="front" spec={nest.spec}
      note="The same rungs and zoom as the drawing above: each outer size is its sourced size against one view width (nucleus and atom as spheres of twice the radius, derived; the object as a box). Shapes are schematic; only the outer sizes are to scale."
      description={`${name}: view width ${fmt(10 ** z)}. Shown: ${nest.shown.join(', ') || 'none'}.`}
      controls={<label>view width <input type="range" min={zMin} max={zMax} step={0.01} value={z} onChange={(ev) => setQuery({ z: ev.target.value })} aria-label="Zoom (3D view)" data-testid="atomic-s9-scale-zoom" /> <span className="mono">{fmt(10 ** z)}</span></label>}
      readout={<>View width {fmt(10 ** z)} · shown: {nest.shown.join(', ') || 'nothing'}{nest.tooSmall.length ? ` · too small to see: ${nest.tooSmall.join(', ')}` : ''}{nest.tooLarge.length ? ` · larger than the view: ${nest.tooLarge.join(', ')}` : ''}</>}
    />
  );
}
