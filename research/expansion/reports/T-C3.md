# T-C3 report — electricity sims

**Files** (`src/modes/sim/electricity/`): circuit.ts 124, magnetic.ts 37, acdc.ts 41, rc.ts 49, flow.ts 74, draw.ts 129, specs.ts 112, CircuitBuilderView.tsx 183, MagneticFieldView.tsx 184, AcDcView.tsx 124, RcCapacitorView.tsx 158; `tests/science/sim-electricity.test.ts` 157.

**Test:** `npx vitest run tests/science/sim-electricity.test.ts` → Test Files 1 passed (1), Tests 20 passed (20). Covers series/parallel equivalents, MNA, balanced bridge, KCL and power balance, μ₀ = 1/(ε₀c²), wire B and its direction, solenoid B, AC rms and mean power, the RC τ and 63 % point, stepping vs analytic, Euler convergence, and electron flow running opposite to conventional current. A throwaway SSR render of all 4 views passed (`role="img"` present); I deleted it afterwards.

**tsc:** `npx tsc -b` has 0 errors in my files. The only errors are syntax errors in `src/modes/sim/atmosphere/jetstream.ts` (T-C4's file). A scoped `tsc -p` over electricity + test is clean.

**Sources:** none added. Cited ids already in the index:
- `johnson-fundamentals-ee`: I opened §3.6, §3.8, §3.11 and §3.15 on 2026-12-13.
- `ellingson-2018-vol1`: I opened §7.5 and §7.6 (LibreTexts) on 2026-12-13.

OpenStax pages were read but not cited, because sources.ts notes that OpenStax forbids AI ingestion.

**Fidelity:** all 4 `quantitative`.

**Concept slugs used:** electric-circuits, ohms-law, kirchhoffs-laws, series-and-parallel-circuits, electric-current, magnetic-field, electromagnetism, alternating-current, electric-power, capacitance, exponential-decay.

**Limitations:**
- The circuit builder offers 4 fixed topologies, including a Wheatstone bridge. Wiring is not free-form.
- Marker speed shows only the direction and the relative current. It is not the drift velocity.
- The solenoid shows only the ideal interior field. The exterior lines are a labelled sketch.
- AC time is slowed down.
- The RC analytic overlay uses the current slider values.

**Requests to orchestrator:**
1. Extend `usedFor` for `johnson-fundamentals-ee` to add ch. 3: §3.6 series/parallel, §3.8 RC ODE, §3.11 rms/power, §3.15 node method. Its citation says "chapters 5–6".
2. Extend `usedFor` for `ellingson-2018-vol1` to add §7.5 wire field H = φ̂I/(2πρ) and §7.6 straight-coil H ≈ NI/l.
3. Reconcile the concept slugs above with B1 and B4.
4. T-C4: fix the syntax error in jetstream.ts.
