# Scientific Expansion — Implementation Manifest

Single source of truth for the *Comprehensive Scientific Expansion* directive (Index tab, the Librarian,
simulation engine, concept content). Handoffs (`HANDOFF_EXPANSION_W<n>.md`) are short deltas against this file.

**Trust labels used everywhere:** `VERIFIED` = checked by a command whose result is recorded ·
`REPORTED` = an agent said so, not yet checked · `UNKNOWN` = not established. Agent self-reports are never VERIFIED.

## 0. Location and isolation
- Worktree: `/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion`, branch `expansion/knowledge-index-librarian`, base `b05166d`. `node_modules` is a symlink to `../Cosmatomic/node_modules`.
- A parallel session (cosmic/universe map, "Phase 28") has **uncommitted** edits in the main `Cosmatomic` tree to `registry.ts`, `sources.ts`, `encyclopedia.ts`, `Encyclopedia.tsx`, `tests/science/encyclopedia.test.ts`, and `universe-map/*`. **Never edit the main tree from this work.**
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

## 6. Known limitations / open defects (after W4)
- **Resolved in W4:** the 29 unsourced concepts (0 left); lazy Relationships registration; crossField on the circuit pairs; pending source merges; LibDoc.fidelity and SimShell timeUnit; the browser pass.
- **Advanced level missing on 32 concepts** (12 biology, 10 earth, 10 atmosphere): eukaryotic-organelles, cell-membrane-structure, fermentation, photosynthesis, cell-differentiation-stem-cells, gene-expression-central-dogma, mendelian-inheritance, genetic-linkage, sources-of-genetic-variation, evidence-for-evolution, nutrient-cycles-ecology, synaptic-transmission, rock-cycle, igneous-rock, sedimentary-rock, metamorphic-rock, continental-drift, plate-boundaries, mountain-building, volcanoes, volcanic-hot-spots, weathering-and-erosion, highs-and-lows, air-parcel, atmospheric-stability, cloud-formation, air-masses, weather-fronts, mid-latitude-cyclones, thunderstorms, greenhouse-effect, milankovitch-cycles. The page falls back to intermediate, with a note.
- **Source judgement calls for the user:** (a) `johnson-fundamentals-ee` (in the main Source index since 2026-11-27) is tagged "OpenStax CNX" (Rice Connexions) on LibreTexts. It is not an OpenStax textbook, but it sits under that program; W4 extended its usedFor, and the W4 circuits agent avoided it. (b) `mccarty-2025-cell-size` is an Asimov Press magazine article (Niko McCarty, 2025-03-26, DOI 10.62211/97to-41re), the only allowed source found for surface-to-volume. (c) `nigms-new-genetics-2010`: the archive.org item metadata was re-checked, but the PDF page claims (pp. 8–10) remain REPORTED by T-C2.
- **Partly verified:** 6.002 slide equations are images; their text claims were checked, the formulas were not machine-read (the same formulas are confirmed in MIT 8.02 ch. 7 and Johnson §3.6/3.8). Lamar pages were checked through WebFetch's extracted summaries beyond the first ~40k characters.
- **Not re-checked in W4:** the body text of the physics pair concepts (current-voltage-resistance, kirchhoffs-circuit-rules, rc-circuit-time-constant), beyond the appended crossField and sources.
- **Relationships:** concept and simulation entities are searchable after #/relations opens, but the kind-filter checkboxes do not list `concept` or `simulation` (observed in the browser; not changed).
- **Duplicates:** no glossary term collides across disciplines. Concept-name collisions are only the 3 circuit pairs (handled) plus the homonym "differentiation" (biology vs calculus: different ideas, no crossField) and "depression" (both atmosphere).
- **Build cache:** `node_modules` is a symlink, so `tsc -b` writes the main tree's buildinfo. Verify with `npx tsc -p tsconfig.app.json --noEmit --incremental false` instead.
## 7. Stage-end protocol (user-authorised 2026-12-13)
1. Run the stage's verification commands and record results with trust labels.
2. Write `HANDOFF_EXPANSION_W<n>.md`: RESUME block, state table, verification block (it includes `git diff --stat <prev-commit> HEAD`), paste-ready resume prompt, next-stage checklist.
3. **Local commit** on `expansion/knowledge-index-librarian`, subject `Expansion W<n>: …`. Never push, never commit on main, never touch the main `Cosmatomic` tree.
4. **Send the handoff file to the user in the conversation** (SendUserFile) so it can be read on a phone, and paste its RESUME block in the reply.
