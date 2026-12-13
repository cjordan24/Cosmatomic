# W6-P: sentence-level prose audit (2026-12-13)

Labels: **VERIFIED** = I ran it. **REPORTED** = auditor judgement. Scope: all 3,515 sentences of the 146 concepts (summary, levels, steps, analogy, examples, equations, misconceptions, history, open questions, crossField), one verdict per sentence, 8 auditors (`BRIEF.md`; input `in/`, output `out/`).

## What was checked, and by whom
- Every SUPPORTED/FIX verdict carries a verbatim quote (≤ 25 words) from the cited page. **VERIFIED:** I re-ran the page-text extractor over every quote of every report: 0 failures, every sid present exactly once (`out/_verify.json`).
- **REPORTED:** that the quote *carries the whole claim* is the auditor's judgement. Quotes were cut to 25 words, so some cover only part of a sentence. My spot-check of 16 random verdicts: 12 clearly consistent, 4 with a truncated quote; for the 2 I probed further the key terms are on the page. Treat sentence-level agreement as quote-verified and spot-checked, not fully verified.
- The extractor reads HTML text only: PDFs, archive.org catalogue pages, formula images and page figures are unreadable, so those sentences are NO-PAGE ("not checkable here"), not "wrong".

## Totals
| Verdict | Sentences |
|---|---|
| SUPPORTED | 1309 |
| FRAMING | 275 |
| FIX | 640 |
| DROP | 718 |
| NO-PAGE | 573 |
| **all** | **3515** |

## Decision (user, 2026-12-13): fix sources first, then apply
- **Applied** now: FIX and DROP verdicts of the **62 concepts** where ≥ 50% of sentences are SUPPORTED or FRAMING. 304 text edits (290 scripted + 14 by hand) plus 13 summaries re-shortened to ≤ 160 chars and 1 foundational body restored for `reaction-rates-and-rate-laws` (its two sentences were both dropped).
- **Deferred to W7:** the **84 concepts** under 50%. Their text is unchanged. The usual cause is a cited page that cannot back the text (MIT/PDF files, archive.org catalogue records, front pages, glossary indexes), not a proven error in the prose.
- **Left for hand edit in applied concepts:** 38 verdicts (equation variables and structure, validity strings not found verbatim, drops sharing a string). Listed in `out/_left.json`.

## Per concept (S supported, Fr framing, F fix, D drop, N no-page)
| Concept | Field | S | Fr | F | D | N | Share OK | Status |
|---|---|---|---|---|---|---|---|---|
| rc-time-constant | engineering | 0 | 1 | 0 | 0 | 29 | 3% | **DEFERRED (W7)** |
| differential-equations | mathematics | 0 | 1 | 0 | 0 | 25 | 4% | **DEFERRED (W7)** |
| series-parallel-resistors | engineering | 0 | 1 | 0 | 0 | 25 | 4% | **DEFERRED (W7)** |
| atmospheric-convection | atmosphere | 0 | 1 | 2 | 13 | 7 | 4% | **DEFERRED (W7)** |
| pn-junction-diode | engineering | 0 | 1 | 1 | 2 | 19 | 4% | **DEFERRED (W7)** |
| mole-and-avogadro-constant | chemistry | 0 | 1 | 1 | 15 | 5 | 5% | **DEFERRED (W7)** |
| electrical-power-dissipation | engineering | 0 | 1 | 1 | 20 | 0 | 5% | **DEFERRED (W7)** |
| electric-charge-and-coulombs-law | physics | 0 | 1 | 0 | 3 | 16 | 5% | **DEFERRED (W7)** |
| logic-gates | engineering | 0 | 1 | 0 | 16 | 3 | 5% | **DEFERRED (W7)** |
| periodic-table-organisation | chemistry | 0 | 1 | 7 | 6 | 0 | 7% | **DEFERRED (W7)** |
| atmosphere-layers | atmosphere | 0 | 1 | 0 | 1 | 12 | 7% | **DEFERRED (W7)** |
| atomic-energy-levels | chemistry | 0 | 2 | 2 | 11 | 12 | 7% | **DEFERRED (W7)** |
| resting-membrane-potential | biology | 0 | 2 | 0 | 0 | 25 | 7% | **DEFERRED (W7)** |
| universal-gravitation | physics | 0 | 2 | 0 | 16 | 8 | 8% | **DEFERRED (W7)** |
| buoyancy-flotation | engineering | 0 | 2 | 0 | 8 | 16 | 8% | **DEFERRED (W7)** |
| particle-in-a-box | physics | 0 | 2 | 0 | 3 | 19 | 8% | **DEFERRED (W7)** |
| lapse-rates | atmosphere | 0 | 2 | 0 | 2 | 20 | 8% | **DEFERRED (W7)** |
| quantum-tunnelling | physics | 0 | 2 | 0 | 2 | 18 | 9% | **DEFERRED (W7)** |
| probability-basics | mathematics | 1 | 1 | 0 | 0 | 20 | 9% | **DEFERRED (W7)** |
| boolean-algebra | mathematics | 0 | 2 | 0 | 0 | 20 | 9% | **DEFERRED (W7)** |
| humidity-and-dew-point | atmosphere | 0 | 2 | 0 | 2 | 17 | 10% | **DEFERRED (W7)** |
| fundamental-theorem-of-calculus | mathematics | 0 | 2 | 0 | 19 | 0 | 10% | **DEFERRED (W7)** |
| membrane-diffusion-osmosis | biology | 0 | 3 | 2 | 11 | 13 | 10% | **DEFERRED (W7)** |
| transistor-switch | engineering | 0 | 2 | 0 | 6 | 11 | 11% | **DEFERRED (W7)** |
| semiconductor-doping | engineering | 0 | 2 | 0 | 4 | 11 | 12% | **DEFERRED (W7)** |
| enzyme-function | biology | 0 | 3 | 0 | 13 | 9 | 12% | **DEFERRED (W7)** |
| dna-replication | biology | 1 | 2 | 4 | 18 | 0 | 12% | **DEFERRED (W7)** |
| electromagnetic-spectrum | physics | 1 | 2 | 8 | 8 | 4 | 13% | **DEFERRED (W7)** |
| kirchhoff-circuit-laws | engineering | 0 | 4 | 0 | 2 | 24 | 13% | **DEFERRED (W7)** |
| heat-engine-efficiency | engineering | 2 | 2 | 3 | 1 | 22 | 13% | **DEFERRED (W7)** |
| earth-layers | earth | 0 | 3 | 4 | 15 | 0 | 14% | **DEFERRED (W7)** |
| action-potential | biology | 0 | 4 | 2 | 0 | 23 | 14% | **DEFERRED (W7)** |
| natural-selection | biology | 0 | 4 | 5 | 17 | 0 | 15% | **DEFERRED (W7)** |
| conservation-of-energy | physics | 4 | 1 | 6 | 21 | 0 | 16% | **DEFERRED (W7)** |
| derivative | mathematics | 0 | 5 | 0 | 25 | 2 | 16% | **DEFERRED (W7)** |
| genetic-drift | biology | 1 | 2 | 4 | 12 | 0 | 16% | **DEFERRED (W7)** |
| cell-types-prokaryote-eukaryote | biology | 0 | 3 | 2 | 13 | 0 | 17% | **DEFERRED (W7)** |
| geologic-time-scale | earth | 2 | 1 | 4 | 7 | 4 | 17% | **DEFERRED (W7)** |
| air-pressure | atmosphere | 2 | 1 | 7 | 1 | 7 | 17% | **DEFERRED (W7)** |
| pressure-gradient-force | atmosphere | 2 | 1 | 6 | 2 | 6 | 18% | **DEFERRED (W7)** |
| second-law-of-thermodynamics | physics | 3 | 2 | 9 | 13 | 1 | 18% | **DEFERRED (W7)** |
| stellar-spectral-classification | astronomy | 2 | 1 | 5 | 2 | 6 | 19% | **DEFERRED (W7)** |
| electric-field | physics | 3 | 1 | 8 | 9 | 0 | 19% | **DEFERRED (W7)** |
| photoelectric-effect | physics | 4 | 1 | 6 | 14 | 0 | 20% | **DEFERRED (W7)** |
| hertzsprung-russell-diagram | astronomy | 3 | 1 | 8 | 1 | 7 | 20% | **DEFERRED (W7)** |
| coriolis-effect | atmosphere | 2 | 4 | 3 | 12 | 9 | 20% | **DEFERRED (W7)** |
| heisenberg-uncertainty-principle | physics | 3 | 1 | 7 | 7 | 1 | 21% | **DEFERRED (W7)** |
| geostrophic-wind | atmosphere | 3 | 2 | 11 | 1 | 6 | 22% | **DEFERRED (W7)** |
| orbital-and-escape-velocity | astronomy | 3 | 3 | 5 | 6 | 10 | 22% | **DEFERRED (W7)** |
| jet-stream | atmosphere | 4 | 1 | 5 | 12 | 0 | 23% | **DEFERRED (W7)** |
| seismic-waves | earth | 2 | 1 | 5 | 5 | 0 | 23% | **DEFERRED (W7)** |
| ph-acids-and-bases | chemistry | 5 | 2 | 4 | 15 | 3 | 24% | **DEFERRED (W7)** |
| special-relativity-time-dilation | physics | 5 | 1 | 10 | 8 | 0 | 25% | **DEFERRED (W7)** |
| cell-cycle | biology | 2 | 1 | 4 | 5 | 0 | 25% | **DEFERRED (W7)** |
| meiosis | biology | 3 | 2 | 6 | 9 | 0 | 25% | **DEFERRED (W7)** |
| conservation-of-momentum | physics | 5 | 1 | 7 | 10 | 0 | 26% | **DEFERRED (W7)** |
| stellar-nuclear-fusion | astronomy | 5 | 1 | 8 | 6 | 3 | 26% | **DEFERRED (W7)** |
| insolation | atmosphere | 6 | 1 | 6 | 12 | 0 | 28% | **DEFERRED (W7)** |
| rc-circuit-time-constant | physics | 7 | 3 | 8 | 11 | 6 | 29% | **DEFERRED (W7)** |
| cellular-respiration | biology | 3 | 5 | 7 | 13 | 0 | 29% | **DEFERRED (W7)** |
| mitosis | biology | 2 | 4 | 5 | 10 | 0 | 29% | **DEFERRED (W7)** |
| plate-tectonics | earth | 3 | 3 | 9 | 6 | 0 | 29% | **DEFERRED (W7)** |
| newtons-laws-of-motion | physics | 7 | 4 | 14 | 11 | 1 | 30% | **DEFERRED (W7)** |
| expanding-universe-hubble-law | astronomy | 5 | 4 | 1 | 11 | 9 | 30% | **DEFERRED (W7)** |
| kirchhoffs-circuit-rules | physics | 7 | 3 | 6 | 1 | 16 | 30% | **DEFERRED (W7)** |
| radioactive-decay-and-half-life | physics | 6 | 4 | 12 | 9 | 2 | 30% | **DEFERRED (W7)** |
| magnetic-field-of-a-current | physics | 7 | 2 | 4 | 13 | 3 | 31% | **DEFERRED (W7)** |
| alternating-and-direct-current | physics | 7 | 1 | 3 | 14 | 0 | 32% | **DEFERRED (W7)** |
| faradays-law-of-induction | physics | 6 | 2 | 7 | 10 | 0 | 32% | **DEFERRED (W7)** |
| bernoulli-and-continuity | engineering | 5 | 4 | 10 | 9 | 0 | 32% | **DEFERRED (W7)** |
| wave-speed-frequency-wavelength | physics | 9 | 2 | 6 | 10 | 4 | 35% | **DEFERRED (W7)** |
| solenoid-magnetic-field | physics | 6 | 1 | 10 | 2 | 0 | 37% | **DEFERRED (W7)** |
| voltage-divider | engineering | 6 | 1 | 3 | 0 | 9 | 37% | **DEFERRED (W7)** |
| seasons | atmosphere | 3 | 3 | 5 | 5 | 0 | 38% | **DEFERRED (W7)** |
| earthquake-magnitude | earth | 7 | 2 | 9 | 5 | 0 | 39% | **DEFERRED (W7)** |
| ideal-gas-law | physics | 9 | 4 | 11 | 6 | 2 | 41% | **DEFERRED (W7)** |
| mid-latitude-cyclones | atmosphere | 8 | 1 | 11 | 2 | 0 | 41% | **DEFERRED (W7)** |
| blackbody-radiation | physics | 9 | 1 | 6 | 6 | 2 | 42% | **DEFERRED (W7)** |
| refraction-and-snells-law | physics | 9 | 1 | 8 | 4 | 2 | 42% | **DEFERRED (W7)** |
| global-circulation-cells | atmosphere | 4 | 1 | 6 | 1 | 0 | 42% | **DEFERRED (W7)** |
| central-limit-theorem | mathematics | 7 | 2 | 6 | 0 | 6 | 43% | **DEFERRED (W7)** |
| le-chatelier-principle | chemistry | 10 | 3 | 4 | 10 | 2 | 45% | **DEFERRED (W7)** |
| evidence-for-evolution | biology | 9 | 0 | 1 | 10 | 0 | 45% | **DEFERRED (W7)** |
| ohms-law-engineering | engineering | 11 | 4 | 10 | 5 | 2 | 47% | **DEFERRED (W7)** |
| reaction-rates-and-rate-laws | chemistry | 13 | 1 | 5 | 6 | 0 | 56% | applied |
| dna-structure | biology | 8 | 1 | 2 | 5 | 0 | 56% | applied |
| cell-membrane-structure | biology | 11 | 1 | 9 | 0 | 0 | 57% | applied |
| fermentation | biology | 20 | 3 | 11 | 6 | 0 | 57% | applied |
| arrhenius-equation-activation-energy | chemistry | 15 | 3 | 7 | 4 | 2 | 58% | applied |
| keplers-laws-of-planetary-motion | astronomy | 11 | 2 | 4 | 2 | 3 | 59% | applied |
| current-voltage-resistance | physics | 26 | 4 | 16 | 1 | 3 | 60% | applied |
| exponential-growth-decay | mathematics | 13 | 4 | 10 | 1 | 0 | 61% | applied |
| rock-cycle | earth | 17 | 2 | 11 | 1 | 0 | 61% | applied |
| earthquakes | earth | 11 | 5 | 6 | 4 | 0 | 62% | applied |
| sedimentary-rock | earth | 12 | 0 | 7 | 0 | 0 | 63% | applied |
| endosymbiotic-theory | biology | 7 | 0 | 3 | 1 | 0 | 64% | applied |
| sources-of-genetic-variation | biology | 13 | 1 | 7 | 1 | 0 | 64% | applied |
| weather-fronts | atmosphere | 15 | 2 | 8 | 1 | 0 | 65% | applied |
| eukaryotic-organelles | biology | 19 | 2 | 5 | 5 | 0 | 68% | applied |
| atmospheric-stability | atmosphere | 19 | 2 | 10 | 0 | 0 | 68% | applied |
| genetic-linkage | biology | 13 | 0 | 6 | 0 | 0 | 68% | applied |
| greenhouse-effect | atmosphere | 23 | 3 | 8 | 4 | 0 | 68% | applied |
| thunderstorms | atmosphere | 15 | 1 | 7 | 0 | 0 | 70% | applied |
| air-parcel | atmosphere | 22 | 1 | 4 | 6 | 0 | 70% | applied |
| weathering-and-erosion | earth | 20 | 1 | 8 | 1 | 0 | 70% | applied |
| nutrient-cycles-ecology | biology | 15 | 0 | 6 | 0 | 0 | 71% | applied |
| metamorphic-rock | earth | 13 | 2 | 6 | 0 | 0 | 71% | applied |
| highs-and-lows | atmosphere | 15 | 3 | 7 | 0 | 0 | 72% | applied |
| earth-energy-budget | atmosphere | 11 | 2 | 2 | 3 | 0 | 72% | applied |
| mountain-building | earth | 16 | 3 | 7 | 0 | 0 | 73% | applied |
| mendelian-inheritance | biology | 19 | 1 | 5 | 2 | 0 | 74% | applied |
| synaptic-transmission | biology | 18 | 2 | 7 | 0 | 0 | 74% | applied |
| gene-expression-central-dogma | biology | 14 | 1 | 4 | 1 | 0 | 75% | applied |
| photosynthesis | biology | 29 | 3 | 8 | 2 | 0 | 76% | applied |
| species-interactions | biology | 16 | 4 | 4 | 2 | 0 | 77% | applied |
| air-masses | atmosphere | 9 | 1 | 3 | 0 | 0 | 77% | applied |
| volcanoes | earth | 23 | 2 | 5 | 2 | 0 | 78% | applied |
| continental-drift | earth | 17 | 1 | 5 | 0 | 0 | 78% | applied |
| cell-size-surface-volume | biology | 15 | 2 | 4 | 0 | 0 | 81% | applied |
| mean-and-standard-deviation | mathematics | 16 | 2 | 2 | 1 | 1 | 82% | applied |
| plate-boundaries | earth | 23 | 0 | 5 | 0 | 0 | 82% | applied |
| cell-differentiation-stem-cells | biology | 18 | 1 | 3 | 1 | 0 | 83% | applied |
| tropical-cyclones | atmosphere | 16 | 3 | 2 | 2 | 0 | 83% | applied |
| volcanic-hot-spots | earth | 17 | 3 | 4 | 0 | 0 | 83% | applied |
| glycolysis | biology | 15 | 1 | 2 | 1 | 0 | 84% | applied |
| igneous-rock | earth | 20 | 1 | 3 | 0 | 0 | 88% | applied |
| vectors | mathematics | 19 | 3 | 1 | 2 | 0 | 88% | applied |
| minerals-and-rocks | earth | 16 | 0 | 2 | 0 | 0 | 89% | applied |
| cloud-formation | atmosphere | 24 | 0 | 2 | 1 | 0 | 89% | applied |
| active-transport | biology | 15 | 3 | 2 | 0 | 0 | 90% | applied |
| trophic-levels-energy-flow | biology | 23 | 4 | 3 | 0 | 0 | 90% | applied |
| speciation | biology | 18 | 1 | 2 | 0 | 0 | 90% | applied |
| thermal-wind | atmosphere | 19 | 1 | 0 | 2 | 0 | 91% | applied |
| exponential-population-growth | biology | 25 | 1 | 2 | 0 | 0 | 93% | applied |
| cell-cycle-control | biology | 14 | 0 | 0 | 1 | 0 | 93% | applied |
| homeostasis | biology | 13 | 2 | 1 | 0 | 0 | 94% | applied |
| relative-dating | earth | 13 | 2 | 1 | 0 | 0 | 94% | applied |
| fossils | earth | 17 | 2 | 1 | 0 | 0 | 95% | applied |
| milankovitch-cycles | atmosphere | 17 | 2 | 1 | 0 | 0 | 95% | applied |
| chemical-bonding | chemistry | 20 | 2 | 1 | 0 | 0 | 96% | applied |
| definite-integral | mathematics | 20 | 2 | 1 | 0 | 0 | 96% | applied |
| hardy-weinberg | biology | 23 | 1 | 1 | 0 | 0 | 96% | applied |
| logistic-growth | biology | 25 | 1 | 1 | 0 | 0 | 96% | applied |
| citric-acid-cycle | biology | 9 | 0 | 0 | 0 | 0 | 100% | applied |
| oxidative-phosphorylation | biology | 18 | 1 | 0 | 0 | 0 | 100% | applied |
| predator-prey | biology | 32 | 1 | 0 | 0 | 0 | 100% | applied |

## Source repairs the auditors suggest (W7 start list)
- `kirchhoff-circuit-laws`: cite `hyperphysics-ohm` (states both laws).
- `cellular-respiration`: cite `kimball-bio-respiration`.
- `plate-tectonics`: cite `usgs-dynamic-understanding` (GPS, striping, boundary types).
- `weather-fronts`, `mid-latitude-cyclones`: `psu-meteo3` is a *Tropical Cyclone Ingredients* page and supports neither.
- `earth-layers`: its only page (NPS plate tectonics) has no crust/mantle/core content.
- No readable page at all (PDF or catalogue only): `rc-time-constant`, `series-parallel-resistors`, `differential-equations`, `boolean-algebra`, `probability-basics`, `fundamental-theorem-of-calculus`, `derivative`, `resting-membrane-potential`, `action-potential`, `particle-in-a-box`, `quantum-tunnelling`, `universal-gravitation`, `enzyme-function`, `atmosphere-layers`.
- Weaker verdicts to re-check: `earthquake-magnitude` "≈32× per unit" (derived from the 2/3 factor, not stated); `thermal-wind#13`, `air-parcel#26/#33` (quotes come from extracted MathType text).

## Applied concepts that now have a very short level (< 120 chars)
`cellular-respiration`, `fermentation`, `photosynthesis`, `mitosis`, `meiosis`, `dna-structure`, `action-potential`, `synaptic-transmission`, `earthquakes`, `earth-energy-budget`. Each needs a better source before it can be rewritten.

## Hand-edit leftovers in applied concepts
- current-voltage-resistance#29 (not found/ambiguous)
- reaction-rates-and-rate-laws#15 (not found/ambiguous)
- arrhenius-equation-activation-energy#20 (equation structure)
- eukaryotic-organelles#29 (string shares a line)
- eukaryotic-organelles#31 (string shares a line)
- cell-size-surface-volume#17 (not found/ambiguous)
- endosymbiotic-theory#11 (string shares a line)
- fermentation#20 (not found/ambiguous)
- fermentation#30 (not found/ambiguous)
- fermentation#38 (not found/ambiguous)
- fermentation#22 (not found/ambiguous)
- fermentation#27 (not found/ambiguous)
- fermentation#34 (not found/ambiguous)
- fermentation#40 (string shares a line)
- photosynthesis#21 (not found/ambiguous)
- photosynthesis#25 (not found/ambiguous)
- cell-cycle-control#15 (string shares a line)
- genetic-linkage#14 (not found/ambiguous)
- earthquakes#25 (string shares a line)
- volcanoes#30 (string shares a line)
- volcanoes#32 (string shares a line)
- thermal-wind#17 (not found/ambiguous)
- thermal-wind#18 (not found/ambiguous)
- air-parcel#27 (not found/ambiguous)
- air-parcel#28 (equation structure)
- air-parcel#29 (not found/ambiguous)
- air-parcel#31 (not found/ambiguous)
- tropical-cyclones#23 (string shares a line)
- earth-energy-budget#13 (not found/ambiguous)
- earth-energy-budget#14 (equation structure)
- greenhouse-effect#21 (string shares a line)
- definite-integral#17 (not found/ambiguous)
- exponential-growth-decay#20 (not found/ambiguous)
- exponential-growth-decay#22 (not found/ambiguous)
- exponential-growth-decay#23 (not found/ambiguous)
- vectors#22 (not found/ambiguous)
- vectors#25 (string shares a line)
- mean-and-standard-deviation#22 (string shares a line)
