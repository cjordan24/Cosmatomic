/**
 * quantum-bench, flat view (Phase 32, Stage 7). The 2D SVG drawing of the same state the 3D bench shows: used without
 * WebGL, with `gl=off`, and as the "Flat view" switch. Holds no state; every value comes from quantumModel.ts.
 */
import type { ReactNode } from 'react';
import {
  K0, TSIRELSON, LHV_BOUND, boxEnergyEV, boxPsi, chsh, deBroglieNm, decayLengthNm, densityMatrix, gauss, photoelectric,
  portAmplitudes, portProbabilities, screenCurve, screenInputs, sigmaK, transmission, wavelengthColour,
  type Entry, type Params, type Phasor,
} from './quantumModel';

export interface BenchView {
  entry: Entry;
  p: Params;
  /** screen hits (u across −1..1, v up 0..1) for the screen entries */
  hits: { u: number; v: number }[];
  /** detector clicks at ports A and B (phase entry) */
  clicks: [number, number];
  /** sampled pairs: equal, different (bell entry) */
  pairs: [number, number];
}

const W = 600, H = 340;
const ACC = '#6fd3ff', WARM = '#ffb347', DIM = '#3a4566', TXT = '#e6ecff', OK = '#5fd09a', BAD = '#f27a7a';
const poly = (pts: [number, number][]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const T = ({ x, y, children, anchor = 'start', size = 12, fill = TXT }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; size?: number; fill?: string }) => (
  <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor}>{children}</text>
);

function ScreenFlat({ entry, p, hits }: BenchView) {
  const { dNm, f } = screenInputs(entry, p);
  const curve = screenCurve(dNm, f, 241);
  const gap = 20 + ((dNm - 100) / 700) * 90; // drawn slit separation (not to scale)
  const Y = (u: number) => 170 + u * 140;
  const marked = entry === 'whichpath' ? p.f / 100 : 0;
  const rho = entry === 'decohere' ? densityMatrix(p.k / 100) : null;
  return (
    <>
      <rect x={20} y={150} width={50} height={40} rx={4} fill="#28324d" stroke={ACC} />
      <T x={45} y={210} anchor="middle" size={11}>source</T>
      <line x1={70} y1={170} x2={200} y2={170} stroke={ACC} strokeOpacity={0.4} strokeDasharray="4 4" />
      {/* barrier with two slits */}
      <rect x={200} y={30} width={10} height={140 - gap / 2 - 6} fill="#8892b0" />
      <rect x={200} y={170 - gap / 2 + 6} width={10} height={gap - 12} fill="#8892b0" />
      <rect x={200} y={170 + gap / 2 + 6} width={10} height={140 - gap / 2 - 6} fill="#8892b0" />
      {marked > 0 && [-1, 1].map((s) => <circle key={s} cx={205} cy={170 + (s * gap) / 2} r={11} fill="none" stroke={WARM} strokeWidth={3} strokeOpacity={0.25 + 0.75 * marked} />)}
      {/* screen with hits */}
      <rect x={430} y={30} width={44} height={280} fill="#0b0f1a" stroke={DIM} />
      {hits.slice(-4000).map((h, i) => <circle key={i} cx={432 + h.v * 40} cy={Y(h.u)} r={hits.length > 1500 ? 0.9 : 1.6} fill={ACC} fillOpacity={0.85} />)}
      <polyline points={poly(curve.map((q) => [480 + q.p * 100, Y(q.u)]))} fill="none" stroke={WARM} strokeWidth={2} />
      <T x={530} y={24} anchor="middle" size={11}>predicted (model)</T>
      <T x={452} y={328} anchor="middle" size={11}>screen</T>
      {rho && (
        <g>
          {([[0, 0], [0, 1], [1, 0], [1, 1]] as const).map(([i, j], n) => {
            const v = rho[i][j], hgt = v * 150, x = 20 + n * 40;
            return (
              <g key={n}>
                <rect x={x} y={300 - hgt} width={28} height={hgt} fill={i === j ? ACC : WARM} fillOpacity={0.8} />
                <T x={x + 14} y={314} anchor="middle" size={10}>ρ{i}{j}</T>
              </g>
            );
          })}
          <T x={20} y={332} size={11}>density matrix (orange: coherence)</T>
        </g>
      )}
    </>
  );
}

function Arrow({ x1, y1, x2, y2, c, w = 2.5, dash }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number; dash?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeDasharray={dash} />
      {L > 6 && <polygon points={poly([[x2, y2], [x2 - 9 * Math.cos(a - 0.4), y2 - 9 * Math.sin(a - 0.4)], [x2 - 9 * Math.cos(a + 0.4), y2 - 9 * Math.sin(a + 0.4)]])} fill={c} />}
    </g>
  );
}

function PhasorDiagram({ x, y, pair, label, prob }: { x: number; y: number; pair: [Phasor, Phasor]; label: string; prob: number }) {
  const S = 110, [a, b] = pair;
  const p1: [number, number] = [x + a.re * S, y - a.im * S], p2: [number, number] = [p1[0] + b.re * S, p1[1] - b.im * S];
  return (
    <g>
      <circle cx={x} cy={y} r={S} fill="none" stroke={DIM} strokeDasharray="3 4" />
      <Arrow x1={x} y1={y} x2={p1[0]} y2={p1[1]} c={ACC} />
      <Arrow x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} c={WARM} />
      <Arrow x1={x} y1={y} x2={p2[0]} y2={p2[1]} c={TXT} w={1.5} dash="5 3" />
      <T x={x} y={y + S + 16} anchor="middle" size={12}>{label}: |a₁ + a₂|² = {prob.toFixed(3)}</T>
    </g>
  );
}

function PhaseFlat({ p, clicks }: BenchView) {
  const amps = portAmplitudes(p.ph), P = portProbabilities(p.ph);
  return (
    <>
      <rect x={10} y={228} width={40} height={24} rx={4} fill="#28324d" stroke={ACC} />
      <polyline points={poly([[50, 240], [110, 240], [110, 100], [250, 100]])} fill="none" stroke={ACC} strokeOpacity={0.6} strokeWidth={2} />
      <polyline points={poly([[110, 240], [250, 240], [250, 100]])} fill="none" stroke={ACC} strokeOpacity={0.6} strokeWidth={2} />
      <line x1={250} y1={100} x2={330} y2={100} stroke={ACC} strokeWidth={1 + 5 * P.A} />
      <line x1={250} y1={100} x2={250} y2={36} stroke={ACC} strokeWidth={1 + 5 * P.B} />
      {[[110, 240], [250, 100]].map(([x, y], i) => <line key={i} x1={x - 12} y1={y + 12} x2={x + 12} y2={y - 12} stroke="#c9d3ff" strokeWidth={4} />)}
      {[[110, 100], [250, 240]].map(([x, y], i) => <line key={i} x1={x - 12} y1={y + 12} x2={x + 12} y2={y - 12} stroke="#8892b0" strokeWidth={6} />)}
      <g transform={`rotate(${p.ph} 180 240)`}><rect x={170} y={222} width={20} height={36} fill={WARM} fillOpacity={0.6} /><line x1={180} y1={222} x2={180} y2={212} stroke={WARM} strokeWidth={3} /></g>
      <T x={180} y={280} anchor="middle" size={11}>phase φ = {p.ph}°</T>
      <rect x={330} y={88} width={16} height={24} fill={ACC} fillOpacity={0.2 + 0.8 * P.A} stroke={TXT} />
      <rect x={238} y={20} width={24} height={16} fill={ACC} fillOpacity={0.2 + 0.8 * P.B} stroke={TXT} />
      <T x={338} y={130} anchor="middle" size={11}>A: {clicks[0]}</T>
      <T x={270} y={32} size={11}>B: {clicks[1]}</T>
      <PhasorDiagram x={470} y={95} pair={amps.A} label="Port A" prob={P.A} />
      <PhasorDiagram x={470} y={250} pair={amps.B} label="Port B" prob={P.B} />
    </>
  );
}

function Dial({ cx, cy, main, alt, label }: { cx: number; cy: number; main: number; alt: number; label: [string, string] }) {
  const end = (deg: number, r: number): [number, number] => [cx + r * Math.cos(((deg - 90) * Math.PI) / 180), cy + r * Math.sin(((deg - 90) * Math.PI) / 180)];
  const [m1, m2] = [end(main, 52), end(main + 180, 52)], [a1, a2] = [end(alt, 52), end(alt + 180, 52)];
  return (
    <g>
      <circle cx={cx} cy={cy} r={56} fill="#151a29" stroke={DIM} />
      <line x1={a1[0]} y1={a1[1]} x2={a2[0]} y2={a2[1]} stroke={TXT} strokeOpacity={0.45} strokeDasharray="5 4" strokeWidth={2} />
      <line x1={m1[0]} y1={m1[1]} x2={m2[0]} y2={m2[1]} stroke={WARM} strokeWidth={4} />
      <T x={cx} y={cy + 76} anchor="middle" size={12}>{label[0]} = {main}° (solid), {label[1]} = {alt}° (dashed)</T>
    </g>
  );
}

function BellFlat({ p, pairs }: BenchView) {
  const { S } = chsh(p);
  const X = (s: number) => 80 + (s / 3) * 440;
  const E = -Math.cos(((p.a - p.b) * Math.PI) / 180);
  return (
    <>
      <circle cx={300} cy={110} r={14} fill={ACC} />
      <T x={300} y={145} anchor="middle" size={11}>pair source</T>
      <line x1={170} y1={110} x2={286} y2={110} stroke={ACC} strokeDasharray="4 4" />
      <line x1={314} y1={110} x2={430} y2={110} stroke={ACC} strokeDasharray="4 4" />
      <Dial cx={110} cy={110} main={p.a} alt={p.a2} label={['a', 'a′']} />
      <Dial cx={490} cy={110} main={p.b} alt={p.b2} label={['b', 'b′']} />
      <T x={300} y={70} anchor="middle" size={13}>E(a, b) = {E.toFixed(3)}</T>
      <T x={300} y={225} anchor="middle" size={12}>|S| from the model (bar); bounds: 2 (local hidden variables) and 2√2</T>
      <rect x={X(0)} y={240} width={X(3) - X(0)} height={26} fill="#151a29" stroke={DIM} />
      <rect x={X(0)} y={240} width={X(Math.abs(S)) - X(0)} height={26} fill={Math.abs(S) > LHV_BOUND + 1e-9 ? WARM : ACC} />
      <line x1={X(LHV_BOUND)} y1={232} x2={X(LHV_BOUND)} y2={274} stroke={TXT} strokeWidth={2} />
      <line x1={X(TSIRELSON)} y1={232} x2={X(TSIRELSON)} y2={274} stroke={TXT} strokeDasharray="4 3" strokeWidth={2} />
      <T x={X(LHV_BOUND)} y={290} anchor="middle" size={11}>2</T>
      <T x={X(TSIRELSON)} y={290} anchor="middle" size={11}>2√2 ≈ 2.83</T>
      <T x={X(0)} y={290} anchor="middle" size={11}>0</T>
      <T x={300} y={320} anchor="middle" size={12}>|S| = {Math.abs(S).toFixed(3)} · sampled pairs at (a, b): {pairs[0]} equal, {pairs[1]} different</T>
    </>
  );
}

function UncertaintyFlat({ p }: BenchView) {
  const s = p.sx, sk = sigmaK(s);
  const xs = Array.from({ length: 241 }, (_, i) => -4 + (8 * i) / 240);
  const ks = Array.from({ length: 241 }, (_, i) => K0 - 12 + (24 * i) / 240);
  const pmax = gauss(0, 0, 0.1), kmax = gauss(0, 0, sigmaK(1.5));
  const X1 = (x: number) => 30 + ((x + 4) / 8) * 250, X2 = (k: number) => 320 + ((k - (K0 - 12)) / 24) * 250;
  return (
    <>
      <line x1={30} y1={290} x2={280} y2={290} stroke={DIM} /><line x1={320} y1={290} x2={570} y2={290} stroke={DIM} />
      <polyline points={poly(xs.map((x) => [X1(x), 290 - (gauss(x, 0, s) / pmax) * 250]))} fill="none" stroke={ACC} strokeWidth={2.5} />
      <polyline points={poly(ks.map((k) => [X2(k), 290 - (gauss(k, K0, sk) / kmax) * 250]))} fill="none" stroke={WARM} strokeWidth={2.5} />
      <T x={155} y={312} anchor="middle" size={12}>position x, −4 to 4 nm · σx = {s.toFixed(2)} nm</T>
      <T x={445} y={312} anchor="middle" size={12}>wavenumber k = p/ħ, {K0 - 12} to {K0 + 12} nm⁻¹ · σk = {sk.toFixed(2)} nm⁻¹</T>
      <T x={300} y={334} anchor="middle" size={12}>σx · σk = {(s * sk).toFixed(3)} (so σx · σp = ħ/2 · the model’s calculation)</T>
    </>
  );
}

const logY = (eV: number) => 300 - Math.max(0, Math.min(1, (Math.log10(eV) + 2) / 4)) * 270; // 0.01 eV .. 100 eV
function BoxFlat({ p }: BenchView) {
  const half = (p.L / 3) * 200, x0 = 300 - half, x1 = 300 + half;
  return (
    <>
      {[0.01, 0.1, 1, 10, 100].map((e) => <g key={e}><line x1={40} y1={logY(e)} x2={560} y2={logY(e)} stroke={DIM} strokeDasharray="2 5" /><T x={36} y={logY(e) + 4} anchor="end" size={10}>{e} eV</T></g>)}
      <rect x={x0 - 12} y={20} width={12} height={290} fill="#8892b0" /><rect x={x1} y={20} width={12} height={290} fill="#8892b0" />
      {Array.from({ length: 6 }, (_, i) => i + 1).map((n) => {
        const y = logY(boxEnergyEV(n, p.L)), on = n === p.n;
        return <line key={n} x1={x0} y1={y} x2={x1} y2={y} stroke={on ? WARM : TXT} strokeOpacity={on ? 1 : 0.4} strokeWidth={on ? 2.5 : 1} />;
      })}
      <polyline points={poly(Array.from({ length: 121 }, (_, i) => { const t = i / 120; return [x0 + t * (x1 - x0), logY(boxEnergyEV(p.n, p.L)) - boxPsi(p.n, t, 1) * 28]; }))} fill="none" stroke={ACC} strokeWidth={2.5} />
      <T x={300} y={330} anchor="middle" size={12}>well width L = {p.L.toFixed(1)} nm · level n = {p.n} · E = {boxEnergyEV(p.n, p.L).toPrecision(3)} eV (log scale)</T>
    </>
  );
}

function TunnelFlat({ p }: BenchView) {
  const { T: tr, R, regime } = transmission(p.E, p.V, p.w);
  const S = 160; // px per nm
  const bx0 = 300 - (p.w * S) / 2, bx1 = 300 + (p.w * S) / 2;
  const eY = (eV: number) => 300 - eV * 12;
  const lam = deBroglieNm(p.E) * S, amp = 26;
  const wave = (from: number, to: number, a: number, y0: number, phase = 0) =>
    poly(Array.from({ length: 160 }, (_, i) => { const x = from + ((to - from) * i) / 159; return [x, y0 - a * Math.sin((2 * Math.PI * x) / lam + phase)]; }));
  const dl = decayLengthNm(p.E, p.V);
  const inside = poly(Array.from({ length: 60 }, (_, i) => {
    const t = i / 59, x = bx0 + t * (bx1 - bx0);
    const env = regime === 'below' ? Math.exp(Math.log(Math.max(1e-6, Math.sqrt(tr))) * t) : 1 - t * (1 - Math.sqrt(tr));
    return [x, eY(p.E) - amp * env * (regime === 'below' ? 1 : Math.cos((2 * Math.PI * (x - bx0)) / lam))];
  }));
  return (
    <>
      <line x1={20} y1={300} x2={580} y2={300} stroke={DIM} />
      <rect x={bx0} y={eY(p.V)} width={bx1 - bx0} height={300 - eY(p.V)} fill="#8892b0" fillOpacity={0.55} stroke="#c9d3ff" />
      <line x1={20} y1={eY(p.E)} x2={580} y2={eY(p.E)} stroke={WARM} strokeDasharray="6 4" />
      <polyline points={wave(20, bx0, amp, eY(p.E))} fill="none" stroke={ACC} strokeWidth={2} />
      <polyline points={wave(20, bx0, amp * Math.sqrt(R), eY(p.E) - 40, Math.PI)} fill="none" stroke={BAD} strokeWidth={1.6} strokeOpacity={0.9} />
      <polyline points={inside} fill="none" stroke={ACC} strokeWidth={1.5} strokeDasharray="3 3" />
      <polyline points={wave(bx1, 580, amp * Math.sqrt(tr), eY(p.E))} fill="none" stroke={OK} strokeWidth={2} />
      <T x={110} y={eY(p.E) - 78} anchor="middle" size={11}>reflected (amplitude √R = {Math.sqrt(R).toFixed(3)})</T>
      <T x={470} y={eY(p.E) - 40} anchor="middle" size={11}>transmitted (√T = {Math.sqrt(tr).toFixed(3)})</T>
      <T x={300} y={326} anchor="middle" size={12}>E = {p.E} eV, V₀ = {p.V} eV, width {p.w.toFixed(2)} nm · T = {tr.toExponential(2)}{Number.isFinite(dl) ? ` · decay length ${dl.toFixed(3)} nm` : ' · E ≥ V₀: no decay inside'}</T>
    </>
  );
}

function PhotoFlat({ p }: BenchView) {
  const r = photoelectric(p.lam, p.phi), col = wavelengthColour(p.lam);
  const EY = (eV: number) => 300 - Math.min(13, eV) * 20;
  const len = r.emitted ? 30 + Math.min(1, r.vMax / 2.2e6) * 110 : 0;
  return (
    <>
      <rect x={20} y={60} width={40} height={30} rx={4} fill="#28324d" stroke={col} />
      <line x1={60} y1={75} x2={290} y2={180} stroke={col} strokeWidth={6} strokeOpacity={0.7} />
      <rect x={290} y={110} width={16} height={180} fill="#8892b0" />
      <T x={298} y={310} anchor="middle" size={11}>metal (φ illustrative)</T>
      {r.emitted && [-1, 0, 1].map((i) => <Arrow key={i} x1={290} y1={180 + i * 30} x2={290 - len * Math.cos(0.5 + i * 0.25)} y2={180 + i * 30 - len * Math.sin(0.5 + i * 0.25)} c={ACC} />)}
      {!r.emitted && <T x={180} y={240} anchor="middle" size={12} fill={BAD}>below threshold: no electrons</T>}
      {/* energy column */}
      <rect x={420} y={EY(r.photonEV)} width={40} height={300 - EY(r.photonEV)} fill={col} fillOpacity={0.35} stroke={col} />
      <rect x={480} y={EY(p.phi)} width={40} height={300 - EY(p.phi)} fill="#8892b0" fillOpacity={0.6} />
      {r.emitted && <rect x={480} y={EY(r.photonEV)} width={40} height={EY(p.phi) - EY(r.photonEV)} fill={ACC} fillOpacity={0.8} />}
      <T x={440} y={318} anchor="middle" size={11}>hf</T><T x={500} y={318} anchor="middle" size={11}>φ + K_max</T>
      <T x={300} y={30} anchor="middle" size={12}>λ = {p.lam} nm · hf = {r.photonEV.toFixed(2)} eV · φ = {p.phi.toFixed(1)} eV · K_max = {r.Kmax.toFixed(2)} eV</T>
    </>
  );
}

const DRAW: Record<Entry, (v: BenchView) => ReactNode> = {
  slit: ScreenFlat, whichpath: ScreenFlat, decohere: ScreenFlat, phase: PhaseFlat, bell: BellFlat,
  uncertainty: UncertaintyFlat, box: BoxFlat, tunnel: TunnelFlat, photo: PhotoFlat,
};

export default function QuantumFlat({ view, label }: { view: BenchView; label: string }) {
  const Draw = DRAW[view.entry];
  return (
    <svg className="qb-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} data-testid="quantum-bench-flat">
      <rect x={0} y={0} width={W} height={H} fill="#10141f" />
      {Draw(view)}
    </svg>
  );
}
