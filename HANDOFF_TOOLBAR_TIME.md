# Handoff: toolbar fix and Time journey source rulings (2026-12-24)

Older background: `HANDOFF_PHASE32.md` (release steps, live sites). This file is newer where they differ.

## State
- Branch `fix/toolbar-cutoff`, made from `main` at `161f6f8`. **Four commits, pushed to `origin/fix/toolbar-cutoff` on 2026-12-24 at the owner's request.** The owner then said to deploy; the release record is at the end of this file once it is done. The live sites (https://voyager-ventures.vercel.app, https://cosmatomic.vercel.app) still have the old toolbar.
- The Time journey is still hidden. The source ruling is applied to its code in the third commit: six files in `src/modes/environments/time/`, `tests/science/time-journey.test.ts`, `tests/e2e/time-journey.spec.ts`, `research/time/VERIFICATION.md` and this file.
- The first two commits:
  1. Toolbar (`c927467`): `src/ui/TopBar.tsx`, `src/ui/theme.css`, `tests/e2e/toolbar-fit.spec.ts` (new).
  2. Research (the commit after it, which also holds this file): `research/time/README.md` (two lines added), `research/time/VERIFICATION.md` (new), `research/time/evidence.json` (new).
- `screenshots/phase-32` to `phase-35` were untracked before this work; leave them so.

## 1. Toolbar: done and tested
Tools ran past the right edge of the window, on Explore, Index and Sources as well as the mode pages.
- Under 1200 px: modes fold into one menu, tools into ☰. 1200–1439 px: tools in ☰. 1440–2199 px: tools are icons. 2200 px and up: tools show their names. Phones (900 px and under) unchanged.
- Every page now uses the compact bar (`topbar many-chips`).
- Checks: type-check, build and data validation clean; full local browser suite 336 passed, 4 skipped (the hidden journey's own tests); unit tests 2,340 / 2,340. One unit test that measures speed failed once while the browser suite was running, then passed on an idle machine.
- The browser tests ran from a scratch copy so they could not overwrite tracked screenshots. The suite has not been run against either live site with this change.

## 2. Time journey sources: ruled and applied, still hidden
- The owner said to "rule against any sources that can't be verified". The assistant applied that to all 12 borderline sources: their quotes were found, but none is a source type the brief clearly accepts.
- Of 49 claims: 30 keep their wording, 8 are reworded, 11 are cut. Wording is in `VERIFICATION.md` ("Owner's ruling") and in `final` / `finalWording` in `evidence.json`; for the five rewordings without `finalWording`, use `proposal`.
- **This is not an independent review.** The same assistant chose, judged and rechecked the sources.

- Applied on 2026-12-24; text that depended on a cut claim is listed in `VERIFICATION.md`. Type-check clean, unit tests 2,341 / 2,341, data validation clean. In a scratch copy the journey's own browser tests passed with it switched on, and the hidden test passed with it off. The full browser suite was not rerun.

Left before the journey can be shown: independent review; source records through the pipeline (`R*.json`, `verify31.py`, `gen31.py`); replace the "Pending source verification" and "Review draft" lines; then the steps in `research/time/README.md`.

## 3. Small faults seen on the live site: fixed (fourth commit)
- `#/time/relativistic-clocks`: the "Central body" menu ran about 54 px past its panel at 1265 px. A select in a simulation control row may now shrink (`sim.css`).
- Phone, `#/biologic/body` and `#/biologic/proteins`: the heading and credit lay over the 3D model. On phones the heading now sits above the model (`stage-split`, `stage-fill`, `stage-head-over` in `theme.css`), and "Open in 3D" sits at the foot of the stage on the left (`low` on `S9Link`). Desktop is unchanged.
- Phone, spectral pages: the details button ("Parameters & measurements" on `#/spectral/lab`) now sits beside the Views hub, not under it (`theme-glass.css`).
- Test: `tests/e2e/small-faults.spec.ts` (4).
- Checks: type-check, build and data validation clean; unit 2,341 / 2,341; full local browser suite from a scratch copy, four parallel parts: 338 passed, 4 skipped (the hidden journey), 2 failed and then passed twice each on an idle machine. Test 148 (universe map tour) timed out under the parallel load. Test 77 needs a commit id, which a scratch copy without `.git` lacks; it passed once the build was given one.

## Open with the owner
- The owner has approved each push, merge and production deploy separately. Merging to `main` publishes cosmatomic.vercel.app by itself.
