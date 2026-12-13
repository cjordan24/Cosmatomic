# T-C4 report: meteorology sims

**Files created or changed** (all in `src/modes/sim/atmosphere/` unless noted; line counts)
- `geostrophic.ts` 84, `GeostrophicView.tsx` 159
- `fronts.ts` 145, `FrontView.tsx` 144
- `seasons.ts` 67, `SeasonsView.tsx` 132
- `jetstream.ts` 76, `JetStreamView.tsx` 109
- `specs.ts` 113: 4 specs, filling the orchestrator stub
- `tests/science/sim-atmosphere.test.ts` 230, including a server-side render smoke test of all four views

**Tests**
- `npx vitest run tests/science/sim-atmosphere.test.ts`: **24 passed (24)**.

**tsc**
- `npx tsc -b`: 0 errors in my files.
- The jetstream.ts line-19 error (a `*/` inside a comment) is fixed.
- The other errors, at the time of my run, were in `src/modes/sim/biology/specs.ts`: the `./MitosisView`, `./MeiosisView`, `./CellCycleView`, `./DnaReplicationView` and `./RespirationView` modules are missing. Those files are not mine.

**Sims, fidelity and sources** (all source ids already exist in `sources.ts`)
| Slug | Fidelity | Sources |
|---|---|---|
| `geostrophic-wind` | quantitative (exact closed-form solution) | nws-zhu-winds, humphreys-1920, noaa-nos-coriolis, ussa-1976 |
| `weather-front` | qualitative | nws-glossary, nws-zhu-winds |
| `seasons` | quantitative (circular orbit) | rose-climlab-insolation, nasa-gsfc-tsi, nssdc-factsheet |
| `jet-stream` | qualitative | nws-zhu-winds, ussa-1976 |

- Every spec includes "Educational demonstration, not a forecast" in its limitations, and each view shows it too.
- The views reuse code from core: `OMEGA`/`coriolisParam`, `dailyInsolation`, the USSA constants and the NSSDCA JSON.
- The existing Coriolis, sandbox, storms and air views are linked from inside the views, not rebuilt.

**Concept slugs used:** geostrophic-wind, coriolis-effect, pressure-gradient-force, weather-fronts, air-masses, occluded-front, seasons, insolation, axial-tilt, jet-stream, thermal-wind.

**Source ids added:** none, because I own no sources file. I opened none of the off-limits domains.

**Limitations**
- The front model is schematic: slopes, speeds and band widths are illustrative, and only a cold occlusion is drawn.
- The jet stream's stratospheric reversal factor is illustrative.
- The thermal-wind and hypsometric equations have no citation.
- The SimShell clock shows time in seconds. For seasons, 1 step is 86 400 s (1 day); for fronts the time is schematic "model seconds".

**Requests to orchestrator**
1. Add these three sources, which I opened and verified on 2026-12-13, then append their ids to the `weather-front` (all three) and `jet-stream` (the third) specs:
   - `noaa-jetstream-air-masses`: https://www.noaa.gov/jetstream/synoptic/air-masses (front slopes, stratiform vs convective cloud bands)
   - `noaa-jetstream-wxmaps`: https://www.noaa.gov/jetstream/wxmaps (passage sequence; cold fronts are faster; occlusion)
   - `noaa-jetstream-jet-stream`: https://www.noaa.gov/jetstream/global/jet-stream (jets stronger in winter; temperature contrast)
2. Add `existingRoute` directory entries for Coriolis, convection, parcel lifting and the insolation sandbox, if the orchestrator wants them listed. I did not add them, to avoid colliding on slugs.
