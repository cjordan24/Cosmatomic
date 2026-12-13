# T-B4 report: mathematics and engineering

**Files** (all under `src/shared/knowledge/`)
- `concepts/mathematics.ts`, 601 lines, 10 concepts: derivative, definite-integral, fundamental-theorem-of-calculus, differential-equations, exponential-growth-decay, vectors, probability-basics, mean-and-standard-deviation, central-limit-theorem, boolean-algebra
- `concepts/engineering.ts`, 729 lines, 13 concepts: ohms-law-engineering, kirchhoff-circuit-laws, series-parallel-resistors, voltage-divider, electrical-power-dissipation, rc-time-constant, bernoulli-and-continuity, buoyancy-flotation, heat-engine-efficiency, logic-gates, semiconductor-doping, pn-junction-diode, transistor-switch
- `glossary/mathematics.ts`, 29 lines, 24 terms
- `glossary/engineering.ts`, 31 lines, 26 terms
- `sources/applied.ts`, 103 lines, 8 sources

All 23 concepts have all three levels.

**Tests**
- `npx vitest run tests/science/knowledge.test.ts`: "3 failed | 15 passed (18)". None of the failures involve a T-B4 slug, term, source or taxonomy id.
- A scratch integrity check confirmed for my files: every source id resolves; every taxonomy chain matches `taxonomy.ts` (re-checked at the end; no nodes missing); every simulation slug is in the plan; summaries are ≤ 160 characters; foundational text is ≤ 120 words.

**tsc**
- A scoped `tsc` on my five files exits 0.
- `npx tsc -b` reports 7 errors, all syntax errors in `src/modes/sim/atmosphere/jetstream.ts`. That file is not mine.

**Sources added** (all `verifiedOn: '2026-12-13'`)
- openstax-calculus-1 — https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative (also read §§5.2, 5.3, 6.8)
- openstax-calculus-2 — https://openstax.org/books/calculus-volume-2/pages/4-1-basics-of-differential-equations
- openstax-calculus-3 — https://openstax.org/books/calculus-volume-3/pages/2-1-vectors-in-the-plane
- openstax-intro-statistics-2e — https://openstax.org/books/introductory-statistics-2e/pages/2-7-measures-of-the-spread-of-the-data (also read §§3.1, 7.1)
- openstax-university-physics-1 — https://openstax.org/books/university-physics-volume-1/pages/14-6-bernoullis-equation (also read §§14.4, 14.5)
- openstax-university-physics-2 — https://openstax.org/books/university-physics-volume-2/pages/10-3-kirchhoffs-rules (also read §§4.5, 9.4, 9.5, 10.2, 10.5)
- openstax-university-physics-3 — https://openstax.org/books/university-physics-volume-3/pages/9-6-semiconductors-and-doping (also read §9.7)
- nasa-grc-bernoulli — https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/bernoullis-equation/

**Limitations**
- `authorBio` is null on every new source.
- The Otto efficiency formula is omitted because I could not verify it on nasa-grc-otto.
- A few advanced-level asides carry no source: the RC filter corner, De Morgan's laws, MOSFETs and Karnaugh maps.
- Some `related` links point to physics slugs that exist today (current-voltage-resistance, kirchhoffs-circuit-rules, rc-circuit-time-constant, second-law-of-thermodynamics, ideal-gas-law, radioactive-decay-and-half-life, newtons-laws-of-motion). They break if T-B1 renames those slugs.

**Requests to orchestrator**
- Some simulation spec `concepts` lists name slugs that do not exist. Suggested mappings:
  - In `electricity/specs.ts`: `exponential-decay` → `exponential-growth-decay`; `ohms-law` → `ohms-law-engineering` or `current-voltage-resistance`; `kirchhoffs-laws` → `kirchhoff-circuit-laws`; `series-and-parallel-circuits` → `series-parallel-resistors`; `electric-power` → `electrical-power-dissipation`.
  - In `physics/specs.ts` (bernoulli): `bernoulli-principle` → `bernoulli-and-continuity`; `buoyancy` → `buoyancy-flotation`.
