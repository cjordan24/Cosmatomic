# Phase 31 handoff 1 — four environments (Time, Dimensions, Perception, Traditions)

Branch: `phase31/four-environments` (worktree `Cosmatomic-phase31`, from main `d6f45f3`). **No commits yet. Nothing pushed, merged or deployed.**
Labels: VERIFIED = re-checked by the orchestrator in this session. REPORTED = agent self-report, not independently checked. UNKNOWN = not done or not checked.

## VERIFIED
- Research: quotes verified against a fresh cache (`verify31.py`) for R1–R10:
  R1 140/140, R2 162/162, R3 169/169, R4 151/151, R5 116/116, R6 167/167, R7 151/151, R8 133/133, R9 66/66, R10 66/66 (R10 after clearing one cached PMC challenge page; not bypassed).
- Support audits A1 (R1–R4), A2 (R5–R7), A3 (R8 incl. records), A4 (R10) ran and their output is applied via `overrides.json`. The orchestrator spot-checked 12 A1 and 12 A2 rewrites, 8 A4 rewrites and the A3 records findings against quotes. Not every rewrite was checked by hand.
- `tsc -b` clean (`npm run typecheck`), `npx tsc -p tsconfig.app.json` clean.
- `npx vitest run`: 112 files, 1549/1549 pass (includes `tests/science/phase31.test.ts` and `tests/science/phase31-models.test.ts`, 25 model tests).
- `npm run data:validate` passes.
- `npm run build` passes (exit 0).

## REPORTED
- Views V1 (time: ClocksView, SpacetimeView, EntropyView, TwoProcessView, TimeReproductionView), V2 (dimensions: HypercubeView, DoubleSlitView, DecoherenceView, CatView), V3 (perception: ReactionTimeView, MullerLyerView, ClusteringView, HypnogramView, TransmissionView) were written by builder agents. They typecheck. **Not opened in a browser.** Their renders were not checked, apart from V1's server-side render check, which was deleted after use.
- V1 hand calculation: GPS preset ≈ +38.4 µs/day (gravity ≈ +45.7, speed ≈ −7.2).
- R8 timeline: 35 records, all with verified cites. Coordinates are null for every record.
- Playwright run (`npm run test:e2e`): `phase1.spec.ts` tests 1–13 passed before I stopped the run. **The full result is UNKNOWN.** The run was stopped on your request.

## UNKNOWN / not done
1. **Browser checks** of all new views, the environment hubs, the landing portals and mobile layout (390 px). No Playwright phase31 spec has been written.
2. **Full Playwright run**: unknown beyond the phase1 tests listed above.
3. **Bundle/lazy loading**: the build's entry chunk is `index-DWP9kwd0.js` at 851 kB (215 kB gzip). I did not measure it against the pre-Phase-31 baseline, so the growth is UNKNOWN. Check that the environment views and sims are separate chunks.
4. **Docs not updated**: `research/phase31/MANIFEST.md`, DEVELOPMENT_ROADMAP row (Phase 31; assign number after checking roadmap), ARCHITECTURE, KNOWN_LIMITATIONS, SCIENTIFIC_MODELS, BUILD_LOG, STATUS_REPORT, sources doc.
5. **Sim-specific limitation text** is in each spec; the self-experiment "not clinical / nothing stored" notice is in the specs and is test-enforced.
6. **Concept-level issues**: 
   - `time-near-black-holes` has no evidence and one intermediate sentence. Its advanced level uses its misconception correction, so the generator's advanced-level rule is a fallback.
   - Advanced levels are generated from verified sentences only (intermediate tail plus evidence with limits). No new prose.
7. **Audit limits**: audit rewrites were not all checked by hand. Known weaker sources (see list below) were not individually re-reviewed.
8. **Weaker-bar sources** to flag in the final report: Hitachi corporate R&D page; Noba modules by named faculty; York and Berkeley pages without named authors; Freire MPIfR personal page; BPS *The Psychologist* article (Zakay 2012); BU faculty review; archive.gps.gov archived copy; CAUSEweb and FORRT; Cochrane review with search dates to 2008; NIST archived 2004 pages; HyperPhysics (misspells Snider; inconsistent uncertainties); TheTorah.com (John Day; Jewish-studies education site); delphi.culture.gr (Greek Ministry heritage site); a Warwick faculty blog; a Levack regional table via a Univ. of Oregon course page.
9. **R8 gaps** (from the agent): no Egypt coverage (museum pages unreadable); no Gilgamesh tablet-XI date; no monomyth term; no Europe-wide execution total; no timeline records for Hebrew Bible compilation, Christianity, Islam or Templo Mayor.
10. **R10 gaps**: "holiday paradox" not found in a peer-reviewed page; Block & Zakay 1997 and the 2022 emotion meta-analysis are Springer-only (off-limits), so cited second-hand; Wittmann & Lehnhoff 2005 not open; Vierordt's 1868 work read only through an abstract.
11. **Screenshots side effect**: the Playwright run modified tracked files in `screenshots/phase-01/` (`captures.json` and PNGs). These are not Phase 31 changes. Decide whether to `git checkout` them before committing. I have not reverted them.
12. **Unreviewed hits**: `tests/science/phase31.test.ts` checks that the self-experiment views avoid storage and network calls by grepping their source. It is a static check, not a behavioural one.
13. **Overlap check**: the Phase 31 registry adds concepts with `kind: concept`; the expansion branch `expansion/knowledge-index-librarian` (`02153b0`) was not touched and has not been compared.

## Files changed (for the commit plan)
- Modified (shared, existing): `src/App.tsx`, `src/modes/index/ConceptPage.tsx`, `src/modes/index/helpers.ts`, `src/modes/landing/Landing.tsx`, `src/modes/relations/RelationsView.tsx`, `src/modes/sim/SimView.tsx`, `src/modes/sim/registry.ts`, `src/modes/sim/existing.ts`, `src/shared/knowledge/{schema,taxonomy,index}.ts`, `src/shared/knowledge/sources/index.ts`, `src/shared/librarian/corpus.ts`, `src/shared/scientific-relationships/graph.ts`, `src/ui/TopBar.tsx`, `src/ui/theme.css`, `src/ui/KnowledgeStatus.tsx` (new), `tests/science/knowledge.test.ts`.
- New: `src/modes/environments/**`, `src/modes/landing/envPortals.tsx`, `src/modes/sim/{time,dimensions,perception}/**`, `src/shared/environments.ts`, generated `src/shared/knowledge/{concepts/p31-*,glossary/p31,sources/p31}.ts`, `src/modes/environments/traditions/timelineData.ts` (generated), `tests/science/phase31*.test.ts`, `research/phase31/**`.

## Regenerate
```
PAGETEXT_CACHE=/private/tmp/claude-501/s/059140802484/scratchpad/p31-verify python3 -I research/phase31/tools/verify31.py "$PWD" R<n>
python3 -I research/phase31/tools/gen31.py "$PWD"
```
Overrides live in `research/phase31/overrides.json`. Do not weaken tests.

## Next steps (in order)
1. Run the Playwright suite fully (`npm run test:e2e`), then decide about the `screenshots/phase-01/` changes.
2. Write a Playwright `phase31` spec: routes for the 4 environments, sim pages and the timeline; desktop and 390 px mobile; open the landing page and check the 4 portals render.
3. Open each new view in a browser and fix problems found.
4. Measure bundle growth against the baseline; confirm lazy chunks.
5. Write `MANIFEST.md` and the doc updates listed above.
6. Local commits per stage on `phase31/four-environments`. Never push or merge.
7. Final report using the 14-section checklist in the brief.

## RESUME
Branch `phase31/four-environments`, worktree `Cosmatomic-phase31`. Start at Next step 1. Read this file first. All VERIFIED items above are true as of this handoff. Anything under REPORTED or UNKNOWN must be checked before it is reported as done.
