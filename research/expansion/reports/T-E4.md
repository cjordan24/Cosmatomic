# T-E4 Librarian UI — report

**Files**
- `src/ui/Librarian.tsx`: created, 360 lines. Default export is the lazy-loadable component. Named pure helpers: `highlightSegments`, `groupResult`, `isEmptyResult`, `isOpenShortcut`, `chipsFor`, `TYPE_ORDER`, `TYPE_LABEL`, `EXAMPLE_QUERIES`.
- `src/ui/librarian.css`: created, 68 lines. All classes use the `lib-` prefix and the theme variables.
- `tests/science/librarian-ui.test.ts`: created, 85 lines.
- `research/expansion/reports/T-E4.md`: this file.

**Tests**
- `npx vitest run tests/science/librarian-ui.test.ts`: Test Files 1 passed (1); Tests 10 passed (10).

**tsc** (`npx tsc -b`)
- 0 errors in my files.
- My calls to `interpret(query, corpus)` and `buildCorpus()` type-check against T-E1's `engine.ts` and `corpus.ts`; no mismatch with the contract.
- 9 errors in files I don't own, all TS2307 for views that don't exist yet:
  - `src/modes/sim/chemistry/specs.ts`: `./KineticsView`
  - `src/modes/sim/earth/specs.ts`: `./PlateView`
  - `src/modes/sim/electricity/specs.ts`: `./CircuitBuilderView`, `./MagneticFieldView`, `./AcDcView`, `./RcCapacitorView`
  - `src/modes/sim/physics/specs.ts`: `./DecayView`, `./IdealGasView`, `./BernoulliView`

**Sources added:** none.

**Behaviour**
- Opening and closing:
  - Ctrl/⌘+K toggles the Librarian (no Alt or Shift); the `librarian:open` event opens it.
  - Esc, the backdrop and the close button close it, and focus returns to where it was.
  - Renders `null` while closed. The `/` shortcut is untouched.
- Accessibility: dialog with `aria-modal`, Tab focus trap, combobox/listbox with `aria-activedescendant`, and a live status line showing intent, level and result count.
- Results:
  - Order: direct, then compare, then the doc-type groups, then related.
  - Duplicates are removed; ↑/↓ wrap around.
  - Enter navigates only when the result matches the current input. Nothing navigates on its own.
- Reduced motion turns off the animations and smooth scrolling.

**Limitations**
- `LibDoc` has no fidelity field, so the fidelity chip appears only if a doc happens to carry `fidelity`. Level chips work.
- I did not run the `EXAMPLE_QUERIES` through the real engine, and I did no browser or manual UI test.

**Requests to orchestrator**
1. Mount `const Librarian = lazy(() => import('@/ui/Librarian'))` inside `<Suspense fallback={null}>`. The top-bar button should call `window.dispatchEvent(new Event('librarian:open'))`.
2. Proposed contract change: add `fidelity?: Fidelity` (from `knowledge/schema.ts`) to `LibDoc`, filled by `corpus.ts` for simulation docs.
