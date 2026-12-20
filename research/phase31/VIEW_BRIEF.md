# Phase 31 simulation views — builder brief

Repo: `/Users/astro-man/Desktop/voyager ventures/Cosmatomic-phase31` (a git worktree; do NOT run git commands, do not commit).
Node: `export PATH=~/.local/bin:$PATH`. Typecheck: `npx tsc -p tsconfig.app.json --noEmit --incremental false`.
Model tests: `npx vitest run tests/science/phase31-models.test.ts`.

## You own ONLY the view files listed in your assignment (new `*View.tsx` files in one folder).
Do not edit models (`*Model.ts`, `perceptionStats.ts`), `specs.ts`, tests, shared UI, CSS files or any other file. If a model
lacks something, compute it inside your view from the model's exports, or put it in your final report. Do not add
dependencies. Do not use localStorage, sessionStorage, IndexedDB, cookies or network calls.

## Read first (conventions are the contract)
- `src/shared/simulation/contract.ts` (SimShell props, useSimClock, ControlDef, Readout, Preset, Stage)
- `src/modes/sim/physics/DecayView.tsx` (a complete example: spec lookup, SimShell, useSimClock, useCanvas2D, LinePlot, aria)
- `src/ui/plots.tsx` (LinePlot / ScatterPlot props), `src/shared/simulation/canvas.ts` (useCanvas2D, themeColor)
- your folder's `specs.ts` and models (the doc comments state the science and the limits)

## Rules
- Each view: `const spec = SPECS.find((s) => s.slug === '<slug>')!;` then `export default function XView()` rendering
  `<SimShell spec={spec} …>` with the canvas/SVG as children. SimShell already shows the title, fidelity badge, limitations,
  equations and sources: don't repeat them.
- **No new scientific claims in the view.** Text you write is limited to instructions ("press space when…"), labels of
  controls/axes/readouts, and `annotations` that describe what is on screen or restate the spec/model doc comments. Every
  number shown is either a user input, a computed model output, or a value stated in the spec/model comments (e.g. the GPS
  semi-major axis 26,560 km, Process-S constants 18.2 h / 4.2 h / 0.67 / 0.17 / 0.12). Illustrative inputs are labelled
  “illustrative”. Where concept text is needed (e.g. interpretation summaries), read it at runtime from the knowledge
  registry: `import { getConcept } from '@/shared/knowledge'` and show `getConcept(slug)?.summary`.
- Units on every slider and readout. `role="img"` + an `aria-label` that states the current state in words on every canvas/SVG.
- Reduced motion: `useSimClock` handles autoplay; any other animation (requestAnimationFrame, CSS) must stop when
  `useVoyager((s) => s.settings.reducedMotion)` is true.
- Must work at 390 px wide (phone): canvases scale to width (`style={{ width: '100%' }}` / aspect-ratio), no fixed widths > 360 px
  except LinePlot's internal viewBox width (it scales).
- Self-experiments (reaction time, reproduction, Müller-Lyer): results live in React state only; a "Clear results" button;
  the first annotation says the results never leave the tab. Keyboard AND pointer/touch input. Use `performance.now()`.
- Keep each view under ~250 lines. Use theme variables (`var(--accent)`, `var(--text-dim)`) and existing classes
  (`sim-canvas`, `chip`, `note`).

## Finish
Typecheck must be clean and the model tests must still pass. Final message: files written, anything you could not do, any model
gap you hit. Nothing else.
