# Time expansion review · 2026-12-23

Base 412e6dd. The new chapters are a review draft. Keep them out of release until the evidence gaps below are resolved.

Status 2026-12-24: the code is on `main` but hidden (it was live for a short time that day). To show it again, import `lazy` from `react` and add `feature: lazy(() => import('./time/Journey'))` to `src/modes/environments/time.ts` and unskip `tests/e2e/time-journey.spec.ts`.

## Local evidence checked

| Topic | Local evidence inspected | Limits |
| --- | --- | --- |
| Clock comparisons | Phase 31 R1.json lines 678–695, 787–794 and 865–872, including the quotations for einstein-online-sr-tour-relativity-space-time, coloradocollege-dicenzo-intervals and einstein-online-sr-tour-spacetime | Prior verification only. The signal activity assumes stations at rest and instantaneous replies. |
| CMB | Source index entries lambda-firas, fixsen-1996, planck-pla and planck-2018-vi. CmbView spectrum and power tabs | The links lead to the existing data. New diagrams contain no measured points. |
| Coastal cases | datasets/meteorology/future.json sea.def and sea.noProb, sweet-2022 and nca5-app3 | Intermediate global target only. Policies and distributional outcomes are illustrations. |

The feature reads existing concepts and source IDs through Reading.tsx. No generated records changed. The judgment exercise, drawings, arithmetic, imagined policies and reflection prompts are original or adapted from the supplied brief.

## Pending verification

**Update 2026-12-24:** the leads have now been read; see `VERIFICATION.md` for results and remaining gaps. The text below is the earlier state.

All 33 leads in leads.json failed DNS resolution in the prescribed pagetext.py fetch step. No web search result counts as a verified source. No new verifiedOn dates or source records were assigned. Follow research/phase31/BRIEF.md for allowed replacements, verbatim quote checks and fresh-cache verification before promoting any of these claims.

| Chapter | Claims to check against the leads |
| --- | --- |
| Stone | NPS track anatomy, sediment preservation, maker and dating of the tortoise attribution |
| Light | NASA last scattering age, interpreting temperature anisotropy and formation of structure |
| Present | NASA and ESA reports, orbital inference, forecast date, December rediscovery and perihelion. Verify light travel and recheck clock evidence |
| Work | Stanford accounts of consequentialism, capabilities and non-domination |
| Worlds | Dates, settings and labor arrangements for all four works. Separate interpretive readings. Check the task, group dependence, samples and replication in Shrikanth et al. and memory mechanism in Schacter and Madore |
| Social projections | UN 2024 revision versus the decade-earlier projection, peak probability and fertility. Check ILO task exposure and OECD scenario definitions |
| Civilizations | Fermi puzzle and survey coverage. Obtain journal version of Wright et al. for search limitations |
| Cosmic fates | Distance and clustering constraints, positive Λ, entropy, turnaround, phantom energy, bounce conditions, cycles and future CMB visibility. Obtain journal versions for speculative models. No evolving dark energy result is asserted |

## Review route

Open #/time, advance and rewind, then try Past → Light → Reconstruct the event. In Future compare judgments, allow refusal and visit each chapter. Change the distance in Civilizations and go to Present. Return to Future → Cosmic fates → ancient light. Check #/time?s=arrow separately.

Run the browser checks with `npm run test:e2e -- 'time-journey.spec.ts|phase31.spec.ts|phase32.spec.ts' --grep 'Time|31-hub|31-mobile|32-10|32-11'`. The sandbox denied the preview listener on ::1 port 4173. Listing discovered 13 tests. Browser layout, keyboard and history checks remain pending.
