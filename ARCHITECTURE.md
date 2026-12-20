# Architecture

## Principles
1. **Science, data and presentation are separate layers.** Physics lives in `src/core` and `src/modes/*/(atoms|orbitals|molecules|solar-system)/*.ts` as pure TypeScript (no React, no three.js). Rendering code only *reads* physical state.
2. **Physical coordinates ≠ rendering coordinates.** Physics uses float64 SI-derived units (km, Å, a₀); rendering converts at the boundary. Visual exaggeration (size slider) changes drawing radii only.
3. **One dataset → many views.** All 118 atomic views, 8 diagrams and 5 3D representations derive from a single `AtomState` built from the element/nuclide datasets.
4. **Specialised solvers, common interfaces.** Each physics module declares status, solvers, validity limits and version in `src/core/physics/modules.ts`, surfaced in Settings → Engine status.

## Stack
React 19 · TypeScript 5.9 · Vite 8 · three.js 0.187 via @react-three/fiber 9 / drei 10 · Zustand 5 · Web Workers · Vitest 5 · Playwright 1.65 · Blender 4.5 (asset build only).
Ingestion is TypeScript on Node (`--experimental-strip-types`) rather than Python because no Python interpreter was available in the build environment; adapters are dependency-free and share one library (`scripts/ingestion/lib/ingest.ts`).

## Module map

```
src/
├── core/                         ← Voyager Physics Engine (VPE)
│   ├── constants/constants.ts      CODATA 2018 + IAU constants with units & uncertainties
│   ├── units/{dimensions,units}.ts dimension vectors, unit registry, checked conversion (fm…Mpc, eV, u, M☉ …)
│   ├── mathematics/{vec3,kepler}.ts float64 vectors, frame rotations, Kepler solver
│   ├── simulation/                 clock (TDB JD, leap seconds), seeded PRNG, snapshots & replay
│   ├── physics/                    gravity (leapfrog N-body + diagnostics), relativity (Schwarzschild exterior, Gate 6.1), lensing (point lens, Gate 6.3), cosmology (FLRW with radiation, distances, ages, lensing distances; Gate 7.1), distanceLadder (distance modulus, Leavitt law, TRGB, H₀ from M_B and a_B; Gate 7.2), cmb (FIRAS residuals and χ², T(z), C_ℓ ↔ D_ℓ; Gate 7.3), darkMatter (g = V²/R, generalised halo profile, Coma mass model, spherical Jeans σ_los, sky offsets; Gate 7.4), gravitationalWaves (leading-order chirp, strain, ISCO frequency, speed-of-gravity bound; Gate 7.5), waves (Gate 4.5), em (photon, plane wave, Planck; Gate 4.6), module registry
│   ├── provenance/provenance.ts    five reliability classes + record metadata
│   └── scale/scale.ts              16-level logarithmic scale ladder
├── modes/
│   ├── landing/                    two live portals
│   ├── atomic/
│   │   ├── periodic-table/         layout + 13 colour schemes
│   │   ├── atoms/                  elements, configuration engine, isotopes, spectra, AtomState, 3D scene, diagrams
│   │   ├── orbitals/               analytic ψ_nlm, exact |ψ|² sampler, worker hook
│   │   ├── molecules/              records, formats (XYZ/MOL/SDF/PDB), PubChem client, user library, viewer, comparison
│   │   └── laboratory/             builder operations, valence model, RDKit-JS bridge, lab scene + view
│   ├── spectral/
│   │   ├── atlas/                  EM band conventions, atlas view (#/spectral)
│   │   ├── laboratory/             Wave Lab (#/spectral/lab)
│   │   └── fields/                 Fields explorer (#/spectral/fields): layer toggles, opacity, metadata
│   └── cosmic/
│       ├── solar-system/           ephemerides, catalogue, live clock, scene, timeline, view
│       ├── sandbox/                N-body physics, presets, instruments, Experiment/Compare view
│       ├── star-systems/           nearby-star catalogues, astrometry, calibrations, 3D map (#/cosmic/stars)
│       ├── relativity/             Schwarzschild radii, clocks, orbits, light paths, weak-field tests (#/cosmic/relativity)
│       ├── compact/                white dwarfs, neutron stars, black holes with published values (#/cosmic/compact)
│       ├── lensing/                point-lens plane, microlensing, astrometric deflection (#/cosmic/lensing)
│       ├── galaxies/               SPARC rotation curves, baryons vs NFW halo, Milky Way (#/cosmic/galaxies)
│       ├── nebulae/                licensed image gallery, nebula records, emission-line links (#/cosmic/nebulae)
│       └── universe/               ΛCDM distances, expansion history, cosmological lensing distances (#/cosmic/universe); distance ladder (#/cosmic/ladder); CMB (#/cosmic/cmb); dark-matter evidence (#/cosmic/darkmatter); gravitational waves (#/cosmic/gw)
├── modes/relations/                relationship explorer (#/relations, Gate 8.2) over shared/scientific-relationships/graph.ts
├── modes/scale/                    universal scale navigator (#/scale, Gate 8.1): sourced reference lengths (references.ts) and the powers-of-ten view
├── core/fields/                    FIELDS layer interface + gravity, Coulomb, plane-wave, heat layers (FIELDS_ARCHITECTURE.md)
├── shared/scientific-relationships typed, sourced entity/edge registry; ui/RelatedLinks renders both directions (SCIENTIFIC_RELATIONSHIPS.md)
├── shared/encyclopedia/            cited verbatim entries (datasets/encyclopedia); ui/Encyclopedia.tsx: corner drawer (lazy) + About section (Gate E.1)
├── rendering/                      Viewport (adaptive DPR, log depth), PointCloud shader, labels, colours
├── workers/orbital.worker.ts       Monte-Carlo sampling off the UI thread
├── shared/{router,store}.ts        hash router (deep links) + Zustand store
└── ui/                             top bar, search, scale navigator, settings, panels, theme
```

Reserved (empty) folder from the master spec: `modes/cosmic/black-holes`. Black holes live in `compact/` (Gate 6.2). `universe/` holds Phase 7 (Gate 7.1 onwards).

## Data flow

```
PubChem / JPL / NASA ──(scripts/ingestion, rate-limited, cached)──▶ datasets/*.json + manifests (sha256, provenance)
                                                                        │  static JSON imports (lazy where large)
                                                                        ▼
                         pure science modules (ephemeris, configuration, hydrogenic, molecules …)
                                                                        │  derived state (AtomState, positions)
                                                                        ▼
                               React views ── R3F scenes ── DOM panels (read-only consumers)
```

Large datasets are code-split: nuclides (847 KiB) load on the first element view; Voyager encounter ephemerides (641 KiB) load in Cosmic mode.

## Multiscale rendering
* **Atomic:** scene units = Bohr radii (orbitals), femtometres (nucleus), ångström (molecules) — each view rescales from physical units at the boundary.
* **Cosmic:** physics in float64 km, heliocentric ecliptic J2000. Every frame a **floating origin** (the focused body, or the Sun) is subtracted in float64 before conversion to float32 scene units (1 unit = 1000 km), giving sub-km precision near the camera across 10¹⁰ km. A **logarithmic depth buffer** plus a **dynamic near plane** (2×10⁻⁴ × camera distance) let a 3.7 m spacecraft and 250 au trajectories share one frustum. Focus changes interpolate the origin in float64 and the camera distance logarithmically.
* **Clock:** the render loop advances a float64 `live.jd` every frame (deterministic `advance()`), publishing to the store at 10 Hz so panels do not re-render at 60 Hz.

## Performance
Single-draw-call point clouds (custom shader, additive blending); InstancedMesh nucleons; orbit paths recomputed only when the date moves > 5 days; worker sampling; adaptive DPR via `PerformanceMonitor`; lazy route chunks; R3F automatic disposal plus explicit disposal of manually created geometries/textures.

## Extension interfaces
* New physics module → add to `PHYSICS_MODULES`, put the solver in `src/core/physics`, write a `tests/science` file with explicit tolerances.
* New dataset → adapter in `scripts/ingestion` using `fetchText/writeDataset` (gets caching, retries, storage budget, manifest + hash for free); `npm run data:validate` checks it.
* New celestial body → ephemeris function + `CelestialBody` record with provenance; the scene, labels, search and panels pick it up automatically.
* New 3D asset → Blender script in `scripts/blender`, exported to `public/models`, source `.blend` in `assets/blender`.

## Environments (Phase 31)

An environment is a curated route through the one knowledge registry, not a new discipline. TIME draws on physics, biology, psychology, history and philosophy concepts from the same registry as the mode pages.

- **One list:** `src/shared/environments.ts` (`ENVIRONMENTS`, `isEnvironment`, `environmentMeta`). The router (`App.tsx`), the landing portals, the top bar, the relationship explorer's colours and the Librarian's navigation corpus all read it. Renaming or adding an environment starts there.
- **Content:** `src/modes/environments/{time,dimensions,perception,traditions}.ts` (sections, concept links, simulation slugs, reused views). `EnvironmentView.tsx` renders the hub; `types.ts` is the contract. Each environment is a lazy chunk, so a hub's text is not in the entry bundle.
- **Simulations:** `src/modes/sim/{time,dimensions,perception}/`, registered in `src/modes/sim/registry.ts` and opened at `#/<env>/<slug>`. Simulations that already existed (for example `sleep-hypnogram`) keep their original route and are reachable from a second environment through `existingRoute`.
- **Traditions timeline:** `src/modes/environments/traditions/TimelinePage.tsx` at `#/traditions/timeline`, with the records in `timelineData.ts` (generated from `research/phase31`).
- **Top bar:** inside an environment, one chip labelled with that environment's name (`TIME ▾`, `DIMENSIONS ▾`, …) opens a menu of the four environments. The bar uses the compact (`many-chips`) layout there, so its icon row stays inside 1440 px. Outside an environment the bar has no environment entry (see KNOWN_LIMITATIONS); the landing portals and the Index row are the other entry points.
- **Self-experiments:** the reaction-time, Müller-Lyer and time-reproduction views hold results in component state only. `tests/science/phase31.test.ts` checks the source for storage and network calls (a static check).
- **Knowledge and sources:** `src/shared/knowledge/{concepts,glossary,sources}/p31-*.ts` are generated by `research/phase31/tools/gen31.py` and checked by `verify31.py`. See `research/phase31/MANIFEST.md`.
