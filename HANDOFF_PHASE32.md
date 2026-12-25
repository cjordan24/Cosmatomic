# Voyager Ventures handoff — Phase 32 (interactive 3D), Phase 33 (polish), Phase 34 (flat views), Phase 35 (nine cosmic scenes)

Brief: `~/Desktop/Cosmatomic-3D-Claude-Code.md`. Plan: `~/.claude/plans/users-astro-man-desktop-cosma-virtual-flame-of-d7418664-c982-4e93-a646-3420b2d9e9b3.md`.

## Working state (2026-12-24, after hiding the Time journey) — START HERE

- **The Time journey is on `main` but hidden** (owner's decision, 2026-12-24), because none of the 33 leads in `research/time/leads.json` has been verified. It was live for a short time that day. Next step for it: verify the claims through the research pipeline; `research/time/README.md` lists them and says how to show it again.
- **Live:** https://voyager-ventures.vercel.app = the newest production deployment in `npx --yes vercel ls voyager-ventures --environment production`, built from `main` after the PR "Hide the Time journey" (Phase 36 is in `HANDOFF_PHASE36.md`). Rollback: `npx --yes vercel promote voyager-ventures-rj9vhvehb` (Phase 36; `voyager-ventures-luvpn3g59` would show the unverified journey again) from `~/Desktop/voyager ventures/Cosmatomic` (not `voyager-ventures-8iemj937f`). Merging to `main` also publishes https://cosmatomic.vercel.app by itself.
- `main` (GitHub `cjordan24/Cosmatomic`) holds everything up to Phase 36, and the hidden Time journey. Merged branches: `feature/time-expansion`, `phase32/interactive-3d`, `phase33/polish-gaps`, `phase33/polish-2`, `phase34/flat-fallbacks`, `phase35/cosmic-scenes`, `phase36/ca-heroes`. Start new work from a fresh branch off `main`.
- Coverage: 4 hubs **93/93** placements (23/23 sections); six modes **217/240** route/tab rows covered, 23 partial, 0 open (`src/modes/modeCoverage.ts`).
- Owner approves each push, merge and production deploy. Auto mode blocks `gh pr merge` unless the owner has just said to merge. Release = PR → merge → `git pull --ff-only` in the `Cosmatomic` main checkout → note the current production deployment (`npx --yes vercel ls voyager-ventures --prod`) as rollback → `npx --yes vercel deploy --prod --yes` (Vercel CLI is not installed globally; never from a linked worktree, or the build loses its commit id) → `npx playwright test --config tests/e2e/playwright.live.config.ts` (~28 min; about 10 min as four parallel `--shard=N/4` runs, each with its own `--output`).
- After any local browser run: `git checkout -- screenshots` (tracked Phase 1–31 captures get rewritten). New captures go to `screenshots/phase-32/`, `phase-33/`, `phase-34/` and so on (untracked; leave them so).
- Local checks: `npx tsc -b` · `npx vitest run` (2,340 tests) · `npm run data:validate` · `npm run build` (the e2e specs are type-checked by the build: do not import `src/` with `@/` aliases from `tests/e2e`) · `npx playwright test --config tests/e2e/playwright.config.ts` (~27 min, 319 tests, 4 of them skipped with the journey; under 10 min as four parallel `--shard=N/4` runs against one preview server).
- By-eye review: `node scripts/review/shots.mjs --out screenshots/phase-35 --stage9 cosmic '#/any/route'` screenshots routes at 1440 and 390 px and tiles them into `sheet-*.png`; `--no-webgl` uses a browser with 3D disabled (a text length of 0 means a blank page); `--base https://voyager-ventures.vercel.app` checks the live site. A local base needs `npx vite preview --port 4173 --strictPort` running on a fresh build.

## Phase 34: flat views for every 3D viewer (2026-12-22) — RELEASED

PR #7 merged to `main` (`17d868a`) → production `voyager-ventures-drp3t7d66`. Rollback: `voyager-ventures-r3q1ilqwh`. Live suite 295 / 295 (28.5 min). The 12 routes that were blank without WebGL were opened on the live site in a browser with 3D disabled: all load, no errors.

**Why it mattered more than planned:** without WebGL, every page with a bare `Viewport` was completely blank, the landing page included (the error took the whole React tree down). Checked on 12 routes in a browser started with 3D disabled.

- **Central guard:** `src/rendering/Viewport.tsx` checks for WebGL itself and takes a `flatView` prop. No WebGL, `gl=off` or a scene that throws → the flat view; no `flatView` → a one-line notice; `null` → nothing (decorative landing portals). `use3DAvailable` moved to `rendering/use3D.ts`, the boundary to `rendering/SceneBoundary.tsx` (`Scene3D` still re-exports the hook).
- **Flat toolkit**, `src/rendering/flat/`: `project.ts` (pure: orthographic camera, fit, depth-buffered triangle rasteriser with picking, see-through meshes and wireframe), `FlatCanvas` (size, turn / zoom / reset buttons, drag, picking, `fill="page" | "stage"`), `FlatMesh` (draws any three.js object from its own triangles; glTF decoding needs no WebGL; image textures are not applied).
- **Flat views:** molecular dynamics, biomolecule panel, PDB structures, human body (real mesh, click an organ), spacecraft (real mesh, light and wireframe work), free gravity sandbox (same integrator via `sandbox/live.ts`; trails, arrows, potential map, Lagrange points), wave-lab demonstrations, antenna patterns, radio room, plane wave, data explorer.
- **Atomic lab, flat:** `laboratory/LabFlat.tsx` has every tool: drag an atom or fragment in the screen plane, bond clicks, rotate with the panel's slider, click to place, and the keyboard (Tab, Enter, arrow keys move by 0.1 Å). Click logic is shared with the 3D scene in `laboratory/tools.ts`.
- **Bug found and fixed (it was live):** on `#/engineering/space` the 3D canvas covered the page, so Auto-rotate, Wireframe, Reset view and Sunlight could not be clicked. `.viewport` is `position: absolute; inset: 0`: always give it a positioned box.
- **Router bug found and fixed:** `setQuery` between a link click and its `hashchange` event put the old address back and lost the click. This was the "known timing flake" `32-S7 link cosmic map → sandbox`; it is not a flake any more, so treat a failure there as real.
- Coverage: the free sandbox and the plain wave lab are now covered rows.
- Tests: `tests/science/phase34-flat.test.ts` (includes a check that no page has a bare viewport), `tests/e2e/phase34-flat.spec.ts` (WebGL removed from the browser, 14 routes and the landing page).
- Checks: unit 2,277 / 2,277; type-check, data validation and build clean; full local browser suite: 295 passed (26.4m).

## Phase 33 polish (2026-12-21) — RELEASED (two releases)

Release 1: PR #5 merged to `main` (`ccb7528`) at the owner's request; `npx --yes vercel deploy --prod --yes` → production `voyager-ventures-4n6i2gkg6`. Rollback: `npx --yes vercel promote voyager-ventures-e0sdep2am`. Live browser suite **290 / 290 passed** (28.0 min).

Owner picked "Polish + small gaps". Changes:
- **Binding landscape** (`#/atomic/nuclei?do=3d`): starts from above (`S9Spec.camera`, new optional field), and unstable columns are coloured by B/A (`perAColour`: dark blue ≤ 7 MeV → teal → green 8.8 MeV; stable stays white). It no longer reads as a wall at 390 or 1440 px. The note text says what the colour means.
- **Meteorology `do=3d` and tabs:** "Explore this in 3D" now writes `s9=<scene id>`. Another tab that sees a different `s9` closes the panel and clears both keys. A bare `do=3d` link (no `s9`) still opens whichever tab it names, so old links and the coverage entries still work.
- **Meteorology scene framing:** every meteorology Stage 9 scene is centred on its own bounds (`sceneBounds` in `s9/model.ts`) and the camera backs off along the scene's direction until the bounding sphere fits the narrower field of view (`Framed` in `s9/S9Scene3D.tsx`). This happens once, on open; "Reset view" goes back to it. Before this, about 20 of the 37 scenes cut off shapes or labels at both widths.
- **Nav:** `#/meteorology/structure` highlights "Atmosphere → Structure of the atmosphere" (`metHere` in `src/ui/navItems.ts`).
- **Lennard-Jones fluid** (`#/atomic/phases/lj`) starts still; ▶ Run sets it going. `phase4.spec.ts` test 47 now clicks Run first.

Tests: `tests/science/phase33-polish.test.ts` (unit), `tests/e2e/phase33-polish.spec.ts` (browser).

By-eye review: all 206 covered Stage 9 entries were captured at 1440 and 390 px (`screenshots/phase-33/`, untracked).

### Round 2 (2026-12-21) — RELEASED: fixes for the review's findings

Release 2: PR #6 merged to `main` (`9749cc4`) → production `voyager-ventures-r3q1ilqwh`. Rollback: `voyager-ventures-4n6i2gkg6`. Live suite: 292 / 292 passed (28.0 min).

- **Spectral Views dial:** `.mode-spectral .center-stage` gets extra bottom padding (104 px; 80 px on phones), so at the bottom of the stage every scene's camera bar sits clear of the floating dial. Mid-scroll the dial can still pass over content (it floats), as before.
- **Engineering capacity scene:** columns shaded by height (`capacityShade`: slate → pale blue) instead of one dark blue.
- **Engineering orbit scene:** starting camera fitted to the altitude in the address (`orbitCamera`): Earth fills the view for a low orbit; a geostationary ring still fits.
- **Meteorology framing:** the fit now uses the exact projected corners of the bounds box (`fitDistance`), not the sphere around it, so wide or flat scenes start larger. Still nothing is cut off at 390 or 1440 px.
- Checks (round 2): unit 2,259/2,259; type-check and build clean; full local browser suite 291 passed, 1 failed (the known cosmic map → sandbox link timing flake, `phase32-stage7.spec.ts`), which passed 3/3 on re-run.
- Checked and left as is: the atomic lab entry (`#/atomic/lab?el=6…`) shows an empty build area until the user adds atoms (by design); the engineering systems-flow scene is a wide panel, not a framing fault.


## Phase 32 done (Stages 1–5)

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

### Stage 6: Traditions mind, society and science (`23409b8`, pushed)

| Piece | Files | Evidence |
|---|---|---|
| **Life engine**: optional wall (`blocked` cells are never born and count as dead), `wallColumn`, `liveIn`, `clearBlocked`, labelled variant `HIGHLIFE` (B36/S23) | `src/core/simulation/life.ts` | VERIFIED: `phase32-stage6.test.ts` (a wall is never crossed and its cells never live; a far wall leaves a glider unchanged; HighLife differs from Conway exactly on 6-neighbour births) |
| **Life presets**: `traditions-mind` (two observers, two windows onto ONE run; per-window counts), `traditions-society` (same start, wall with an 8-cell bridge open on A and closed on B; "right of the wall" counts), `traditions-science` (new `predict` presentation: hidden rule, paint the next generation inside a 6 × 6 square, reveal shows hits / misses / extras, the rule, and how many cells the classic rule would get wrong) | `src/modes/sim/life/{presets.ts,LifeLab.tsx}` | VERIFIED: unit (windows disjoint, counts ≤ whole; bridge: one cell crosses at generation 12 and dies, activity holds from 24 to 60, closed wall never crossed; the preset start has 2 cells where the rules differ). e2e 32-16/17/18 |
| **Society · archive trace and period** (`#/traditions/timeline`): `do=trace` (+ `trace=1`) follows documented links outward from record A in both directions, breadth first, across the whole collection; traced entries are lit in 3D and dash-outlined in the flat view; a panel lists each entry with its hop count and each link with its kind, summary and source. `do=period` (+ `from`, `to`) keeps entries whose range meets the period and lists the years no entry covers, with the statement that a gap is not a count and no total is estimated | `archiveModel.ts` (`traceLinks`, `inPeriod`, `periodGaps`, `periodText`), `TimelinePage.tsx`, `Archive3D.tsx`, `ArchiveFlat.tsx` (`marked`), `archive.css` | VERIFIED: unit (Ghost Dance chain = 4 entries in date order, same set from any member, no-link record traces to itself; persecution 1450–1800 → 4 entries, gaps 1450–1485, 1488–1519, 1778–1800; no year-0 gap). e2e 32-16 (hub → trace → canvas → change start → untick → reset; period → from 1520 → reload; Zhou and Free African Society traces; Back focuses `#env-h-society`; `gl=off` flat with 3 marked + 3 link lines; bridge Life) |
| **Mind · `agency-field`** (new sim, `#/traditions/agency-field`): 3–6 procedural shapes on a 3D floor, each moved by a hidden steering rule (chase, avoid, random turns, circle a fixed point, bounce); at least one chase and one avoid per deal. Time scrub, play, noise slider (extra random turning for every rule), mover count, new seed, flat top view (also the fallback). Reader marks each mover "goes after another / keeps away / no aim", then reveals: table of reading vs rule, matches, chaser-to-target vs others distance, dashed target lines in the scene. `do=read` opens at the readings | `src/modes/sim/traditions/{agencyModel.ts,AgencyFieldView.tsx,AgencyField3D.tsx,specs.ts,traditionsSims.css}`, `registry.ts` | VERIFIED: unit (deterministic, in bounds, chaser closer to its target than to others for 5 seeds at noise 0, scoring). e2e 32-17: canvas not blank; all "no aim" → 2 of 4 match; no URL, storage or network change; result only inside `data-private`; noise keeps readings; new seed clears them; reload keeps `noise=70`; `do=read` focuses the readings; Back; `gl=off` |
| **Science · `misdirection-stage`** (new sim, `#/traditions/misdirection-stage`): an invented tabletop apparatus (two cups, a token on a stand, a low front wall, an optional bright cue). Line of sight from the audience seat is computed per frame (slab test against the wall; cylinder test against a lowered cup). Play pauses at 5.2 s and asks where the token is (private); replay from above or from the side with the route and the line of sight (red when blocked). Wall-height slider; readouts: share of the move hidden, seconds in view, cue overlap, lowest wall that hides the whole move (0.21). `do=second` opens on the overhead camera with the route drawn. Flat front + top elevation is the fallback | `src/modes/sim/traditions/{misdirectionModel.ts,MisdirectionView.tsx,Misdirection3D.tsx}` | VERIFIED: unit (slab test; token in view at start and end, ends under the right cup; wall 0.5 hides 100%, no wall 49%; lowest hiding wall found and 0.02 lower is not enough; cue overlap). e2e 32-18 (play → pause → guess → wall 0 → 49% → replay from above; `do=second`; Back; `gl=off`) |
| **Evidence desk**: new entry `show=compare` (all layers; compare slots from `a`, `b`; focus on the comparison) | `evidenceModel.ts`, `EvidencePage.tsx` | VERIFIED: unit (every hub evidence action: keys allowed, subject real, slots are real cards and differ, filtered view non-empty); e2e 32-17, 32-18 |
| **Hub wiring**: mind, society and science each have a lead action, one action per concept and a Life experiment; the two remaining cards now have actions ("Scholarly interpretation" → archive with only the scholarly layer; "Empirical finding" → placebo findings labelled established). New gaps listed: sample/method fields (registry has none), dream-association experiment, totals of trials, a computed sky view (no dated sky record sourced) | `src/modes/environments/traditions.ts` | VERIFIED: `phase32.test.ts` (all five Traditions sections fully wired, labels ≤ 50 characters, timeline values accepted, traces start from linked records, period entries non-empty). All Traditions concept actions exercised in e2e 32-15 to 32-18 |

Test results (2026-12-20, after Stage 6): `npm run typecheck` clean · `npm test` 1,710 / 1,710 (118 files) · `npm run data:validate` exit 0 · `npm run build` passes · full browser suite 186 / 187 on the first run (15.4 min): the one failure was a stale Stage 5 assertion in 32-15 ("mind, society and science have no actions"); after updating it to the Stage 6 counts (8, 5, 6), `phase32.spec.ts` 19 / 19 passed. The full suite was not re-run after that one-line test change. No new knowledge claims, so `gen31.py` was not re-run.

Visual check (1440 × 900, emulation): `screenshots/phase-32/stage6-*` looked at: agency field 3D with trails, revealed table; misdirection from the audience seat (cups over the wall) and from above (route and line of sight); trace panel. 390 × 844: no sideways overflow on the five new routes (e2e 32-18). Not checked on a real device.

Honesty notes: the two new sims cite no source and make no claim about the world (`sources: []`); their texts describe the program. Agency-field says it is not a test and says nothing about agency detection in people. Misdirection-stage computes line of sight only and says it does not model attention. The trace never follows shared themes; the period view never estimates missing totals.

Bundle: AgencyFieldView 12.2 kB, AgencyField3D 2.4 kB, MisdirectionView 9.2 kB, Misdirection3D 2.1 kB, LifeLab 20.2 kB (was 14 kB), TimelinePage 38.1 kB; all lazy.

## Coverage (4 hubs)

Counts come from `coverageSummary` (`src/modes/environments/coverage.ts`). A placement is covered when the concept has an action, its section has an action, and the section has a Life experiment. **All 23 sections and 93/93 placements are covered**, and every intro card has an action (`tests/science/phase32.test.ts` locks this). The per-section sims and entries are listed under Stages 1–8 below.

Known limits within the covered hubs: `time-near-black-holes` stops at the neutron star (no horizon approach); the hub gaps listed on each hub page (e.g. a dream-association experiment) are still gaps.

## Visual specifications (reconciled)

The 35 proposals are in `~/Desktop/Voyager_Ventures_Research_Complete/visuals.json`. `…_Batch_01/visuals.json` holds 11 of the same ids, so there are 35 distinct. Where each one lands:
- Built: `dim2-projection` ("Projection is not a slice"), in dimensions/geometry.
- Built in Stage 3: `time-compare-clocks` (clocks at two heights: the gravity-only entry) and `time2-cone-worldline` (the spacetime-diagram cone entry). Still open: `time2-time-scales`, `vv2-vis-clock-lineup` (time/keeping).
- Built in Stage 4: `psy-visual-duration` and `time-judgment-vs-clock` (the `do=duration` estimate vs clock replay, and the `do=density` comparison).
- Stage 5: `mys2-vis-transmission-evidence`, `mys-evidence-ladder`, `mys2-vis-archaeological-layer`.
- Later, by section: `dim-electron-figure`, `dim2-history`, `dim2-coherence`, `dim2-basis`, `dim-bell-readout` (quantum); `dim2-model-compare` (interpretations); `dim-cms-inference`, `dim2-tests` (extra); `dim-bullet-layers`, `dim2-dark-compare`, `vv2-vis-webb-bands` (hidden); `time2-entropy-toy` (arrow); `time2-planck-age` (cosmic, waits on the Planck source); `time2-calendar-rule`, `vv2-vis-maya-cycle` (keeping); `psy-visual-sleep` (sleep); `psy2-visual-stimulus-report`, `psy2-visual-measured-and-reported`, `vv2-vis-sense-paths` (senses); `mys2-vis-mechanism-vs-appearance` (attention / traditions mind); `mys2-vis-record-and-reading`, `mys2-vis-ritual-study-designs` (traditions origins / mind); `mys2-vis-institutions-and-records` (society); `mys-chymistry-workflow` (science); `mys-gautsoshen-object-viewer` (waits: Met pages return 429).

The Traditions timeline has **34** records, not the brief's 35 (`timelineData.ts` is generated; unchanged).

## Stage 9 (2026-12-21): every route and tab of the six modes

The coverage table is `src/modes/modeCoverage.ts`. It gathers each mode's `src/modes/<mode>/p32coverage.ts`, and `tests/science/phase32-modes.test.ts` checks it. **240 rows: 206 covered, 34 partial, 0 open.**

| mode | rows | covered | partial: why |
|---|---|---|---|
| atomic | 16 | 16 | none (gaps: no flat fallback for molecule dynamics `md=1`; flat lab view cannot drag or rotate bonds; Lennard-Jones fluid still starts running) |
| biologic | 46 | 42 | endocrine and blood tabs (no sourced geometry or quantities); zoom with another animal and the anatomy coverage table (no verified species models) |
| engineering | 39 | 39 | none (the NASA spacecraft viewer still has no own fallback) |
| meteorology | 43 | 37 | aerosols, human ozone, future kinds, sandbox guide and saved, validation (text, tables or link lists with no model to vary) |
| cosmic | 46 | 23 | 23 tabs of text, tables or 2D-only data (CMB spectrum and power, H0 ladder steps, GW catalogue, dark-matter overview tabs, etc.); the free sandbox `?preset=` has no flat view |
| spectral | 50 | 49 | plain `#/spectral/lab` demonstrations (existing Viewport, no fallback) |

How it works:
- Each mode has a lazy `s9/` folder: pure scene builders that use the route's own model or data, a `Scene3D` view and a flat SVG fallback of the same shapes.
- Opened by `do=3d` (or an "Open in 3D" control). Controls write the route's existing query keys.
- Scenes start still, and nothing is stored or sent.
- Life experiments: one per route, in `src/modes/sim/life/modes/<mode>.ts`. Each is linked as "Game of Life experiment", and each `expect` claim is checked in `tests/science/phase32-s9-<mode>.test.ts`.
- Test ids: `<mode>-s9-<route>-scene` with `data-renderer`; each mode's `-readout`, `-reset` and `-life` (details in the builders' reports, summarised in each `s9/` file header).

Checks: unit 2,253/2,253; type-check and build clean; full local browser suite 284 passed with 2 failures that were fixed and re-run green (spectral panel name clashed with an older 'Zenith angle' label; a cosmic map link timing flake that passed 3/3 on re-run); `tests/e2e/phase32-stage9.spec.ts` opens every covered entry, checks the canvas is drawn, then `gl=off` gives the flat view, with no page errors: 6/6 modes pass.
By eye (sample of 8 scenes at 1440 and 390 px): the cosmic 3D panel was see-through and sat off-screen at 390 px, so it is now opaque and portalled to `<body>`. The atomic binding-energy landscape reads as a wall from its starting camera at 390 px (open polish). Not checked: every scene by eye; real devices.

## Rules carried forward

- No new factual sentence without `R*.json → verify31.py → gen31.py`. Never hand-edit `p31-*.ts`, `glossary/p31.ts`, `sources/p31.ts` or `timelineData.ts`.
- Assets: the research run confirmed no licences. Use procedural geometry only until a licence page has been read and recorded here.
- GPS (Stage 3): the official clock offset is −4.4647e-10 (IS-GPS-200), which gives +38.6 µs/day. The split into +45.7 / −7.2 and the 3.87 km/s speed are the model's own arithmetic. Label them that way.
- Personal trial results stay in React state only: not in the address, not in `useSimQuery`, never stored or sent. Put them inside an element with `data-private` so notebook snapshots skip them.
- The `memory-room` sim has no source (`sources: []`) and adds no factual claim; its annotations describe the page only. A cited claim about reconstruction or felt time would go through the research pipeline.
- The `reaction-time`, `muller-lyer` and `time-reproduction` self-experiments mark their readouts and drawing `data-private` (SimShell `personal`).
- The `game-of-life` sim has no source yet (`sources: []`). A citation needs to go through the research pipeline.
- `agency-field` and `misdirection-stage` have no source and add no factual claim. Readings and guesses are React state inside `data-private`.

### Stages 7–8 (2026-12-21): every hub section, and the six modes' leading experiences

Built by parallel builders, each in its own folder, then integrated (registry, hub specs, Life presets, tests). All new 3D goes through `Scene3D` (on-demand, camera buttons, text description, 2D fallback with `gl=off` / no WebGL / "Flat view"). Procedural geometry only; no new assets. Statements about theories, findings and history are pulled at runtime from the concept pages (`getConcept`) and shown as "From the concept page"; numbers are labelled as a model's calculation or as illustrative.

**Stage 7 — new hub simulations (15 sections, one sim per section unless noted)**

| Section | Sim (folder) | Entries (`do=`) |
|---|---|---|
| dimensions/quantum | `quantum-bench` (`sim/quantum`) | slit, phase, whichpath, decohere, bell, uncertainty, box, tunnel, photo |
| dimensions/interpretations | `measurement-chain` (`sim/frontier`) | chain, overlay, branch, box, friend |
| dimensions/extra | `compact-dimension` (`sim/frontier`) | zoom, count, search |
| dimensions/hidden | `hidden-evidence` (`sim/cosmos`, SPARC data reused) | rotation, expansion, detector, bands |
| dimensions/multiverse | `testability-map` (`sim/frontier`) | bubbles, test |
| time/arrow | `entropy-box` (`sim/cosmos`, urn model reused) | urn, trials, reverse |
| time/cosmic | `expansion-grid` (`sim/cosmos`) | age, hubble |
| time/keeping | `clock-chain` (`sim/timekeeping`) | second, utc, gps, calendar, tick |
| time/body | `day-cycle` (`sim/timekeeping`) | shift, stage |
| time/mind | `attention-room` (`sim/attention`, shared with perception/attention) | interval, cue, replay |
| time/philosophy | `block-universe` (`sim/timekeeping`) | views, loop |
| perception/senses | `sense-path` (`sim/senses`, HH / GHK / reduced eye reused) | light, adapt, sync, spike, synapse, rest, receptors |
| perception/attention | `attention-room` | track, illusion, reveal, hick |
| perception/sleep | `sleep-night` (`sim/senses`) | theories, scrub, reports, compare |
| perception/belief | `pattern-evidence` (`sim/attention`) | select, placebo, cluster, motion, imitate |

Every section has a lead action, one action per concept and its own Life experiment; every intro card of the four hubs has an action. **Coverage: 93 / 93 placements, 23 / 23 sections** (`phase32.test.ts` asserts it).

**Life lab**: new options `sameRun`, `groups`, `spreadB`, `subsampleB`, `patch`, `driftB` (illustrative), `regions`, `rules` (switchable, variants labelled: `B3/S1234`), `curve` (live-count chart). 15 new section presets + one per mode (`atomic`, `biologic`, `engineering`, `meteorology`, `cosmic`, `spectral`, at `#/sim/game-of-life?p=<mode>`). Their stated outcomes are checked in `tests/science/phase32-stage7-life.test.ts` (e.g. eater absorbs the glider, one cell along it breaks; head-on gliders annihilate; beacon totals 64↔48 vs constant 56).

**Stage 8 — the six modes' leading experiences**

| Mode | Address | What |
|---|---|---|
| Atomic | `#/atomic?sel=<Z>`, `#/atomic/element/<Z>?back=…`, `#/atomic/lab?el=<Z>`; `#/atomic/reactions?do=chamber&rx=…&n=…` | element hand-off table → atom → lab and back; reaction chamber (52 curated reactions, amounts, private prediction, run/step, 3D before/after, atom and charge conservation table, rejected input kept) |
| Biologic | `#/biologic/zoom?do=journey`, `#/biologic/cells?do=division`, `#/biologic/body?do=coverage` | heart → aorta → red cell with scale bars and return; 3D mitosis stages with healthy/affected toggle (sourced text); anatomy coverage table (8 animals × 12 systems) |
| Engineering | `#/engineering/machines?tab=mechanisms&do=winch` | assembly builder (gears, axles, drum, levers, ramps, linkages), rejections with reasons, undo, `asm=` description; 12→36 exact: reverses, ⅓ speed, 3× torque; losses separate |
| Meteorology | `#/meteorology/storms?do=cross` / `do=region` | parcel-theory storm cross-section (CAPE, LFC, EL, w_max = √(2·CAPE) labelled upper bound), life-cycle scrub, flow-line picker, four kinds kept apart; no sourced case in the app (slot says so) |
| Cosmic | `#/cosmic/sandbox?do=compare&scenario=…` (map planets link to it) | baseline vs one change (speed, mass, remove a body) with the existing n-body integrator |
| Spectral | `#/spectral/lab?do=probe` | emitter / obstacle / probe on the app's FDTD solver; probe trace + DFT; λ measured in the field |

Fixes during integration: drei `Html` labels in the timekeeping scenes threw `removeChild` on unmount → replaced by `TextSprite`; the pattern-evidence 3D chunk was statically imported → shared types moved to `patternScene.ts`.

Test results (2026-12-21): `npm run typecheck` clean · `npm test` 2,005 / 2,005 (131 files) · `npm run data:validate` passes · `npm run build` passes · new `tests/e2e/phase32-stage7.spec.ts` 92 / 92 (every new entry: 3D canvas not blank, an interaction where given, `gl=off` fallback; every new Life preset; map → sandbox and lab → probe links; coverage page). Full browser suite **279 / 279 passed** (17.8 min, headless Chromium with SwiftShader).

Honesty notes and open decisions:
- Visible range in `sense-path` comes from ISO 21348 band data already in the app (380–760 nm); no concept page states a range.
- `day-cycle` cites the two two-process sources the existing `circadian-two-process` sim cites; `hidden-evidence` cites `lelli-2016-sparc` and `nfw-1997` (used by the reused SPARC explorer). No concept page cites these; strict reading would set `sources: []`.
- Illustrative values are labelled: GPS−TAI 19 s, 32 768 Hz quartz, H₀ = 70 in the dark-energy entry, work function φ, detector event, band layers' example sources.
- No multi-species 3D anatomy: no verified species models exist; the coverage table shows the gap.
- Layout: `32-S7 layout` test opens every new entry at 390 × 844 and 1440 × 900: no sideways overflow (VERIFIED in emulation; captures `screenshots/phase-32/s7-*`, sample looked at). Not checked on a real device. Snapshot dialog not exercised.
- The older `reaction-time`, `muller-lyer` and `time-reproduction` self-experiments now pass `personal` to `SimShell`, which marks their readouts and drawing `data-private` (unit test in `phase32.test.ts`).

## Next exact task (open list for the next development round, owner to pick)

Suggested order (value first, then size):

1. **Phase 35 follow-ups (small):** axis labels in the new 3D scenes are hard to read at 390 px; the Coma scene is small at its default radius. See "Phase 35 results".
2. **The other 23 partial rows** stay as they are unless their page gains a model: text, tables, saved work, or content another route already draws. Reasons are in each `p32coverage.ts`. On cosmic tabs without a scene, "Open in 3D" shows the route's main scene; the panel says so in small print (`NO_TAB` in `S9Routes.tsx`), but the button does not. Naming the scene on the button would be clearer.
3. **Research increments** (from the Phase 31 research merge): 27 claims still wait for open copies of their sources (`research/phase31/HANDOFF_RESEARCH_MERGE.md`). Each goes R*.json → `verify31.py` → `gen31.py`; open copies via pmc.ncbi.nlm.nih.gov.
4. **Owner decisions (sourcing):** the `sense-path` 380–760 nm range (from ISO 21348 band data, not a concept page); `day-cycle` two-process sources and `hidden-evidence` SPARC/NFW sources (cited by reused sims, not concept pages: a strict reading sets `sources: []`). Kept as is until the owner decides.
5. **Blocked:** multi-species 3D anatomy (no verified, licensed models); a real-device check (emulation only so far: worth doing on one phone and one tablet before a bigger release); the visual specs above that wait on sources.

Done and closed: flat views for every 3D viewer and the flat atomic lab (Phase 34); the by-eye review of all 206 Stage 9 entries (Phase 33); the binding-landscape camera; the LJ start; the meteorology tab switch, nav highlight and framing; the spectral dial; the engineering capacity and orbit scenes.

## Phase 35 guide: the nine cosmic scenes

How a cosmic scene is wired (all in `src/modes/cosmic/s9/`):
1. `models.ts`: add a pure function that returns an `S9Model` (`spec`, `readout`, `description`) from the page's own physics and data. `spec` holds only spheres, lines and points plus `extent` (`spec.ts`); the same spec draws the 3D scene and the flat SVG, so the flat view comes free (`flat: 'xy'` for a front view, else from above). A surface has to be drawn as rows of lines, or `SceneSpec` extended in `spec.ts`, `S9Scene3D.tsx` and `FlatSpec` together.
2. `S9Routes.tsx`: branch on `query.get('tab')` in the route's panel component and return an `S9Panel` with its own `slug`. Controls write the page's **existing** address keys (below), so page and scene stay linked; `resetKeys` clears them. Remove the `NO_TAB` note for that tab. `CosmicS9` is already mounted on every page.
3. `p32coverage.ts`: change the row to `scene: '3d'`, `status: 'covered'`, and drop its `NO_OWN` note. Rows may share the route's Life preset, as covered tabs already do.
4. Tests: add the slug to `slugOf` in `tests/science/phase32-s9-cosmic.test.ts`, add model checks there, and regenerate `tests/e2e/phase32-stage9.data.json` so it lists exactly the covered rows as `{mode, entry}` in table order (`phase32-modes.test.ts` compares them; JSON indent 1). `phase32-stage9.spec.ts` then opens each new entry in 3D and with `gl=off`.

| tab (address) | scene | existing keys | physics and data |
|---|---|---|---|
| `relativity?tab=orbits` | the bound orbit in the plane, with the potential curve beside it | `L`, `r`, `m` / `logm` | `core/physics/relativity.ts`: `effectivePotential`, `newtonianEffectivePotential`, `iscoRadius`; page `relativity/RelativityView.tsx` `OrbitsTab`. A massive-particle orbit integrator is **not** there yet (the page only has the photon one): write it as a pure function and test energy conservation and the ISCO. Mind the units: this tab uses GM/c² (ISCO 6, `L` in GM/c, no circular orbit below √12), the other relativity scenes use r_s = 2GM/c² |
| `stars/hr?d=hr` | stars by temperature, luminosity and radius, with constant-radius lines L = 4πR²σT⁴ | `d`, `bg`, `sel` | `star-systems/HrView.tsx`, `star-systems/hr.ts`. The current `Hr` panel is the colour–magnitude cloud, so branch on `d` |
| `gw` (catalogue tab) | events by the two masses and distance; pick one | `ev`, `rel` | `universe/GwView.tsx` `CatalogTab`, `universe/gw.ts`. Some events lack a mass or distance: leave them out and state the count |
| `grtests?tab=gpb` | orbit, gyroscope axis, and the geodetic and frame-dragging drifts at right angles, enlarged by a stated factor | none yet: add one for elapsed time | `relativity/GrTestsView.tsx` `Gpb` (`G.gpb.geodetic`, `G.gpb.frame`, measured against predicted) |
| `ladder?tab=cepheids` | the plane of absolute magnitude over log period and metallicity, with the chosen star on it | `P`, `oh`, `m`, `at` | `core/physics/distanceLadder.ts`: `leavittAbsMag`, `cepheidMu`; `universe/LadderView.tsx` `CepheidsTab` |
| `universe?tab=lensing` | the lensing distance ratio over lens and source redshift, with the chosen pair | `zl`, `zs`, `M`, `H0`, `om`, `ol` | `core/physics/cosmology.ts`: `angularDiameterDistanceBetweenMpc` (null when the source is nearer); `UniverseView.tsx` `LensingTab` |
| `cmb` (spectrum tab) | Planck curves over temperature, with the chosen T and the FIRAS points | `T`, `err`, `gal` | `core/physics/em/em.ts` `planckNu`; `universe/cmb.ts`; `CmbView.tsx` `SpectrumTab` (T runs 2.6–2.85 K) |
| `darkmatter?tab=clusters` | Coma as nested shells: gas, galaxies and total mass inside the chosen radius | `r`, `a` | `core/physics/darkMatter.ts` `comaModel`; `universe/darkmatter.ts` `coma(alpha)`, `comaFit`; `DarkMatterView.tsx` `ClustersTab` |
| `models?tab=galaxy` | one galaxy's points against the relation, along its radius | `g` | `core/physics/rar.ts` `rarPredict`; `universe/ModelsView.tsx` `GalaxyTab` |

Done when: coverage reads 217 / 240, each scene has a control that changes both the drawing and the readout, model tests cover the physics, the scenes have been looked at in 3D and flat at both widths, and the full local browser suite passes. Then ask the owner before pushing, merging or deploying.

## Phase 35 results (2026-12-22) — RELEASED

Branch `phase35/cosmic-scenes`, merged as PR #8. All nine tabs of the guide above now have their own scene; cosmic is 33/46 covered and the six modes 217/240.

| tab | slug (`cosmic-s9-<slug>-scene`) | control → address key | what is drawn |
|---|---|---|---|
| `relativity?tab=orbits` | `relativity-orbits` | L̃ → `L`; start radius → `r` (kept in r_s, shown in GM/c²) | the integrated orbit with horizon, photon sphere and ISCO; below it the GR and Newtonian potentials with the particle's energy level |
| `stars/hr?d=hr` | `hr-lt` | star → `sel` | the 10 pc stars by temperature, luminosity and radius (all on one plane), with constant-radius lines |
| `gw` (catalogue) | `gw-catalog` | event → `ev` (hidden releases follow `rel`) | 282 of 391 events by both masses and distance, coloured by release; the selected event's 90 % ranges |
| `grtests?tab=gpb` | `grtests-gpb` | elapsed time → `s9t` (new key, 0–3 yr) | Earth, the polar orbit, and the gyroscope axis moved by the two published rates (× 5,000 and × 500,000) |
| `ladder?tab=cepheids` | `ladder-cepheids` | period → `P`; metallicity → `oh` (`m`, `at` read) | the Leavitt law as a plane, with the chosen star |
| `universe?tab=lensing` | `universe-lensing` | lens → `zl`; source → `zs` (`M` and the model keys read) | the surface D_ds/D_s over both redshifts, the chosen pair, and the plain-difference value for contrast |
| `cmb` (spectrum) | `cmb-spectrum` | temperature → `T` | Planck curves for 2.60–2.85 K, the chosen curve, and the FIRAS points at the reference temperature |
| `darkmatter?tab=clusters` | `darkmatter-clusters` | radius → `r`; slope → `a` | Coma: the chosen radius as a shell, with gas and galaxy balls whose volumes are their mass shares |
| `models?tab=galaxy` | `models-galaxy` | galaxy → `g` | one galaxy's points and the relation's prediction for it, along its radius |

What changed in the code:
- `src/core/physics/relativity.ts`: new `massiveOrbit(L, r0)` (RK4 in φ, geometric units). Tests: energy kept to 1e-8, turning points on the potential, a circular start stays circular, ISCO at 6, plunge below √12, escape, and the turn per radial period against 2π(1/√(1 − 6/r) − 1).
- `src/modes/cosmic/s9/models35.ts`: the nine models. `S9Routes.tsx`: the nine panels (`Hr` and `Universe` are now small switches between two components, so hooks stay unconditional). `spec.ts` / `S9Scene3D.tsx`: optional `camera` on a `SceneSpec` (in units of `extent`); scenes that set it step back 1.35× on screens under 600 px.
- `PLACES` (the Cepheid "place at" list) moved from `LadderView.tsx` to `universe/ladder.ts` so the scene can read it.
- `sig()` in `s9/models.ts` now formats with `maximumSignificantDigits` (before, `toLocaleString` cut every value to 3 decimals, so 0.0372 showed as 0.037 and a 5-figure clock rate as 0.866). This changes some older cosmic readouts to show the digits they asked for.
- Tests: `tests/science/phase35-cosmic.test.ts` (17), `tests/e2e/phase35-cosmic.spec.ts` (each scene: control changes readout and address, flat view, reset), the slug list in `phase32-s9-cosmic.test.ts`, and `phase32-stage9.data.json` (217 rows).

Honesty notes:
- Gravity Probe B is a schematic. The orbit height is the "400 miles" of the mission text already quoted on the page; the page's source gives drift rates, not directions, so the two drifts are drawn at right angles and the panel says so. The 0–3 year slider is not a claim about the mission's length.
- No new factual sentence was added outside the pipeline: every number comes from the page's own data and physics modules.
- Coma: the inner balls show amounts (volume share = mass share), not where the matter sits; the readout says so.
- GW catalogue: 109 events without released masses or distance are left out and counted in the readout.

By eye (2026-12-22): all nine looked at in 3D and flat at 1440 and 390 px, with controls at their defaults and moved (`screenshots/phase-35/panels-*/all.png`; `screenshots/phase-35/panels.mjs` captures only the drawing of each route). Fixed during the review: the orbit's potential strip was cut off, the gyroscope labels piled up, the box-shaped plots ran out of frame, and the Leavitt plane was seen edge-on. Still open: small axis labels in 3D are hard to read at 390 px (the flat view's are fine); the Coma scene is small at its default radius because it is to scale against 4 Mpc; not checked on a real device.

## Release history

Release (2026-12-21, at the owner's request): PR #3 merged to `main` (`42e13dd`); `npx --yes vercel deploy --prod --yes` from the `Cosmatomic` main checkout → `voyager-ventures-iea8pl6ze` (https://voyager-ventures.vercel.app). Rollback: `voyager-ventures-l5xdfeia4`. Live browser suite (`playwright.live.config.ts`) **280 / 280 passed** (21.2 min).

Release 2 (2026-12-21, at the owner's request, Stage 9): PR #4 merged to `main` (`b6700fa`); production `voyager-ventures-e0sdep2am`. Rollback: `voyager-ventures-iea8pl6ze`. Live browser suite **286 / 286 passed** (28.2 min).

Phase 33 release 1: PR #5 (`ccb7528`) → `voyager-ventures-4n6i2gkg6`, live 290/290. Release 2: PR #6 (`9749cc4`) → `voyager-ventures-r3q1ilqwh`, live 292 / 292 passed (28.0 min).

Phase 34: PR #7 (`17d868a`) → `voyager-ventures-drp3t7d66`, live 295/295.

Phase 35: PR #8 (`24bfea6`) → `voyager-ventures-38rqtj3pk`, live 296/296 (29.0 min). Rollback: `voyager-ventures-drp3t7d66`.

Phase 36: PR #9 (`7d242c9`) → `voyager-ventures-rj9vhvehb`, live 313/314, then the one failure fixed by a redeploy (see `HANDOFF_PHASE36.md`). Rollback: `voyager-ventures-38rqtj3pk`.

Time journey: PR #10 (`7a554a1`) → `voyager-ventures-luvpn3g59`, local 318/318, live 318/318 (14 min, six parallel parts). Rollback: `voyager-ventures-rj9vhvehb`. On cosmatomic, `cosmatomic-1m8b4lknx` (rollback `cosmatomic-mfslk83lq`): only the Time tab was opened, at 1440 and 390 px. The journey sits below the tab's living model, and an address with `?era=` opens at the journey. Hidden again the same day in a second release.

Toolbar fit and small faults: PR #12 (`09c51cd`) → `voyager-ventures-boym9afpt`, live 337 passed, 3 passed on rerun, 4 skipped. Rollback: `voyager-ventures-p3ee9w0fi`. On cosmatomic, `cosmatomic-caa14ovac` (rollback `cosmatomic-iv6t00cip`). The Time journey stays hidden. Details: `HANDOFF_TOOLBAR_TIME.md`, which is newer than the "Live" line at the top of this file.

## Resume

1. Read "Working state" and "Next exact task" above. Skim Stage 9 for how the per-mode `s9/` folders work, "Phase 34" for the flat toolkit and the viewport rules, and "Phase 33 polish" for the framing helpers (`S9Spec.camera`, meteorology `sceneBounds` / `fitDistance`, engineering `orbitCamera`).
2. `cd ~/Desktop/voyager\ ventures/Cosmatomic && git pull --ff-only`, then make a new branch (or a new worktree) off `main`.
3. `npm run build && npx vitest run` to confirm green. For a browser smoke test: `npx playwright test --config tests/e2e/playwright.config.ts phase32-stage9.spec.ts phase32-stage7.spec.ts` (every hub entry and every covered mode entry, ~10 min).
4. Pick an item from "Next exact task" with the owner (item 1 is the suggested next round; its build guide is "Phase 35 guide"). Keep the honesty rules above: no new factual claims outside the research pipeline, procedural geometry only, personal results in `data-private` React state, and nothing stored or sent.
