# W7: source repair and re-audit of the 84 deferred concepts (2026-12-13)

Labels: **VERIFIED** = I ran it. **REPORTED** = auditor judgement. Scope: 2,008 sentences of the 84 concepts deferred in W6; 8 auditors (`BRIEF.md`; input `in/`, output `out/`).

## What was checked, and by whom
- **VERIFIED:** `tools/verify7.py` re-fetched 385 pages in a cache the auditors never used (robots.txt first) and re-ran every SUPPORTED/FIX quote: 1,728 of 1,749 SUPPORTED/FIX quotes OK; the 21 failures are the held NOAA ones below (`out/_verify.json`).
- **VERIFIED (not trusted):** 3 NOAA JetStream pages answered the orchestrator with HTTP 202 and an empty interstitial (rate limit); the 21 verdicts that rest on them were **held** (not applied). Auditors read these pages earlier (REPORTED).
- **REPORTED:** that a quote carries the whole sentence is the auditor's judgement. Spot check of 12 random applied FIX verdicts: 7 clearly carried by the quote, 4 clear after probing the page for the extra terms, 1 overreach (`second-law#11`: "isolated system" not on the page) fixed by hand. About 1 in 12 overreached, so treat sentence-level agreement as quote-verified and spot-checked, not fully verified.
- **Excluded after review:** the 8 Boston University PY106 pages (http only; `https://physics.bu.edu/robots.txt` says `Disallow: /`). 54 verdicts that cite them are held (not applied).

## Totals (auditor verdicts)
| Verdict | Sentences |
|---|---|
| SUPPORTED | 1237 |
| FIX | 512 |
| FRAMING | 170 |
| DROP | 81 |
| **all** | **2000** |

## What was applied
- **Applied by script (quote-verified):** 468 FIX, 73 DROP, 10 history re-points, 84 source-list updates (283 new sources in `src/shared/knowledge/sources/w7-repair.ts`).
- **Applied by hand (20):** equation blocks for natural-selection, coriolis (Rossby), jet-stream (thermal wind), humidity (Clausius–Clapeyron); three equations removed (vis-viva, Henderson–Hasselbalch, drift/replication-time); misconceptions removed for second-law and natural-selection; summaries re-shortened; a drift advanced-level sentence built from two verified quotes; Rydberg energy rounded to 13.605 693 123 eV.
- **Held, not applied:** 21 (NOAA 202) + 54 (BU) sentences keep their old W5 text. They are listed in `out/_manual.json` (`reason`).

## Per concept (S supported, Fr framing, F fix, D drop; held = not applied)
| Concept | n | S | Fr | F | D | held NOAA | held BU | Share OK after W7 |
|---|---|---|---|---|---|---|---|---|
| alternating-and-direct-current | 25 | 6 | 1 | 2 | 1 | 0 | 15 | 36% |
| genetic-drift | 19 | 5 | 2 | 3 | 9 | 0 | 0 | 53% |
| jet-stream | 22 | 5 | 1 | 6 | 1 | 9 | 0 | 55% |
| electric-field | 21 | 11 | 1 | 0 | 0 | 0 | 9 | 57% |
| kirchhoffs-circuit-rules | 33 | 11 | 2 | 8 | 7 | 0 | 5 | 64% |
| mid-latitude-cyclones | 22 | 9 | 1 | 4 | 0 | 8 | 0 | 64% |
| rc-circuit-time-constant | 35 | 16 | 3 | 5 | 7 | 0 | 4 | 69% |
| faradays-law-of-induction | 25 | 13 | 2 | 3 | 1 | 0 | 6 | 72% |
| dna-replication | 25 | 8 | 4 | 7 | 6 | 0 | 0 | 76% |
| kirchhoff-circuit-laws | 30 | 13 | 4 | 6 | 3 | 0 | 4 | 77% |
| rc-time-constant | 30 | 16 | 1 | 6 | 3 | 0 | 4 | 77% |
| air-pressure | 18 | 8 | 1 | 5 | 0 | 4 | 0 | 78% |
| buoyancy-flotation | 26 | 19 | 2 | 1 | 4 | 0 | 0 | 85% |
| electric-charge-and-coulombs-law | 20 | 11 | 1 | 5 | 0 | 0 | 3 | 85% |
| magnetic-field-of-a-current | 29 | 17 | 2 | 6 | 0 | 0 | 4 | 86% |
| orbital-and-escape-velocity | 27 | 15 | 3 | 6 | 3 | 0 | 0 | 89% |
| second-law-of-thermodynamics | 28 | 17 | 2 | 6 | 3 | 0 | 0 | 89% |
| heisenberg-uncertainty-principle | 19 | 14 | 1 | 2 | 2 | 0 | 0 | 89% |
| ph-acids-and-bases | 29 | 18 | 2 | 6 | 3 | 0 | 0 | 90% |
| conservation-of-energy | 32 | 21 | 1 | 7 | 3 | 0 | 0 | 91% |
| mole-and-avogadro-constant | 22 | 15 | 1 | 4 | 2 | 0 | 0 | 91% |
| cell-cycle | 12 | 5 | 1 | 5 | 1 | 0 | 0 | 92% |
| natural-selection | 26 | 6 | 4 | 14 | 2 | 0 | 0 | 92% |
| ohms-law-engineering | 32 | 13 | 4 | 13 | 2 | 0 | 0 | 94% |
| semiconductor-doping | 17 | 8 | 2 | 6 | 1 | 0 | 0 | 94% |
| cell-types-prokaryote-eukaryote | 18 | 4 | 3 | 10 | 1 | 0 | 0 | 94% |
| voltage-divider | 19 | 14 | 1 | 3 | 1 | 0 | 0 | 95% |
| evidence-for-evolution | 20 | 12 | 0 | 7 | 1 | 0 | 0 | 95% |
| logic-gates | 20 | 14 | 1 | 4 | 1 | 0 | 0 | 95% |
| mitosis | 21 | 11 | 4 | 5 | 1 | 0 | 0 | 95% |
| electrical-power-dissipation | 22 | 15 | 1 | 5 | 1 | 0 | 0 | 95% |
| quantum-tunnelling | 22 | 18 | 1 | 2 | 1 | 0 | 0 | 95% |
| enzyme-function | 25 | 14 | 3 | 7 | 1 | 0 | 0 | 96% |
| photoelectric-effect | 25 | 16 | 1 | 7 | 1 | 0 | 0 | 96% |
| universal-gravitation | 26 | 15 | 2 | 8 | 1 | 0 | 0 | 96% |
| cellular-respiration | 28 | 14 | 5 | 8 | 1 | 0 | 0 | 96% |
| le-chatelier-principle | 29 | 22 | 3 | 3 | 1 | 0 | 0 | 97% |
| membrane-diffusion-osmosis | 29 | 20 | 3 | 5 | 1 | 0 | 0 | 97% |
| heat-engine-efficiency | 30 | 24 | 2 | 3 | 1 | 0 | 0 | 97% |
| derivative | 32 | 23 | 5 | 3 | 1 | 0 | 0 | 97% |
| ideal-gas-law | 32 | 19 | 4 | 8 | 1 | 0 | 0 | 97% |
| newtons-laws-of-motion | 37 | 29 | 4 | 3 | 1 | 0 | 0 | 97% |
| action-potential | 29 | 21 | 5 | 3 | 0 | 0 | 0 | 100% |
| atmosphere-layers | 14 | 7 | 1 | 6 | 0 | 0 | 0 | 100% |
| atmospheric-convection | 23 | 13 | 1 | 9 | 0 | 0 | 0 | 100% |
| atomic-energy-levels | 27 | 17 | 2 | 8 | 0 | 0 | 0 | 100% |
| bernoulli-and-continuity | 28 | 19 | 4 | 5 | 0 | 0 | 0 | 100% |
| blackbody-radiation | 24 | 12 | 1 | 11 | 0 | 0 | 0 | 100% |
| boolean-algebra | 22 | 18 | 2 | 2 | 0 | 0 | 0 | 100% |
| central-limit-theorem | 21 | 14 | 2 | 5 | 0 | 0 | 0 | 100% |
| conservation-of-momentum | 23 | 18 | 1 | 4 | 0 | 0 | 0 | 100% |
| coriolis-effect | 30 | 15 | 4 | 11 | 0 | 0 | 0 | 100% |
| differential-equations | 26 | 16 | 1 | 9 | 0 | 0 | 0 | 100% |
| earth-layers | 22 | 11 | 3 | 8 | 0 | 0 | 0 | 100% |
| earthquake-magnitude | 23 | 13 | 2 | 8 | 0 | 0 | 0 | 100% |
| electromagnetic-spectrum | 23 | 14 | 2 | 7 | 0 | 0 | 0 | 100% |
| expanding-universe-hubble-law | 30 | 22 | 4 | 4 | 0 | 0 | 0 | 100% |
| fundamental-theorem-of-calculus | 21 | 17 | 2 | 2 | 0 | 0 | 0 | 100% |
| geologic-time-scale | 18 | 11 | 1 | 6 | 0 | 0 | 0 | 100% |
| geostrophic-wind | 23 | 16 | 2 | 5 | 0 | 0 | 0 | 100% |
| global-circulation-cells | 12 | 7 | 1 | 4 | 0 | 0 | 0 | 100% |
| hertzsprung-russell-diagram | 20 | 15 | 1 | 4 | 0 | 0 | 0 | 100% |
| humidity-and-dew-point | 21 | 4 | 2 | 15 | 0 | 0 | 0 | 100% |
| insolation | 25 | 18 | 1 | 6 | 0 | 0 | 0 | 100% |
| lapse-rates | 24 | 15 | 2 | 7 | 0 | 0 | 0 | 100% |
| meiosis | 20 | 16 | 2 | 2 | 0 | 0 | 0 | 100% |
| particle-in-a-box | 24 | 15 | 2 | 7 | 0 | 0 | 0 | 100% |
| periodic-table-organisation | 14 | 9 | 1 | 4 | 0 | 0 | 0 | 100% |
| plate-tectonics | 21 | 11 | 3 | 7 | 0 | 0 | 0 | 100% |
| pn-junction-diode | 23 | 14 | 1 | 8 | 0 | 0 | 0 | 100% |
| pressure-gradient-force | 17 | 10 | 1 | 6 | 0 | 0 | 0 | 100% |
| probability-basics | 22 | 18 | 1 | 3 | 0 | 0 | 0 | 100% |
| radioactive-decay-and-half-life | 33 | 21 | 4 | 8 | 0 | 0 | 0 | 100% |
| refraction-and-snells-law | 24 | 17 | 1 | 6 | 0 | 0 | 0 | 100% |
| resting-membrane-potential | 27 | 22 | 2 | 3 | 0 | 0 | 0 | 100% |
| seasons | 16 | 7 | 3 | 6 | 0 | 0 | 0 | 100% |
| seismic-waves | 13 | 5 | 1 | 7 | 0 | 0 | 0 | 100% |
| series-parallel-resistors | 26 | 19 | 1 | 6 | 0 | 0 | 0 | 100% |
| solenoid-magnetic-field | 19 | 11 | 1 | 7 | 0 | 0 | 0 | 100% |
| special-relativity-time-dilation | 24 | 18 | 1 | 5 | 0 | 0 | 0 | 100% |
| stellar-nuclear-fusion | 23 | 19 | 1 | 3 | 0 | 0 | 0 | 100% |
| stellar-spectral-classification | 16 | 9 | 1 | 6 | 0 | 0 | 0 | 100% |
| transistor-switch | 19 | 13 | 2 | 4 | 0 | 0 | 0 | 100% |
| wave-speed-frequency-wavelength | 31 | 23 | 2 | 6 | 0 | 0 | 0 | 100% |

_Share OK after W7_ = (supported + framing + applied FIX) / sentences; held sentences count as not OK. Hand-edited equation items are counted by their verdict.
