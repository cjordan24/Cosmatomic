# Handoff: Expansion Wave 10 → merge (2026-12-13)

## ▶ RESUME HERE
Wave 10 re-sourced the content earlier waves had to drop. Decisions unchanged: main-tree session does the merge into `main` (merge commit), docs under `research/expansion/`, no kind filter. Never edit the main `Cosmatomic` tree, never use `tsc -b`. `main` had not moved (`1e79658`).

### Done and verified
- **81 W7 drops + 21 unapplied W6 DROPs → 3 auditors** (`reports/W10/{BRIEF.md,in,out}`). Orchestrator re-fetched all 53 cited pages in a fresh cache: 0 failures, 0 quote failures (`out/_verify10.json`).
  - W7 drops: **52 back** (15 as written, 37 corrected to what the page says), 29 stay dropped (MIT 6.002 lumped-matter text, Wright–Fisher Hₜ equation, fork-time equation, measurement-method lines, bicycle-tyre example…).
  - W6 DROPs: 5 kept, 9 corrected, 1 removed (cell-cycle-control open question). **Override:** air-parcel θe equation kept: PSU METEO 300 skew-T page states θe ≈ θ + lv·w/cp and its conservation (auditor searched lowercase θ); validity trimmed to the page.
  - Restored: vis-viva equation, Henderson–Hasselbalch (with W7's verified validity), mole steps, 4 open questions, 2 misconceptions, 3 validity lines.
- **W6 equation leftovers (17 FIX):** quotes re-checked, 16 applied by hand; photosynthesis#21 kept (6-water form = Kimball's 12-water equation with 6 H₂O cancelled; the 12-water form is already the second equation).
- **Coulomb #6:** charge conservation now cited to `utexas-fitzpatrick-em-coulomb` (farside em/lectures node28, HTTP 200, robots Allow /).
- 47 new sources in `src/shared/knowledge/sources/w10-repair.ts` (authorBio null), wired in `sources/index.ts`.
- apply10 reversed 4 adjacent restored pairs; swapped back by hand (listed in `_resolved10.json`).
- Gate: tsc app 0, tsc node 0; vitest 110 files / 1509; `data:validate` 0 error lines; `npm run build` ok (main `index-*.js` 849.41 kB unchanged, knowledge chunk 535.39 kB, was 527.45); Playwright phase8/10/28/30 = 21 pass (`git checkout -- screenshots` after).

### Trust notes
| Claim | Trust |
|---|---|
| W10 quotes are on their pages | VERIFIED (verify10, fresh cache) |
| A quote carries the whole new sentence | REPORTED; I read the 6 flagged by auditors + 6 more in context (`_resolved10.json`) |
| LibreTexts sources are not OpenStax copies | VERIFIED (page attribution); `pgcc-libretexts-vis-viva`, `libretexts-ph-scale` credit only "LibreTexts" |
| Weaker-bar sources | Physics FAQ (Baez/Weiss), SEP, Bucknell 2001 lab page, PSU personal page (Fraser), Te Papa: review if you want a stricter bar |
| Auditor DROPs are final | NOT fully: one wrong DROP (θe) found by me; others not re-searched |
| Browser pass of edited pages | NOT done (Playwright only) |

### Open
1. **Your call:** `mean-and-standard-deviation#22` ("mean of 1 and 2 is 1.5") and `vectors#25` ("3 and 4 at right angles give 5") are DROP by rule (no page says it) but are plain arithmetic. Left in place.
2. 29 W7 sentences still dropped (list: `reports/W10/out/W10-*.json`, v = DROP).
3. Rydberg constant digits (2018 vs 2022) for the main-tree session.
4. **Merge into main: main-tree session.**

## Tools
`tools/verify10.py`, `gen_sources10.py`, `apply10.py` (not idempotent; `git checkout -- src/shared/knowledge/concepts` first, and the hand edits/swaps are not scripted).

## Verification block
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current   # expansion/knowledge-index-librarian
git log --first-parent -2 --format='%h %s'   # "Expansion W10: …", 0cdfdae W9
git diff --stat 0cdfdae HEAD | tail -1   # concepts (8 files), sources index + w10-repair.ts, research/expansion W10 files
git status --short          # empty
npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?   # 0
npx vitest run 2>&1 | grep -E "Test Files|Tests "   # 110 files, 1509
git log -1 --format=%h main   # 1e79658; if moved, merge it in, npm run build, rerun data:validate and Playwright phase8/10/28/30
```

## Resume prompt
> Resume the COSMOMATIC expansion after Wave 10. Read `research/expansion/HANDOFF_EXPANSION_W10.md` (run its verification block first). Decide the 2 arithmetic misconceptions (Open 1). Otherwise the branch is ready; the main-tree session does the merge commit.
