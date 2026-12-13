# Handoff: Expansion Wave 4 → Wave 5 (2026-12-13)

## ▶ RESUME HERE
**Stage complete:** Wave 4. All three user decisions are implemented and verified:
- every concept is sourced: 0 of 146 unsourced, down from 29;
- Relationships registers concepts and simulations lazily;
- the physics↔engineering circuit pairs explain each other in an "In other fields" section.

Also done: pending sources merged, contract tweaks applied, browser pass clean.

**Next (Wave 5): not yet decided by the user.** Candidates, in suggested order:
1. Answer the 3 source judgement calls (§ User decisions needed).
2. Write the advanced level for the 32 concepts that lack it (list in manifest §6).
3. Re-check the body text of the 3 physics pair concepts.
4. Add `concept` and `simulation` to the Relationships kind filter.
5. Plan the merge of this branch with the main tree's Phase 28 work.

Safe to clear context now; everything is on disk.

## User decisions needed (do not guess)
1. **`johnson-fundamentals-ee`**: keep or replace? It is in the main Source index since 2026-11-27. LibreTexts tags it "OpenStax CNX" (Rice Connexions). It is Don H. Johnson's own text, CC BY 1.0, not an OpenStax textbook. W4 extended its usedFor (§3.6/3.8/3.11/3.15, all re-checked).
2. **`mccarty-2025-cell-size`**: accept? It is an Asimov Press magazine article (DOI 10.62211/97to-41re), the only allowed source found for surface-to-volume (cell-size-surface-volume).
3. **`nigms-new-genetics-2010`**: the PDF page claims (pp. 8–10) are REPORTED only. Re-read the PDF, or drop it from the dna-replication sim spec?

## State (with trust labels)
| Claim | Trust | Evidence |
|---|---|---|
| Base of this stage: W3 commit `025b825` | VERIFIED | `git log` |
| 0 unsourced concepts (was 29); 146 concepts, 265 terms, 32 sims, 124 knowledge sources | VERIFIED | counted from code; `knowledge-w4.test` "every concept cites at least one source" |
| Correction: at W3 only 102/146 had an advanced level, so W3's "all 3 levels" was wrong. Now 114/146 | VERIFIED | `git grep -c "advanced: {" 025b825` vs working tree |
| 64 new W4 sources + 9 T-C2 + 1 NOAA + 2 usedFor extensions re-fetched by the orchestrator, robots.txt first; 5 PARTLY verdicts fixed in text/usedFor | VERIFIED | `research/expansion/reports/W4-refetch.md` (URL, date, verdict per id) |
| Agents' rewritten prose matches sources sentence by sentence | REPORTED | agent reports; orchestrator checked usedFor claims, not every sentence |
| `tsc -p tsconfig.app.json` / `tsconfig.node.json` (`--noEmit --incremental false`) exit 0 | VERIFIED | orchestrator run |
| Expansion tests: 10 files, 241/241 (adds `knowledge-w4.test.ts`, 11 tests) | VERIFIED | `npx vitest run tests/science/{knowledge,knowledge-w4,librarian,librarian-ui,index-ui}.test.ts tests/science/sim-*.test.ts` |
| Full suite: 105 files, 1461/1461 | VERIFIED | `npx vitest run` |
| Bundle: concept text and sources only in the lazy `knowledge-*.js`; main `index-*.js` unchanged at 848,899 B; its only knowledge reference is the dynamic `import('./knowledge-…').then(…registerKnowledgeEntities())` | VERIFIED | `vite build` into the scratchpad + grep |
| Knowledge modules not requested at startup (#/atomic); requested when #/relations opens; concept-only entities ("Ohm’s law in circuit design", "Natural selection and Hardy…") found in its search | VERIFIED | Playwright request log + DOM |
| Browser pass: #/index, A–Z, glossary, sims directory, 10 concept pages (6 pairs show "In other fields"), Librarian Ctrl+K and ⌘+K (typo fix, fidelity chip), #/relations, all 20 #/sim/<slug> (badge, 3–5 limitations, canvas/SVG, clock unit): 0 console errors | VERIFIED | headless Chromium (Playwright 1.x from node_modules) on the dev server; screenshots in the session scratchpad (not kept) |
| Main `Cosmatomic` tree untouched | VERIFIED | all edits under `Cosmatomic-expansion/` |

## What W4 changed
- **Content (5 agents, then orchestrator fixes):** 29 concepts rewritten to their sources in biology/chemistry/earth/atmosphere/mathematics/engineering.ts. New source files `src/shared/knowledge/sources/w4-{bio-cell,bio-evo,earth-chem,math,eng}.ts`. Orchestrator fixes after the re-fetch: "donut-shaped" (McCarty), productivity to 25,000, the C-14 sentence tied to Lamar's worked example, summaries of thermal-wind and definite-integral, 4 stale keywords.
- **crossField:** optional `Concept.crossField?: { discipline; concept; text[] }[]` in schema.ts, rendered by ConceptPage as "In other fields" after the level text. Filled on all 6 pair concepts.
- **Lazy Relationships:** `src/App.tsx` RelationsView loader = `Promise.all([view, import('@/shared/knowledge').then(k => k.registerKnowledgeEntities())])`.
- **Sources merge:** `sources/w4-orchestrator.ts` (T-C2's 9 + `noaa-jetstream-wxmaps`, plus `USED_FOR_EXTENSIONS`). `sources.ts` gets a second hook line inside our own hook block (applies USED_FOR_EXTENSIONS). Ids attached to the mitosis/meiosis/cell-cycle/dna-replication/cellular-respiration and weather-front/jet-stream specs.
- **Contracts:** `LibDoc.fidelity?` (corpus fills it; Librarian chip reads it, cast removed); `SimShellProps.timeUnit?` (default 's'), passed by 5 views.
- **Fix:** duplicate React key in MagneticFieldView ("B at probe (µT)").
- **Records:** manifest §3 (W4 rows), §5 (log), §6 (rewritten); `research/expansion/reports/W4-refetch.md`.

## Verification block: run BEFORE trusting this file
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current            # expect: expansion/knowledge-index-librarian
git log -3 --format='%h %s'          # expect: <W4 commit> "Expansion W4: …", 025b825 "Expansion W3: …", 765b90e
git status --short                   # expect: empty
git diff --stat 025b825 HEAD | tail -1   # expect: 35 files changed, 1364 insertions(+), 247 deletions(-)
npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?   # expect 0. Do NOT use tsc -b
npx vitest run 2>&1 | grep -E "Test Files|Tests "                     # expect 105 files, 1461 tests passed
```
If any line differs, **stop** and read `git status` and `git diff` before doing anything else.

## Paste-ready resume prompt (after /clear)
> Resume the COSMOMATIC scientific expansion after Wave 4. Read `Cosmatomic-expansion/HANDOFF_EXPANSION_W4.md` (run its
> verification block first), then `EXPANSION_MANIFEST.md` §5 and §6. Wave 5 scope is not decided: first ask me the 3 source
> judgement calls in the handoff, and which W5 candidates to do. Rules as before: open every new source URL yourself
> (robots.txt first, off-limits list in briefs rule 3a), change text the source does not support, never edit the main
> `Cosmatomic` tree, never use `tsc -b`. Stage end: verify, handoff W5, local commit, SendUserFile.

## Stage-end checklist for the next handoff (W5 → W6)
- [ ] Every new source re-fetched by the orchestrator; URL, date and verdict recorded (as in W4-refetch.md).
- [ ] `tsc -p … --noEmit --incremental false` (app and node); expansion tests and the full suite, with pass counts.
- [ ] Recount from code: unsourced concepts (must stay 0), concepts lacking an advanced level.
- [ ] Bundle check: main `index-*.js` contains no concept text; the knowledge chunk stays lazy.
- [ ] Browser pass (Playwright script pattern: fresh `about:blank` before each hash route, or overlays leak between views).
- [ ] Local commit `Expansion W5: …` (never push, never touch main). Record its hash and `git diff --stat <W4 hash> HEAD`.
- [ ] SendUserFile the handoff, and paste its RESUME block in the reply.
