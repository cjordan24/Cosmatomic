# T-B2 report (life sciences)

**Files**
- `src/shared/knowledge/concepts/biology.ts`: 1310 lines, 40 concepts. All have intermediate text; 17 have advanced text.
- `src/shared/knowledge/glossary/biology.ts`: 166 lines, 71 terms.
- `src/shared/knowledge/sources/biology.ts`: 62 lines, 16 sources.

**Tests**
- `npx vitest run tests/science/knowledge.test.ts`: 17 passed, 1 failed.
  - The failure lists only sim→concept links outside biology (circuit-builder, magnetic-field, ac-dc, rc-capacitor, weather-front, seasons, reaction-kinetics).
  - My earlier failures are fixed. I renamed 3 slugs to match the T-C5 specs: `logistic-growth`, `predator-prey`, `hardy-weinberg`.
- A temporary check (deleted) of ids, summary length and word counts passed.

**tsc:** `npx tsc -b` exits clean (0 errors). An earlier run showed errors in `MitosisView.tsx` and `specs.ts`; they are not my files and are now gone.

**Sources added** (all opened 2026-12-13; I checked genome.gov's robots.txt first)
- NHGRI Talking Glossary, `https://www.genome.gov/genetics-glossary/<Term>`:
  - `nhgri-gg-mitosis`, `-meiosis`, `-cell-cycle`, `-dna-replication`, `-double-helix`, `-crossing-over`, `-genetic-drift`, `-evolution`, `-mendelian-inheritance`, `-genetic-code`, `-linkage`, `-mutation`, `-cell-membrane`
  - Page paths: Mitosis, Meiosis, Cell-Cycle, DNA-Replication, Double-Helix, Crossing-Over, Genetic-Drift, Evolution, Mendelian-Inheritance, Genetic-Code, Linkage, Mutation, Cell-Membrane.
- `seer-cell-structure`: https://training.seer.cancer.gov/anatomy/cells_tissues_membranes/cells/structure.html
- `seer-nerve-tissue`: https://training.seer.cancer.gov/anatomy/nervous/tissue.html
- `nih-stem-cell-basics`: https://stemcells.nih.gov/info/basics/stc-basics

**Removed after the source-rule correction**
- 29 OpenStax Biology 2e section sources (`openstax-bio2e-*`), from every citation.
- The numbers and names that only OpenStax supported:
  - figures: neuron mV values, pump ratio, ATP/NADH counts and percentages, membrane and helix sizes, E. coli replication, Silver Springs, lynx–hare period, cell size ranges
  - names: Meselson–Stahl, Franklin/Nobel, Paramecium, Pisaster, Afrikaner, honeycreepers, crop polyploids
- The SEER robots.txt fetch came back empty.

**Limitations**
- 15 concepts have `sources: []`. Their text is textbook-level and carries no specific figures. They include active transport, glycolysis, Krebs cycle, oxidative phosphorylation, checkpoints, Hardy–Weinberg, speciation, ecology and homeostasis.
- The names "Darwin and Wallace" remain without a source.
- The Lotka–Volterra, logistic, Nernst/GHK and selection equations are standard and stated without a source.

**Requests to orchestrator**
- Public-agency sources are needed for cellular respiration stoichiometry, membrane-potential values and population ecology, so the removed figures can come back.
- Sim spec owners (T-C3, T-C4, T-C5) must fix their concept slugs (see the test failure above).
