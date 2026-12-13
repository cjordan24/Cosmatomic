# T-C1 report — simulation framework

**Files (lines)**
- src/shared/simulation/useSimClock.ts (104): named `useSimClock` + default; also `SIM_SPEEDS`, `advanceAccumulator`, `clampSpeed`
- src/shared/simulation/SimShell.tsx (209): **named `SimShell` + default**; also `FidelityBadge`, `FIDELITY_INFO`
- src/shared/simulation/canvas.ts (68): named `useCanvas2D` + default; `backingSize`, `themeColor`, types `CanvasSize`, `Draw2D`
- src/shared/simulation/sim.css (56) (imported by SimShell and SimView)
- src/modes/sim/SimView.tsx (75): default export, no props, reads `#/sim/<slug>`
- src/modes/sim/registry.ts (31): `SIMULATIONS`, `getSimulation`, `duplicateSimulationSlugs`
- src/modes/sim/existing.ts (148): `EXISTING_SIMS`, 12 entries
- tests/science/sim-framework.test.ts (91)

**Tests:** `npx vitest run tests/science/sim-framework.test.ts`: 1 file passed, 13 tests passed.

**tsc:** `npx tsc -b`: no errors in my files. Errors are in files I don't own:
- Missing view modules imported by T-C5 spec files: chemistry/KineticsView, earth/PlateView, evolution/{Population,Selection}View, physics/{DecayView,IdealGasView,BernoulliView}
- `src/ui/Librarian.tsx` imports `@/shared/librarian/engine`, which does not exist yet

**Sources added:** none. existing.ts only uses ids already in sources.ts (the test checks each one with `getSource`).

**Limitations**
- In existing.ts, `concepts: []` on every entry; concept slugs were not yet known.
- Existing summaries and limitations come from each view's header comment and on-screen notes.
- I report fidelity as I judged it. Coriolis, parcel-lifting and lennard-jones-fluid are `qualitative` because their views label them illustrative or qualitative.
- Extra existing slugs: action-potential, pn-junction, lennard-jones-fluid (`#/atomic/phases/lj`), heat-engines.
- The useCanvas2D return type is `RefObject<HTMLCanvasElement | null>` (React 19).
- The clock pauses if reduced motion is switched on mid-run.
- The concept links show the slug as text; they do not look up concept titles.
- No `_demo` folder was created.

**Requests to orchestrator**
1. In App.tsx, add `mode === 'sim'` → lazy `@/modes/sim/SimView` (default export, no props).
2. T-B*: add `simulations` back-links to the concepts for the 12 existing slugs. If wanted, I can fill `concepts` in existing.ts once slugs are fixed.
3. Confirm the T-C5 spec files are re-exported through `additional/specs.ts`, which is the only file the registry imports.
