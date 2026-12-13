# Handoff: Expansion Wave 9 → merge (2026-12-13)

## ▶ RESUME HERE
Wave 9 merged main's Phase 30 into the branch and closed the review items W8 left for before the merge. Decisions unchanged: main-tree session does the merge into `main` (merge commit), docs under `research/expansion/`, no kind filter. Never edit the main `Cosmatomic` tree, never use `tsc -b`.

### Done and verified
- **Main moved** `38dc3c6` → `1e79658` (Phase 30, fast-forward from 38dc3c6). Merged into the branch as `5e472a9` (clean; the 3 shared files `App.tsx`, `sources.ts`, `TopBar.tsx` auto-merged).
- **2 loose W8 sentences:** both KEEP. The uncovered parts are on the cited pages (re-fetched, fresh cache): Kuphaldt AC_1 "generators … naturally produce voltages alternating in polarity"; Kuphaldt DC_13 "capacitors store the potential energy … in the form of an electric field" and "will indefinitely maintain whatever state of voltage charge".
- **3 held equations:** all KEEP original text. #18 (V_peak/√2) = Kuphaldt's "0.707 (the reciprocal of the square root of 2)"; electric-field#16 (V = E·d, V defined as potential difference, average-field validity) = physics.info "Ed = ∆V"; #14 V(t) = V_peak·sin(2πft) is the φ=0 case of physics.info "V(t) = V sin(2πft + φ)". New source `physics-info-alternating-current` (`src/shared/knowledge/sources/w9-repair.ts`, robots allows /, HTTP 200), cited on alternating-and-direct-current. Record: `reports/W7-sources/out/_resolved9.json`.
- Gate after merge + W9 edits: tsc app 0, tsc node 0; vitest 110 files / 1509 tests (W8 109/1503 + Phase 30 scaleChain); `data:validate` 0 error lines; `npm run build` ok; Playwright phase8/10/28/30 = 21 pass (`git checkout -- screenshots` after). Bundle: main `index-*.js` 849.41 kB (Phase 30 adds ~0.2 kB), knowledge chunk 527.45 kB unchanged.

### Trust notes
| Claim | Trust |
|---|---|
| W9 quotes are on their pages | VERIFIED (orchestrator, fresh cache, robots first) |
| physics.info rms line reads `vrms = v √2` in extracted text | Stacked fraction flattened; derivation (x²/2, root) makes it V/√2. Kuphaldt confirms independently |
| Playwright needs a fresh `npm run build` | VERIFIED: phase30 failed 3/3 on the stale `dist/`, passed after rebuild |
| Browser pass of edited pages | NOT done (Playwright only), as in W8 |
| `authorBio` of W8/W9 sources | null (unchecked) |

### Open (all optional)
1. 81 W7 DROPs and 38 W6 equation leftovers: unsourced, still optional (would need auditor agents).
2. electric-charge-and-coulombs-law#6: conservation half sits on farside node28, not registered.
3. Rydberg constant digits (2018 vs 2022) for the main-tree session.
4. **Merge into main: main-tree session.**

## Verification block
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current   # expansion/knowledge-index-librarian
git log --first-parent -3 --format='%h %s'   # "Expansion W9: …", 5e472a9 Merge main (Phase 30), 7f0c3dc W8
git diff --stat 7f0c3dc HEAD -- src/shared/knowledge research/expansion   # W9 only: w9-repair.ts, index.ts, physics.ts, _resolved9.json, this file
git status --short          # empty
npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?   # 0
npx vitest run 2>&1 | grep -E "Test Files|Tests "   # 110 files, 1509
git log -1 --format=%h main   # 1e79658; if moved, merge it in, npm run build, rerun data:validate and Playwright phase8/10/28/30
```

## Resume prompt
> Resume the COSMOMATIC expansion after Wave 9. Read `research/expansion/HANDOFF_EXPANSION_W9.md` (run its verification block first). The branch is ready to merge; the main-tree session does the merge commit. Remaining items (81 dropped sentences, 38 equation leftovers) are optional.
