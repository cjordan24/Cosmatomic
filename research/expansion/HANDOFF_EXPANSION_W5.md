# Handoff: Expansion Wave 5 → Wave 6 (2026-12-13)

## ▶ RESUME HERE
**Stage complete:** Wave 5. All four items you chose, plus your three source decisions, are done and verified:
- **Sources:** Johnson kept; McCarty accepted; NIGMS re-read, its claims hold, kept.
- **Advanced levels:** all 32 missing ones written to their sources. 146/146 concepts now have all three levels.
- **Physics pairs:** the bodies of the 3 pair concepts audited sentence by sentence. 39 sentences supported, 26 fixed, 1 dropped.
- **Relations:** the "kind filter" item was misdescribed. No entity-kind filter exists; the checkboxes filter relationship types. The real defect was that concepts and simulations showed "Environment: Spectral". It is fixed with a new "Index & simulations" environment.
- **Merge plan:** written in `research/expansion/reports/W5-merge-plan.md`; nothing merged.

**Next (Wave 6): not decided by you.** Candidates:
1. Answer the merge-plan questions (§ User decisions needed), then merge `main` into this branch here and re-verify (plan step 2).
2. Add an entity-kind filter (concept / simulation / …) to Relationships search, if you want one.
3. Register concept `prerequisites`/`related` as graph edges. Today a concept with no simulation (e.g. photosynthesis) shows 0 relationships.
4. Deeper check of agent prose: W5 checked every number against its source, but sentence-level agreement is still REPORTED.

Safe to clear context now; everything is on disk.

## User decisions needed (do not guess), from W5-merge-plan.md §5
1. When should the expansion land on `main`: now (before Phase 29 touches `src/`), or after Phase 29 is committed?
2. Which session does the final merge into `main` and any push/deploy? Probably the session that owns `main`.
3. Merge commit or squash? A merge commit keeps the W1/W3/W4/W5 ids that the handoffs cite.
4. Should the new TopBar buttons (Librarian, Index) be checked against Phase 28's phone screenshot (test 150) before deploy?
5. Do the expansion docs (`EXPANSION_*.md`, `HANDOFF_EXPANSION_W*.md`) go to `main` as they are, or move under `research/expansion/`?
6. (New) Do you want the entity-kind filter (candidate 2)?

## State (with trust labels)
| Claim | Trust | Evidence |
|---|---|---|
| Base of this stage: W4 commit `2386d8b` | VERIFIED | W4 verification block re-run at start: all lines matched |
| 146 concepts, 0 unsourced, 0 without an advanced level; 265 terms; 32 sims; 206 knowledge sources (124 + 82); 805 Source-index ids, no duplicates | VERIFIED | counted from code (temporary vitest dump); `knowledge-w5.test` "every concept has an advanced level" |
| 82 new W5 sources (A1 10, A2 12, A3 18, A4 22, A5 20), each re-fetched by the orchestrator, robots.txt first; 1 PARTLY fixed (the ribosome page says "sedimentation coefficient", not "Svedberg") | VERIFIED | `research/expansion/reports/W5-refetch.md` |
| 8 usedFor extensions (glycolysis, membrane-transport, hardy-weinberg, usgs-dynamic-earth via USED_FOR_EXTENSIONS, hyperphysics-ohm, usgs-about-volcanoes, psu-meteo300-climate-radiation, NIGMS), each checked on its page | VERIFIED | same file; one orchestrator wording error (Jeffreys) caught and corrected |
| Every number in the 35 rewritten concepts appears on a cited page | VERIFIED | number check in W5-refetch.md; the one miss (1,350 volcanoes) is on the USGS page |
| Agents' prose matches sources sentence by sentence | REPORTED | agent reports; physics-pair table `reports/W5-physics-pairs.md` |
| NIGMS pp. 8–10 claims | VERIFIED via the archive.org text layer (PDF downloaded, 6,177,900 B; not rendered: no poppler) | W5-refetch.md |
| `tsc -p tsconfig.app.json` / `tsconfig.node.json` (`--noEmit --incremental false`) exit 0 | VERIFIED | orchestrator run after the last edit |
| Expansion tests: 11 files, 246/246 (adds `knowledge-w5.test.ts`, 5 tests) | VERIFIED | `npx vitest run tests/science/{knowledge,knowledge-w4,knowledge-w5,librarian,librarian-ui,index-ui}.test.ts tests/science/sim-*.test.ts` |
| Full suite: 106 files, 1466/1466 | VERIFIED | `npx vitest run`, after the last edit |
| Bundle: main `index-*.js` unchanged at 848,899 B; new concept text only in the lazy `knowledge-*.js` (528,827 B); main reaches it only through the dynamic `import()` + `registerKnowledgeEntities()` | VERIFIED | `vite build` into the scratchpad + grep |
| Browser pass: all 35 changed concepts at `?level=advanced` (Advanced pressed, no fallback note, body present); rc page keeps "In other fields"; #/relations shows "Index & simulations" for concept:photosynthesis and simulation:mitosis and "Spectral" for simulation:wave-lab (#/spectral/lab); #/index, glossary, 2 sims, #/atomic: 0 console errors | VERIFIED | headless Chromium (Playwright from node_modules) on a dev server, port 5199; screenshots in the scratchpad (not kept) |
| Merge: main `817c369`, 3 commits since `b05166d`; `git merge-tree --write-tree main 2386d8b` clean; no W5 source id collides with main (546) or the uncommitted Phase 29 research (427) | VERIFIED | orchestrator re-ran merge-tree and the id comparisons (read-only) |
| Main `Cosmatomic` tree untouched | VERIFIED | all edits under `Cosmatomic-expansion/`; main read only through `git show`/cat |

## What W5 changed
- **Content:** advanced levels in biology.ts (12), earth.ts (10) and atmosphere.ts (10), with equations only where the source gives one: fermentation, photosynthesis, Mendel, linkage, θ/θe, buoyancy, w_max = √(2·CAPE), greenhouse layer model, collision growth, mass continuity. physics.ts: 3 pair concepts rewritten to their sources, the camera flash dropped (also from keywords). New files `src/shared/knowledge/sources/w5-{bio-cell,bio-gen,earth,atmos,physics}.ts`, wired in `sources/index.ts`.
- **Relationships:** `EntityMode` gains `'index'` (`graph.ts`). Routes `#/index…` and `#/sim…` map to it; RelationsView has a colour and the label "Index & simulations". Directory entries for existing views keep their view's environment.
- **Records:** manifest §3 (W5 rows), §5 (log), §6 (rewritten). `reports/W5-refetch.md`, `W5-physics-pairs.md`, `W5-merge-plan.md`. EXPANSION_AGENT_BRIEFS.md rule 7 now says `tsc -p … --noEmit --incremental false` instead of `tsc -b`.
- **Tests:** `tests/science/knowledge-w5.test.ts` covers advanced levels, equation variables, the Relationships environment and the two kept sources.

## Verification block: run BEFORE trusting this file
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current            # expect: expansion/knowledge-index-librarian
git log -3 --format='%h %s'          # expect: <W5 commit> "Expansion W5: …", 2386d8b "Expansion W4: …", 025b825
git status --short                   # expect: empty
git diff --stat 2386d8b HEAD | tail -1   # expect: 24 files changed, 1278 insertions(+), 74 deletions(-)
npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?   # expect 0. Do NOT use tsc -b
npx vitest run 2>&1 | grep -E "Test Files|Tests "                     # expect 106 files, 1466 tests passed
```
If any line differs, **stop** and read `git status` and `git diff` before doing anything else.

## Paste-ready resume prompt (after /clear)
> Resume the COSMOMATIC scientific expansion after Wave 5. Read `Cosmatomic-expansion/HANDOFF_EXPANSION_W5.md` (run its
> verification block first), then `EXPANSION_MANIFEST.md` §5 and §6 and `research/expansion/reports/W5-merge-plan.md`.
> Wave 6 scope is not decided: first ask me the merge questions in the handoff, and which W6 candidates to do. Rules as before:
> open every new source URL yourself (robots.txt first, off-limits list in briefs rule 3a), change text the source does not
> support, never edit the main `Cosmatomic` tree, never use `tsc -b`. Stage end: verify, handoff W6, local commit, SendUserFile.

## Stage-end checklist for the next handoff (W6 → W7)
- [ ] Every new source re-fetched by the orchestrator; URL, date and verdict recorded; numbers in new text checked against sources.
- [ ] `tsc -p … --noEmit --incremental false` (app and node); expansion tests and the full suite, with pass counts.
- [ ] Recount from code: unsourced concepts (must stay 0), concepts lacking an advanced level (must stay 0).
- [ ] Bundle check: main `index-*.js` contains no concept text; the knowledge chunk stays lazy. If `main` was merged in, re-baseline its size.
- [ ] Browser pass (fresh `about:blank` before each hash route).
- [ ] If merging: Playwright phase28/phase10 specs and `data:validate`, per the merge plan.
- [ ] Local commit `Expansion W6: …` (never push, never touch main). Record its hash and `git diff --stat <W5 hash> HEAD`.
- [ ] SendUserFile the handoff, and paste its RESUME block in the reply.
