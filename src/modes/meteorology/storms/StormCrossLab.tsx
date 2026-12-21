/**
 * "From atmosphere to storm" (Phase 32, Stage 8 — Meteorology leading experience), mounted in the storm laboratory.
 *
 *   #/meteorology/storms?do=cross     the 3D thunderstorm cross-section (default when `do` is set)
 *   #/meteorology/storms?do=region    the illustrative region tile with the storm cell (overview)
 *
 * Address keys (all shareable; nothing personal): do, stage (0–2, fractional = scrub; shared with the existing
 * life-cycle chips), ct, ctd, cenv, cmalr, csh (conditions), flow (picked flow line), pz (parcel height, km), gs (guide).
 * Nothing is stored or sent. Four kinds of content are kept visibly apart: idealised motion (the parcel model and the
 * schematic flows), observations (only sourced records already in the app), official indices and definitions (NWS /
 * NSSL), and forecasts (the app holds none).
 */
import { lazy, Suspense } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { KV } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { formatSig } from '@/core/units/units';
import { use3DAvailable } from '@/rendering/Scene3D';
import {
  BASELINE, FLOW_IDS, MODEL_TOP_KM, TROPOPAUSE_KM, brnInSupercellRange, bulkRichardson, buoyancy, envTemp, flowLines, liftParcel,
  parcelSpeedAt, parcelTemp, stageGeometry, stageName, updraftDriftKm, type FlowId,
} from '@/core/meteorology/stormCross';
import StormCrossFlat, { FLOW_COLOUR } from './StormCrossFlat';
import storms from '@datasets/meteorology/storms.json';
import motion from '@datasets/meteorology/motion.json';
import atmosphere from '@datasets/meteorology/atmosphere.json';
import './stormCross.css';

/* eslint-disable @typescript-eslint/no-explicit-any */
const SD = storms as any, MD = motion as any, AD = atmosphere as any;
const TS = SD.storms.find((s: any) => s.id === 'thunderstorm');
const TOR = SD.storms.find((s: any) => s.id === 'tornado');
const GL = AD.glossary;
const StormCross3D = lazy(() => import('./StormCross3D'));

export type KindId = 'idealised' | 'observation' | 'official' | 'forecast';
export const KINDS: Record<KindId, { label: string; note: string }> = {
  idealised: { label: 'Idealised motion', note: 'the parcel model and schematic flows on this page' },
  observation: { label: 'Observation', note: 'sourced records already in the app' },
  official: { label: 'Official index', note: 'NWS / NSSL definitions, scales and criteria' },
  forecast: { label: 'Forecast', note: 'the app holds none' },
};
export const Kind = ({ k }: { k: KindId }) => <span className={`met-kind met-kind-${k}`} title={KINDS[k].note}>{KINDS[k].label}</span>;

const FLOW_NAME: Record<FlowId, string> = { inflow: 'Inflow', updraft: 'Updraft', anvil: 'Anvil outflow', downdraft: 'Downdraft and rain', outflow: 'Outflow / gust front' };
const STAB: Record<string, string> = { absUnstable: 'Absolutely unstable', absStable: 'Absolutely stable', condUnstable: 'Conditionally unstable', neutral: 'Neutral' };
const LAB_KEYS = ['stage', 'ct', 'ctd', 'cenv', 'cmalr', 'csh', 'flow', 'pz', 'gs'];

/** The guided path: each step sets part of the address. */
export const GUIDE: { title: string; patch: Record<string, string | null>; look: string }[] = [
  { title: 'Region', patch: { do: 'region' }, look: 'Where the cell sits on an illustrative tile, and how the wind changes with height.' },
  { title: 'Cumulus', patch: { do: 'cross', stage: '0', flow: 'updraft' }, look: 'Only an updraft: a growing cumulus tower, no anvil, no rain.' },
  { title: 'Mature', patch: { do: 'cross', stage: '1', flow: 'downdraft' }, look: 'The anvil spreads at the equilibrium level; rain and a downdraft appear beside the updraft.' },
  { title: 'More unstable air', patch: { do: 'cross', cenv: '8.5', flow: 'updraft', pz: '9' }, look: 'A steeper environment lapse rate: CAPE, the parcel speed and the anvil height rise.' },
  { title: 'More shear', patch: { do: 'cross', csh: '25', flow: 'anvil' }, look: 'The updraft leans downshear and the anvil stretches; the Bulk Richardson Number falls.' },
  { title: 'Dissipating', patch: { do: 'cross', stage: '2', flow: 'outflow' }, look: 'The gust front runs out under the inflow and cuts it off; the updraft fades.' },
];

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const num = (q: URLSearchParams, k: string, d: number, a: number, b: number) => { const v = Number(q.get(k)); return q.has(k) && q.get(k) !== '' && Number.isFinite(v) ? clamp(v, a, b) : d; };

function Slider({ k, label, v, min, max, step, unit, aria, testid }: { k: string; label: string; v: number; min: number; max: number; step: number; unit: string; aria: string; testid: string }) {
  return (
    <label className="slider-row"><span style={{ minWidth: 120 }}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={v} aria-label={aria} data-testid={testid} onChange={(e) => setQuery({ [k]: e.target.value, gs: null })} />
      <span>{v} {unit}</span></label>
  );
}

export default function StormCrossLab() {
  const { query } = useRoute();
  const three = use3DAvailable();
  const view: 'cross' | 'region' = query.get('do') === 'region' ? 'region' : 'cross';
  const stage = num(query, 'stage', 1, 0, 2);
  const tC = num(query, 'ct', BASELINE.tC, 0, 40);
  const tdC = Math.min(tC, num(query, 'ctd', BASELINE.tdC, -10, 40));
  const envLapse = num(query, 'cenv', BASELINE.envLapse, 3, 12);
  const moistLapse = num(query, 'cmalr', BASELINE.moistLapse, 3.6, 9.2);
  const shear = num(query, 'csh', BASELINE.shear, 0, 40);
  const flowQ = query.get('flow');
  const flow: FlowId = FLOW_IDS.includes(flowQ as FlowId) ? (flowQ as FlowId) : 'updraft';

  const p = liftParcel({ tC, tdC, envLapse, moistLapse, shear });
  const base = liftParcel(BASELINE);
  const g = stageGeometry(p, stage);
  const flows = flowLines(p, g);
  const pz = clamp(num(query, 'pz', Math.min(6, g.topKm), 0, MODEL_TOP_KM), 0, g.topKm);
  const parcelX = g.shallow ? 0 : updraftDriftKm(shear, p.wMax, g.topKm, pz);
  const brn = bulkRichardson(p.cape, shear);
  const picked = flows.find((f) => f.id === flow)!;
  const gs = query.has('gs') ? clamp(Math.round(Number(query.get('gs'))) || 0, 0, GUIDE.length - 1) : -1;

  const pick = (f: FlowId) => setQuery({ flow: f === 'updraft' ? null : f });
  const goStep = (k: number) => setQuery({ ...GUIDE[k].patch, gs: String(k) });
  const reset = () => setQuery({ ...Object.fromEntries(LAB_KEYS.map((k) => [k, null])), do: 'cross', storm: 'thunderstorm' });

  const stageWord = stageName(stage);
  const shortState = `${view === 'region' ? 'Region tile' : 'Cross-section'}, ${stageWord}; CAPE ${formatSig(p.cape, 3)} J/kg; picked ${FLOW_NAME[flow]}.`;
  const description = view === 'region'
    ? `Illustrative 200 km terrain tile seen at an angle, with a ${stageWord} storm cell at the centre, its cloud top at ${g.topKm.toFixed(1)} km. Arrows: low-level wind and the stronger upper wind (shear ${shear} m/s). A dashed line marks the cross-section.`
    : `Thunderstorm cross-section at the ${stageWord} stage. Cloud base ${g.baseKm.toFixed(1)} km, cloud top ${g.topKm.toFixed(1)} km, tropopause ${TROPOPAUSE_KM} km. ${g.shallow ? 'No free convection in this model column: a shallow cloud only.' : `The updraft leans ${g.tiltDeg.toFixed(0)} degrees downshear.`} ${g.anvil > 0 ? `Anvil ${g.anvilLengthKm.toFixed(0)} km long.` : 'No anvil yet.'} ${g.downdraft > 0 ? 'A rain shaft and downdraft lie downshear of the updraft.' : 'No rain yet.'} Picked: ${FLOW_NAME[flow]}.`;

  const drawProps = { view, profile: p, geom: g, flows, flow, parcelKm: pz, parcelX, onPick: pick };
  const flat = <StormCrossFlat {...drawProps} />;

  return (
    <section className="met-p32" aria-labelledby="met-p32-h" data-testid="met-p32-lab">
      <h2 id="met-p32-h" tabIndex={-1}>From atmosphere to storm: a thunderstorm in 3D</h2>
      <p className="note">An <b>idealised</b> single-parcel model drawn as a storm. The parcel arithmetic is the same straight-line teaching model as “Lift a parcel” (dry rate to cloud base, then a moist rate); the cloud shapes and life-cycle drawing rules are schematic. It is not a sounding and not a forecast.</p>

      <ul className="met-kinds" aria-label="Kinds of content" data-testid="met-p32-kinds">
        {(Object.keys(KINDS) as KindId[]).map((k) => <li key={k}><Kind k={k} /> <span className="note">{KINDS[k].note}</span></li>)}
      </ul>

      <div className="met-row" role="group" aria-label="View">
        <button className={`chip ${view === 'region' ? 'active' : ''}`} aria-pressed={view === 'region'} data-testid="met-p32-view-region" onClick={() => setQuery({ do: 'region', storm: 'thunderstorm' })}>1. Region (overview)</button>
        <button className={`chip ${view === 'cross' ? 'active' : ''}`} aria-pressed={view === 'cross'} data-testid="met-p32-view-cross" onClick={() => setQuery({ do: 'cross', storm: 'thunderstorm' })}>2. Storm cross-section</button>
        <a className="chip" href="#/sim/game-of-life?p=meteorology" data-testid="met-p32-life">Game of Life experiment</a>
      </div>

      <div className="met-scene" data-testid="meteorology-p32-scene" data-renderer={three ? '3d' : '2d'} data-view={view} data-stage={stageWord}>
        {three
          ? <Suspense fallback={flat}><StormCross3D {...drawProps} description={description} announce={shortState} fallback={flat} /></Suspense>
          : <div className="scene3d scene3d-fallback" data-renderer="2d">{flat}<p className="sr-only">{description}</p></div>}
      </div>

      <div className="met-grid">
        <div>
          <div className="section-title">Life cycle <Kind k="idealised" /></div>
          <label className="slider-row"><span style={{ minWidth: 120 }}>scrub</span>
            <input type="range" min={0} max={2} step={0.05} value={stage} aria-label="Life cycle position" aria-valuetext={`${stage.toFixed(2)}: ${stageWord}`} data-testid="met-p32-stage" onChange={(e) => setQuery({ stage: e.target.value, gs: null })} />
            <span data-testid="met-p32-stage-name">{stageWord}</span></label>
          <p className="note">0 cumulus → 1 mature → 2 dissipating. The scrub shares the life-cycle chips above; what the NWS says about each stage is quoted there. Growth, anvil length and gust-front spread per stage are drawing rules, not model output.</p>

          <div className="section-title">Conditions the model supports</div>
          <Slider k="ct" label="surface temperature" v={tC} min={0} max={40} step={0.5} unit="°C" aria="Cross-section surface temperature" testid="met-p32-t" />
          <Slider k="ctd" label="surface dew point (moisture)" v={tdC} min={-10} max={40} step={0.5} unit="°C" aria="Cross-section dew point" testid="met-p32-td" />
          <Slider k="cenv" label="environment lapse (instability)" v={envLapse} min={3} max={12} step={0.1} unit="°C/km" aria="Cross-section environment lapse rate" testid="met-p32-env" />
          <Slider k="cmalr" label="moist lapse" v={moistLapse} min={3.6} max={9.2} step={0.1} unit="°C/km" aria="Cross-section moist lapse rate" testid="met-p32-malr" />
          <Slider k="csh" label="wind shear" v={shear} min={0} max={40} step={1} unit="m/s" aria="Cross-section wind shear" testid="met-p32-shear" />
          <button className="chip" data-testid="met-p32-reset" onClick={reset}>Reset to baseline</button>
        </div>

        <div>
          <div className="section-title">Model readout <Kind k="idealised" /></div>
          <dl className="kv" aria-label="Storm model readout" data-testid="met-p32-model">
            <KV k="Cloud base (FAA rule)" v={p.lclKm} unit="km" sig={3} />
            <KV k="Level of free convection" v={p.lfcKm === null ? '— none below 20 km' : `${formatSig(p.lfcKm, 3)} km`} />
            <KV k="Equilibrium level (anvil)" v={p.elKm === null ? '—' : `${formatSig(p.elKm, 3)} km${p.elCapped ? ' (model top)' : ''}`} />
            <KV k="CAPE (model)" v={`${formatSig(p.cape, 3)} J/kg`} />
            <KV k="CIN (model)" v={p.cin === null ? '—' : `${formatSig(p.cin, 3)} J/kg`} />
            <KV k="Parcel-theory maximum w = √(2·CAPE)" v={`${formatSig(p.wMax, 3)} m/s`} />
            <KV k="Updraft tilt (shear kinematics)" v={`${formatSig(g.tiltDeg, 2)}°`} />
            <KV k="Cloud top now (drawing rule)" v={g.topKm} unit="km" sig={3} />
          </dl>
          <p className="note" data-testid="met-p32-baseline">Baseline (30 °C, dew point 20 °C, 7.5 °C/km, moist 6 °C/km, shear 15 m/s): CAPE {formatSig(base.cape, 3)} J/kg, w {formatSig(base.wMax, 3)} m/s. Now: {p.cape > base.cape ? 'more' : p.cape < base.cape ? 'less' : 'the same'} buoyant energy.</p>
          <p className="note"><b>w = √(2·CAPE)</b> is the idealised upper bound of parcel theory (no mixing, no weight of water, no pressure forces); real updrafts are weaker. Standard parcel-theory arithmetic; the app holds no source for this formula.</p>
        </div>
      </div>

      <div className="section-title">Inspect the airflow</div>
      <div className="met-row" role="group" aria-label="Flow lines">
        {FLOW_IDS.map((id) => {
          const f = flows.find((x) => x.id === id)!;
          return <button key={id} className={`chip ${id === flow ? 'active' : ''}`} aria-pressed={id === flow} data-testid={`met-p32-flow-${id}`} onClick={() => pick(id)}>
            <span className="met-swatch" style={{ background: FLOW_COLOUR[id] }} />{FLOW_NAME[id]}{f.present ? '' : ' (not at this stage)'}</button>;
        })}
      </div>
      {flow === 'updraft' && !g.shallow
        ? <Slider k="pz" label="parcel height" v={Number(pz.toFixed(1))} min={0} max={Number(g.topKm.toFixed(1))} step={0.1} unit="km" aria="Parcel height on the updraft" testid="met-p32-pz" />
        : null}
      <div className="met-readout" role="status" aria-label="Picked flow readout" data-testid="met-p32-readout">
        <div><b>{picked.name}</b> <Kind k="idealised" /> <span className="note">{picked.basis === 'model' ? 'path from the model’s shear kinematics' : 'schematic path'}{picked.present ? '' : ' · not present at this stage'}</span></div>
        <FlowReadout flow={flow} pz={pz} p={p} gGust={g.gustFrontKm} stage={stage} anvilLen={g.anvilLengthKm} />
      </div>

      <div className="met-grid">
        <div data-testid="met-p32-official">
          <div className="section-title">Official definitions and indices <Kind k="official" /></div>
          <dl className="kv" aria-label="Official classes for this column">
            <KV k="Stability class (NWS glossary)" v={STAB[p.stability]} />
            <KV k="Bulk Richardson Number (model CAPE ÷ ½ shear²)" v={Number.isFinite(brn) ? formatSig(brn, 3) : '∞ (no shear)'} />
            <KV k="In the NWS 15–35 supercell range?" v={brnInSupercellRange(brn) ? 'yes' : 'no'} />
          </dl>
          <p className="note">NWS: “{GL[p.stability]}” <SourceLinks ids={[GL.source]} /></p>
          <p className="note">NWS: “{TS.conditions[1].q}” <SourceLinks ids={[TS.conditions[1].s]} /> The index here uses the model's CAPE and the shear slider as ΔU, a simplification of the usual layer-mean definition.</p>
          <p className="note">Severe criteria (NSSL): “{TS.severe.q}” <SourceLinks ids={[TS.severe.s]} /> The model computes no hail size or gust; the severe check is in the Adjust panel.</p>
        </div>
        <div data-testid="met-p32-compare">
          <div className="section-title">Compare with a sourced case <Kind k="observation" /></div>
          <p className="note" data-testid="met-p32-nocase"><b>No sourced thunderstorm case in the app yet.</b> The app holds no sounding or radar cross-section of a particular thunderstorm, so the model cannot be set to one.</p>
          <dl className="kv" aria-label="Model against a sourced value">
            <KV k="Model anvil height (equilibrium level)" v={p.elKm === null ? '—' : `${formatSig(p.elKm, 3)} km`} />
            <KV k="NWS: cumulonimbus “can attain” 65,000 ft" v={`${formatSig(65000 * 0.3048 / 1000, 3)} km`} />
          </dl>
          <p className="note">“{MD.convection.anvil.quote}” <SourceLinks ids={[MD.convection.anvil.source]} /></p>
          {TOR?.history?.[0] ? <>
            <p className="note">The one sourced convective-storm record in the app is a tornado (observations only; no sounding, so it is not compared with the model):</p>
            <dl className="kv" aria-label="Observed tornado case">{TOR.history[0].facts.map(([k, v]: [string, string]) => <KV key={k} k={`${TOR.history[0].name.split(',')[0]} · ${k}`} v={v} />)}</dl>
            <p className="note"><SourceLinks ids={[TOR.history[0].s]} /></p>
          </> : null}
          <div className="section-title">Forecast <Kind k="forecast" /></div>
          <p className="note" data-testid="met-p32-forecast">The app holds no forecast. Nothing on this page predicts a real storm.</p>
        </div>
      </div>

      <div className="section-title">Guided path</div>
      <ol className="met-steps" data-testid="met-p32-steps">
        {GUIDE.map((s, k) => <li key={s.title} className={k === gs ? 'active' : ''}><button className={`chip ${k === gs ? 'active' : ''}`} aria-current={k === gs ? 'step' : undefined} onClick={() => goStep(k)}>{k + 1}. {s.title}</button>{k === gs ? <span className="note"> {s.look}</span> : null}</li>)}
      </ol>
      <button className="chip" data-testid="met-p32-next" onClick={() => goStep(gs + 1 >= GUIDE.length ? 0 : gs + 1)}>{gs < 0 ? 'Start the guided path' : gs + 1 >= GUIDE.length ? 'Start again' : 'Next step'}</button>

      <details className="met-assume">
        <summary>Assumptions, units and sources</summary>
        <ul className="note">
          <li>One parcel lifted from the surface; no mixing, no ice, no weight of water; constant dry (9.8 °C/km) and moist rates. <SourceLinks ids={['nws-glossary', 'faa-weather-theory', 'nws-btv-lcl']} /></li>
          <li>Environment: a straight lapse rate to the U.S. Standard Atmosphere tropopause ({TROPOPAUSE_KM} km), constant temperature above it to the model top ({MODEL_TOP_KM} km). <SourceLinks ids={['ussa-1976']} /></li>
          <li>Buoyancy g·(T_parcel − T_env)/T_env in m/s² (kelvin); CAPE and CIN in J/kg, integrated every 10 m.</li>
          <li>Wind: one direction, growing linearly with height to the cloud top; the shear slider is that difference in m/s. The updraft drifts x(z) = U z² / (2 H w̄) with w̄ = w_max / 2.</li>
          <li>Cloud shapes, the region tile, life-cycle growth, anvil length, rain shaft and gust front are schematic drawing rules.</li>
          <li>Stage texts: <SourceLinks ids={[TS.stagesSource, 'nssl-thunderstorms']} /> Rain falls out when drops fall faster than the updraft: <SourceLinks ids={[MD.rain.usgs.source]} /></li>
        </ul>
      </details>
    </section>
  );
}

function FlowReadout({ flow, pz, p, gGust, stage, anvilLen }: { flow: FlowId; pz: number; p: ReturnType<typeof liftParcel>; gGust: number; stage: number; anvilLen: number }) {
  const i = p.inputs;
  if (flow === 'inflow') return (
    <>
      <dl className="kv" aria-label="Inflow values">
        <KV k="Surface air" v={i.tC} unit="°C" sig={3} /><KV k="Dew point" v={i.tdC} unit="°C" sig={3} />
        <KV k="Relative humidity" v={`${formatSig(p.rh * 100, 3)} %`} /><KV k="Reaches cloud base at" v={p.lclKm} unit="km" sig={3} />
      </dl>
      <p className="note">NSSL: “{TS.conditions[0].q}” <SourceLinks ids={[TS.conditions[0].s]} /></p>
    </>);
  if (flow === 'updraft') {
    const b = buoyancy(i, pz), w = parcelSpeedAt(p, pz);
    return (
      <>
        <dl className="kv" aria-label="Updraft parcel values">
          <KV k="Parcel height" v={pz} unit="km" sig={3} />
          <KV k="Parcel temperature" v={parcelTemp(i, pz)} unit="°C" sig={3} /><KV k="Surroundings" v={envTemp(i, pz)} unit="°C" sig={3} />
          <KV k="Buoyancy" v={b} unit="m/s²" sig={2} />
          <KV k="Parcel-theory speed here √(2E)" v={`${formatSig(w, 3)} m/s`} />
          <KV k="Maximum (at the equilibrium level)" v={`${formatSig(p.wMax, 3)} m/s`} />
        </dl>
        <p className="note">NWS: updraft, “{MD.convection.glossary.updraft}” <SourceLinks ids={[MD.convection.glossary.source]} /></p>
      </>);
  }
  if (flow === 'anvil') return (
    <>
      <dl className="kv" aria-label="Anvil values">
        <KV k="Equilibrium level" v={p.elKm === null ? '— (no free convection)' : `${formatSig(p.elKm, 3)} km`} />
        <KV k="Surroundings there" v={p.elKm === null ? null : envTemp(i, p.elKm)} unit="°C" sig={3} />
        <KV k="Anvil length (drawing rule)" v={anvilLen} unit="km" sig={2} />
      </dl>
      <p className="note">NSSL: “{TS.structure[0].q}” <SourceLinks ids={[TS.structure[0].s]} /></p>
    </>);
  if (flow === 'downdraft') return (
    <>
      <p className="note">The model computes no downdraft speed; the rain shaft is drawn from the mature stage on. NWS: “{TS.stages[1][1]}” <SourceLinks ids={[TS.stagesSource]} /></p>
      <p className="note">USGS: “{MD.rain.usgs.quote}” <SourceLinks ids={[MD.rain.usgs.source]} /></p>
    </>);
  return (
    <>
      <dl className="kv" aria-label="Outflow values"><KV k="Gust front from the rain shaft (drawing rule)" v={gGust} unit="km" sig={2} /></dl>
      <p className="note">{stage > 1 ? <>NWS: “{TS.dissipation.q}” <SourceLinks ids={[TS.dissipation.s]} /></> : <>NSSL: “{TS.structure[2].q}” <SourceLinks ids={[TS.structure[2].s]} /></>}</p>
    </>);
}
