# T-B3 report: earth and atmosphere

**Files** (line counts)
- `src/shared/knowledge/concepts/earth.ts` (687): 19 concepts
- `src/shared/knowledge/concepts/atmosphere.ts` (1042): 25 concepts. Tropical cyclones carries the aliases hurricane and typhoon. Each concept links its meteorology view.
- `src/shared/knowledge/glossary/earth.ts` (35): 26 terms
- `src/shared/knowledge/glossary/atmosphere.ts` (48): 39 terms
- `src/shared/knowledge/sources/earth.ts` (93): 12 sources

**Test:** `npx vitest run tests/science/knowledge.test.ts` printed "3 failed | 15 passed (18)".
- Failures that concern my disciplines: `weather-front → occluded-front` and `seasons → axial-tilt`. These come from the sim specs (T-C4); both slugs are glossary terms of mine, not concepts.
- The other failures are not mine:
  - `time-constant` is duplicated in the physics and engineering glossaries.
  - Electricity, evolution and chemistry sims point to concepts that do not exist.
  - `dna-structure` has a history source set to `REMOVE`.

**tsc:** `npx tsc -b` reports 0 errors in my files. It reports 4 errors elsewhere, all in `src/modes/sim/biology/specs.ts` (missing View modules).

**Sources added** (all opened 2026-12-13; robots.txt checked):
- usgs-science-of-earthquakes: https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes
- usgs-magnitude-types: https://www.usgs.gov/programs/earthquake-hazards/magnitude-types
- usgs-about-volcanoes: https://www.usgs.gov/programs/VHP/about-volcanoes
- nps-plate-tectonics: https://www.nps.gov/subjects/geology/plate-tectonics.htm
- usgs-faq-igneous: https://www.usgs.gov/faqs/what-are-igneous-rocks
- usgs-faq-sedimentary: https://www.usgs.gov/faqs/what-are-sedimentary-rocks
- usgs-faq-metamorphic: https://www.usgs.gov/faqs/what-are-metamorphic-rocks
- noaa-jetstream-jet-stream: https://www.noaa.gov/jetstream/global/jet-stream
- noaa-jetstream-air-masses: https://www.noaa.gov/jetstream/synoptic/air-masses
- noaa-jetstream-air-pressure: https://www.noaa.gov/jetstream/atmosphere/air-pressure
- noaa-nos-hurricane-typhoon: https://oceanservice.noaa.gov/facts/cyclone.html
- nasa-spaceplace-seasons: https://spaceplace.nasa.gov/seasons/en/

**Removed after the source-rule correction:** `natgeo-rock-cycle` (its robots.txt disallows Claude-Code) and `ucmp-fossils` (its robots.txt disallows `*`). Neither was on an off-limits list.

**Limitations**
- `fossils`, `relative-dating`, `minerals-and-rocks` and `thermal-wind` have `sources: []`; I found no verifiable page for them.
- The fossil glossary terms also have no source.
- The equations are standard textbook forms. Every number in them comes from a cited source.

**Requests to orchestrator**
1. T-C4 `src/modes/sim/atmosphere/specs.ts`:
   - Replace `occluded-front` with `mid-latitude-cyclones`.
   - Replace `axial-tilt` with `milankovitch-cycles` (or drop it).
   - `thermal-wind` now exists as a concept.
2. No taxonomy nodes were missing.
