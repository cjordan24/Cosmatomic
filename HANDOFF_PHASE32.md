# Phase 32 handoff — interactive 3D update

Brief: `~/Desktop/Cosmatomic-3D-Claude-Code.md`. Plan: `~/.claude/plans/users-astro-man-desktop-cosma-virtual-flame-of-d7418664-c982-4e93-a646-3420b2d9e9b3.md`.

## Working state

- Worktree `~/Desktop/voyager ventures/Cosmatomic-phase32`, branch `phase32/interactive-3d`, from `main` at `423856b`. Stages 1–5 committed (`5e8aa32`, `16eafb8`, `3396915`, Stage 5 = `308b58a`). Stages 1–4 are pushed to origin; Stage 5 is local only (not pushed). No PR, nothing deployed. Each commit, push and deploy needs the owner's approval.
- Other worktrees (`Cosmatomic`, `-phase31`, `-research`, `-expansion`) untouched.
- After any browser run: `git checkout -- screenshots` (tracked Phase 28/31 captures get rewritten). New captures go to `screenshots/phase-32/` (untracked).

## Done (Stages 1–5)

Stages 1–2 = `5e8aa32`, Stage 3 = `16eafb8`, Stage 4 = `3396915` (last two rows below). All pushed to origin `phase32/interactive-3d`.

| Piece | Files | Evidence |
|---|---|---|
| Life engine: B3/S23 with 8 neighbours and simultaneous updates; dead / torus / cylinder edges; seeded boards (`mulberry32`); history | `src/core/simulation/life.ts` | VERIFIED: `tests/science/phase32-models.test.ts` covers the block, the blinker (period 2), the glider (+1,+1 after 4 steps; back to its start after 32 steps on an 8×8 torus), each edge rule, seeded replay, and a variant that differs |
| Life lab: draw/erase (pointer, or keyboard with arrows + Space), step, play/pause, speed, replay slider, reset, new seed, clear, generation and live count. Presentations: board / stack (3D) / compare / mask | `src/modes/sim/life/{LifeLab,LifeStack3D}.tsx`, `presets.ts`, `specs.ts`, `route.ts` | VERIFIED: e2e 32-07, 32-08 |
| Life presets written: classic, `dimensions-geometry`, `time-relativity`, `perception-memory`, `traditions-myth`, `traditions-origins` | `presets.ts` | Only `dimensions-geometry` is linked from a hub so far. The other four have not been checked in the browser. |
| Scene3D: on-demand rendering; on-screen buttons to turn and zoom (WCAG 2.5.1 / 2.5.7); arrow keys and + / −; spoken description; falls back to 2D without WebGL, with `?gl=off`, or if the scene throws | `src/rendering/{Scene3D.tsx,webgl.ts,scene3d.css}` | VERIFIED: e2e 32-01 (canvas not blank) and 32-05 (fallback) |
| Address state helper (shareable state only; never personal results) | `src/shared/simulation/useSimQuery.ts` | VERIFIED: unit tests; e2e reload test |
| Hub actions: `lead` under the tagline, card `action`, section `action`, per-concept `actions`, section `life`. Back returns to the section (`?s=`) with its heading focused | `src/modes/environments/{types.ts,EnvironmentView.tsx,env.css}` | VERIFIED: e2e 32-01, 32-04 |
| Coverage registry derived from the hub specs | `src/modes/environments/coverage.ts` | VERIFIED: 93 placements, 23 sections (matches the brief) |
| **Dimensions · geometry**: `crossSection` fixed for vertices, edges and whole cells lying in the hyperplane, and now returns faces. 3D renderer and the old 2D drawing share one state. Starts paused. Move camera / Rotate through W (drag, the xw ± buttons, or arrows). Vertex picker with incident edges and original vs transformed coordinates. Slice, isolate it, compare with the shadow. Lock axes; vector between two vertices. Five-step guided tour; reset. `#/sim/hypercube-projection` kept | `src/modes/sim/dimensions/{hypercubeModel.ts,HypercubeView.tsx,Hypercube3D.tsx}`, `src/modes/environments/dimensions.ts` | VERIFIED: 16 vertices / 32 edges; w = 0, ±1 → 8 points / 12 segments / 6 faces; w = 1.5 empty; no duplicates over the whole slider for four rotations; corner-first octahedron and hexagon; orbit leaves coordinates unchanged; xw rotation changes x and w and preserves edge lengths (unit tests + e2e 32-02, 32-03) |
| **Time · relativity**: a 3D scene (procedural body, A on its orbit at its real angular speed, B on the ground or far away, orange and grey arrows for the gravity and speed parts). Starts paused. Elapsed time can be scrubbed; the gravity and speed effects switch off one at a time (one alone shows its weak-field part; both together use the exact rate). The address holds km and m/s, so a reload lands on the same orbit. The 2D dials are the fallback. Entries: `do=gps`, `do=speed`, `do=gravity`. The spacetime diagram takes `do=sim`, `cause`, `light`, `cone`. All six concept actions are wired, plus the time hub lead, the Physical time card and the `time-relativity` Life preset (board B shows every second generation) | `src/modes/sim/time/{ClocksView.tsx,Clocks3D.tsx,SpacetimeView.tsx}`, `src/modes/environments/time.ts` | VERIFIED: GPS net within 0.3 µs/day of the IS-GPS-200 offset 4.4647e-10 × 86 400 s, with gravity alone > 0 and speed alone < 0 (unit tests). e2e 32-10, 32-11: net 38–39, gravity only 45–46, speed only −7 to −7.3; scrub × 2 days; reload gives the same r; Back focuses the section; the neutron-star entry gives a defined rate; Life B lags; 2D fallback |
| **Perception · memory** (Stage 4): new sim `memory-room` at `#/perception/memory-room`. Rebuild (default): Study → Hide → Rebuild → Overlay → Clear, on a seeded 5 × 5 room of 3–10 original procedural shapes (cube, sphere, cylinder, cone, pyramid, wedge, L-block × 5 colours, turns in 45° steps). Rebuild via a keyboard-reachable floor-plan grid + shape / colour / turn, or by clicking the 3D floor. Overlay draws the original as wireframes, rings each cell (green same, amber moved/turned, red mixed up/added/missed), joins moved pairs with lines and lists each difference in words. `do=duration`: a scene fills over 6–12 s (from the seed), estimate, then replay with the clock. `do=density`: two 8 s scenes, 3 vs 10 objects, order from the seed. 3D through `Scene3D`; 2D top-down SVG plan as the fallback and as a "Flat view" toggle | `src/modes/sim/perception/{roomModel.ts,MemoryRoomView.tsx,MemoryRoom3D.tsx,memoryRoom.css}`, `perception/specs.ts`, `src/modes/environments/perception.ts` | VERIFIED: unit tests (seeded rooms, distinct cells and identities, clamping; turn symmetry; exact / turned / moved / mix-up / added / missed; nearest pairing; event times; scene shapes; wording). e2e 32-12: hub lead → 3D canvas not blank → hide → place two objects by keyboard controls → overlay counts add up; during the trial **no** change to the URL, localStorage, sessionStorage or IndexedDB list and **zero** network requests; Clear; New room → reload keeps the seed only. e2e 32-13: duration and density entries with a fake clock, estimates shown and gone after reload, Back focuses `#env-h-memory`, Life link, `gl=off` fallback |
| **Traditions · origins and myth** (Stage 5): `#/traditions/timeline` gains "Archive in three dimensions" (lazy `Archive3D` through `Scene3D`): time on x (same log scale as the strip), lanes on z (theme or region), the four record types as four layers (an order for drawing, not a ranking). Pick record A and B; Swap / Clear / Reset; layer switches; two separate line kinds: bright arcs for **documented links** (cited) and faint dashed lines for **same-theme resemblances (not contact)**; cross-table of the same records grouped two ways (cells set the filters); five-step guided path; flat SVG view (default on screens under 700 px, and the fallback without WebGL / `gl=off`). The old strip, filters, count, list, date wording and citations are kept. New page `#/traditions/evidence` ("Evidence desk", 2D by design): statements the registry already holds for one hub concept, split by kind (terms, findings with stated limits, history, open questions, misconceptions), filter by status / limits, two-slot compare. Entries: `?do=archive|compare|links|regroup|layers`, `?do=...&c=<concept>&show=terms|limits|layers`. Life presets `traditions-origins` and `traditions-myth` wired | `src/modes/environments/traditions/{TimelinePage,Archive3D,ArchiveFlat,archiveModel,EvidencePage,evidenceModel,useAddressEpoch}.ts(x)`, `archive.css`, `evidence.css`, `traditions.ts`; generated `timelineLinks.ts` | VERIFIED: unit tests (`phase32-archive`, `phase32-evidence`, coverage in `phase32.test.ts`); e2e 32-14 (lead → 3D canvas → A/B with a pair that has a documented link and one that has none → line toggles → region cross-table → filter clears the choice → reset → reload → Back focuses `#env-h-origins` → `gl=off`) and 32-15 (all eight concept actions, both section and card actions, evidence entries, both Life presets, 390 px overflow). Captures `screenshots/phase-32/stage5-*` looked at |
| **Documented links** (research pipeline): 8 links in `R8.json` key `links` → `verify31.py` (all quotes ok) → `gen31.py` → `timelineLinks.ts`. Kinds: transmission, reference, continuity, and a neutral **connection** where the source states a connection but not a shared body. Dropped after audit: `new-thinkers-gautama` (a category, not a link). Links: Göbekli enclosures / Enclosure D, Zhou mandate / Eastern Zhou, Buddha / Buddhism in China, Tävibo / Wovoka, Wovoka / Wounded Knee, Wovoka / 1970s revival, Free African Society / Mother Bethel, Dexter Avenue church / boycott meeting | `research/phase31/out/R8.json`, `tools/gen31.py`, `overrides.json` | VERIFIED: verify31 quotes ok; gen31 run twice, second run changes nothing; link checks in `phase31.test.ts`. No link has the kind `reference` yet |
| Privacy for snapshots: personal results sit in `data-private`; `captureView` in `src/ui/Snapshot.tsx` skips readouts and canvases inside it. Memory-room address holds only `do`, `seed`, `n` | `src/ui/Snapshot.tsx`, `MemoryRoomView.tsx` | VERIFIED: structure test (one `q.write` with `seed`, `n`; two `data-private` regions; three `closest(PRIVATE)` checks); e2e 32-12 checks no result `dl` outside `data-private`. The snapshot dialog itself was not exercised in the browser |
| Simulation drawer at 390 px: the toggle is now a docked bottom bar and the text stops above it | `src/shared/simulation/sim.css` | VERIFIED in emulation (e2e 32-09: reaction time, hypercube, Life). Not checked on a real device. |

Test results (2026-12-20, after Stage 5): `npm run typecheck` clean · `npm test` 1,692 / 1,692 · `npm run data:validate` no failures · `npm run build` passes · `gen31.py` idempotent, concepts 70 / terms 121 · full browser suite **184 / 184 passed** (15.2 min, headless Chromium with SwiftShader). Stage 5 is committed locally (not pushed). A five-way review (logic, content honesty, visuals, accessibility, tests) ran with adversarial verification; its fix pass was stopped partway and finished by hand: the 3D framing, the `connection` link kind, stale-address handling, quieter live region and narrow-screen defaults landed; of the ~50 findings, the remaining low-severity polish items were not individually re-checked (UNKNOWN which).

Bundle: new code is in lazy chunks: HypercubeView 16 kB, Hypercube3D 4 kB, LifeLab 14 kB, LifeStack3D 2 kB, Scene3D shared. Size against `main` was not compared (UNKNOWN: the `dist` in the main checkout may be stale).

## Coverage (4 hubs)

Counts are generated by `coverageSummary`. A placement counts as covered when the concept has an action, its section has an action, and the section has a Life experiment.

| Section | Concepts | Status |
|---|---:|---|
| dimensions/geometry | 3 | **covered** (axes, slice, vector, Life stack) |
| dimensions/quantum, interpretations, extra, hidden, multiverse | 9, 5, 3, 4, 2 | open |
| time/relativity | 6 | **covered** (GPS / speed / gravity clocks in 3D; proper time, simultaneity and light-cone entries; Life sampling). The `time-near-black-holes` action uses the neutron star, the strongest field the model offers. A clock approaching a horizon, where the model stops being valid, is not built yet. |
| time/arrow, cosmic, keeping, body, mind, philosophy | 3, 2, 5, 2, 3, 2 | open |
| perception/memory | 3 | **covered** (rebuild / duration / density entries; Life `perception-memory`). Section lead: "Study a room, hide it, rebuild it from memory". Gap listed on the hub: a dream-association experiment (planned with the sleep section) |
| perception/senses, attention, sleep, belief | 7, 4, 4, 5 | open |
| traditions/origins, myth | 5, 3 | **covered** (archive, compare, links vs resemblance, regroup, evidence desk; Life spacing and copied-or-independent) |
| traditions/mind, society, science | 6, 3, 4 | open |
| **Total** | **93** | **20 covered** |

Card actions so far: "Mathematical dimensions", "Physical time", "Cultural record" and "Transmission or resemblance" (the other two Traditions cards have none yet). Hub lead actions: Dimensions, Time, Perception and Traditions.

## Visual specifications (reconciled)

The 35 proposals are in `~/Desktop/Voyager_Ventures_Research_Complete/visuals.json`. `…_Batch_01/visuals.json` holds 11 of the same ids, so there are 35 distinct. Where each one lands:
- Built: `dim2-projection` ("Projection is not a slice"), in dimensions/geometry.
- Built in Stage 3: `time-compare-clocks` (clocks at two heights: the gravity-only entry) and `time2-cone-worldline` (the spacetime-diagram cone entry). Still open: `time2-time-scales`, `vv2-vis-clock-lineup` (time/keeping).
- Built in Stage 4: `psy-visual-duration` and `time-judgment-vs-clock` (the `do=duration` estimate vs clock replay, and the `do=density` comparison).
- Stage 5: `mys2-vis-transmission-evidence`, `mys-evidence-ladder`, `mys2-vis-archaeological-layer`.
- Later, by section: `dim-electron-figure`, `dim2-history`, `dim2-coherence`, `dim2-basis`, `dim-bell-readout` (quantum); `dim2-model-compare` (interpretations); `dim-cms-inference`, `dim2-tests` (extra); `dim-bullet-layers`, `dim2-dark-compare`, `vv2-vis-webb-bands` (hidden); `time2-entropy-toy` (arrow); `time2-planck-age` (cosmic, waits on the Planck source); `time2-calendar-rule`, `vv2-vis-maya-cycle` (keeping); `psy-visual-sleep` (sleep); `psy2-visual-stimulus-report`, `psy2-visual-measured-and-reported`, `vv2-vis-sense-paths` (senses); `mys2-vis-mechanism-vs-appearance` (attention / traditions mind); `mys2-vis-record-and-reading`, `mys2-vis-ritual-study-designs` (traditions origins / mind); `mys2-vis-institutions-and-records` (society); `mys-chymistry-workflow` (science); `mys-gautsoshen-object-viewer` (waits: Met pages return 429).

The Traditions timeline has **34** records, not the brief's 35 (`timelineData.ts` is generated; unchanged).

## Remaining six modes: routes to audit

These come from `src/App.tsx`. Audit each before building. The lead experience for each is in the brief.
- Atomic: element, molecules, lab, reactions, materials, phases, particles, quantum, nuclei, scale
- Cosmic: map, plasma, grtests, models, sandbox, relativity, compact, lensing, galaxies, nebulae, universe, ladder, cmb, darkmatter, gw, stars
- Spectral: lab, fields, compare, antennas, rf, room, modulation, acoustics, audio, roomacoustics, optics, waveoptics, polarisation, spectroscopy, thermal, telescopes, atmosphere
- Biologic: molecules, proteins, cells, membranes, transport, plants, body, movement, circulation, nerves, systems, zoom, senses, imaging
- Engineering: semiconductors, chips, architecture, information, network, datacentres, production, ai, machines, space, systems
- Meteorology: air, radiation, motion, storms, atlas, climates, records, planets, iceages, deeptime, oceans, human, future, sandbox, validation

## Rules carried forward

- No new factual sentence without `R*.json → verify31.py → gen31.py`. Never hand-edit `p31-*.ts`, `glossary/p31.ts`, `sources/p31.ts` or `timelineData.ts`.
- Assets: the research run confirmed no licences. Use procedural geometry only until a licence page has been read and recorded here.
- GPS (Stage 3): the official clock offset is −4.4647e-10 (IS-GPS-200), which gives +38.6 µs/day. The split into +45.7 / −7.2 and the 3.87 km/s speed are the model's own arithmetic. Label them that way.
- Personal trial results stay in React state only: not in the address, not in `useSimQuery`, never stored or sent. Put them inside an element with `data-private` so notebook snapshots skip them.
- The `memory-room` sim has no source (`sources: []`) and adds no factual claim; its annotations describe the page only. A cited claim about reconstruction or felt time would go through the research pipeline.
- The existing `reaction-time`, `muller-lyer` and `time-reproduction` self-experiments are NOT yet marked `data-private`, so a snapshot can still read their readouts. Fix when those sections are built.
- The `game-of-life` sim has no source yet (`sources: []`). A citation needs to go through the research pipeline.

## Next exact task

Stage 6: the remaining Traditions sections (mind, society, science: 13 placements), then the other open sections of Dimensions, Time and Perception, in testable batches (brief lines 85-398), then the six remaining modes. Partial Stage 5 items to close on the way: the Traditions cards "Scholarly interpretation" and "Empirical finding" have no action yet; the three Stage 5 visuals (`mys2-vis-transmission-evidence`, `mys-evidence-ladder`, `mys2-vis-archaeological-layer`) are NOT built (the evidence ladder and layer sketches need research-pipeline wording first); no link has kind `reference`; the evidence desk filters by status, limits and source because the registry has no sample or method field; at 390 px the 3D archive carries no in-scene names (flat view is the default there).

## Resume

Read this file, `npm run build`, then `npx playwright test --config tests/e2e/playwright.config.ts phase32.spec.ts` to confirm the working routes (`#/dimensions/hypercube-projection?do=slice&mode=slice`, `#/time/relativistic-clocks?do=gps`, `#/perception/memory-room`, `#/traditions/timeline?do=compare&sel=first-ghost-dance-tavibo&cmp=wovoka-ghost-dance`, `#/traditions/evidence?c=ritual-and-social-cohesion&show=limits`). Then open the next section of the brief and continue.
