# Handoff: Expansion Wave 8 → Wave 9 (2026-12-13)

## ▶ RESUME HERE
Wave 8 closed the held sentences from W7. Decisions unchanged: land on `main` after Phase 29 (`38dc3c6`, main had not moved), main-tree session does the merge, merge commit, docs under `research/expansion/`, no kind filter. Never edit the main `Cosmatomic` tree, never use `tsc -b`.

### Done and verified
- **NOAA (21 held):** the three JetStream pages now answer HTTP 200 from a fresh cache; all 21 quotes re-checked on the page; 12 FIX applied by script (9 SUPPORTED need no edit). `atmosphere.ts`.
- **BU-dependent (54 held):** 2 auditors (`out/W8-A.json`, `out/W8-B.json`) found readable replacements: 14 new sources in `src/shared/knowledge/sources/w8-repair.ts` (Kuphaldt ibiblio, HyperPhysics, Fitzpatrick UT Austin, physics.info). Orchestrator re-fetched every page and re-ran every quote (`out/_verify8.json`: 0 failures, 0 issues). Applied: 25 FIX, 2 DROP (electric-field#4, faradays-law-of-induction#9), 9 source lists. 1 FRAMING (no change).
- **Thin levels:** 4 rewritten with 7 sourced sentences (cell-cycle adv., dna-structure int., earthquakes adv., earth-energy-budget adv.); quotes re-checked by me, claims beyond quotes probed on the pages; one sentence reworded (NASA's "30 degrees" is vs. no atmosphere, not vs. effective temperature).
- tsc app + node exit 0; full suite 109 files / 1503 tests; `data:validate` 0 error lines; Playwright phase28/10/8 18 pass (`git checkout -- screenshots` after). Bundle: main `index-*.js` 849189 B (baseline 849,189 B; W8 adds no concept text to it), knowledge chunk lazy (527.45 kB).

### Trust notes
| Claim | Trust |
|---|---|
| Applied W8 quotes are on their cited pages | VERIFIED (orchestrator, fresh cache, robots first) |
| Quote carries whole sentence | REPORTED. Sample of 12 FIX: 2 loose: rc-time-constant#11 ("stores energy in its electric field", "memory") and alternating-and-direct-current#4 ("because generators naturally produce it"). Review before merge |
| 7 "thin" levels (cellular-respiration, photosynthesis, mitosis, meiosis, action-potential, synaptic-transmission int., fermentation) | Left alone on purpose: short body leads into a `steps` list, nothing to add without new sourcing |
| New sources' `authorBio` | null for all 14 (unchecked) |
| Browser pass of edited pages | NOT repeated in W8 (Playwright only) |
| electric-charge-and-coulombs-law#6 | FIX quote covers quantization only; conservation is on farside.ph.utexas.edu node28, not registered as a source |

### Open
1. 3 equation expressions the auditors proposed to FIX were **not applied** (`out/_manual8.json`): alternating-and-direct-current#14 (V(t)=V_peak·sin 2πft), #18 (V_rms=V_peak/√2), electric-field#16 (V=E·d). Originals kept; no readable page states them in exactly that form. Decide: keep, or source.
2. 81 W7 DROPs (buoyancy examples, vis-viva, Henderson–Hasselbalch, Wright–Fisher, MIT 6.002 lumped circuits) and 38 W6 equation leftovers: still optional.
3. Rydberg constant digits (2018 vs 2022) for the main-tree session.
4. Merge into main: main-tree session.

## Tools (research/expansion/tools)
`verify8.py`, `gen_sources8.py`, `apply8.py` (W7 tools pointed at in/w8/W8-[AB]; apply is not idempotent: `git checkout -- src/shared/knowledge/concepts` before rerun, and the NOAA/thin edits were done by separate scripts). Records: `reports/W7-sources/{BRIEF-W8.md, in/w8, out/W8-*.json, out/_verify8.json, _applied8.json, _manual8.json, _gen8.json}`.

## Verification block
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current   # expansion/knowledge-index-librarian
git log --first-parent -2 --format='%h %s'   # "Expansion W8: …", 5082b24 W7
git status --short          # empty
npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?   # 0
npx vitest run 2>&1 | grep -E "Test Files|Tests "   # 109 files, 1503
git log -1 --format=%h main   # 38dc3c6; if moved, merge it in and rerun data:validate, phase28/10/8
```
## Resume prompt
> Resume the COSMOMATIC expansion after Wave 8. Read `research/expansion/HANDOFF_EXPANSION_W8.md` (run its verification block first). Wave 9 is optional: resolve the 3 held equations, source the dropped sentences, check the 2 loose W8 sentences, browser-pass the edited pages; otherwise hand off to the main-tree session for the merge commit.
