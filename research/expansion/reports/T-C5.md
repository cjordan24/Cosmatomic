# T-C5 report — additional simulations

**Files (lines)**
- `src/modes/sim/evolution/`: populationModel.ts 56, PopulationView.tsx 150, selectionModel.ts 64, SelectionView.tsx 106, specs.ts 41
- `src/modes/sim/physics/`: decayModel.ts 43, DecayView.tsx 95, idealGasModel.ts 61, IdealGasView.tsx 117, bernoulliModel.ts 40, BernoulliView.tsx 167, specs.ts 62
- `src/modes/sim/chemistry/`: kineticsModel.ts 52, KineticsView.tsx 109, specs.ts 24
- `src/modes/sim/earth/`: plateModel.ts 75, PlateView.tsx 140, specs.ts 22
- `src/modes/sim/additional/specs.ts` 8: concatenates the four folder SPECS, export name kept
- `tests/science/sim-additional.test.ts` 226

**Tests:** `npx vitest run tests/science/sim-additional.test.ts` printed 1 file passed, 46 tests passed, 0 failed. They cover analytic results for all seven models (logistic, LV invariant and period, HW and selection, seeded decay and drift, gas laws, Kc/Le Chatelier/Arrhenius, Bernoulli/Archimedes), plus a server-side render of every view.

**tsc:** `tsc -p` scoped to my files exits 0, with no errors. Full `npx tsc -b` fails only on `src/modes/sim/atmosphere/jetstream.ts(19)`, a syntax error in T-C4's file, not mine.

**Sources added:** none. Cited existing `codata-2018` for R = N_A·k_B in ideal-gas and reaction-kinetics. Every other sim has `sources: []`.

**Fidelity:** plate-tectonics is `conceptual`; the other six are `quantitative`.

**Concept slugs used:**
- Exist now: exponential-growth-decay, differential-equations, probability-basics, radioactive-decay-and-half-life, ideal-gas-law, bernoulli-and-continuity, buoyancy-flotation, plate-tectonics, plate-boundaries, earthquakes, volcanoes, mountain-building
- Not yet present (B2/B1 to create or rename): logistic-growth, predator-prey, natural-selection, hardy-weinberg, genetic-drift, reaction-rates, chemical-equilibrium, le-chateliers-principle, activation-energy

**Limitations**
- SimShell shows time as "t = … s". Population, decay and selection use model time units or generations, so the readouts give the correct unit separately.
- Kinetics sub-steps RK4 (≤ 400 sub-steps per step). The T range is 260–360 K and Eₐ is ≤ 100 kJ/mol to stay stable.
- Plate cross-sections are cartoons.
- Not checked in a browser; only the server-side render was tested.

**Requests to orchestrator**
1. Add verified sources (I own no sources file):
   - a USGS plate-boundary page for plate-tectonics
   - a Bernoulli/buoyancy reference
   - a population-genetics text
2. Consider an optional `timeUnit` on `SimShellProps` (contract change).
3. tsc -b writes buildinfo into the main tree (node_modules is a symlink).
