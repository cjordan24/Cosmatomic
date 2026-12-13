# Handoff: Expansion Wave 7 → Wave 8 (2026-12-13)

## ▶ RESUME HERE
**Stage complete (with planned remainders):** Wave 7, source repair of the 84 concepts W6 deferred. Your decisions stay in force: the expansion lands on `main` **after Phase 29 commits** (it has: `38dc3c6`), the **main-tree session** does the final merge, **merge commit** (not squash), docs under `research/expansion/`, **no entity-kind filter**.

Done and verified:
- **`main` merged again** (`27fc50d`, Phase 29 = `38dc3c6`). Clean, no conflicts, no source-id collisions.
- **283 new readable sources** (`src/shared/knowledge/sources/w7-repair.ts`) for the 84 concepts; unreadable front pages / indexes removed from concepts that cited them (`psu-meteo3` off mid-latitude-cyclones, `codata-2018` and `iau-2015-b3` landing pages, etc.). Primary historical scans were kept.
- **Re-audit of 2,008 sentences** by 8 auditors: 1237 supported, 512 fix, 170 framing, 81 drop. **I re-fetched 385 pages in a fresh cache and re-ran every quote:** 1,728 of 1,749 SUPPORTED/FIX quotes pass; the 21 failures are one blocked host (below), not bad quotes.
- **Applied:** 468 FIX, 73 DROP, 10 history re-points, 84 source lists, plus 20 hand edits (equations for natural selection, Rossby number, thermal wind, saturation vapour pressure; three unsourced equations removed; summaries re-shortened).
- Playwright phase28, phase10, phase8: 18 pass. Browser pass of 5 edited concept pages: 0 console errors.

**Next (Wave 8), pick in this order:**
1. **Held sentences (75):** 54 rest on Boston University PY106 pages (excluded: https robots.txt says `Disallow: /`), mostly `alternating-and-direct-current` (15), `electric-field` (9), `faradays-law-of-induction` (6). Find other readable pages (HyperPhysics, Fitzpatrick UT Austin, physics.info), re-audit those sentences, apply. 21 rest on three NOAA JetStream pages that answered my fetcher with HTTP 202 (rate limit); retry later from a fresh cache, then run `apply7.py` again (see below). List: `reports/W7-sources/out/_held.json`.
2. **Thin levels:** 11 levels are under 120 chars (cellular-respiration, fermentation, photosynthesis, mitosis, meiosis, dna-structure, action-potential, synaptic-transmission, earthquakes, earth-energy-budget, cell-cycle advanced). Rewrite them from the now-readable pages.
3. **Content W7 had to drop** (81 sentences; e.g. buoyancy examples, vis-viva, Henderson–Hasselbalch, Wright–Fisher drift equation, MIT 6.002 lumped-circuit material). Optional: source and restore.
4. **38 W6 equation/validity leftovers** in the 62 concepts applied in W6 (`reports/W6-prose/out/_left.json`).
5. Then the merge into main is the main-tree session's job.

## What W7 did **not** do / caveats (read before trusting the prose)
| Claim | Trust |
|---|---|
| Every applied quote is on its cited page | VERIFIED: orchestrator re-fetched, fresh cache, robots.txt first (`out/_verify.json`); 0 failures outside the held 21 |
| A quote carries its whole sentence | REPORTED: quotes are ≤ 30 words. Spot check of 12 random applied FIX verdicts: 7 clear, 4 clear after I probed the page, **1 overreach** (second-law "isolated system"), fixed by hand. Expect roughly 1 in 12 to over-reach |
| The 21 NOAA-dependent verdicts are right | **Unknown to me.** Auditors read the pages earlier; my fetch got HTTP 202. Not applied |
| The 54 BU-dependent verdicts | Not applied (source excluded); the sentences keep their old W5 text, which is **unsourced** |
| New sources' author info | `authorBio: null` for all 283 (not checked) |
| Judgement calls on sources I accepted | Kuphaldt *Lessons in Electric Circuits* (ibiblio), Google Patents text of US 3,138,743, Kimball Biology on LibreTexts (J. Kimball's own book, not OpenStax; the index already cited it), a UMD student-media page for the Rayleigh number (`umd-trend-rayleigh-benard`), schoolphysics (Gibbs), HistoryofInformation.com (Shannon). Review these before merge if you want a stricter bar |
| Rydberg energy | Prose says 13.605 693 123 eV (CODATA 2022, rounded); `src/core/constants/constants.ts` has the 2018 digits (…122 994). Main-tree session may update the constant |
| Two numbers changed by repair | Pu-238 half-life "about 88 years" (NASA page; 87.7 only in a PDF); p-p cycle "about 25 MeV" (HyperPhysics; the PDG 26 MeV page is unreadable) |

## State (trust labels)
| Claim | Trust | Evidence |
|---|---|---|
| Branch `expansion/knowledge-index-librarian`; W6 `82298fd`; merge of main `27fc50d`; W7 commit subject "Expansion W7: …" | VERIFIED | `git log` |
| 146 concepts, 0 unsourced, 0 without advanced level, 0 empty levels, 0 summaries > 160 | VERIFIED | counted from code after the last edit |
| tsc app and node `--noEmit --incremental false` exit 0 | VERIFIED | run after the last edit |
| Full suite 109 files, 1503/1503 | VERIFIED | `npx vitest run` |
| `npm run data:validate` all OK | VERIFIED | run after the merge and again before the build (0 error lines) |
| Bundle: main `index-*.js` 849,189 B (= post-merge baseline); knowledge chunk 525,676 B lazy; sampled new concept phrases ("slips away almost unnoticed", "Clausius") in the knowledge chunk only | VERIFIED | `vite build` |
| Playwright phase28 (3), phase10 (8), phase8 (7) pass | VERIFIED | `npx playwright test --config tests/e2e/playwright.config.ts phase28 phase10 phase8`; `git checkout -- screenshots` afterwards |
| Browser: kirchhoff-circuit-laws, jet-stream, natural-selection, genetic-drift, earth-layers render with sources, 0 console errors | VERIFIED | headless Chromium on `vite preview`, fresh `about:blank` per route |
| Main `Cosmatomic` tree untouched | VERIFIED | all edits under `Cosmatomic-expansion/`; main read via git only |

## What W7 changed
- **Code:** `src/shared/knowledge/sources/w7-repair.ts` (new, 283 sources) + one line in `sources/index.ts`; concept files under `src/shared/knowledge/concepts/*.ts` (prose, equations, `sources` lists, history sources).
- **Tools** (`research/expansion/tools/`): `pagetext.py` (cache path now `PAGETEXT_CACHE`; rejects non-200 responses), `verify7.py`, `apply7.py` (applies quote-verified FIX/DROP inside each concept's block; held verdicts go to `out/_manual.json`), `gen_sources7.py` (writes `w7-repair.ts`, skips unreadable pages, `--exclude ids`). **apply7 is not idempotent:** `git checkout -- src/shared/knowledge/concepts` before re-running it, and note the 20 hand edits are not scripted.
- **Records:** manifest §5/§6; `reports/W7-sources/` (BRIEF, in/, out/, `W7-summary.md`, `out/_held.json`, `out/_excluded-sources.txt`).

## Verification block: run BEFORE trusting this file
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current            # expect: expansion/knowledge-index-librarian
git log --first-parent -3 --format='%h %s'        # expect: <W7 commit> "Expansion W7: …", 27fc50d "Merge main (38dc3c6…", 82298fd "Expansion W6: …"
git status --short                   # expect: empty
git diff --stat 27fc50d HEAD | tail -1   # expect: 42 files changed, 59365 insertions(+), 545 deletions(-)
npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?   # expect 0. Do NOT use tsc -b
npx vitest run 2>&1 | grep -E "Test Files|Tests "                     # expect 109 files, 1503 tests passed
```
If any line differs, **stop** and read `git status` and `git diff` first. If `main` has moved again, merge it in before anything else and re-run `data:validate`, phase28/10/8.

## Paste-ready resume prompt (after /clear)
> Resume the COSMOMATIC scientific expansion after Wave 7. Read `Cosmatomic-expansion/research/expansion/HANDOFF_EXPANSION_W7.md`
> (run its verification block first), then `research/expansion/reports/W7-sources/W7-summary.md` and manifest §5/§6.
> Wave 8 = (1) the 75 held sentences: replace the excluded Boston University PY106 sources with readable pages (robots.txt first;
> off-limits list in `W7-sources/BRIEF.md` rule 2), retry the three NOAA JetStream pages from a fresh cache, re-audit, apply;
> (2) rewrite the 11 thin levels from the readable pages; (3) optional: source the 81 dropped sentences.
> Decided: land on main after Phase 29 (done), main-tree session merges, merge commit, no kind filter. Never edit the main
> `Cosmatomic` tree, never use `tsc -b`. Stage end: verify, handoff W8, local commit, SendUserFile.

## Stage-end checklist for the next handoff (W8 → W9)
- [ ] Every new source re-fetched by the orchestrator (robots.txt first); URL, date, verdict recorded. Treat any non-200 as unread.
- [ ] Re-audit quotes re-checked by the orchestrator (0 failures); say which sentences are quote-verified vs judged; sample 12 FIX verdicts for overreach.
- [ ] tsc app and node; expansion tests and full suite, with counts; recount unsourced (0), without advanced (0), empty levels (0), summaries ≤ 160.
- [ ] Bundle check: main `index-*.js` has no concept text; knowledge chunk lazy; baseline 849,189 B.
- [ ] Browser pass (fresh `about:blank` per route); `git checkout -- screenshots` after Playwright.
- [ ] If `main` moved: merge it in again here, re-run `data:validate`, phase28/phase10/phase8.
- [ ] Local commit `Expansion W8: …`; never push, never touch main. Record hash and `git diff --stat <W7 hash> HEAD`.
- [ ] SendUserFile the handoff and paste its RESUME block.
