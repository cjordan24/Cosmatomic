# Phase 31 handoff 2: top-bar regression fixed, desktop entry point added

Branch: `phase31/four-environments` (worktree `Cosmatomic-phase31`, from main `d6f45f3`).
**No commits yet. Nothing pushed, merged or deployed.**

Labels: **VERIFIED** = checked in a session. **REPORTED** = agent self-report, not re-checked. **UNKNOWN** = not done or not checked.

Handoff 1 (`HANDOFF_PHASE31_1.md`, same folder) still holds for research, audits, the views, and the list of files changed. This handoff records only what changed after it.

## VERIFIED

- **Phase 31 Playwright spec** (`tests/e2e/phase31.spec.ts`): 12 of 12 pass on a fresh build. Covers: landing portals, the four hubs (with the status legend), one simulation per environment, the traditions timeline, an unknown sub-route, a 390 px no-overflow check on the perception hub, and the Index entry point.
- **Vitest** (`npx vitest run`): 112 files, 1549 of 1549 tests pass. Run after the Index change.
- **Build** (`npm run build`): passes (exit 0) after the Index change. The build runs `tsc -b`, so app and test typecheck pass.
- **Full Playwright suite on the current build (includes the Index change)**: 163 of 163 pass (exit 0, 13.6 min). Log: `/private/tmp/claude-501/s/755334116949/scratchpad/e2e-final2.log`.
- The earlier full run (162 of 162, before the Index change) is superseded by this one.
- **The 20 older specs** that failed on the first full run (phase11–14, 20–26) pass after the top-bar fix.

## Changes since handoff 1

1. **Regression fixed in `src/ui/TopBar.tsx`.** Phase 31 had added a fifth top-level chip (`BEYOND`) to the desktop nav. At 1440 px it pushed `.topbar-actions` past the bar's right edge, which failed a layout check in 20 older specs.
   - The desktop environment chip now renders only while the current mode is an environment (`isEnvironment(mode)`). It lists the four environments so you can switch between them.
   - The mobile `mode-menu` still lists all four.
2. **Desktop entry point added in `src/modes/index/IndexView.tsx`.** Under the Index tabs, a row of four links (`aria-label="Environments"`) goes to each environment hub. It shows on every Index tab. The top bar is unchanged.
   - From Atomic, Cosmic and the other modes, the four environments are reached from the landing portals or the Index page.
3. **New spec** `tests/e2e/phase31.spec.ts`. It had a labelling bug in its first draft (portal buttons use full titles such as "Enter Alternate Dimensions"), since fixed. The Index entry test was added last.

## UNKNOWN / not done

1. **Browser visual review** of the new views, portals and Index row. Playwright checks are assertions only. Mobile overflow is checked on the perception hub only.
3. **Bundle size** not measured against the pre-Phase-31 baseline. Confirm environment views and sims are separate lazy chunks.
4. **Screenshot side effect**: the e2e runs modify tracked files in `screenshots/phase-01/` (`captures.json` and PNGs). These are not Phase 31 work. Recommend `git checkout -- screenshots/phase-01` before committing. Not done.
5. **Docs not updated**: `research/phase31/MANIFEST.md`, roadmap row, ARCHITECTURE, KNOWN_LIMITATIONS, SCIENTIFIC_MODELS, BUILD_LOG, STATUS_REPORT, sources doc.
6. **Content gaps and weak sources**: carried over from handoff 1 (time-near-black-holes has no evidence and one intermediate sentence; weaker-bar sources; R8 and R10 gaps).
7. **Overlap check** with `expansion/knowledge-index-librarian` (`02153b0`) not done.
8. **Desktop trade-off**: from Atomic, Cosmic and the other modes, the top bar offers no environment entry. Accepted for now; revisit if you want a bar entry.

## Commands

- Build: `npm run build`
- Full e2e: `npm run test:e2e` (about 14 min, one worker; run in background)
- Phase 31 spec only: `npx playwright test --config tests/e2e/playwright.config.ts tests/e2e/phase31.spec.ts`
- Unit tests: `npx vitest run`
- The e2e server runs `vite preview` on the built `dist/`. **Rebuild before e2e after any source change**, or the run tests stale code.

## Next steps (in order)

1. Browser look at each new view, each hub, the portals, and 390 px for every environment (not just perception).
2. Measure bundle growth against baseline; confirm lazy chunks.
3. Revert `screenshots/phase-01/` (recommended).
4. Docs: MANIFEST, roadmap row, and the list in item 4 above.
5. Local commits per stage on `phase31/four-environments`. Never push or merge.
6. Final report using the 14-section checklist in the brief.
7. Re-run vitest and the full e2e suite if any source changes.

## RESUME

Branch `phase31/four-environments`, worktree `Cosmatomic-phase31`. Start at Next step 1. Everything under VERIFIED is true as of this handoff. Anything under UNKNOWN must be checked before it is reported as done.
