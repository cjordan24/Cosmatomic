# Handoff: Expansion Wave 6 → Wave 7 (2026-12-13)

## ▶ RESUME HERE
**Stage complete (with one planned remainder):** Wave 6. Your decisions are in force: the expansion lands on `main` **after Phase 29 commits**, the **main-tree session** does the final merge, **merge commit** (not squash), docs under `research/expansion/` (done), **no entity-kind filter**.

Done and verified:
- **`main` merged into this branch** (`edfd4d0`, 817c369 = Phase 28). Clean; no source-id collisions with the 206 knowledge sources or Phase 29's 163 uncommitted ids.
- **Concept links are graph edges:** 137 `builds-on` + 268 `related-to`, labelled "Knowledge index (editorial link)" (no Source id, by design). Every concept now has ≥ 1 relationship; photosynthesis shows 6 neighbours.
- **Sentence-level prose audit** of all 3,515 sentences by 8 auditors, every quote re-checked by me (0 failures). Result: 1,309 supported, 275 framing, 640 fix, 718 drop, 573 no-page.
- **Applied** FIX/DROP to the **62 concepts** that are ≥ 50% supported (304 edits). **84 concepts deferred**: you chose "fix sources first, then apply".
- Playwright phase28, phase10, phase8 all pass, including the phone test 150 with the new TopBar buttons.

**Next (Wave 7): source repair for the 84 deferred concepts**, then re-audit only those and apply what stays unsupported. Start list: `research/expansion/reports/W6-prose/W6-prose-summary.md` (per-concept table + suggested repairs, e.g. add `hyperphysics-ohm` to Kirchhoff, `kimball-bio-respiration` to cellular respiration, `usgs-dynamic-understanding` to plate tectonics, replace `psu-meteo3` on fronts/cyclones). 14 concepts have no readable page at all and need new sources (PDF/catalogue-only today).

## What W6 did **not** do / caveats (read before trusting the prose)
| Claim | Trust |
|---|---|
| Every audit quote is on its cited page | VERIFIED (orchestrator re-ran the extractor over all quotes; `out/_verify.json`) |
| A quote carries its whole sentence | REPORTED: quotes are cut to 25 words. My spot-check of 16 random verdicts: 12 clear, 4 truncated; for 2 I probed further, the terms are on the page |
| NO-PAGE sentences are wrong | **No.** NO-PAGE means "no readable page here" (PDF, archive.org catalogue, formula image). Text is unchanged |
| The 84 deferred concepts are accurate | **Unknown.** They are unchanged and under-sourced; 52 have < 25% support |
| 38 equation/validity verdicts in applied concepts | NOT applied (need structural edits): `out/_left.json` |
| 10 concepts now have a level under 120 chars | VERIFIED (listed in the summary) |

## State (trust labels)
| Claim | Trust | Evidence |
|---|---|---|
| Branch `expansion/knowledge-index-librarian`; W5 `e35ccfb`; merge of main `edfd4d0` | VERIFIED | `git log` |
| 146 concepts, 0 unsourced, 0 without advanced level, 0 empty levels | VERIFIED | counted from code after the last edit |
| tsc app and node `--noEmit --incremental false` exit 0 | VERIFIED | run after the last edit |
| Full suite 108 files, 1485/1485 (adds `knowledge-w6.test.ts`, 5 tests) | VERIFIED | `npx vitest run` |
| Expansion tests 13 files, 262/262 | VERIFIED | command in verification block |
| `npm run data:validate` all OK (after the merge) | VERIFIED | run after the merge, before the prose edits (those touch no datasets) |
| Bundle: main `index-*.js` 849,181 B (merged baseline; was 848,899 B pre-merge); knowledge chunk 527,086 B lazy; 0 of 25 sampled concept phrases in main, 22 in the knowledge chunk | VERIFIED | `vite build` |
| Playwright: phase28 (3), phase10 (8), phase8 (7) pass | VERIFIED | `npx playwright test --config tests/e2e/playwright.config.ts …`. Specs rewrite tracked `screenshots/`; restored with `git checkout -- screenshots` |
| Browser: #/relations?e=concept:photosynthesis (6 neighbours), links tab, path photosynthesis→cellular-respiration show the editorial label; 0 console errors | VERIFIED | headless Chromium on `vite preview` |
| Main `Cosmatomic` tree untouched | VERIFIED | all edits under `Cosmatomic-expansion/`; main read via git only |

## What W6 changed
- **Code:** `RelationshipType` + `builds-on`, `related-to` (registry.ts); `EDITORIAL_TYPES`, `isEditorial`, `EDITORIAL_SOURCE_TEXT`, verbs (graph.ts); colours and wording (RelationsView.tsx); `registerKnowledgeEntities()` registers the edges (knowledge/index.ts). Three edge-source tests (relations, fields, stars) now exempt editorial edges.
- **Content:** 304 prose edits in `concepts/{physics,astronomy,chemistry,biology,earth,atmosphere,mathematics}.ts`; 13 summaries shortened to ≤ 160 chars; `reaction-rates-and-rate-laws` foundational body restored from supported text.
- **Docs:** `EXPANSION_*.md`, `HANDOFF_EXPANSION_W*.md` moved to `research/expansion/` (manifest §0 notes it). Audit tools in `research/expansion/tools/` (`pagetext.py` fetch/check, `verify.py`, `apply.py`; paths inside point at the old scratchpad: edit them before reuse).
- **Records:** manifest §5/§6; `reports/W6-prose/` (BRIEF, in/, out/, summary).

## Verification block: run BEFORE trusting this file
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current            # expect: expansion/knowledge-index-librarian
git log -3 --format='%h %s'          # expect: <W6 commit> "Expansion W6: …", edfd4d0 "Merge main (817c369…", e35ccfb "Expansion W5: …"
git status --short                   # expect: empty
git diff --stat edfd4d0 HEAD | tail -1   # expect: 49 files changed, 47754 insertions(+), 242 deletions(-)
npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?   # expect 0. Do NOT use tsc -b
npx vitest run 2>&1 | grep -E "Test Files|Tests "                     # expect 108 files, 1485 tests passed
```
If any line differs, **stop** and read `git status` and `git diff` first.

## Paste-ready resume prompt (after /clear)
> Resume the COSMOMATIC scientific expansion after Wave 6. Read `Cosmatomic-expansion/research/expansion/HANDOFF_EXPANSION_W6.md`
> (run its verification block first), then `research/expansion/reports/W6-prose/W6-prose-summary.md` and manifest §5/§6.
> Wave 7 = source repair for the 84 deferred concepts: find readable pages (robots.txt first; off-limits list in briefs rule 3a;
> no PDFs/catalogue pages as sole sources), re-audit only those concepts with the same tools, apply what stays unsupported.
> Decided: land on main after Phase 29 commits, main-tree session merges, merge commit, no kind filter. Never edit the main
> `Cosmatomic` tree, never use `tsc -b`. Stage end: verify, handoff W7, local commit, SendUserFile.

## Stage-end checklist for the next handoff (W7 → W8)
- [ ] Every new source re-fetched by the orchestrator (robots.txt first); URL, date, verdict recorded.
- [ ] Re-audit quotes re-checked by the orchestrator (0 failures); say which sentences are quote-verified vs judged.
- [ ] tsc app and node; expansion tests and full suite, with counts; recount unsourced (0), without advanced (0), empty levels (0), summaries ≤ 160.
- [ ] Bundle check: main `index-*.js` has no concept text; knowledge chunk lazy; baseline 849,181 B.
- [ ] Browser pass (fresh `about:blank` per route); `git checkout -- screenshots` after Playwright.
- [ ] If `main` moved (Phase 29 committed): merge it in again here, re-run `data:validate`, phase28/phase10/phase8.
- [ ] Local commit `Expansion W7: …`; never push, never touch main. Record hash and `git diff --stat <W6 hash> HEAD`.
- [ ] SendUserFile the handoff and paste its RESUME block.
