# T-B1 report — physical sciences

**Files** (all under `src/shared/knowledge/`)
- `concepts/physics.ts`: 1215 lines, 25 concepts
- `concepts/astronomy.ts`: 277 lines, 6 concepts
- `concepts/chemistry.ts`: 371 lines, 8 concepts
- In total there are 39 concepts, all with three levels.
- `glossary/physics.ts`: 58 lines, 50 terms
- `glossary/astronomy.ts`: 18 lines, 10 terms
- `glossary/chemistry.ts`: 27 lines, 19 terms
- `sources/physical.ts`: 71 lines, 21 sources

**Tests**
- `npx vitest run tests/science/knowledge.test.ts`: 2 failed | 16 passed (18).
- Neither failure is in my files:
  - Sim specs point at concept slugs that don't exist (T-C3/T-C5/T-C4/biology).
  - The `dna-structure` history source is "REMOVE".
- `npx tsc -b`: 0 errors in my files. The errors it does print are in `src/modes/sim/biology/specs.ts`: the `*View` modules are missing.

**Sources added** (all opened 2026-12-13). The robots.txt files were checked after fetching; both returned 404, so there are no restrictions.
- `hyperphysics-*` (https://hyperphysics.gsu.edu/hbase/…), 18 ids:
  - biot-savart (magnetic/Biosav.html), solenoid (magnetic/solenoid.html), wire-field (magnetic/magcur.html)
  - ideal-gas (Kinetic/idegas.html), half-life (Nuclear/halfli2.html), capacitor-discharge (electric/capdis.html)
  - kepler (kepler.html), photoelectric (mod2.html), refraction (geoopt/refr.html)
  - newton (Newt.html), faraday (electric/farlaw.html), uncertainty (uncer.html)
  - wave-relation (Waves/wavsol.html), ohm (electric/ohmlaw.html), second-law (thermo/seclaw.html)
  - conservation (conser.html), ac-power (electric/powerac.html), electric-field (electric/elefie.html)
- `purdue-le-chatelier`: https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch16/lechat.php
- `purdue-activation-energy`: …/ch22/activate.php
- `purdue-kinetics`: …/ch22/react.php

**Off-limits rule:** I cite none of the banned sites. I tried to fetch the IUPAC Gold Book once; it returned 403 and I didn't cite it. Nothing needed removing.

**Limitations**
- `chemical-bonding` has `sources: []`.
- Several HyperPhysics formulas are images only, so the equations are standard textbook forms.
- Glossary slugs could collide with other disciplines: pressure, isotope, half-life, catalyst, heat, ph, luminosity, magnetic-field.
- I removed my `time-constant` term because `engineering.ts` already defines it. Its copy cites `openstax-university-physics-2`, which is OpenStax and banned.
- My concepts overlap with engineering concepts. I cross-linked them through `related`:
  - `kirchhoffs-circuit-rules` ↔ `kirchhoff-circuit-laws`
  - `rc-circuit-time-constant` ↔ `rc-time-constant`
  - `current-voltage-resistance` ↔ `ohms-law-engineering`

**Requests to orchestrator**
- Fix the sim spec concept slugs:
  - circuit-builder → `current-voltage-resistance`, `kirchhoffs-circuit-rules`
  - magnetic-field → `magnetic-field-of-a-current`, `solenoid-magnetic-field`
  - ac-dc → `alternating-and-direct-current`
  - rc-capacitor → `rc-circuit-time-constant`, `exponential-growth-decay`
  - reaction-kinetics → `reaction-rates-and-rate-laws`, `le-chatelier-principle`, `arrhenius-equation-activation-energy`
- Remove the OpenStax citation from `glossary/engineering.ts`.
- Decide whether to merge the duplicate circuit concepts between physics and engineering.
