/**
 * sense-path, flat SVG renderer: the fallback without WebGL (or with gl=off) and the "Flat view" switch.
 * Draws the same state as SensePath3D, from the side.
 */
import { LIGHT_STAGES, LOG_LAMBDA_MAX, LOG_LAMBDA_MIN, SYNAPSE_STEPS, TOP_BANDS, VISIBLE_NM } from './senseModel';
import { COL, wavelengthColour, type SenseScene } from './senseScene';

const W = 520, H = 300;

export function SenseFlat({ s, label }: { s: SenseScene; label: string }) {
  return (
    <svg className="sns-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} data-mode={s.mode}>
      <rect x={0} y={0} width={W} height={H} fill="#141a28" />
      {body(s)}
    </svg>
  );
}

function body(s: SenseScene) {
  switch (s.mode) {
    case 'light': {
      const cx = 300, cy = 150, R = 90;
      const a = (s.az * Math.PI) / 180;
      const src = { x: cx - 220 * Math.cos(a), y: cy - 220 * Math.sin(a) };
      const lens = { x: cx - R + 6, y: cy };
      const spot = { x: cx + R - 6, y: cy - s.spot.x * 4 }; // inverted: a source above lands below
      const lit = (i: number) => s.st >= i;
      return (
        <g>
          <circle cx={cx} cy={cy} r={R} fill="#1e2740" stroke={lit(2) ? '#ff8f8f' : COL.dim} strokeWidth={lit(2) ? 4 : 2} />
          <ellipse cx={lens.x + 12} cy={cy} rx={10} ry={30} fill={lit(1) ? '#9fd8ff' : '#2a3350'} />
          <circle cx={src.x} cy={src.y} r={12} fill={COL.light} opacity={0.3 + 0.7 * (s.li / 6)} />
          {lit(0) && <line x1={src.x} y1={src.y} x2={lens.x} y2={lens.y} stroke={COL.light} strokeWidth={2} />}
          {lit(1) && <line x1={lens.x} y1={lens.y} x2={spot.x} y2={spot.y} stroke={COL.light} strokeWidth={2} strokeDasharray="5 3" />}
          {lit(3) && <rect x={spot.x - 4} y={spot.y - 10} width={8} height={20} fill={COL.electrical} />}
          {lit(4) && <path d={`M${cx + R} ${cy} L${W - 10} ${cy + 40}`} stroke={COL.electrical} strokeWidth={3 + 6 * s.signal} />}
          <text x={10} y={20} fill={COL.text} fontSize={13}>Stage {s.st + 1}: {LIGHT_STAGES[s.st].label}</text>
          <text x={10} y={H - 12} fill={COL.text} fontSize={12}>Schematic signal {Math.round(s.signal * 100)}% · image {Math.abs(s.spot.x).toFixed(1)} mm from axis</text>
        </g>
      );
    }
    case 'adapt': {
      const X = (t: number) => 30 + (t / s.tMax) * (W - 50), Y = (v: number) => 210 - v * 16;
      const line = (k: 'S' | 'R') => s.trace.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)},${Y(p[k]).toFixed(1)}`).join(' ');
      return (
        <g>
          <line x1={30} x2={W - 20} y1={Y(0)} y2={Y(0)} stroke={COL.dim} />
          <path d={line('S')} stroke="#5aa7f2" fill="none" strokeWidth={2} />
          <path d={line('R')} stroke={COL.electrical} fill="none" strokeWidth={2.5} />
          <line x1={X(s.t)} x2={X(s.t)} y1={30} y2={260} stroke="#fff" strokeDasharray="4 3" />
          <text x={10} y={20} fill={COL.text} fontSize={13}>Blue: stimulus · yellow: illustrative response</text>
          <text x={10} y={H - 12} fill={COL.text} fontSize={12}>t = {s.t.toFixed(1)} s · response {s.R.toFixed(2)}</text>
        </g>
      );
    }
    case 'sync': {
      const X = (ms: number) => W / 2 + (ms / 500) * (W / 2 - 30);
      return (
        <g>
          <line x1={20} x2={W - 20} y1={170} y2={170} stroke={COL.dim} strokeWidth={2} />
          {[-400, -200, 0, 200, 400].map((m) => <text key={m} x={X(m)} y={190} fill={COL.text} fontSize={11} textAnchor="middle">{m} ms</text>)}
          <rect x={X(0) - 12} y={100} width={24} height={24} fill={s.flash ? '#ffffff' : COL.light} opacity={s.flash ? 1 : 0.6} />
          <text x={X(0)} y={92} fill={COL.text} fontSize={12} textAnchor="middle">flash</text>
          <circle cx={X(s.ms)} cy={140} r={12} fill={s.beep ? '#ffffff' : '#5aa7f2'} />
          <text x={X(s.ms)} y={160} fill={COL.text} fontSize={12} textAnchor="middle">beep</text>
          <line x1={X(0)} x2={X(s.ms)} y1={215} y2={215} stroke={COL.electrical} strokeWidth={3} />
          <text x={10} y={20} fill={COL.text} fontSize={13}>Offset {s.ms} ms ({s.ms === 0 ? 'together' : s.ms > 0 ? 'flash first' : 'beep first'})</text>
        </g>
      );
    }
    case 'spike': {
      const X = (mm: number) => 30 + (mm / s.xMax) * (W - 50), Y = (mv: number) => 200 - mv * 1.3;
      const d = s.xs.map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(s.deps[i]).toFixed(1)}`).join(' ');
      return (
        <g>
          <rect x={30} y={196} width={W - 50} height={8} fill="#2a3350" rx={4} />
          <path d={d} stroke={COL.electrical} fill="none" strokeWidth={2.5} />
          <line x1={30} x2={W - 20} y1={Y(50)} y2={Y(50)} stroke={COL.dim} strokeDasharray="4 4" />
          <text x={W - 20} y={Y(50) - 4} fill={COL.text} fontSize={11} textAnchor="end">50 mV (full-spike criterion)</text>
          <text x={10} y={20} fill={COL.text} fontSize={13}>t = {s.t.toFixed(2)} ms · peak {s.run.peak.toFixed(0)} mV · {s.run.fired ? 'full spike' : 'no full spike'}</text>
          <text x={10} y={H - 12} fill={COL.text} fontSize={12}>Depolarisation along {s.xMax} mm of axon (height)</text>
        </g>
      );
    }
    case 'synapse': {
      const st = SYNAPSE_STEPS[s.step];
      const c = st.form === 'electrical' ? COL.electrical : COL.chemical;
      return (
        <g>
          <path d="M40 60 Q220 60 220 150 Q220 240 40 240 Z" fill="#26304a" stroke={st.where === 'pre' ? c : COL.dim} strokeWidth={3} />
          <rect x={300} y={50} width={180} height={200} fill="#26304a" stroke={st.where === 'post' ? c : COL.dim} strokeWidth={3} />
          {s.step >= 1 && [0, 1, 2].map((i) => <circle key={i} cx={200} cy={110 + i * 40} r={4} fill="#ff8f8f" />)}
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={s.step >= 2 ? 214 : 160} cy={90 + i * 40} r={10} fill="none" stroke={COL.chemical} />)}
          {s.step >= 3 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={s.step >= 3 ? 296 : 240} cy={80 + i * 28} r={3} fill={COL.chemical} />)}
          {s.step >= 4 && [0, 1, 2].map((i) => <rect key={i} x={300} y={95 + i * 50} width={14} height={20} fill={s.ei === 'exc' ? COL.Na : COL.Cl} />)}
          {s.step >= 5 && <rect x={420} y={s.ei === 'exc' ? 100 : 150} width={24} height={50} fill={c} />}
          <text x={10} y={20} fill={COL.text} fontSize={13}>Step {s.step + 1}: {st.label} — {st.form}</text>
          <text x={250} y={280} fill={COL.text} fontSize={11} textAnchor="middle">gap (synapse)</text>
        </g>
      );
    }
    case 'rest': {
      const ions: ('K' | 'Na' | 'Cl')[] = ['K', 'Na', 'Cl'];
      const h = (c: number) => Math.max(2, Math.log10(Math.max(1, c)) * 40);
      const V = (mv: number) => 150 - mv * 1.1;
      return (
        <g>
          <rect x={20} y={146} width={330} height={8} fill="#8fa3c8" />
          <text x={24} y={40} fill={COL.text} fontSize={12}>outside</text><text x={24} y={290} fill={COL.text} fontSize={12}>inside</text>
          {ions.map((k, i) => (
            <g key={k}>
              <rect x={70 + i * 95} y={146 - h(s.outside[k])} width={40} height={h(s.outside[k])} fill={COL[k]} />
              <rect x={70 + i * 95} y={154} width={40} height={h(s.inside[k])} fill={COL[k]} opacity={0.6} />
              <text x={90 + i * 95} y={140 - h(s.outside[k])} fill={COL.text} fontSize={11} textAnchor="middle">{k} {s.outside[k]}</text>
              <text x={90 + i * 95} y={170 + h(s.inside[k])} fill={COL.text} fontSize={11} textAnchor="middle">{k} {s.inside[k]}</text>
            </g>
          ))}
          <line x1={420} x2={420} y1={V(80)} y2={V(-110)} stroke={COL.dim} strokeWidth={3} />
          {([['E_K', s.res.EK, COL.K], ['E_Na', s.res.ENa, COL.Na], ['E_Cl', s.res.ECl, COL.Cl], ['V_m', s.res.Vm, COL.vm]] as const).map(([n, v, c]) => (
            <g key={n}><line x1={405} x2={435} y1={V(v)} y2={V(v)} stroke={c} strokeWidth={n === 'V_m' ? 4 : 2} /><text x={440} y={V(v) + 4} fill={c} fontSize={11}>{n} {v.toFixed(0)}</text></g>
          ))}
          <text x={10} y={20} fill={COL.text} fontSize={13}>Concentrations (mM, bar height ∝ log) · V_m {s.res.Vm.toFixed(1)} mV</text>
        </g>
      );
    }
    case 'receptors': {
      const X = (l: number) => 20 + ((l - LOG_LAMBDA_MIN) / (LOG_LAMBDA_MAX - LOG_LAMBDA_MIN)) * (W - 40);
      const nmLog = (nm: number) => Math.log10(nm * 1e-9);
      return (
        <g>
          {TOP_BANDS.map((b, i) => (
            <g key={b.id}>
              <rect x={X(nmLog(b.lo))} y={120 + (i % 2) * 30} width={Math.max(2, X(nmLog(b.hi)) - X(nmLog(b.lo)))} height={24} fill={b.id === 'iso-vis' ? '#ffffff' : i % 2 ? '#34405f' : '#2a3350'} opacity={b.id === 'iso-vis' ? 0.9 : 1} />
              <text x={(X(nmLog(b.lo)) + X(nmLog(b.hi))) / 2} y={112 + (i % 2) * 74} fill={COL.text} fontSize={10} textAnchor="middle">{b.name}</text>
            </g>
          ))}
          <polygon points={`${X(s.logLam) - 7},90 ${X(s.logLam) + 7},90 ${X(s.logLam)},110`} fill={s.point.eye ? wavelengthColour(s.point.lambdaM * 1e9) : COL.inst} />
          <circle cx={120} cy={240} r={18} fill={s.point.eye ? COL.eye : '#2a3350'} />
          <text x={120} y={275} fill={COL.text} fontSize={11} textAnchor="middle">eye</text>
          <rect x={380} y={224} width={44} height={32} fill={!s.point.eye ? COL.inst : '#2a3350'} />
          <text x={402} y={275} fill={COL.text} fontSize={11} textAnchor="middle">instrument</text>
          <text x={10} y={20} fill={COL.text} fontSize={13}>λ = {fmtLambda(s.point.lambdaM)} · {s.point.topBand} · eye: {s.point.eye ? 'yes' : 'no'}</text>
          <text x={10} y={H - 6} fill={COL.text} fontSize={10}>Visible category {VISIBLE_NM[0]}–{VISIBLE_NM[1]} nm (ISO 21348), log wavelength axis 1 pm to 1 km</text>
        </g>
      );
    }
  }
}

export function fmtLambda(m: number): string {
  const units: [number, string][] = [[1e3, 'km'], [1, 'm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm']];
  for (const [f, u] of units) if (m >= f * 0.9999) return `${(m / f).toPrecision(3)} ${u}`;
  return `${(m / 1e-12).toPrecision(3)} pm`;
}
