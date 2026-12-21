/**
 * quantum-bench, per-entry text panels (Phase 32, Stage 7). Each panel states the model's calculation for the current
 * controls in words, and shows the matching concept page's own summary (pulled at runtime from the knowledge registry).
 */
import type { ReactNode } from 'react';
import { getConcept } from '@/shared/knowledge';
import {
  BEAM_KV, ENTRY_CONCEPT, ENTRY_LABEL, HBAR, LHV_BOUND, ME, SCREEN_M, SLIT_WIDTH_NM, TSIRELSON, boxEnergyEV, boxTransitionNm, chsh, correlation,
  deBroglieNm, decayLengthNm, densityMatrix, fringeSpacingUm, photoelectric, portProbabilities, purityOf, sigmaK, sigmaP, sigmaV, transmission,
  transmissionApprox, visibility, type Entry, type Params,
} from './quantumModel';

const fmt = (v: number, d = 3) => (v === 0 ? '0' : Math.abs(v) >= 1e4 || Math.abs(v) < 1e-3 ? v.toExponential(2) : v.toFixed(d));

/** the concept page's own summary and first foundational sentence, with a link */
export function ConceptNote({ entry }: { entry: Entry }) {
  const slug = ENTRY_CONCEPT[entry], c = getConcept(slug);
  if (!c) return null;
  const first = c.levels?.foundational?.body?.[0];
  return (
    <aside className="qb-concept" data-testid="qb-concept">
      <p className="note"><strong>From the concept page</strong> <a href={`#/index/concept/${slug}`}>{c.title}</a>:</p>
      <blockquote className="note">{c.summary}{first && first !== c.summary ? ` ${first}` : ''}</blockquote>
    </aside>
  );
}

interface PanelProps { entry: Entry; p: Params; hits: number; clicks: [number, number]; pairs: [number, number] }

function Lines({ items }: { items: ReactNode[] }) {
  return <ul className="qb-lines">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
}

/** what the model computes for this entry right now, in words (role="status" so it is announced politely) */
export function EntryResult({ entry, p, hits, clicks, pairs }: PanelProps) {
  let body: ReactNode;
  switch (entry) {
    case 'slit':
      body = <Lines items={[
        <>Hits on the screen: <strong data-testid="qb-hits">{hits}</strong>. Each one lands at a single point drawn from the predicted distribution.</>,
        <>Fringe spacing λL/d = <strong data-testid="qb-fringe">{fringeSpacingUm(p.d).toFixed(1)} µm</strong> for slits {p.d} nm apart (the model’s calculation: {BEAM_KV} kV electrons, {SLIT_WIDTH_NM} nm slits, screen {SCREEN_M} m away).</>,
        hits < 50 ? 'With few hits the dots look scattered; fire more and the fringes appear.' : 'The hits now trace the orange predicted curve.',
      ]} />;
      break;
    case 'whichpath':
      body = <Lines items={[
        <>Paths marked: <strong>{p.f}%</strong>. Fringe visibility V = 1 − f = <strong data-testid="qb-visibility">{visibility(p.f / 100).toFixed(2)}</strong> (the model’s calculation).</>,
        <>Hits on the screen: <strong data-testid="qb-hits">{hits}</strong>.</>,
        p.f === 100 ? 'Every path is marked: the predicted curve is the smooth single-slit envelope, with no fringes.' : p.f === 0 ? 'No path is marked: full fringes.' : 'The marked electrons fill in the dark fringes; the rest still interfere.',
      ]} />;
      break;
    case 'decohere': {
      const rho = densityMatrix(p.k / 100);
      body = <Lines items={[
        <>Coherence |ρ₀₁| = <strong data-testid="qb-coherence">{rho[0][1].toFixed(3)}</strong>; diagonal ρ₀₀ = ρ₁₁ = 0.5 stay the same.</>,
        <>Fringe visibility 2|c| = <strong data-testid="qb-visibility">{(2 * rho[0][1]).toFixed(2)}</strong>; purity Tr ρ² = {purityOf(rho).toFixed(3)} (1 = pure, 0.5 = fully mixed). The model’s calculation.</>,
        <>Hits on the screen: <strong data-testid="qb-hits">{hits}</strong>.</>,
      ]} />;
      break;
    }
    case 'phase': {
      const P = portProbabilities(p.ph);
      const n = clicks[0] + clicks[1];
      body = <Lines items={[
        <>Phase φ = {p.ph}°: P(port A) = |a₁ + a₂|² = <strong data-testid="qb-pa">{P.A.toFixed(3)}</strong>, P(port B) = <strong data-testid="qb-pb">{P.B.toFixed(3)}</strong> (the model’s calculation; they add to 1).</>,
        P.A > 0.999 ? 'The two arrows point the same way at port A and cancel at port B.' : P.B > 0.999 ? 'The arrows cancel at port A: no particle arrives there.' : 'The arrows partly reinforce at one port and partly cancel at the other.',
        <>Single particles sent: <strong data-testid="qb-clicks">{n}</strong> (A {clicks[0]}, B {clicks[1]}{n ? `; share at A ${(clicks[0] / n).toFixed(2)}` : ''}). Drawn at random from the model with a fixed seed.</>,
      ]} />;
      break;
    }
    case 'bell': {
      const { terms, S } = chsh(p);
      const n = pairs[0] + pairs[1];
      body = <Lines items={[
        <>E(a, b) = −cos({p.a}° − {p.b}°) = <strong data-testid="qb-e">{correlation(p.a, p.b).toFixed(3)}</strong> (the textbook model’s calculation for the singlet state, not data).</>,
        <>CHSH S = {terms.map((t, i) => `${i ? (t.sign > 0 ? ' + ' : ' − ') : ''}${t.label}`).join('')} = <strong data-testid="qb-s">{S.toFixed(3)}</strong>; |S| = {Math.abs(S).toFixed(3)}.</>,
        Math.abs(S) > LHV_BOUND + 1e-9
          ? <>|S| is above 2, the bound any local hidden-variable model obeys, and at most 2√2 ≈ {TSIRELSON.toFixed(3)}, the largest the quantum model allows.</>
          : <>|S| ≤ 2 for these four settings: a local hidden-variable model could match this combination. Try a = 0°, a′ = 90°, b = 45°, b′ = 135°.</>,
        <>Pairs sampled from the model at (a, b): <strong data-testid="qb-pairs">{n}</strong>{n ? `; equal outcomes ${pairs[0]}, different ${pairs[1]}, estimate of E = ${((pairs[0] - pairs[1]) / n).toFixed(3)}` : ''}.</>,
      ]} />;
      break;
    }
    case 'uncertainty': {
      const sx = p.sx * 1e-9;
      body = <Lines items={[
        <>σx = {p.sx.toFixed(2)} nm, σk = 1/(2σx) = {sigmaK(p.sx).toFixed(2)} nm⁻¹, σp = ħ/(2σx) = <strong data-testid="qb-sigmap">{sigmaP(sx).toExponential(3)} kg·m/s</strong>.</>,
        <>σx · σp = <strong data-testid="qb-product">{(sx * sigmaP(sx) / HBAR).toFixed(3)} ħ</strong>: the Gaussian sits exactly at the lower limit ħ/2 (the model’s calculation).</>,
        <>For an electron that is a speed spread of σp/m_e ≈ {fmt(sigmaV(sx) / 1e3, 0)} km/s ({ME.toExponential(4)} kg, CODATA).</>,
      ]} />;
      break;
    }
    case 'box': {
      const E = boxEnergyEV(p.n, p.L);
      body = <Lines items={[
        <>E_{p.n} = n²h²/(8m_eL²) = <strong data-testid="qb-energy">{E.toPrecision(4)} eV</strong> for an electron in a well {p.L.toFixed(1)} nm wide (the model’s calculation).</>,
        <>Ground level E₁ = {boxEnergyEV(1, p.L).toPrecision(4)} eV. Halving L multiplies every level by 4.</>,
        <>The wavefunction has {p.n - 1} node{p.n === 2 ? '' : 's'} inside the well.{p.n > 1 ? ` A drop from n = ${p.n} to n = ${p.n - 1} would give a photon of ${boxTransitionNm(p.n, p.n - 1, p.L).toFixed(0)} nm.` : ''}</>,
      ]} />;
      break;
    }
    case 'tunnel': {
      const { T, R, regime } = transmission(p.E, p.V, p.w);
      const approx = transmissionApprox(p.E, p.V, p.w);
      body = <Lines items={[
        <>Transmission T = <strong data-testid="qb-t">{T.toExponential(3)}</strong>, reflection R = {R.toFixed(4)} (exact rectangular-barrier formula for an electron; the model’s calculation).</>,
        regime === 'below'
          ? <>E &lt; V₀: classically forbidden. Decay length 1/κ = {decayLengthNm(p.E, p.V).toFixed(3)} nm; thick-barrier estimate from the concept page 16(E/V₀)(1 − E/V₀)e^(−2κa) = {approx!.toExponential(3)}.</>
          : regime === 'equal' ? <>E = V₀: the special case T = [1 + m a²V₀/(2ħ²)]⁻¹.</>
          : <>E &gt; V₀: the electron passes over the barrier, yet some of it is still reflected; T = 1 when the width is a whole number of half-wavelengths inside.</>,
        <>Incoming de Broglie wavelength {deBroglieNm(p.E).toFixed(3)} nm.</>,
      ]} />;
      break;
    }
    case 'photo': {
      const r = photoelectric(p.lam, p.phi);
      body = <Lines items={[
        <>λ = {p.lam} nm, f = {(r.f / 1e12).toFixed(0)} THz, photon energy hf = {r.photonEV.toFixed(3)} eV; work function φ = {p.phi.toFixed(1)} eV (an adjustable, illustrative value).</>,
        r.emitted
          ? <>K_max = hf − φ = <strong data-testid="qb-kmax">{r.Kmax.toFixed(3)} eV</strong>; stopping voltage {r.stoppingV.toFixed(3)} V; fastest electron ≈ {(r.vMax / 1e3).toFixed(0)} km/s.</>
          : <>hf &lt; φ: <strong data-testid="qb-kmax">no electrons</strong> leave in this model at any brightness, because each photon acts alone.</>,
        <>Threshold f₀ = φ/h = <strong data-testid="qb-threshold">{(r.f0 / 1e12).toFixed(0)} THz</strong> (λ₀ = {r.lambda0Nm.toFixed(0)} nm). The model’s calculation.</>,
      ]} />;
      break;
    }
  }
  return (
    <div role="status" className="qb-result" data-testid="qb-result">
      {body}
    </div>
  );
}

/** short guided path per entry */
export const STEPS: Record<Entry, string[]> = {
  slit: ['Press “Fire 10” a few times: single dots, no pattern yet.', 'Press “Fire 1000”: the dots pile up along the orange curve.', 'Move the slit spacing: the fringes close up as the slits move apart.'],
  phase: ['Leave φ at 0°: everything arrives at port A.', 'Turn φ to 180°: the arrows at A cancel and B gets everything.', 'Try 90°: the arrows sit at right angles and each port gets half.'],
  whichpath: ['Fire 1000 with no path marked: clear fringes.', 'Raise the marked fraction: visibility falls as 1 − f.', 'At 100% the screen shows the envelope only.'],
  decohere: ['Start at full coherence: tall orange bars, full fringes.', 'Lower the coherence: the off-diagonal bars shrink, the diagonal stays.', 'At 0 the matrix is diagonal and the fringes are gone.'],
  bell: ['Use the preset a = 0°, a′ = 90°, b = 45°, b′ = 135°: |S| = 2√2.', 'Set all four angles equal: |S| drops to 2 or below.', 'Sample pairs at (a, b): the estimate of E approaches −cos(a − b).'],
  uncertainty: ['Make σx small: the momentum curve spreads.', 'Make σx large: the momentum curve narrows.', 'The product stays at ħ/2 for the Gaussian.'],
  box: ['Choose n = 1, 2, 3: one more node each time.', 'Narrow the walls: every level rises as 1/L².', 'Compare L = 1 nm and L = 0.5 nm at n = 1: four times the energy.'],
  tunnel: ['Widen the barrier: T falls steeply.', 'Raise E toward V₀: T rises.', 'Push E above V₀: some of the wave still reflects.'],
  photo: ['Lengthen the wavelength until no electrons leave: the threshold.', 'Shorten it: K_max grows in step with hf.', 'Change φ: the threshold moves.'],
};

export function Guide({ entry }: { entry: Entry }) {
  return (
    <ol className="qb-steps" aria-label={`Guided steps: ${ENTRY_LABEL[entry]}`}>
      {STEPS[entry].map((s, i) => <li key={i}>{s}</li>)}
    </ol>
  );
}
