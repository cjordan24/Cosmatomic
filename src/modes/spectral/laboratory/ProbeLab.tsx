/**
 * Probe experiment (Phase 32, Stage 8, spectral) — #/spectral/lab?do=probe
 *
 * Place an emitter, an obstacle and a probe on a plane; change the source, the medium or the geometry; compare the
 * computed field (3D height/colour surface, or a flat map) with the probe's trace and its spectrum. The physics is in
 * probeModel.ts (the app's 2-D FDTD wave stencil). Each change re-runs the solver from rest to a settled state, so the
 * page opens paused on a working, deterministic state; Run continues the same solution in time.
 *
 * Address (shareable, nothing personal): see probeAddress.ts. Nothing is stored or sent.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { useRoute } from '@/shared/router';
import { KV, Panel, ProvenanceBadge } from '@/ui/components';
import { LinePlot } from '@/ui/plots';
import { SourceLinks } from '@/ui/SourcesView';
import { formatSig } from '@/core/units/units';
import {
  DEFAULTS, LIGHT_MEDIA, LIMITS, PLANE, SOUND_MEDIA, SOUND_T, advance, displayScale, downsample, freqRange, intensity, measuredWavelength,
  obstacleRects, physics, probeReadout, recentTrace, sanitize, settledSim, slitMaximaAngles,
  type Item, type ObstacleKind, type Preset, type ProbeConfig, type ProbeSim,
} from './probeModel';
import { decodeProbe, encodeProbe } from './probeAddress';
import { colourFor, cssColour, type Grid } from './probeColour';
import './probeLab.css';

const ProbeField3D = lazy(() => import('./ProbeField3D'));

const ITEMS: [Item, string][] = [['emitter', 'Emitter'], ['obstacle', 'Obstacle'], ['probe', 'Probe']];
const OBSTACLES: [ObstacleKind, string][] = [['none', 'None'], ['slit1', 'One slit'], ['slit2', 'Two slits'], ['block', 'Block']];
const SPEEDS = [1, 3, 8];
const r3 = (v: number) => Math.round(v * 1000) / 1000;

function itemPos(c: ProbeConfig, item: Item): [number, number] {
  return item === 'emitter' ? [c.ex, c.ey] : item === 'obstacle' ? [c.ox, c.oy] : [c.qx, c.qy];
}
function withPos(c: ProbeConfig, item: Item, fx: number, fy: number): ProbeConfig {
  const x = r3(fx), y = r3(fy);
  return sanitize(item === 'emitter' ? { ...c, ex: x, ey: y } : item === 'obstacle' ? { ...c, ox: x, oy: y } : { ...c, qx: x, qy: y });
}

/** units for display: sound in ms / Hz / m, light in fs / THz / nm */
function units(p: Preset) {
  return p === 'sound'
    ? { t: 1e3, tU: 'ms', f: 1, fU: 'Hz', len: 1, lenU: 'm', geoU: 'cm' }
    : { t: 1e15, tU: 'fs', f: 1e-12, fU: 'THz', len: 1e9, lenU: 'nm', geoU: 'nm' };
}

function FlatField({ grid, rects, c, selected, label, onPlace }: { grid: Grid; rects: [number, number, number, number][]; c: ProbeConfig; selected: Item; label: string; onPlace: (fx: number, fy: number) => void }) {
  const W = 640, H = 400;
  const cw = W / grid.w, ch = H / grid.h;
  const drag = useRef(false);
  const at = (e: ReactPointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); onPlace((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); };
  return (
    <svg className="plab-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); at(e); }}
      onPointerMove={(e) => { if (drag.current) at(e); }} onPointerUp={() => { drag.current = false; }}>
      {Array.from({ length: grid.w * grid.h }, (_, k) => {
        const a = k % grid.w, b = Math.floor(k / grid.w);
        const fill = cssColour(colourFor(Math.max(-1.6, Math.min(1.6, grid.v[k] / grid.scale)), grid.signed));
        return <rect key={k} x={a * cw} y={H - (b + 1) * ch} width={cw + 0.5} height={ch + 0.5} fill={fill} />;
      })}
      {rects.map(([x0, y0, x1, y1], i) => <rect key={`o${i}`} x={x0 * W} y={H - y1 * H} width={Math.max(2, (x1 - x0) * W)} height={(y1 - y0) * H} fill={selected === 'obstacle' ? '#c9d3f5' : '#7c86a8'} />)}
      <circle cx={c.ex * W} cy={H - c.ey * H} r={8} fill="#ff7a90" stroke={selected === 'emitter' ? '#fff' : 'none'} strokeWidth={3} />
      <path d={`M ${c.qx * W - 8} ${H - c.qy * H - 8} L ${c.qx * W + 8} ${H - c.qy * H - 8} L ${c.qx * W} ${H - c.qy * H + 6} Z`} fill="#7df9ff" stroke={selected === 'probe' ? '#fff' : 'none'} strokeWidth={3} />
    </svg>
  );
}

export default function ProbeLab() {
  const q = useSimQuery();
  const { query } = useRoute();
  const has3D = use3DAvailable();
  const [cfg, setCfg] = useState<ProbeConfig>(() => decodeProbe(query));
  const [selected, setSelected] = useState<Item>('probe');
  const [dragMode, setDragMode] = useState(true);
  const [flat, setFlat] = useState(false);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [step, setStep] = useState(0);
  const [, setTick] = useState(0);

  useEffect(() => { q.write({ do: 'probe', ...encodeProbe(cfg) }); }, [cfg]); // eslint-disable-line react-hooks/exhaustive-deps

  const cfgKey = JSON.stringify(cfg);
  const sim = useMemo<ProbeSim | null>(() => settledSim(cfg), [cfgKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const phys = useMemo(() => physics(cfg), [cfgKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Run: continue the same solution; refresh the readouts ~8 times a second
  useEffect(() => {
    if (!running || !sim) return;
    let raf = 0, last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      advance(sim, SPEEDS[speed]);
      if (now - last > 120) { last = now; setTick((k) => k + 1); }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, sim, speed]);

  const u = units(cfg.preset);
  const set = (patch: Partial<ProbeConfig>) => setCfg((c) => sanitize({ ...c, ...patch }));
  const setPreset = (p: Preset) => { setCfg({ ...DEFAULTS[p], view: cfg.view }); };
  const reset = () => { setRunning(false); setCfg({ ...DEFAULTS[cfg.preset] }); setSelected('probe'); setStep(0); };
  const stepOnce = () => { if (sim) { advance(sim, Math.max(1, Math.round(1 / (8 * sim.phys.f * sim.s.dt)))); setTick((k) => k + 1); } };
  const place = (item: Item, fx: number, fy: number) => setCfg((c) => withPos(c, item, fx, fy));
  const nudge = (dx: number, dy: number) => { const [x, y] = itemPos(cfg, selected); place(selected, x + dx, y + dy); };

  // derived views of the current state
  const readout = sim ? probeReadout(sim) : null;
  const lamField = sim ? measuredWavelength(sim) : null;
  const field = sim ? (cfg.view === 'intensity' ? intensity(sim) : sim.s.p) : null;
  const ds = sim && field ? downsample(sim, field, 110, 69) : null;
  const grid: Grid | null = ds && sim ? { w: ds.w, h: ds.h, v: ds.v, scale: displayScale(field!), signed: cfg.view === 'field' } : null;
  const rects = sim ? obstacleRects(sim) : [];
  const trace = sim ? recentTrace(sim, 8) : [];
  const t0 = sim ? sim.s.t - trace.length * sim.s.dt : 0;
  const tracePts = sim ? trace.map((v, i) => [(t0 + (i + 1) * sim.s.dt) * u.t, v] as [number, number]) : [];
  const specPts = readout ? readout.spectrum.freqs.map((f, i) => [f * u.f, readout.spectrum.mags[i]] as [number, number]) : [];
  const maxima = sim && cfg.obstacle === 'slit2' && phys.lambda ? slitMaximaAngles(cfg.sd * PLANE[cfg.preset].toM, phys.lambda) : [];
  const fr = freqRange(cfg);
  const P = PLANE[cfg.preset];
  const geo = (v: number) => `${formatSig(v, 3)} ${u.geoU}`;
  const posText = (fx: number, fy: number) => `(${formatSig(fx * P.Lx * P.show, 3)}, ${formatSig(fy * P.Ly * P.show, 3)}) ${P.label}`;
  const obstacleText = cfg.obstacle === 'none' ? 'no obstacle' : cfg.obstacle === 'block' ? `a block ${geo(cfg.bh)} tall` : cfg.obstacle === 'slit1' ? `a wall with one slit ${geo(cfg.sw)} wide` : `a wall with two slits ${geo(cfg.sw)} wide, ${geo(cfg.sd)} apart`;
  const description = !sim ? 'No wave: this medium carries no sound.'
    : `${cfg.view === 'field' ? 'Instantaneous field' : 'Time-averaged intensity'} on a ${formatSig(P.Lx * P.show, 2)} × ${formatSig(P.Ly * P.show, 3)} ${P.label} plane, ${cfg.preset === 'sound' ? `${cfg.f} Hz sound` : `${cfg.wl} nm light`} in ${(cfg.preset === 'sound' ? SOUND_MEDIA : LIGHT_MEDIA).find((m) => m.id === cfg.medium)?.name}. Emitter at ${posText(cfg.ex, cfg.ey)}, ${obstacleText} at x = ${formatSig(cfg.ox * P.Lx * P.show, 3)} ${P.label}, probe at ${posText(cfg.qx, cfg.qy)}. Probe amplitude ${formatSig(readout!.amplitude, 3)} (arbitrary units), dominant frequency ${formatSig(readout!.dominant * u.f, 4)} ${u.fU}.`;

  const pathText = readout?.pathDiffLambda != null
    ? (() => { const frac = readout.pathDiffLambda - Math.round(readout.pathDiffLambda); return Math.abs(frac) < 0.2 ? `close to a whole number (${Math.round(readout.pathDiffLambda)}): expect a bright place` : Math.abs(Math.abs(frac) - 0.5) < 0.2 ? 'close to a half number: expect a dark place' : 'between bright and dark'; })()
    : null;

  const STEPS: { text: string; act?: () => void; act_label?: string }[] = [
    { text: 'Look at the baseline: a sound emitter (pink) on the left, a wall with two slits, and a probe (blue) on the right. The surface is the computed pressure field.' },
    { text: 'Move the probe across the bright and dark bands (Probe, then the y slider or ↑ ↓). The trace grows and shrinks; the path difference readout says why.', act: () => { setSelected('probe'); set({ qy: 0.62 }); }, act_label: 'Move probe to y = 0.62' },
    { text: 'Change the frequency. The bands move; the probe\'s dominant frequency follows the source.', act: () => set({ f: 1000 }), act_label: 'Set 1000 Hz' },
    { text: 'Change the medium. The speed changes, so λ = v/f changes in the field, but the frequency at the probe stays the same.', act: () => set({ medium: 'helium' }), act_label: 'Use helium' },
    { text: 'Swap the obstacle for a block and look for the shadow (switch the view to time-averaged intensity).', act: () => set({ obstacle: 'block', view: 'intensity' }), act_label: 'Block + intensity' },
    { text: 'Switch to light: the same model at nanometre scale and hundreds of terahertz.', act: () => setPreset('light'), act_label: 'Light preset' },
  ];

  const toolbar = (
    <>
      <button className={`chip ${dragMode ? 'active' : ''}`} aria-pressed={dragMode} onClick={() => setDragMode((d) => !d)} data-testid="spectral-p32-dragmode">Drag to place: {dragMode ? 'on' : 'off'}</button>
      <button className="chip" aria-pressed={flat} onClick={() => setFlat((f) => !f)} data-testid="spectral-p32-flat">{flat ? '3D view' : 'Flat view'}</button>
    </>
  );
  const flatView = grid ? <FlatField grid={grid} rects={rects} c={cfg} selected={selected} label={description} onPlace={(fx, fy) => place(selected, fx, fy)} /> : null;
  const three = has3D && !flat;
  const [sx, sy] = itemPos(cfg, selected);

  return (
    <>
      <Panel id="probe-setup" className="left-panel" title="Probe experiment">
        <p className="note"><a href="#/spectral/lab">← Wave laboratory demonstrations</a></p>
        <div className="section-title">Source</div>
        <div className="chip-row" role="group" aria-label="Source preset" data-testid="spectral-p32-preset">
          {(['sound', 'light'] as const).map((p) => <button key={p} className={`chip ${cfg.preset === p ? 'active' : ''}`} aria-pressed={cfg.preset === p} onClick={() => setPreset(p)}>{p === 'sound' ? 'Sound' : 'Light'}</button>)}
        </div>
        {cfg.preset === 'sound' ? (
          <label className="slider-row"><span>frequency</span>
            <input type="range" min={fr[0]} max={fr[1]} step={10} value={cfg.f} onChange={(e) => set({ f: Number(e.target.value) })} aria-label="Source frequency in hertz" data-testid="spectral-p32-freq" />
            <span className="plab-val">{cfg.f} Hz</span></label>
        ) : (
          <label className="slider-row"><span>wavelength (vacuum)</span>
            <input type="range" min={LIMITS.wl[0]} max={LIMITS.wl[1]} step={5} value={cfg.wl} onChange={(e) => set({ wl: Number(e.target.value) })} aria-label="Vacuum wavelength in nanometres" data-testid="spectral-p32-wl" />
            <span className="plab-val">{cfg.wl} nm</span></label>
        )}
        <label className="plab-field"><span>Medium</span>
          <select className="text-input" value={cfg.medium} onChange={(e) => set({ medium: e.target.value })} aria-label="Medium" data-testid="spectral-p32-medium">
            {(cfg.preset === 'sound' ? SOUND_MEDIA : LIGHT_MEDIA).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select></label>
        <p className="note plab-small">{phys.model}{cfg.preset === 'sound' ? `, at ${SOUND_T} K` : ''}. <SourceLinks ids={phys.sources} /></p>

        <div className="section-title">Obstacle</div>
        <div className="chip-row" role="group" aria-label="Obstacle" data-testid="spectral-p32-obstacle">
          {OBSTACLES.map(([k, l]) => <button key={k} className={`chip ${cfg.obstacle === k ? 'active' : ''}`} aria-pressed={cfg.obstacle === k} onClick={() => set({ obstacle: k })}>{l}</button>)}
        </div>
        {(cfg.obstacle === 'slit1' || cfg.obstacle === 'slit2') && (
          <label className="slider-row"><span>slit width</span>
            <input type="range" min={LIMITS.sw[cfg.preset][0]} max={LIMITS.sw[cfg.preset][1]} step={cfg.preset === 'sound' ? 1 : 10} value={cfg.sw} onChange={(e) => set({ sw: Number(e.target.value) })} aria-label={`Slit width in ${u.geoU}`} data-testid="spectral-p32-sw" />
            <span className="plab-val">{geo(cfg.sw)}</span></label>
        )}
        {cfg.obstacle === 'slit2' && (
          <label className="slider-row"><span>slit separation</span>
            <input type="range" min={LIMITS.sd[cfg.preset][0]} max={LIMITS.sd[cfg.preset][1]} step={cfg.preset === 'sound' ? 1 : 10} value={cfg.sd} onChange={(e) => set({ sd: Number(e.target.value) })} aria-label={`Slit separation in ${u.geoU}`} data-testid="spectral-p32-sd" />
            <span className="plab-val">{geo(cfg.sd)}</span></label>
        )}
        {cfg.obstacle === 'block' && (
          <label className="slider-row"><span>block height</span>
            <input type="range" min={LIMITS.bh[cfg.preset][0]} max={LIMITS.bh[cfg.preset][1]} step={cfg.preset === 'sound' ? 1 : 10} value={cfg.bh} onChange={(e) => set({ bh: Number(e.target.value) })} aria-label={`Block height in ${u.geoU}`} data-testid="spectral-p32-bh" />
            <span className="plab-val">{geo(cfg.bh)}</span></label>
        )}

        <div className="section-title">Place</div>
        <div className="chip-row" role="radiogroup" aria-label="Item to place" data-testid="spectral-p32-item-picker">
          {ITEMS.map(([k, l]) => <button key={k} role="radio" aria-checked={selected === k} className={`chip ${selected === k ? 'active' : ''}`} onClick={() => setSelected(k)}>{l}</button>)}
        </div>
        <label className="slider-row"><span>x</span>
          <input type="range" min={0} max={1} step={0.01} value={sx} onChange={(e) => place(selected, Number(e.target.value), sy)} aria-label={`${selected} x position (fraction of the plane)`} data-testid="spectral-p32-x" />
          <span className="plab-val">{formatSig(sx * P.Lx * P.show, 3)} {P.label}</span></label>
        <label className="slider-row"><span>y</span>
          <input type="range" min={0} max={1} step={0.01} value={sy} onChange={(e) => place(selected, sx, Number(e.target.value))} aria-label={`${selected} y position (fraction of the plane)`} data-testid="spectral-p32-y" />
          <span className="plab-val">{formatSig(sy * P.Ly * P.show, 3)} {P.label}</span></label>
        <div className="chip-row" role="group" aria-label={`Nudge the ${selected}`}>
          <button className="chip" onClick={() => nudge(-0.02, 0)} aria-label={`Move ${selected} left`}>←</button>
          <button className="chip" onClick={() => nudge(0.02, 0)} aria-label={`Move ${selected} right`}>→</button>
          <button className="chip" onClick={() => nudge(0, 0.02)} aria-label={`Move ${selected} up`}>↑</button>
          <button className="chip" onClick={() => nudge(0, -0.02)} aria-label={`Move ${selected} down`}>↓</button>
        </div>
        <p className="note plab-small">Or drag on the field with “Drag to place” on (the camera then turns with the buttons under the scene).</p>
      </Panel>

      <div className="center-stage">
        <div className="stage-head"><h1>Emitter, obstacle and probe</h1>
          <p className="note">Computed 2-D wave field (finite differences) with a linked probe trace and spectrum. <strong>Idealised model</strong>: see the assumptions.</p></div>
        <div className="chip-row" role="group" aria-label="Field view" data-testid="spectral-p32-view">
          <button className={`chip ${cfg.view === 'field' ? 'active' : ''}`} aria-pressed={cfg.view === 'field'} onClick={() => set({ view: 'field' })}>instantaneous field</button>
          <button className={`chip ${cfg.view === 'intensity' ? 'active' : ''}`} aria-pressed={cfg.view === 'intensity'} onClick={() => set({ view: 'intensity' })}>time-averaged intensity</button>
        </div>
        <div className="plab-scene" data-testid="spectral-p32-scene" data-renderer={three && sim ? '3d' : '2d'}>
          {!sim ? (
            <div className="no-propagation" role="status"><strong>No propagation.</strong> {phys.n === null && cfg.preset === 'light' ? 'No refractive index for this medium at this wavelength.' : 'A vacuum has no particles to compress, so sound cannot travel. Light can: choose the Light preset.'}</div>
          ) : three ? (
            <Suspense fallback={flatView}>
              <ProbeField3D description={description} fallback={flatView} grid={grid!} rects={rects} emitter={[cfg.ex, cfg.ey]} probe={[cfg.qx, cfg.qy]} selected={selected} dragMode={dragMode} toolbar={toolbar} onPlace={place} onSelect={setSelected} />
            </Suspense>
          ) : <>{flatView}<div className="scene3d-bar">{has3D && toolbar}</div></>}
        </div>
        <p className="note plab-small" data-testid="spectral-p32-description">{description}</p>
        <p className="note plab-small">{cfg.view === 'field' ? 'Colour and height = instantaneous field: gold positive, blue negative (scaled to the 98th percentile; the source cell is clipped).' : 'Colour and height = time-averaged square of the field over the last two periods (arbitrary units).'} Pink: emitter. Blue cone: probe. Grey: obstacle.</p>

        {sim && readout && (
          <div className="stage-grid">
            <div data-testid="spectral-p32-trace">
              <div className="section-title">Probe trace (last 8 periods)</div>
              <LinePlot ariaLabel="Probe amplitude versus time" series={[{ points: tracePts, color: '#7df9ff' }]} xLabel={`simulated time (${u.tU})`} yLabel="field at probe (arb.)" />
            </div>
            <div data-testid="spectral-p32-spectrum">
              <div className="section-title">Spectrum of that trace (DFT, Hann window)</div>
              <LinePlot ariaLabel="Probe spectrum" series={[{ points: specPts, color: '#f5c76b' }]} xLabel={`frequency (${u.fU})`} yLabel="amplitude (arb.)" vLines={[{ x: phys.f * u.f, label: 'source' }]} />
            </div>
          </div>
        )}
      </div>

      <Panel id="probe-readouts" className="right-panel" title="Run, readouts and guide">
        <div className="chip-row">
          <button className="icon-btn" onClick={() => setRunning((r) => !r)} disabled={!sim} data-testid="spectral-p32-run" aria-label={running ? 'Pause probe experiment' : 'Run probe experiment'}>{running ? '❚❚ Pause' : '▶ Run'}</button>
          <button className="icon-btn" onClick={stepOnce} disabled={!sim} data-testid="spectral-p32-step" aria-label="Step one eighth of a period">Step</button>
          <button className="icon-btn" onClick={reset} data-testid="spectral-p32-reset" aria-label="Reset probe experiment">Reset</button>
        </div>
        <div className="chip-row" role="group" aria-label="Run speed">
          {SPEEDS.map((s, i) => <button key={s} className={`chip ${speed === i ? 'active' : ''}`} aria-pressed={speed === i} onClick={() => setSpeed(i)}>{s} step{s > 1 ? 's' : ''}/frame</button>)}
        </div>
        {sim && <p className="note plab-small">Simulated time {formatSig(sim.s.t * u.t, 4)} {u.tU}. Opens paused at a settled state (the wave has crossed the plane and 8 more periods).</p>}

        <div className="section-title">Probe <ProvenanceBadge cls="simulated" title="From the finite-difference solution" /></div>
        <dl className="kv" aria-label="Probe readout" data-testid="spectral-p32-probe-readout">
          <KV k="source frequency f" v={phys.f * u.f} unit={u.fU} sig={5} />
          <dt>dominant frequency at probe (DFT)</dt><dd data-testid="spectral-p32-dominant" data-value={readout?.dominant ?? ''}>{readout ? `${formatSig(readout.dominant * u.f, 4)} ${u.fU}` : 'unknown'}</dd>
          <dt>amplitude at probe (last 2 periods)</dt><dd data-testid="spectral-p32-amplitude" data-value={readout?.amplitude ?? ''}>{readout ? `${formatSig(readout.amplitude, 3)} arb.` : 'unknown'}</dd>
          {readout?.pathDiff != null && <><dt>path difference |r₁ − r₂| to the slits</dt><dd data-testid="spectral-p32-pathdiff" data-value={readout.pathDiffLambda!}>{formatSig(readout.pathDiff * u.len, 3)} {u.lenU} = {formatSig(readout.pathDiffLambda!, 3)} λ</dd></>}
        </dl>
        {sim && sim.src < 0 && <p className="note warn" role="status">The emitter is inside the obstacle, so nothing is radiated. Move it out.</p>}
        {readout?.blocked && <p className="note warn">The probe is inside the obstacle: it reads zero.</p>}
        {pathText && <p className="note plab-small" data-testid="spectral-p32-pathtext">Δr/λ is {pathText}. Two waves arrive in step where the path difference is a whole number of wavelengths, out of step at half numbers.</p>}

        <div className="section-title">Field <ProvenanceBadge cls="derived" title="From the medium model and the frequency" /></div>
        <dl className="kv" aria-label="Field quantities">
          <KV k="speed v" v={phys.v} unit="m/s" sig={5} title={phys.model} />
          {phys.n !== null && <KV k="refractive index n" v={phys.n} sig={5} />}
          <dt>wavelength λ = v/f</dt><dd data-testid="spectral-p32-lambda" data-value={phys.lambda ?? ''}>{phys.lambda ? `${formatSig(phys.lambda * u.len, 4)} ${u.lenU}` : 'unknown'}</dd>
          <dt>λ measured in the computed field</dt><dd data-testid="spectral-p32-lambda-measured" data-value={lamField ?? ''}>{lamField ? `${formatSig(lamField * u.len, 4)} ${u.lenU}` : 'not enough room'}</dd>
          {sim && <KV k="grid" v={`${sim.s.nx} × ${sim.s.ny}, ${formatSig(phys.lambda! / sim.s.dx, 3)} cells per λ`} />}
        </dl>
        {maxima.length > 0 && <p className="note plab-small" data-testid="spectral-p32-maxima">Two-slit maxima from d sin θ = mλ (far from the slits): {maxima.map((m) => `m = ${m.m}: ${formatSig((m.theta * 180) / Math.PI, 3)}°`).join(', ')}. Near the slits the bands follow |r₁ − r₂| = mλ instead.</p>}

        <div className="section-title">Guided path</div>
        <ol className="plab-steps" data-testid="spectral-p32-steps">
          {STEPS.map((s, i) => (
            <li key={i} className={i === step ? 'current' : ''} aria-current={i === step ? 'step' : undefined}>
              {s.text} {s.act && i === step && <button className="chip" onClick={s.act}>{s.act_label}</button>}
            </li>
          ))}
        </ol>
        <div className="chip-row">
          <button className="chip" onClick={() => setStep((k) => Math.max(0, k - 1))} disabled={step === 0}>Previous step</button>
          <button className="chip" onClick={() => setStep((k) => Math.min(STEPS.length - 1, k + 1))} disabled={step === STEPS.length - 1} data-testid="spectral-p32-next">Next step</button>
        </div>

        <div className="section-title">Baseline and assumptions</div>
        <ul className="plab-small plab-list">
          <li>Baseline: sound, dry air at {SOUND_T} K, 1500 Hz; a wall with two slits 10 cm wide, 50 cm apart; plane 4 m × 2.5 m. Light baseline: 500 nm in vacuum; slits 150 nm wide, 1000 nm apart; plane 6 µm × 3.75 µm.</li>
          <li>Two dimensions, one scalar field (light is treated as one scalar component, no polarisation), lossless medium, linear (small) waves.</li>
          <li>Obstacles reflect perfectly (zero normal gradient); the plane's edges are open (Mur's first-order absorbing edge, which still reflects a little at slant angles).</li>
          <li>Amplitudes are arbitrary units. The grid has 8–10 cells per wavelength, so speeds in the field are off by about a per cent.</li>
          <li>Method: the leapfrog stencil of the room-acoustics solver (#/spectral/roomacoustics), with a driven point source. Units: m, s, Hz.</li>
        </ul>

        <div className="section-title">Related labs</div>
        <ul className="plab-small plab-list">
          <li><a href="#/spectral/fields">Fields</a> · <a href="#/spectral/room">Room</a> · <a href="#/spectral/optics">Optics</a> · <a href="#/spectral/waveoptics?tab=two">Wave optics: two sources</a> · <a href="#/spectral/acoustics">Acoustics</a> · <a href="#/spectral/roomacoustics">Room acoustics</a></li>
          <li><a href="#/sim/game-of-life?p=spectral" data-testid="spectral-p32-life">Game of Life experiment</a>: colliding Life patterns do not pass through each other or add up. Here two waves overlap, add, and go on unchanged (the medium is linear). That is where the analogy fails.</li>
          <li><a href="#/sim/game-of-life?p=spectral-lab" data-testid="spectral-s9-lab-life">Game of Life experiment</a> (Stage 9): a glider and a spaceship cross one board; each keeps a speed and shape set by its own pattern under one rule, not by a medium as a wave's speed is here.</li>
        </ul>
      </Panel>
    </>
  );
}
