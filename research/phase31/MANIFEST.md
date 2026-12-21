# Phase 31 manifest: four environments (Time, Alternate Dimensions, Psychology & Perception, Magic, Religion, Sorcery & Mysticism)

Branch `phase31/four-environments` (worktree `Cosmatomic-phase31`, from main `d6f45f3`). Local only: not pushed, not merged, not deployed.

## What is in the phase

| Part | Where | Count |
|---|---|---|
| Environments (one list, router, portals, top bar, Librarian corpus) | `src/shared/environments.ts`, `src/modes/environments/` | 4 |
| Concept entries (`kind: concept`) | `src/shared/knowledge/concepts/p31-{time,dimensions,perception,traditions}.ts` | 70 |
| Glossary terms | `src/shared/knowledge/glossary/p31.ts` | 121 |
| Sources | `src/shared/knowledge/sources/p31.ts` | 225 |
| Simulations (new slugs) | `src/modes/sim/{time,dimensions,perception}/` | 14 |
| Existing simulations reused in a second environment | `sleep-hypnogram`, `circadian-two-process`, `time-reproduction`, `cultural-transmission` | 4 |
| Pages | `src/modes/environments/traditions/TimelinePage.tsx`, timeline records in `timelineData.ts` (generated) | 1 page, 35 records |
| Landing portals | `src/modes/landing/envPortals.tsx` | 4 |
| Index entry row | `src/modes/index/IndexView.tsx` | 4 links |

Simulation views: Time (ClocksView, SpacetimeView, EntropyView, TwoProcessView, TimeReproductionView); Dimensions (HypercubeView, DoubleSlitView, DecoherenceView, CatView); Perception (ReactionTimeView, MullerLyerView, ClusteringView, HypnogramView, TransmissionView).

## Research files

Each `R<n>.json` is one research agent's output, written under `research/phase31/out/`. Rules: `BRIEF.md` (sources, writing rules, taxonomy, budget). Views: `VIEW_BRIEF.md`. Audit: `AUDIT_BRIEF.md`.

| File | Topic | Quotes verified (fresh cache) |
|---|---|---|
| R1 | Physical time | 140 / 140 |
| R2 | Biological time | 162 / 162 |
| R3 | Experienced time | 169 / 169 |
| R4 | Philosophy of time | 151 / 151 |
| R5 | Dimensions: mathematics and extra dimensions | 116 / 116 |
| R6 | Quantum phenomena and interpretations | 167 / 167 |
| R7 | Hidden but physical | 151 / 151 |
| R8 | Traditions: documented records and timeline | 133 / 133 |
| R9 | Perception and memory | 66 / 66 |
| R10 | Consciousness, sleep and belief | 66 / 66 (R10 after clearing one cached PMC challenge page; not bypassed) |

Support audits: `_audit-A1` (R1–R4), `_audit-A2` (R5–R7), `_audit-A3` (R8 incl. records), `_audit-A4` (R10). Their rewrites are applied through `overrides.json`. The orchestrator checked 12 A1 and 12 A2 rewrites and 8 A4 rewrites by hand, plus the A3 records findings. Not every rewrite was checked by hand.

`_canon.json`, `_dropped.json` and `_verify-R*.json` are the merge and verification logs.

## Tools and regeneration

- `tools/verify31.py`: re-fetches each cited page into a cache, and checks every quote is on its page. Run as `PAGETEXT_CACHE=<cache dir> python3 -I research/phase31/tools/verify31.py "$PWD" R<n>`.
- `tools/gen31.py`: writes the generated `src/shared/knowledge/{concepts/p31-*,glossary/p31,sources/p31}.ts` and `src/modes/environments/traditions/timelineData.ts` from the verified research files and `overrides.json`. Run as `python3 -I research/phase31/tools/gen31.py "$PWD"`.
- Timeline links (Phase 32): `out/R8.json` key `links` holds documented links between two timeline records (`transmission`, `reference` or `continuity`), each with verbatim quotes; `gen31.py` writes the verified ones to `src/modes/environments/traditions/timelineLinks.ts` (8 links; drops go through `overrides.json` key `links`).
- `tools/sample31.py`: prints N random (sentence, quotes) pairs from an agent file, for the orchestrator to read by hand: `python3 -I sample31.py <file> N seed`.
- `overrides.json`: the hand-applied corrections. Edit it, or the research file, then regenerate. Do not edit generated files by hand.

## Known gaps (also in KNOWN_LIMITATIONS.md)

- `time-near-black-holes`: no evidence entry, and one-sentence intermediate and advanced levels.
- Weaker-bar sources, flagged in the final report: Hitachi corporate R&D page; Noba modules by named faculty; York and Berkeley pages without named authors; Freire MPIfR personal page; BPS *The Psychologist* article (Zakay 2012); BU faculty review; archive.gps.gov archived copy; CAUSEweb and FORRT; Cochrane review with search dates to 2008; NIST archived 2004 pages; HyperPhysics (misspells Snider; inconsistent uncertainties); TheTorah.com (John Day; Jewish-studies education site); delphi.culture.gr (Greek Ministry heritage site); a Warwick faculty blog; a Levack regional table via a University of Oregon course page.
- R8 gaps: no Egypt coverage (museum pages unreadable); no Gilgamesh tablet-XI date; no monomyth term; no Europe-wide execution total; no timeline records for the Hebrew Bible compilation, Christianity, Islam or Templo Mayor.
- R10 gaps: "holiday paradox" not found in a peer-reviewed page; Block & Zakay (1997) and the 2022 emotion meta-analysis are Springer-only and cited second-hand; Wittmann & Lehnhoff (2005) not opened; Vierordt (1868) read only through an abstract.

## Overlap with the expansion branch

`expansion/knowledge-index-librarian` (`02153b0`) is already an ancestor of this branch (merged in `66e1f00`), so nothing on it is missing here. Compared the 70 Phase 31 concept slugs and titles with the 146 existing concept slugs: no slug or title collisions. One shared phrase: `gravitational-time-dilation` (Phase 31) and `special-relativity-time-dilation` (existing) are different concepts. The expansion branch was not changed.

## Status

See `HANDOFF_PHASE31_3.md` for the verification state.

## Research merge, 2026-12-20 (branch `phase31/research-merge`)

Claims from the Desktop package `Voyager_Ventures_Research_Complete` (71 claims) enter only as quote-verified items in the `R*.json` files; each imported item carries `ref` with the incoming claim id. `research/phase31/in/vv-crosswalk.json` maps every incoming claim and matched source to its local slug or id and records its state.

- Imported: 20 claims as 21 evidence or history items, 20 new sources (counts now 70 concepts, 121 terms, 245 sources). The second batch (8 claims) used PubMed Central author manuscripts, Scientific Reports and Project Gutenberg.
- No import: 19 claims that duplicate existing verified text.
- Waiting: 27 claims whose sources `pagetext.py` could not read (PDF, robots.txt, 403, 429). They wait for a readable copy.
- Deferred: 5 claims (see the crosswalk for each reason).
- `out/_carried-2026-12-20.json`: 25 quotes verified on 2026-12-13 whose pages failed to load on re-verification; their earlier result is kept. Re-run `verify31.py` for R1, R5, R6 and R8 later.
