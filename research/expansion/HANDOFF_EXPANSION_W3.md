# Handoff: Expansion Wave 2/3 → Wave 4 (2026-12-13)

## ▶ RESUME HERE
**Stage complete:** Wave 2/3, the parallel build. 12 agents reported and T-INT is wired. **Next:** Wave 4. The user decided all three open questions (below), so Wave 4 has no blockers. Tasks: re-source the 29 unsourced concepts; register knowledge entities lazily in Relationships; add "how it works in both fields" sections to the overlapping concepts; merge the pending sources; apply the contract tweaks; run a browser pass. Details are in manifest §6.
Safe to clear context now. Everything needed is on disk.

## User decisions (2026-12-13), each now a Wave 4 task
1. **Unsourced concepts: re-source them from allowed sites.** Find an allowed source for each of the 29 concepts with `sources: []` (list in manifest §6). Use the existing SOURCES ids first, then public-agency or open pages, opened by the orchestrator after robots.txt (off-limits list: briefs rule 3a). Where a source does not support a sentence or figure, change the text to match the source; never keep unsupported claims. For the 9 maths and engineering concepts written from OpenStax, check every sentence against the new source.
2. **Relationships: register knowledge entities only when that view opens.** Do NOT call `registerKnowledgeEntities()` at startup. Call it lazily when `#/relations` mounts (dynamic `import('@/shared/knowledge')` then `registerKnowledgeEntities()`; it is idempotent). The `knowledge` chunk must stay out of the main bundle: verify with `vite build` and grep, as in W3.
3. **Overlapping concepts: keep both, and explain each in both fields.** Keep the physics and engineering versions of Ohm's law, Kirchhoff's laws and RC circuits as separate concepts. On each concept's Index page, explain how the idea operates in physics *and* in engineering: what each field uses it for, the conventions it brings, and how the two pages relate. Pairs: `current-voltage-resistance` ↔ `ohms-law-engineering`, `kirchhoffs-circuit-rules` ↔ `kirchhoff-circuit-laws`, `rc-circuit-time-constant` ↔ `rc-time-constant`. Implementation: propose a small optional schema field (e.g. `crossField?: { discipline; text; concept }[]`) rendered by ConceptPage as an "In other fields" section, or use the prose in the intermediate level if the user prefers no contract change. Apply the same pattern to any other cross-discipline duplicate found later (glossary collisions in manifest §6).

## State (with trust labels)
| Claim | Trust | Evidence |
|---|---|---|
| W1 commit `765b90e` is the base of this stage | VERIFIED | `git log` |
| 13 agent reports on disk, verbatim, in `research/expansion/reports/` (T-B1–B4, T-C1–C5, T-D2, T-E1, T-E4, T-K1) | VERIFIED | `ls` |
| `tsc -p tsconfig.app.json` and `tsconfig.node.json` (`--noEmit --incremental false`) exit 0 | VERIFIED | orchestrator run |
| Expansion tests: 9 files, 230/230 | VERIFIED | `npx vitest run tests/science/{knowledge,librarian,librarian-ui,index-ui}.test.ts tests/science/sim-*.test.ts` |
| Full suite: 104 files, 1450/1450 | VERIFIED | `npx vitest run` |
| `vite build` succeeds; concept content is in a lazy `knowledge-*.js` chunk, not the main bundle | VERIFIED | build into the scratchpad, plus grep |
| 146 concepts (phys 25, astro 6, chem 8, bio 40, earth 19, atmos 25, math 10, eng 13), all 3 levels; 265 terms; 32 sims (20 new, 12 existing; 21 quantitative, 7 qualitative, 4 conceptual); 50 knowledge sources | VERIFIED | counted from code |
| Every source id resolves; no duplicate ids after the merge hook | VERIFIED | knowledge.test + sources.test |
| No OpenStax, LibreTexts-OpenStax or Wikipedia citation in any new file | VERIFIED | grep of `src/shared/knowledge` and `src/modes/sim` |
| Each new source's page was actually opened by its agent | REPORTED | agent reports; not re-fetched |
| Science content is correct | REPORTED | agent-written; tests cover model maths, not prose |
| Index, Librarian and the new sims work in a browser | UNKNOWN | only server-side render smoke tests |
| Main `Cosmatomic` tree has no expansion files | VERIFIED | `git status` there shows only 3 entries, none ours |

## What the orchestrator changed (beyond the agent files)
- Pre-created stubs for every aggregation file, to stop agents creating the same file twice.
- `App.tsx`: added the `#/index` and `#/sim` routes, their page titles, and a lazy `<Librarian/>` mount. `TopBar.tsx`: Librarian and Index buttons, on desktop and in the phone menu. `registry.ts`: added `concept` and `simulation` to EntityKind. `sources.ts`: one hook line, `SOURCES.push(...KNOWLEDGE_SOURCES)`.
- `knowledge.test.ts`: the collision check now looks for duplicate ids in the merged index; the old check contradicted the hook.
- Reconciled 20 sim→concept slugs in `{electricity,atmosphere,chemistry}/specs.ts`; removed 7 `openstax-*` sources and 59 citations from T-B4 files; fixed the `nps-plate-tectonics` institution.
- `EXPANSION_AGENT_BRIEFS.md`: added rule 3a (the off-limits sites), which caused the W2 incident by being missing.

## Verification block: run BEFORE trusting this file
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current            # expect: expansion/knowledge-index-librarian
git log -3 --format='%h %s'          # expect: <W3 commit> "Expansion W3: …", 765b90e "Expansion W1: …", b05166d
git status --short                   # expect: empty
git diff --stat 765b90e HEAD | tail -1   # expect: 128 files changed
npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?   # expect 0. Do NOT use tsc -b (it writes the main tree's buildinfo through the node_modules symlink)
npx vitest run 2>&1 | grep -E "Test Files|Tests "                     # expect 104 files, 1450 tests passed
```
If any line differs, **stop** and read `git status` and `git diff` before doing anything else.

## Paste-ready resume prompt (after /clear)
> Resume the COSMOMATIC scientific expansion at Wave 4. Read `Cosmatomic-expansion/HANDOFF_EXPANSION_W3.md` (run its
> verification block first), then `EXPANSION_MANIFEST.md` §3 and §6. The three user decisions are recorded in the handoff;
> do not ask them again. Do: (1) re-source the 29 unsourced concepts from allowed sites (open every URL yourself, robots.txt
> first, off-limits list in briefs rule 3a) and change any text the source does not support; (2) register knowledge entities
> lazily when #/relations opens, keeping the knowledge chunk out of the main bundle; (3) keep both physics and engineering
> circuit concepts and add an "in both fields" explanation to each pair on its Index page; (4) merge the pending sources
> and attach the ids to the specs; (5) apply the contract tweaks; (6) run a browser pass of #/index, the Librarian
> (Ctrl/⌘+K) and every #/sim/<slug>. Stage end: same protocol (verify, handoff W4, local commit, SendUserFile).
> Do not edit the main `Cosmatomic` tree and do not use `tsc -b`.

## Stage-end checklist for the next handoff (W4 → W5)
- [ ] Every new source re-fetched by the orchestrator; record the URL and date in the handoff.
- [ ] `tsc -p … --noEmit --incremental false`; expansion tests and the full suite, with pass counts recorded.
- [ ] Browser pass: a screenshot or notes per view; findings in the manifest.
- [ ] Recount unsourced concepts from code (target 0; list any left, with the reason).
- [ ] Bundle check: the `knowledge` chunk is not in the main `index-*.js` after the lazy Relationships hook.
- [ ] Each of the 3 concept pairs shows its "in both fields" section (test plus a browser check).
- [ ] Local commit `Expansion W4: …` (never push, never touch main). Record its hash, and `git diff --stat <W3 hash> HEAD`, in the next handoff.
- [ ] SendUserFile the handoff, and paste its RESUME block in the reply.
