/**
 * reaction-kinetics: A + B ⇌ C with mass-action rates and Arrhenius temperature dependence.
 * Disturbances (add a species, change volume, change T) are applied to the running mixture; the rate laws
 * then carry Q back to K_c. 1 clock second = 1 s of reaction time.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { arrheniusFromRef, equilibriumConstant, reactionQuotient, scaleVolume, stepKinetics, type Conc } from './kineticsModel';

const spec = SPECS.find((s) => s.slug === 'reaction-kinetics')!;
const T_REF = 298.15;
const DT = 0.005;
const MAX_SUB = 400;
const start = (A0: number, B0: number): Conc => ({ A: A0, B: B0, C: 0 });

export default function KineticsView() {
  const [A0, setA0] = useState(1);
  const [B0, setB0] = useState(1);
  const [kfRef, setKfRef] = useState(1);
  const [krRef, setKrRef] = useState(0.25);
  const [EaF, setEaF] = useState(50); // kJ/mol
  const [EaR, setEaR] = useState(70); // kJ/mol
  const [T, setT] = useState(T_REF);
  const c = useRef<Conc>(start(A0, B0));
  const hist = useRef<{ t: number; c: Conc }[]>([{ t: 0, c: start(A0, B0) }]);
  const events = useRef<{ t: number; label: string }[]>([]);
  const nStep = useRef(0);
  const [, bump] = useState(0);

  const k = { kf: arrheniusFromRef(kfRef, EaF * 1000, T, T_REF), kr: arrheniusFromRef(krRef, EaR * 1000, T, T_REF) };
  const K = equilibriumConstant(k);

  const clock = useSimClock({
    dt: DT, rate: 1,
    onStep: (_dt, t) => {
      // sub-step so that (stiffness × h) stays small enough for RK4 at high temperature / large k
      const x = c.current, stiff = k.kf * (x.A + x.B) + k.kr;
      const n = Math.min(MAX_SUB, Math.max(1, Math.ceil((stiff * DT) / 0.5)));
      for (let i = 0; i < n; i++) c.current = stepKinetics(c.current, k, DT / n);
      if (++nStep.current % 10 === 0) { hist.current.push({ t, c: { ...c.current } }); if (hist.current.length > 4000) hist.current.shift(); }
    },
  });
  const restart = (a = A0, b = B0) => { c.current = start(a, b); hist.current = [{ t: 0, c: start(a, b) }]; events.current = []; nStep.current = 0; bump((x) => x + 1); };
  const resetAll = (a = A0, b = B0) => { clock.reset(); restart(a, b); };
  const disturb = (label: string, f: (x: Conc) => Conc) => {
    c.current = f(c.current);
    hist.current.push({ t: clock.t, c: { ...c.current } });
    events.current.push({ t: clock.t, label });
    bump((x) => x + 1);
  };

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'T', label: 'Temperature T', min: 260, max: 360, step: 1, value: Math.round(T), unit: 'K', onChange: (v) => { setT(v); events.current.push({ t: clock.t, label: `T→${v} K` }); } },
    { kind: 'slider', id: 'A0', label: 'Initial [A]', min: 0.1, max: 2, step: 0.05, value: A0, unit: 'mol/L', onChange: (v) => { setA0(v); resetAll(v, B0); }, hint: 'Restarts the run.' },
    { kind: 'slider', id: 'B0', label: 'Initial [B]', min: 0.1, max: 2, step: 0.05, value: B0, unit: 'mol/L', onChange: (v) => { setB0(v); resetAll(A0, v); }, hint: 'Restarts the run.' },
    { kind: 'slider', id: 'kf', label: `k_f at ${T_REF} K`, min: 0.05, max: 5, step: 0.05, value: kfRef, unit: 'L/(mol·s)', onChange: setKfRef },
    { kind: 'slider', id: 'kr', label: `k_r at ${T_REF} K`, min: 0.01, max: 2, step: 0.01, value: krRef, unit: '1/s', onChange: setKrRef },
    { kind: 'slider', id: 'EaF', label: 'Eₐ forward', min: 10, max: 100, step: 1, value: EaF, unit: 'kJ/mol', onChange: setEaF },
    { kind: 'slider', id: 'EaR', label: 'Eₐ reverse', min: 10, max: 100, step: 1, value: EaR, unit: 'kJ/mol', onChange: setEaR, hint: 'ΔH = Eₐ,f − Eₐ,r: negative = exothermic forward reaction.' },
  ];

  const presets: Preset[] = [
    { id: 'addA', label: 'Add A (+0.5 mol/L)', apply: () => disturb('+A', (x) => ({ ...x, A: x.A + 0.5 })) },
    { id: 'addC', label: 'Add C (+0.5 mol/L)', apply: () => disturb('+C', (x) => ({ ...x, C: x.C + 0.5 })) },
    { id: 'remC', label: 'Remove half of C', apply: () => disturb('−C', (x) => ({ ...x, C: x.C / 2 })) },
    { id: 'halfV', label: 'Halve the volume', description: 'All concentrations double; the side with fewer particles (C) is favoured', apply: () => disturb('V/2', (x) => scaleVolume(x, 0.5)) },
    { id: 'dblV', label: 'Double the volume', description: 'All concentrations halve; the side with more particles (A + B) is favoured', apply: () => disturb('2V', (x) => scaleVolume(x, 2)) },
  ];

  const cur = c.current, Q = reactionQuotient(cur), dH = EaF - EaR;
  const dir = !Number.isFinite(Q) ? 'reverse (no A or B)' : Math.abs(Q / K - 1) < 1e-3 ? 'at equilibrium' : Q < K ? 'net forward (Q < K)' : 'net reverse (Q > K)';
  const readouts: Readout[] = [
    { label: '[A]', value: cur.A.toFixed(4), unit: 'mol/L' }, { label: '[B]', value: cur.B.toFixed(4), unit: 'mol/L' }, { label: '[C]', value: cur.C.toFixed(4), unit: 'mol/L' },
    { label: 'k_f', value: k.kf.toPrecision(4), unit: 'L/(mol·s)' }, { label: 'k_r', value: k.kr.toPrecision(4), unit: '1/s' },
    { label: 'K_c = k_f/k_r', value: K.toPrecision(4), unit: 'L/mol' },
    { label: 'Q = [C]/([A][B])', value: Number.isFinite(Q) ? Q.toPrecision(4) : '∞', unit: 'L/mol' },
    { label: 'Net direction', value: dir },
    { label: 'ΔH (from barriers)', value: dH.toFixed(0), unit: 'kJ/mol' },
  ];

  const h = hist.current;
  const t = clock.t;
  const pts = (key: keyof Conc): [number, number][] => [...h.map((p) => [p.t, p.c[key]] as [number, number]), [t, cur[key]]];
  const aria = `A + B ⇌ C at ${T.toFixed(0)} K after ${t.toFixed(1)} s: [A] ${cur.A.toFixed(2)}, [B] ${cur.B.toFixed(2)}, [C] ${cur.C.toFixed(2)} mol/L; ${dir}.`;
  const qPts: [number, number][] = h.filter((p) => p.c.A * p.c.B > 0 && p.c.C > 0).map((p) => [p.t, Math.log10(reactionQuotient(p.c) || 1e-6)]);

  return (
    <SimShell spec={spec} clock={clock} onReset={() => restart()} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'At equilibrium both reactions still run, at equal rates (dynamic equilibrium).',
        'After a disturbance, Q moves away from K_c and the rate laws alone bring it back — that is Le Chatelier’s principle.',
        'Adding or removing species does not change K_c; changing the temperature does, because k_f and k_r respond differently when the barriers differ.',
      ]}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <LinePlot width={440} height={260} xLabel="time t (s)" yLabel="concentration (mol/L)" ariaLabel={aria} legend="tr" xDomain={[h[0].t, Math.max(t, h[0].t + 1)]}
          vLines={events.current.filter((e) => e.t >= h[0].t).map((e) => ({ x: e.t, label: e.label, color: 'var(--text-dim)' }))}
          series={[{ points: pts('A'), color: 'var(--accent)', label: '[A]' }, { points: pts('B'), color: '#b18cff', label: '[B]', dashed: true }, { points: pts('C'), color: '#ff8a65', label: '[C]' }]} />
        {qPts.length > 1
          ? <LinePlot width={260} height={260} xLabel="time t (s)" yLabel="log₁₀ Q" ariaLabel={`Reaction quotient approaching K: log Q ${Number.isFinite(Q) ? Math.log10(Q).toFixed(2) : 'undefined'}, log K ${Math.log10(K).toFixed(2)}.`}
              hLines={[{ y: Math.log10(K), label: 'log₁₀ K_c' }]} series={[{ points: qPts, color: 'var(--accent)', label: 'log₁₀ Q' }]} />
          : <p className="note">Press play: the reaction quotient will appear here.</p>}
      </div>
    </SimShell>
  );
}
