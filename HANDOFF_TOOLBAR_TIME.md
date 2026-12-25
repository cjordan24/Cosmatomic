# Handoff: toolbar fix, small faults and Time journey source rulings (2026-12-24) — RELEASED

Older background: `HANDOFF_PHASE32.md` (release steps, live sites). This file is newer where they differ.

## Next
1. The Time journey is still hidden. Before it can be shown: an independent review of `research/time/VERIFICATION.md` against the journey's text; source records through the pipeline (`R*.json`, `verify31.py`, `gen31.py`); replace the "Pending source verification" and "Review draft" lines; then the steps in `research/time/README.md`.
2. This file's release record is on branch `handoff/toolbar-release` (pushed, not merged, because a merge to `main` republishes cosmatomic). Merge it with the next release, or start new work from it.

## State
- **Released 2026-12-24 at the owner's request.** PR #12 merged to `main` as `09c51cd`.

| Site | Production deployment | Roll back to |
| --- | --- | --- |
| voyager-ventures.vercel.app | `voyager-ventures-boym9afpt` | `npx --yes vercel promote voyager-ventures-p3ee9w0fi` |
| cosmatomic.vercel.app | `cosmatomic-caa14ovac` (published by the merge) | `cosmatomic-iv6t00cip` |

- Live suite against voyager-ventures, four parallel parts: 337 passed, 4 skipped (the hidden journey), 3 failed and then passed when run alone (148 universe map tour, 32-S9 atomic, 32-16 traditions society: timing, with five browser runs sharing the machine). On cosmatomic only `small-faults`, `toolbar-fit` and `time-journey` were run: 26 passed, 4 skipped.
- The Time journey is still hidden on both sites. The source ruling is applied to its code (third commit).
- Four commits on `fix/toolbar-cutoff`: toolbar (`c927467`), research (`dcee7aa`), ruling applied (`26917ff`), small faults (`6a3b11b`).
- `screenshots/phase-32` to `phase-35` are untracked; leave them so.
- Browser tests were run from a scratch copy outside the project, so tracked screenshots were not rewritten. A scratch copy has no `.git`: give its build `VERCEL_GIT_COMMIT_SHA`, or test 77 fails on "commit unknown".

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
- Nothing is waiting. The owner approves each push, merge and production deploy. Merging to `main` publishes cosmatomic.vercel.app by itself.
