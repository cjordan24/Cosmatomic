# Phase 31 handoff 3: visual review and fixes, docs

Branch: `phase31/four-environments` (worktree `Cosmatomic-phase31`, from main `d6f45f3`). Local only: not pushed, merged or deployed.

Labels: **VERIFIED** = checked in this session. **REPORTED** = from a tool or agent output, not re-checked. **UNKNOWN** = not done or not checked.

## VERIFIED

- **Full Playwright suite:** 163 of 163 pass (13.6 min) on the build before the regression tests were added. Log: `/private/tmp/claude-501/s/371338491790/scratchpad/e2e-run3.log`.
- **Phase 31 spec** (`tests/e2e/phase31.spec.ts`): 17 of 17 pass (12 from handoff 2, plus 5 regression tests added this session).
- **Vitest:** 112 files, 1549 of 1549 pass. **`tsc -b`** clean. **`npm run build`** passes (last build after the last source change).
- **Route crawl:** all 46 hub, simulation and page loads at 1440 px and 390 px: no page errors, no console errors, no horizontal overflow, no "not found", and the environment chip matches the route.
- **Top bar, fix 2:** on all four hubs the icon row now ends at x=1426 px at 1440 px (was 1761–1812). Environment chip shows the right name on every environment route.
- **Visual fixes, fix 1** (each checked at full size or by contact sheet, and each covered by a Phase 31 spec test):
  - Landing source caption no longer overlaps the new ENTER buttons (clearance 72–115 px at 1000, 1280, 1440 and 1920 px wide).
  - Slider readouts print to four significant figures (was e.g. `4.3049620499`).
  - Timeline: 1000 BCE tick removed; labels no longer collide.
  - Reaction-time and Müller-Lyer status text in flow at 390 px (was covering the chips).
- **Bundle, fix 3** (Vite build output, `d6f45f3` against this branch): entry chunk 849.41 → 851.37 kB raw, 214.63 → 215.36 kB gzip. CSS 42.18 → 45.99 kB. Environment content, sims, timeline and registries are lazy chunks.
- **Screenshot side effect, fix 4:** 346 tracked files under `screenshots/` restored with `git checkout -- screenshots`. Nothing tracked remains modified there.
- **Overlap check, fix 7:** the expansion commit `02153b0` is already an ancestor of this branch. The 70 Phase 31 concept slugs and titles have no collisions with the 146 existing concept slugs. One shared phrase (`gravitational-time-dilation` vs `special-relativity-time-dilation`), different concepts.
- **Pre-existing overflow:** the `#/index` top bar is wider than 1440 px on the pre-Phase-31 build too (actions end at 1690 px).

## REPORTED

- Research quote checks (fresh cache): R1 140/140, R2 162/162, R3 169/169, R4 151/151, R5 116/116, R6 167/167, R7 151/151, R8 133/133, R9 66/66, R10 66/66 (after clearing one cached PMC challenge page; not bypassed). From handoff 1.
- Support audits A1–A4 applied via `overrides.json`. The orchestrator spot-checked 12 A1, 12 A2 and 8 A4 rewrites, and the A3 records findings. Not every rewrite was checked by hand.
- The GPS preset of the relativistic-clocks view shows +38.4 µs/day (gravity +45.7, speed −7.2). Matches the hand calculation in handoff 1 and the on-screen readout at the GPS preset.

## UNKNOWN / not done

1. **The five new regression tests were not run against the pre-fix build**, so I have not seen them fail there.
2. **Mobile:** the shared "Simulation ›" drawer button overlaps some sims' text or controls at 390 px (seen on reaction time, Müller-Lyer, two-process, Schrödinger's cat). Shared `SimShell`, not changed. Recorded in KNOWN_LIMITATIONS.
3. **Traditions pages at 390 px:** checked for overflow and errors only, not by eye.
4. **Real devices, screen readers, GPU rendering:** not tested. Headless Chromium with SwiftShader only.
5. **Content gaps, fix 6:** recorded as limits, not fixed. `time-near-black-holes` has no evidence and one-sentence intermediate and advanced levels. R8 gaps (no Egypt coverage, no Gilgamesh tablet-XI date, no monomyth term, no Europe-wide execution total, no timeline records for the Hebrew Bible compilation, Christianity, Islam or Templo Mayor). R10 gaps ("holiday paradox" not found in a peer-reviewed page; two Springer-only sources cited second-hand; Wittmann & Lehnhoff 2005 not opened; Vierordt 1868 read through an abstract). Weaker-bar sources listed in `MANIFEST.md`.
6. **14-section final-report checklist:** referenced by handoffs 1 and 2 as "in the brief", but not found in this repo (`research/phase31/BRIEF.md` has no such checklist).
7. **Commits, fix 8:** not yet made at the time this file was written. Planned: one commit for the build and fixes (the build was never committed, so hunks can't be split cleanly by stage), one for docs.

## Docs updated this session

`research/phase31/MANIFEST.md` (new), `DEVELOPMENT_ROADMAP.md` (row 31), `ARCHITECTURE.md` (environments section), `KNOWN_LIMITATIONS.md` (Phase 31 block), `SCIENTIFIC_MODELS.md` (section 84, 14 models), `DATA_SOURCES.md` (Phase 31 sources), `STATUS_REPORT.md` (status note), `BUILD_LOG.md` (Phase 31 entry).

## Resume

Branch `phase31/four-environments`. Start at unknown 1 (run the new tests against the pre-fix build if you want evidence they fail there). Commits are not yet made.
