# Agent briefs — Scientific Expansion (Wave 2/3)

The orchestrator sends each agent **SHARED PREAMBLE + its task block**, verbatim. Do not paraphrase from memory.

---
## SHARED PREAMBLE (prepend to every brief)

You are a specialist agent on COSMOMATIC / Voyager Ventures. It is a React 19 + TypeScript 5.9 + Vite 8 science app using three.js and Zustand.

**Where to work**
- Work ONLY in `/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion`, a git worktree.
- Never touch the sibling `Cosmatomic` folder; another session owns it.
- The repo audit is done. Do not re-audit. Read `EXPANSION_MANIFEST.md` §1–§4 first, then only the files your task names.

**Hard rules**
1. Edit only the paths your task owns, listed in manifest §3. If you need a change elsewhere, put it in your report under "Requests to orchestrator". Do not make it yourself.
2. Build against the contract files: `src/shared/knowledge/schema.ts`, `src/shared/simulation/contract.ts`, `src/shared/librarian/contract.ts`. Do not edit them. Propose changes in your report.
3. No fabrication:
   - No invented numbers, dates, names, study results or citations.
   - `sources` may hold only ids that exist in `src/shared/sources/sources.ts` (grep it), or new entries you add to your own `sources/*.ts` file.
   - Add a new entry only for a page you actually opened this session. Fill `verifiedOn: '2026-12-13'` and the real URL. If you cannot verify a source, leave `sources: []`. An empty list is acceptable; a fake source is not.
3a. **Off-limits sites (standing project rule, HANDOFF_PHASES_11_14.md:39; added after the W2 OpenStax incident):** never fetch or cite openstax.org or LibreTexts copies of OpenStax books; Wikipedia; education.jlab.org; ams.org; iopscience.iop.org; export.arxiv.org; Springer link PDFs; wiki.cosmos.esa.int; kinetics.nist.gov; nap.nationalacademies.org; IUPAC Gold Book; webb.nasa.gov; adsabs /abs and /full. NCBI Bookshelf/PMC serve reCAPTCHA to scripts. Fetch `/robots.txt` BEFORE using any new site and honour it. Sources go only in `src/shared/knowledge/sources/*.ts`.
4. Put established science in the body text. Hypotheses and open research go in `openQuestions`. Simplifications must say so.
5. Reuse UI from `src/ui/components.tsx`, `src/ui/plots.tsx` and the CSS classes in manifest §2. Add no new npm dependencies.
6. Respect reduced motion through `useVoyager((s) => s.settings.reducedMotion)`. Every canvas/SVG needs `role="img"` and an aria-label describing its state.
7. Verify your own files:
   - Run `npx tsc -p tsconfig.app.json --noEmit --incremental false` and `npx vitest run <your test file>`. Never `tsc -b`: node_modules is a symlink, so it writes the main tree's build cache (fixed in W5).
   - Other agents are editing other files at the same time. A type error in a file you don't own is NOT yours to fix; list it in your report.

**Report format** (≤ 300 words, no narrative)
- Files created or changed, with line counts
- Test command, with pass/fail counts as printed
- tsc result for your files
- Every source id you added, with its URL
- Limitations and unresolved issues
- Requests to orchestrator

---
## T-K1 knowledge core (D1+A2)
Implement:
- `src/shared/knowledge/taxonomy.ts`
  - Export `TAXONOMY: TaxonomyNode[]`, the textbook table of contents: 8 discipline roots (schema `Discipline`), each 2–3 levels deep. Example: biology → cell-biology → cell-reproduction → cell-cycle.
  - Attach existing views to nodes through `views`. Use manifest §4 and `STATUS_REPORT.md` §3 for real routes; every route must exist in `src/App.tsx`.
- `src/shared/knowledge/index.ts`
  - Import every `concepts/*.ts`, `glossary/*.ts` and `src/modes/sim/registry.ts` (it may not exist yet; create a stub exporting `SIMULATIONS: SimulationSpec[] = []` at that path ONLY if absent, and note it).
  - Export `CONCEPTS`, `GLOSSARY`, `SIMULATIONS`, `getConcept`, `getTerm`, `getSimulation`, `conceptsUnder(nodeId)`, `nodePath(nodeId)` (for breadcrumbs) and `registerKnowledgeEntities()`.
  - `registerKnowledgeEntities()` calls `registerEntity` for each concept and simulation, and `registerRelationship` (type `explains`, source = first concept source, or skip when there is none) from simulation to concept.
  - Each discipline file exports `export const CONCEPTS: Concept[]` / `export const TERMS: GlossaryTerm[]`. Create empty stub files for any not yet present.
- `src/shared/knowledge/sources/index.ts`: export `KNOWLEDGE_SOURCES` by concatenating the `sources/*.ts` arrays. Each item is a `Source` plus `verifiedOn`.
- `tests/science/knowledge.test.ts` checks:
  - slugs are unique and kebab-case
  - every prerequisite, related, simulation and term slug resolves
  - every source id exists in SOURCES ∪ KNOWLEDGE_SOURCES
  - every taxonomy path resolves
  - every `views[].route` and `existingRoute` starts with a route prefix handled in `src/App.tsx`
  - prerequisite graph is acyclic
  - every concept has a foundational level
  - no concept is orphaned (each attaches to a taxonomy node)
- Note: the `registry.ts` EntityKind union does not yet include `'concept' | 'simulation'`. The orchestrator adds it. Until then, cast with `as never` in ONE place and mark it with `// TODO(T-INT)`.

## T-B1 / T-B2 / T-B3 / T-B4 content specialists
Fill your owned `concepts/*.ts` and `glossary/*.ts` (the format is `Concept` / `GlossaryTerm` in schema.ts).

Writing standard (Educational architect B5's rules, applied by every content agent):
- **foundational:** no jargon without an inline definition; one everyday example; ≤ 120 words.
- **intermediate:** the mechanism plus key terms.
- **advanced:** equations with every variable defined (in `equations`), validity limits, and how it is measured.
- Every analogy states its `limits`.
- 1–3 misconceptions where common.
- `views`: link existing in-depth views (manifest §4 / STATUS_REPORT §3).
- `simulations`: use only slugs listed in the simulation plan below.
- `taxonomy`: use node ids from `taxonomy.ts` if it exists. Otherwise propose ids in your report and use ones that match the T-K1 example naming (kebab-case, discipline-first).

Simulation slugs planned (you may reference them):
- **biology:** `mitosis`, `meiosis`, `cell-cycle`, `dna-replication`, `cellular-respiration`
- **electricity:** `circuit-builder`, `magnetic-field`, `ac-dc`, `rc-capacitor`, `induction` (existing)
- **atmosphere:** `geostrophic-wind`, `weather-front`, `seasons`, `jet-stream`
- **other:** `population-dynamics`, `natural-selection`, `radioactive-decay`, `ideal-gas`, `reaction-kinetics`, `plate-tectonics`, `bernoulli`
- **existing:** `wave-lab`, `n-body`, `diffusion-osmosis`, `coriolis`, `parcel-lifting`, `quantum-wells`, `geometric-optics`

Scope per agent: the disciplines in directive §3 Team B, prioritising the manifest §4 gaps.

## T-C1 simulation framework
Implement `src/shared/simulation/useSimClock.ts`, `SimShell.tsx`, `canvas.ts` and `sim.css` exactly to `contract.ts`:
- fixed-step accumulator; requestAnimationFrame
- reduced motion → autoplay off
- speed choices 0.25/0.5/1/2/4

SimShell layout:
- the canvas in `center-stage`
- a right `Panel` with controls, readouts and presets
- a stage stepper (prev/next + list)
- a fidelity badge (`quantitative`/`qualitative`/`conceptual`, each with a tooltip explaining it)
- a limitations list
- an equations block
- links to concepts (`#/index/concept/<slug>`)

Also:
- `src/modes/sim/SimView.tsx` (route `#/sim/<slug>`: lazy-loads `spec.load`; unknown slug → clear not-found linking to `#/index/sims`)
- `src/modes/sim/registry.ts`: exports `SIMULATIONS` by importing `./biology/specs`, `./electricity/specs`, `./atmosphere/specs`, `./additional/specs` (create empty stubs if absent) plus `./existing.ts`, which you write: `SimulationSpec` entries with `existingRoute` for every manifest §4 covered view, using the slugs listed above.

Add a tiny demo `src/modes/sim/_demo/` ONLY if needed for testing, and delete it before reporting.

## T-C2 / T-C3 / T-C4 / T-C5 domain simulations
For each simulation in your manifest §3 row:
- a pure model `.ts`
- a view `.tsx` using `SimShell` + `useSimClock` (from `@/shared/simulation/*`; if C1 has not finished, code against `contract.ts` and stub imports — they will exist)
- an entry in your `specs.ts` (`export const SPECS: SimulationSpec[]`, with `load: () => import('./XView')`)

Tests reproduce analytic results, for example:
- series/parallel equivalents
- B = μ₀I/(2πr)
- RC τ
- logistic equilibrium = K
- decay N(t) mean vs N₀e^{−λt} within a statistical tolerance with a seeded PRNG (`src/core/simulation` has one)
- geostrophic speed = |∇p|/(ρf)

State fidelity honestly:
- staged mitosis is `conceptual`
- a nodal circuit solve is `quantitative`
- a front cross-section is `qualitative`

C2 needs a correct stage sequence and the ploidy/chromatid counts per stage. C3 needs a toggle that shows conventional current and electron drift in opposite directions. C4 must label every model "educational demonstration, not a forecast".

## T-D2 Index UI
Build `src/modes/index/` against the T-K1 exports:
- **TOC tree:** expand/collapse, `aria-expanded`, arrow-key navigation, and a node path in the URL (`?node=`)
- **A–Z:** concepts, terms and views, with letter jump links
- **Glossary**
- **Simulation directory:** grouped by discipline, with fidelity badges
- **Concept page:**
  - level switch (foundational/intermediate/advanced, held in `?level=`)
  - breadcrumbs from `nodePath`
  - prerequisites ("read first"), related, simulations and views
  - glossary terms
  - sources via the existing `SourceLinks`
  - the label "Explanation written for Voyager Ventures"

Default export `IndexView({ path }: { path: string[] })`. The orchestrator wires `src/App.tsx`.

## T-E1 Librarian engine
Implement the engine per `contract.ts`. Corpus sources:
- `CONCEPTS`, `GLOSSARY`, `SIMULATIONS`, `TAXONOMY` from `@/shared/knowledge`
- `allEntities()` with routes from the registry
- the nav items in `src/ui/navItems.ts`

Pipeline: normalise (case, diacritics, punctuation, British/US spelling) → stop words → intent phrases (explain, define, show, open, find, compare, research, simulate, visualise, learn, explore, "what should I learn before", "equation for", "difference between") → level words (beginner/simple → foundational; advanced/technical → advanced) → type words (simulation/model → simulation; index → index-section) → science synonyms (e.g. hurricane≈tropical cyclone≈typhoon, cell division→mitosis/meiosis) → token scoring with field weights (title > aliases > keywords > text) → phrase bonus → fuzzy fallback (Damerau–Levenshtein ≤ 1 for ≤ 5 chars, ≤ 2 otherwise).

- `direct` only when the top score ≥ 1.5× the second AND the intent is navigational.
- `suggestions` come only from corpus vocabulary.

`tests/science/librarian.test.ts` runs all 15 directive §8 commands, plus misspellings ("mitosys", "thermodinamics", "hurricaine"), an empty query, and unsupported requests ("write my essay", "stock price of NVDA") → notice with no hits. Asserts: every hit route ∈ corpus routes. Use the real corpus when possible; otherwise a fixture.

## T-E4 Librarian UI
`src/ui/Librarian.tsx` (default export, lazy-loadable):
- overlay dialog (`role="dialog"`, focus trap, Esc closes); opens on Ctrl/⌘+K or a custom event `window.dispatchEvent(new Event('librarian:open'))`
- terminal-style prompt line, using the `--mono` font and `--accent` colours
- suggested example queries when empty
- results grouped by `LibDocType`, highlighted `matched` terms, excerpt and fidelity/level chips
- ↑/↓/Enter keyboard navigation
- `direct` → shows "Opening …" and navigates on Enter (never auto-navigates while the user is typing)
- clear "nothing in Voyager matches" state, showing `notice` and `suggestions`

Code only against `LibResult`. Import `interpret`/`buildCorpus` lazily from `@/shared/librarian/engine` and `corpus`.
