# Scientific Expansion — Implementation Manifest

Single source of truth for the *Comprehensive Scientific Expansion* directive (Index tab, the Librarian,
simulation engine, concept content). Handoffs (`HANDOFF_EXPANSION_W<n>.md`) are short deltas against this file.

**Trust labels used everywhere:** `VERIFIED` = checked by a command whose result is recorded ·
`REPORTED` = an agent said so, not yet checked · `UNKNOWN` = not established. Agent self-reports are never VERIFIED.

## 0. Location and isolation
- Worktree: `/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion`, branch `expansion/knowledge-index-librarian`, base `b05166d`. `node_modules` is a symlink to `../Cosmatomic/node_modules`.
- A parallel session (cosmic/universe map, "Phase 28") has **uncommitted** edits in the main `Cosmatomic` tree to `registry.ts`, `sources.ts`, `encyclopedia.ts`, `Encyclopedia.tsx`, `tests/science/encyclopedia.test.ts`, and `universe-map/*`. **Never edit the main tree from this work.**
- **Docs location (user decision 2026-12-13):** this manifest, `EXPANSION_AGENT_BRIEFS.md` and every `HANDOFF_EXPANSION_W<n>.md` live in `research/expansion/` (moved from the worktree root in W6, so main's root keeps only its own handoffs). Handoffs written before W6 still say "root"; read that as `research/expansion/`.
- Shared files we must touch are edited only with **small append-only hooks** (see §3) so a later merge is clean.

## 1. Architectural decisions (Wave 1)
| # | Decision | Why |
|---|---|---|
| D1 | New **knowledge layer** `src/shared/knowledge/` holds concepts, glossary terms, taxonomy and simulation specs. It reuses the existing relationship registry: concepts and simulations register as entities `concept:<slug>` and `simulation:<slug>`. | Avoids a second catalogue; the existing explorer and RelatedLinks pick them up. |
| D2 | Concept text is **written for Voyager** and labelled so in the UI. It is distinct from the encyclopedia, which stays verbatim quotes only. | The directive needs three-level explanations; the encyclopedia rule ("nothing written by Voyager") must not be broken. |
| D3 | Citation rule: `sources` holds Source-index ids only. A new source is allowed only if its URL was opened in the session that adds it (`verifiedOn`). New sources go in per-discipline files under `src/shared/knowledge/sources/`, merged into `SOURCES` by one hook line. A test fails on unknown ids. | The project's no-fabrication rule. |
| D4 | Simulations get a **fidelity badge**: `quantitative`, `qualitative` or `conceptual`. Limitations render under every canvas. | The directive's "no predetermined animation passed off as prediction" requirement. |
| D5 | Where an existing view already *is* the simulation (wave lab, N-body, transport, Coriolis …), the directory lists it with `existingRoute`. No rebuild. | No duplication. |
| D6 | Routes: `#/index` (TOC), `#/index/az`, `#/index/glossary[?term=]`, `#/index/sims`, `#/index/concept/<slug>[?level=]`, `#/sim/<slug>`. | Hash router convention (`src/shared/router.ts`). |
| D7 | Librarian: deterministic TS engine (normalise → tokenise → synonyms → fuzzy (Damerau–Levenshtein) → BM25-style weighted score → intent and level detection). No new dependency, no network. Opened by a top-bar button and Ctrl/⌘+K. The existing `/` shortcut keeps focusing the old quick search. | Directive §8; dependency budget. |
| D8 | Model maths: pure `.ts` next to each simulation view, plus a `tests/science/*.test.ts` that reproduces exact or analytic values. | Existing convention (ARCHITECTURE.md). |

## 2. Contracts (files are the contract; read them, don't paraphrase)
- `src/shared/knowledge/schema.ts`: `Concept`, `GlossaryTerm`, `SimulationSpec`, `Fidelity`, `TaxonomyNode`, route helpers.
- `src/shared/simulation/contract.ts`: `useSimClock`, `SimShell` props, `ControlDef`, `Stage`, `Preset`, `Readout`.
- `src/shared/librarian/contract.ts`: `LibDoc`, `LibResult`, `LibHit`, `Intent`. Invariant: every hit route comes from the corpus.
- UI conventions (VERIFIED by A1 and spot-checked):
  - `Panel`, `KV` from `src/ui/components.tsx`; `LinePlot` and others from `src/ui/plots.tsx`.
  - CSS classes `center-stage`, `stage-head`, `view-switch`, `chip`, `slider-row`, `kv`, `note`.
  - Theme vars `--accent`, `--text-dim`, `--glass` and others in `src/ui/theme.css`.
  - Reduced motion: `useVoyager((s) => s.settings.reducedMotion)`.

## 3. Ownership registry (Wave 2/3). One owner per path; anything else goes to the orchestrator.
| Task | Agent | Owns | Depends on | Acceptance | Status | Review |
|---|---|---|---|---|---|---|
| T-K1 | D1+A2 knowledge core | `src/shared/knowledge/{taxonomy,index,glossary}.ts`, `src/shared/knowledge/sources/index.ts`, `tests/science/knowledge.test.ts` | schema.ts | aggregator merges all discipline files; registers entities; test checks ids, slugs, prerequisites, sources and routes | VERIFIED: knowledge.test 18/18 (orchestrator run); source-collision check adapted to the merge hook by T-INT | W3 |
| T-B1 | B1 physical sciences | `src/shared/knowledge/concepts/{physics,astronomy,chemistry}.ts`, `.../glossary/{physics,astronomy,chemistry}.ts`, `.../sources/physical.ts` | schema.ts | ≥ 30 concepts, 3 levels on most | VERIFIED: 39 concepts (≥30), all 3 levels; 79 terms; 21 sources (HyperPhysics, Purdue) | W3 |
| T-B2 | B2 life sciences | `concepts/biology.ts`, `glossary/biology.ts`, `sources/biology.ts` | schema.ts | ≥ 30 concepts incl. cell cycle, mitosis, meiosis, DNA replication, respiration, evolution, ecology | VERIFIED: 40 concepts (≥30), all required topics; 71 terms; 16 sources; OpenStax removed by agent | W3 |
| T-B3 | B3 earth and atmosphere | `concepts/{earth,atmosphere}.ts`, `glossary/{earth,atmosphere}.ts`, `sources/earth.ts` | schema.ts | ≥ 25 concepts incl. plate tectonics, rock cycle, fossils, fronts, cyclones | VERIFIED: 44 concepts (≥25); 65 terms; 12 sources (USGS, NOAA, NPS, NASA) | W3 |
| T-B4 | B4 maths and engineering | `concepts/{mathematics,engineering}.ts`, `glossary/{mathematics,engineering}.ts`, `sources/applied.ts` | schema.ts | ≥ 20 concepts incl. circuits, fluids | VERIFIED: 23 concepts (≥20); 50 terms; 7 OpenStax sources removed by T-INT, 1 source left | W3 |
| T-C1 | C1 sim framework | `src/shared/simulation/{useSimClock.ts,SimShell.tsx,canvas.ts,sim.css}`, `src/modes/sim/SimView.tsx`, `src/modes/sim/registry.ts` (aggregates domain spec files) | contract.ts | shell renders badge, limitations, controls, stages; reduced motion respected | VERIFIED: sim-framework 13/13; tsc 0; bundle builds. UI not browser-tested | W3 |
| T-C2 | C2 cell biology sims | `src/modes/sim/biology/**`, `tests/science/sim-biology.test.ts` | contract.ts | mitosis, meiosis, cell cycle, DNA replication, (respiration overview) | VERIFIED: sim-biology 28/28. 9 proposed sources parked in research/expansion/proposed/ | W3 |
| T-C3 | C3 electricity sims | `src/modes/sim/electricity/**`, `tests/science/sim-electricity.test.ts` | contract.ts | circuit builder (series/parallel, nodal solve), magnetic field of wire/solenoid, AC vs DC, capacitor RC; conventional vs electron flow toggle | VERIFIED: sim-electricity 20/20 | W3 |
| T-C4 | C4 meteorology sims | `src/modes/sim/atmosphere/**`, `tests/science/sim-atmosphere.test.ts` | contract.ts | pressure-gradient + Coriolis wind (geostrophic), front cross-section, seasons (insolation), jet stream (thermal wind, qualitative) | VERIFIED: sim-atmosphere 24/24 | W3 |
| T-C5 | C5 additional sims | `src/modes/sim/{evolution,physics,chemistry,earth}/**`, `tests/science/sim-additional.test.ts` | contract.ts | population dynamics (logistic, Lotka–Volterra), natural selection / Hardy–Weinberg, radioactive decay (stochastic), ideal gas, reaction kinetics / equilibrium, plate tectonics (conceptual), Bernoulli/buoyancy | VERIFIED: sim-additional 46/46 | W3 |
| T-D2 | D2/D3 Index UI | `src/modes/index/**` (IndexView, ConceptPage, Breadcrumbs, A–Z, Glossary, SimDirectory), `src/modes/index/index.css` | T-K1 API | tree expands and collapses; A–Z; glossary; sims directory; concept page with level switch | VERIFIED: index-ui 12/12; route wired. UI not browser-tested | W3 |
| T-E1 | E1–E3 Librarian engine | `src/shared/librarian/{corpus,engine,normalize,synonyms,fuzzy}.ts`, `tests/science/librarian.test.ts` | contract.ts, T-K1 | the 15 directive commands resolve; typos; no fabricated routes | VERIFIED: librarian 59/59. The 15 commands are a stand-in list | W3 |
| T-E4 | E4 Librarian UI | `src/ui/Librarian.tsx`, `src/ui/librarian.css` | contract.ts | ⌘K overlay, autocomplete, keyboard nav, highlighted matches, empty and no-result states | VERIFIED: librarian-ui 10/10; mounted. UI not browser-tested | W3 |
| T-INT | Orchestrator | `src/App.tsx`, `src/ui/TopBar.tsx`, `src/shared/scientific-relationships/registry.ts` (EntityKind union only), `src/shared/sources/sources.ts` (one hook line) | all | routes wired, tab and button present, build passes | VERIFIED: routes #/index and #/sim, Librarian mount, TopBar buttons, EntityKind, sources hook; tsc 0; full suite 1450/1450 | W3 |
| W4-R1 | re-source cell biology | biology.ts (8 concepts), `sources/w4-bio-cell.ts` | T-C2 merge | every concept sourced; text matches | VERIFIED: 9 sources re-fetched by orchestrator; 1 PARTLY fixed ("donut", not "disc") | W4 |
| W4-R2 | re-source evolution/ecology | biology.ts (7 concepts), `sources/w4-bio-evo.ts` | — | same | VERIFIED: 12 sources re-fetched; 1 PARTLY fixed (productivity range to 25,000) | W4 |
| W4-R3 | re-source chem/earth/atmos | chemistry/earth/atmosphere.ts (5 concepts), `sources/w4-earth-chem.ts` | — | same | VERIFIED: 15 sources re-fetched (pubs.usgs.gov via curl, 403 to WebFetch); PSU usedFor reworded | W4 |
| W4-R4 | re-source mathematics | mathematics.ts (6 concepts), `sources/w4-math.ts` | — | same, sentence by sentence | VERIFIED: 23 re-fetched; Lamar pages read via extracted summaries (not verbatim); 18.05 PDFs decoded via ToUnicode maps; C-14 sentence tied to Lamar's worked example | W4 |
| W4-R5 | re-source circuits + crossField | engineering.ts (3 concepts), crossField on 6 pair concepts, `sources/w4-eng.ts` | schema crossField | sourced; each pair explains the other field | VERIFIED: 5 re-fetched; 6.002 slide text decoded (equations are images); 8.02 ch. 7 fully checked | W4 |
| W4-INT | Orchestrator | schema `crossField`, ConceptPage "In other fields", App lazy Relationships hook, `sources/w4-orchestrator.ts` (T-C2 + wxmaps merge, USED_FOR_EXTENSIONS), sources.ts hook line 2, LibDoc.fidelity, SimShell timeUnit, `tests/science/knowledge-w4.test.ts` | all | see §5 | VERIFIED: tsc 0/0; full suite 1461/1461; bundle check; browser pass 37 views, 0 errors | W4 |
| W5-A1 | advanced levels, cell biology | biology.ts (6 concepts), `sources/w5-bio-cell.ts` | — | advanced level sourced, re-fetched | VERIFIED: 10 sources re-fetched; 1 PARTLY fixed (no "Svedberg" on the page) | W5 |
| W5-A2 | advanced levels, genetics/evolution/ecology/neuro | biology.ts (6 concepts), `sources/w5-bio-gen.ts` | — | same | VERIFIED: 12 sources re-fetched, all supported | W5 |
| W5-A3 | advanced levels, earth | earth.ts (10 concepts), `sources/w5-earth.ts` | — | same | VERIFIED: 18 sources re-fetched, all supported | W5 |
| W5-A4 | advanced levels, atmosphere | atmosphere.ts (10 concepts), `sources/w5-atmos.ts` | — | same | VERIFIED: 22 sources re-fetched, all supported; NOAA JetStream re-checked via WebFetch | W5 |
| W5-A5 | physics-pair body audit | physics.ts (3 concepts), `sources/w5-physics.ts`, `reports/W5-physics-pairs.md` | — | sentence-by-sentence audit | VERIFIED sources (20 re-fetched); per-sentence table REPORTED | W5 |
| W5-M | merge plan (read-only) | `reports/W5-merge-plan.md` | — | conflicts, order, questions | VERIFIED: main 817c369, merge-tree clean (re-run by orchestrator) | W5 |
| W5-INT | Orchestrator | empty w5 source files + index wiring, `graph.ts` 'index' EntityMode, RelationsView colour/label, `knowledge-w5.test.ts`, usedFor extensions (w4-bio-cell, w4-bio-evo, w4-orchestrator, physical), NIGMS re-read | all | see §5 | VERIFIED: tsc 0/0; full suite 1466/1466; bundle; browser pass | W5 |

## 4. Coverage inventory (A1, Wave 1). Basis: A1 report REPORTED, gaps spot-checked VERIFIED by grep on 2026-12-13
Already covered; list in the directory with `existingRoute` and **do not rebuild**:

| Topic | Route |
|---|---|
| Diffusion, osmosis, enzyme kinetics | `#/biologic/transport` |
| Cell anatomy | `#/biologic/cells` |
| Membranes and nerves | `#/biologic/membranes`, `#/biologic/nerves` |
| Ohm, divider, RC, coil EMF | `#/engineering/machines?tab=circuits`, `?tab=grid` |
| Electrostatic fields | `#/spectral/fields` |
| Waves (9 modes) | `#/spectral/lab` |
| Optics | `#/spectral/optics`, `/waveoptics`, `/polarisation` |
| Orbits and gravity | `#/cosmic/sandbox`, `#/engineering/space` |
| Quantum wells and tunnelling | `#/atomic/quantum` |
| Coriolis, convection | `#/meteorology/motion?tab=coriolis`, `?tab=convection` |
| Parcel lifting | `#/meteorology/air` |
| Staged storms and fronts | `#/meteorology/storms` |
| Insolation by latitude and tilt | `#/meteorology/sandbox` |
| Logic | `#/engineering` |
| p-n junction | `#/engineering/semiconductors` |
| Phases (MD) | `#/atomic/phases` |
| Carnot and Otto | `#/engineering/machines?tab=engines` |

**Gaps (VERIFIED absent by grep):**
- mitosis, meiosis, cell cycle, DNA replication, differentiation
- respiration (as a model)
- population dynamics, Hardy–Weinberg, natural selection
- Biot–Savart, solenoid
- plate tectonics (only source `usgs-dynamic-earth` exists)

**Gaps (REPORTED by A1, not grep-checked):**
- ideal-gas piston
- stochastic decay
- Bernoulli and buoyancy
- kinetics and Arrhenius
- Le Chatelier
- rock cycle and fossils
- a mathematics section

## 5. Status log
| Date | Wave | Event | Trust |
|---|---|---|---|
| 2026-12-13 | W1 | Worktree created at b05166d; `npx tsc -b` exit 0 on the baseline | VERIFIED |
| 2026-12-13 | W1 | Contracts written: schema.ts, simulation/contract.ts, librarian/contract.ts; `tsc -b` exit 0 | VERIFIED |
| 2026-12-13 | W1 | A1 coverage inventory (§4) | REPORTED + spot-checked |
| 2026-12-13 | W2/3 | 12 agents reported; reports saved in research/expansion/reports/ | VERIFIED (files on disk) |
| 2026-12-13 | W2/3 | Reconciled 20 sim→concept slugs; removed OpenStax from T-B4 files; fixed NPS institution | VERIFIED (knowledge.test 18/18) |
| 2026-12-13 | W2/3 | tsc app and node: exit 0; expansion tests 9 files, 230/230; full suite 104 files, 1450/1450; vite build ok | VERIFIED |
| 2026-12-13 | W2/3 | Counts: 146 concepts, 265 terms, 32 sims (20 new + 12 existing), 50 knowledge sources, 8 taxonomy roots | VERIFIED (counted from code) |
| 2026-12-13 | W4 | Correction: at W3 only 102/146 concepts had an advanced level (the W3 handoff's "all 3 levels" was wrong) | VERIFIED (git grep at 025b825) |
| 2026-12-13 | W4 | 29 unsourced concepts re-sourced by 5 agents; 64 new sources; all 64 re-fetched by the orchestrator (robots.txt first) | VERIFIED |
| 2026-12-13 | W4 | T-C2's 9 sources merged (3 usedFor lines corrected; NIGMS pub. no. dropped), noaa-jetstream-wxmaps added, ids attached to 5 biology + 2 atmosphere sim specs; Johnson §3.6/3.8/3.11/3.15 and Ellingson §7.5/7.6 usedFor extended through USED_FOR_EXTENSIONS | VERIFIED (pages re-fetched) |
| 2026-12-13 | W4 | Lazy registerKnowledgeEntities in the RelationsView loader; knowledge modules not requested at startup, requested on #/relations; main bundle unchanged at 848,899 B | VERIFIED (vite build + grep; Playwright request log) |
| 2026-12-13 | W4 | crossField on the 3 physics↔engineering pairs; rendered as "In other fields" | VERIFIED (knowledge-w4 test + browser) |
| 2026-12-13 | W4 | Contract: LibDoc.fidelity (corpus fills it; chip shows), SimShellProps.timeUnit (Population/Decay "time units", Selection "generations", Front "model s", Cell cycle "s of animation") | VERIFIED |
| 2026-12-13 | W4 | Browser pass (headless Chromium via Playwright, dev server): #/index, A–Z, glossary, sims directory, 10 concept pages, Librarian Ctrl+K and ⌘+K, #/relations, all 20 #/sim/<slug>; 0 console errors after fixing a duplicate React key in magnetic-field | VERIFIED |
| 2026-12-13 | W4 | Counts: 146 concepts (0 unsourced; 114 with all three levels), 265 terms, 32 sims, 124 knowledge sources; tsc app/node 0; full suite 105 files 1461/1461 | VERIFIED |

| 2026-12-13 | W5 | User decisions: johnson-fundamentals-ee kept; mccarty-2025-cell-size accepted; nigms-new-genetics-2010 re-read (kept, supported) | VERIFIED (archive.org text layer; usedFor updated) |
| 2026-12-13 | W5 | 32 advanced levels written by 4 agents; 82 new sources, all re-fetched by the orchestrator (robots.txt first); 1 PARTLY fixed; 7 usedFor extensions, each checked against its page | VERIFIED (reports/W5-refetch.md) |
| 2026-12-13 | W5 | Physics pairs audited sentence by sentence: 39 supported, 26 fixed, 1 dropped (camera flash, also removed from keywords) | REPORTED table (reports/W5-physics-pairs.md); its 20 new sources VERIFIED |
| 2026-12-13 | W5 | Relations "kind filter" item turned out to be misdescribed: no entity-kind filter exists, only relationship types. Real defect fixed: concepts and sims showed "Environment: Spectral"; new 'index' EntityMode ("Index & simulations") | VERIFIED (knowledge-w5 test + browser) |
| 2026-12-13 | W5 | Merge plan written (read-only): main 817c369 (Phase 28), 3 commits since b05166d; merge-tree with 2386d8b clean | VERIFIED (orchestrator re-ran merge-tree) |
| 2026-12-13 | W5 | Counts: 146 concepts (0 unsourced, 0 without advanced), 265 terms, 32 sims, 206 knowledge sources, 805 Source-index ids with no duplicates; tsc app/node 0; full suite 106 files 1466/1466; main bundle index-*.js 848,899 B unchanged; browser pass 0 console errors | VERIFIED |
| 2026-12-13 | W6 | User decisions: land on main after Phase 29 commits; main-tree session merges; merge commit; docs under research/expansion/; no entity-kind filter; weak concepts: fix sources first, then apply | VERIFIED (user answers) |
| 2026-12-13 | W6 | `main` 817c369 merged into the branch (edfd4d0, clean). tsc app/node 0; full suite 107 files 1480; `data:validate` OK; no source-id collisions with W5's 206 ids or Phase 29's 163 uncommitted ids | VERIFIED |
| 2026-12-13 | W6 | Concept `prerequisites`/`related` registered as editorial edges (`builds-on` 137, `related-to` 268; label "Knowledge index (editorial link)", no Source id); every concept now has ≥ 1 relationship | VERIFIED (knowledge-w6 test + browser) |
| 2026-12-13 | W6 | Sentence-level audit of all 3,515 sentences by 8 auditors: 1309 supported, 275 framing, 640 fix, 718 drop, 573 no-page. All quotes re-checked by the orchestrator (0 failures) | VERIFIED (quotes) / REPORTED (that a quote carries its whole sentence); see reports/W6-prose/W6-prose-summary.md |
| 2026-12-13 | W6 | FIX/DROP applied to the 62 concepts ≥ 50% supported (304 edits); 84 weaker concepts deferred to W7 source repair | VERIFIED (diff, tsc, tests) |
| 2026-12-13 | W6 | Docs moved to research/expansion/; Playwright phase28, phase10, phase8 pass (incl. phone test 150 with the new TopBar buttons) | VERIFIED |
| 2026-12-13 | W7 | `main` 38dc3c6 (Phase 29) merged into the branch (27fc50d, clean). tsc app/node 0; full suite 109 files 1503; `data:validate` OK | VERIFIED |
| 2026-12-13 | W7 | Source repair + re-audit of the 84 deferred concepts (2,008 sentences, 8 auditors): 1237 supported, 512 fix, 170 framing, 81 drop. 283 new sources in `sources/w7-repair.ts`; 1,728 of 1,749 SUPPORTED/FIX quotes re-checked by the orchestrator in a fresh cache (0 failures outside the held 21) | VERIFIED (quotes) / REPORTED (whole-sentence agreement; spot check 11 of 12 fine); see reports/W7-sources/W7-summary.md |
| 2026-12-13 | W7 | Applied: 468 FIX, 73 DROP, 10 history re-points, 84 source lists, 20 hand edits. **Held, not applied:** 21 sentences resting on 3 NOAA JetStream pages (HTTP 202 to the orchestrator) and 54 resting on 8 BU PY106 pages (physics.bu.edu https robots.txt `Disallow: /`; sources excluded) | VERIFIED (`out/_held.json`) |
| 2026-12-13 | W7 | Playwright phase28/10/8 18 pass; main bundle 849,189 B (= post-merge baseline), knowledge chunk 525,676 B lazy; browser pass 5 concept pages 0 console errors | VERIFIED |
| 2026-12-13 | W10 | Re-sourced dropped content: 81 W7 drops (52 back, 29 still dropped) + 21 W6 DROPs (θe kept by orchestrator override, 1 removed, 2 arithmetic held) + 16 of 17 W6 equation leftovers applied; charge conservation cited (farside node28); 47 sources in w10-repair.ts | VERIFIED (verify10: 53 pages, 0 failures; tsc, 1509 tests, Playwright 21) |

## 6. Known limitations / open defects (after W7)
- **Held sentences (W7):** 75 sentences keep their old text because the page behind their repair could not be used: 21 on NOAA JetStream pages (orchestrator got HTTP 202; rerun later) and 54 on Boston University PY106 pages (https robots.txt disallows all; find other sources). Mostly `alternating-and-direct-current` (15), `electric-field` (9), `faradays-law-of-induction` (6). List: `reports/W7-sources/out/_held.json`.
- **Content W7 could not source (dropped):** 81 sentences (W10: 52 restored, 29 remain; see reports/W10), e.g. buoyancy ship/submarine examples, vis-viva equation, Henderson–Hasselbalch, Wright–Fisher drift equation, MIT 6.002 lumped-circuit material (PDF only). Three equations were removed rather than left undefined.
- **Prose vs sources (W6/W7):** the 84 repaired concepts are now backed by readable pages; sentence-level agreement is quote-verified and spot-checked (1 overreach in 12 sampled).
- **Hand-edit leftovers (W6):** 38 equation/validity verdicts in `reports/W6-prose/out/_left.json`. Resolved in W10 except 2 arithmetic misconceptions held for the user.
- **Constants drift:** `src/core/constants/constants.ts` has the CODATA 2018 Rydberg energy (…122 994); W7 prose cites CODATA 2022 rounded to 13.605 693 123 eV. Main-tree session may update the constant.
- **authorBio is null** for the 283 W7 sources (author biographies not checked).
- **Resolved in W6:** concept prerequisites/related are graph edges (editorial, unsourced by design).
- **Resolved in W5:** all 32 missing advanced levels (146/146 now have all three levels); the 3 source judgement calls; the physics-pair body re-check; the Relationships environment label.
- **Verification depth:** the orchestrator re-fetched every new source and checked each `usedFor` line, plus every number in the 35 rewritten concepts against their cited pages (see W5-refetch.md). Agreement between the agents' prose and the sources, sentence by sentence, is still REPORTED, apart from the numeric check.
- **Relationships:** a concept links into the graph only through a simulation's `explains` edge, so concepts with no simulation (e.g. photosynthesis) show 0 relationships. `prerequisites`/`related` are not registered as edges. There is still no entity-kind filter; one could be added if wanted.
- **Partly verified (from W4):** the 6.002 slide equations are images; some Lamar pages were read only through extracted summaries. In W5 the NIGMS PDF was read through its archive.org text layer, not rendered (no poppler here).
- **Blocked hosts:** www.noaa.gov/jetstream returns 403 to curl and loads through WebFetch; pubs.usgs.gov returns 403 to WebFetch and loads through curl; www.usgs.gov robots.txt returns 403. volcano.si.edu (AI content-signal) and ncei.noaa.gov /data* were avoided.
- **Merge:** see reports/W5-merge-plan.md. Main has uncommitted Phase 29 research that will add blocks to sources.ts and registry.ts. Source-id collisions must be re-checked against W5's 82 ids when merging.
- **Duplicates:** unchanged from W4 (3 circuit pairs handled; homonyms "differentiation" and "depression").
- **Build cache:** `node_modules` is a symlink, so `tsc -b` writes the main tree's buildinfo. Verify with `npx tsc -p tsconfig.app.json --noEmit --incremental false` instead. The shared preamble in EXPANSION_AGENT_BRIEFS.md was corrected in W5.
## 7. Stage-end protocol (user-authorised 2026-12-13)
1. Run the stage's verification commands and record results with trust labels.
2. Write `HANDOFF_EXPANSION_W<n>.md`: RESUME block, state table, verification block (it includes `git diff --stat <prev-commit> HEAD`), paste-ready resume prompt, next-stage checklist.
3. **Local commit** on `expansion/knowledge-index-librarian`, subject `Expansion W<n>: …`. Never push, never commit on main, never touch the main `Cosmatomic` tree.
4. **Send the handoff file to the user in the conversation** (SendUserFile) so it can be read on a phone, and paste its RESUME block in the reply.
