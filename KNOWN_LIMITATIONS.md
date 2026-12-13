# Known limitations and bugs (Phase 1)

## Scientific
* **Multi-electron atoms** use hydrogenic orbitals with Slater Z_eff — qualitative only (no Hartree–Fock/DFT, no relativistic effects for heavy elements, principal n instead of Slater n*). Labelled in the UI.
* **Spectra:** measured NIST lines are bundled for 33 spectra only (200–1000 nm, strongest 150 + forbidden lines each); other elements/ions show a NIST link instead. Relative intensities are source-dependent. No line profiles, Doppler/pressure broadening or temperature-dependent populations yet.
* **Ion configurations** use the "remove highest-n first / Madelung for anions" rule; a few real ions differ.
* **Cosmic abundances**: only 28 elements (Asplund 2009) were transcribed; others show "no data". Values are manually transcribed and should be re-verified against the publication table by an automated adapter.
* **Molecule geometries** are MMFF94s conformers (e.g. CO₂ C=O 1.197 Å vs 1.160 Å experimental); H₂, NO and C₆₀ use experimental bond lengths. Bond orders are Kekulé. NO₂, SF₆ and stearic acid are absent (PubChem has no 3D conformer). 140 curated records.
* **PubChem search** needs network access and returns only compounds with a PubChem3D conformer (salts, metals, radicals and very large/flexible molecules are refused with an explanation). Interstellar-detection flags are a curated subset of the McGuire (2022) census, not an automated cross-match.
* **VGFF-1 optimiser:** approximate generic force field (no electrostatics, no dispersion attraction, no conformer search — finds the nearest local minimum). Poor for homonuclear diatomics, peroxides, P/S oxoacids, fused aromatics, fullerenes and transition-metal species; > 4-coordinate centres get no angle terms. Energies are relative strain only.
* **Builder:** no aromatic bond type (Kekulé only); no stereo editing (stereo is whatever the 3D placement implies); valence rules cover main-group elements only; identity lookup needs network access.
* **RDKit-JS** adds a ~7.4 MB one-time download when the Laboratory first opens.
* **File import:** XYZ/PDB-without-CONECT get single bonds only (no bond-order perception until the Phase 2.2 validator); MOL V3000 and aromatic bond type 4 are not supported.
* **Planet ephemeris** is JPL Table 1 (errors up to ~9′ for Saturn); the timeline is clamped to its 1800–2050 validity.
* **Moons and dwarf planets** use two-body propagation of 2025 osculating elements: phases drift by degrees per decade far from 2025. Inside Voyager encounter windows Horizons data replaces them.
* **Voyager trajectories**: Horizons uses *patched-conic mission-design* arcs before 1981-01-01 (V1) and 1989-08-29 (V2) — "rough accuracy". As a result the Voyager 2–Neptune closest approach appears at ≈33 700 km instead of ≈29 240 km (+15 %), Uranus −4.4 %. A ≈6 700 km jump exists in the source at the V2 1989-08-29 arc splice. Post-1992 positions are JPL predictions (no two-way tracking since).
* **UTC before 1972** uses a fixed TDB−UTC offset (display may be off by up to ~45 s).
* Spacecraft attitude is simplified (HGA pointed at Earth; roll arbitrary).
* No asteroid belt, Kuiper belt, comets, Trojans, other spacecraft or Oort-cloud model yet; nothing is fabricated in their place.

* **Sandbox:** point-mass Newtonian gravity only (no tides, spin, GR, radiation pressure); fixed-step integrators (very close encounters need a smaller step — the energy plot reveals it); inelastic merging is the only collision model; O(N²) forces on the main thread (fine for tens of bodies).

* **Molecular dynamics:** single molecules in vacuum (no solvent, no periodic boxes, no intermolecular forces yet); qualitative VGFF-1 force constants; Berendsen thermostat; bonds drawn as single cylinders in dynamics mode.

* **Notebook:** stored per browser only (no accounts, sync or sharing yet); laboratory structures are saved to the molecule library rather than as notebook experiments; electric/magnetic field instruments await the electromagnetic module.

## Visual / UX
* **Phones (≤ 900 px):** the left (controls) panel is a bottom sheet at 40 % height and the right (details) panel opens over it from a floating button; both cannot be seen at once. Collapsed panels shrink to their header.
* Planets use flat colours and illustrative banding (no imagery/textures yet). No starfield background — catalog stars arrive with Gaia in Phase 5.
* Saturn's rings are uniform-opacity annuli per ring (no radial optical-depth profile); no Uranian/Neptunian rings.
* With true scale (default) most bodies are sub-pixel in the overview; labels mark them. Moon labels are decluttered by apparent separation.
* Mobile: the element diagrams open via a "Diagrams" button; cosmic scene options are reduced.
* Wireframe molecule mode creates line objects per render (fine for ≤ 100 atoms; to be memoised for large structures).

## Engineering
* Ingestion tools are TypeScript, not Python (no Python interpreter in the build environment); RDKit/Astropy-based tooling is deferred to Phase 2 with an optional backend.
* No git repository was initialised: the machine has no git (Xcode Command Line Tools not installed). Run `xcode-select --install`, then `git init`.
* Settings and timeline bookmarks use localStorage; experiments, molecule library and API cache use IndexedDB.
* Headless screenshots use SwiftShader software WebGL; real-GPU frame rates are not measured in this report.
* Cosmic labels live in a DOM overlay above the canvas; wheel events over labels are forwarded to the canvas so zoom still works.
* drei `<Html>` caused "removeChild" errors on canvas teardown under React 19 and was replaced by `src/rendering/labels.tsx`; avoid reintroducing it.
* Console shows a `THREE.Clock` deprecation warning originating inside @react-three/fiber (harmless).

## Phase 4
* **Reactions:** the library holds 52 curated equations. Balancing proves conservation only. Voyager predicts no products, kinetics or mechanisms. Equations not in the library are shown as *not verified*. The solver ignores the coefficients the user typed for photons and third bodies (always 1). Net biological equations hide their pathways (stated in each record). Surface catalysts (dust grains, Fe, V₂O₅, Pt–Rh) are given as conditions, not as species.
* **Thermochemistry:** standard states only (no activities or concentrations, no non-ideal solutions). ΔrCp° = 0, so values are approximate far from 298.15 K, and phase changes inside a T sweep are not modelled. 167 species are covered. Aqueous transition-metal ions, Ba²⁺/BaSO₄, CaCO₃, Fe₂O₃, H₂SO₄(l), ATP/ADP and interstellar ions have no bundled values, so those reactions show ΔrH° as *unknown*. Ethane and propane lack an S°. Combined uncertainties treat correlated CODATA values as independent. No kinetics or activation energies.
* **Crystals:** 10 hand-transcribed structures (no automated crystallographic database, because COD and AMCSD forbid automated access). There are no graphite, ice, quartz or perovskite cells yet; quartz and graphite have property data but no cell. NBS lattice constants date from the 1950s at 25–26 °C (precision ≈ 10⁻⁴ Å); there is no thermal expansion. Bragg intensities are not modelled, only positions and absences. Packing fractions are computed for single-element structures only.
* **Material properties:** coverage is partial and condition-specific. Refractive indices are room-temperature formulas (no T dependence, ordinary ray only for birefringent crystals, no absorption k). Fluids are at 1 atm only. Solids have no sourced sound speed, thermal conductivity or emissivity yet, so they show as *unknown*. Copper resistivity is the IACS defined value, not a sample measurement.
* **Phase diagrams:** water and CO₂ only. The CO₂ melting curve is not bundled, and its sublimation curve is limited to 154–196 K, leaving a 196–216.6 K gap. Boundaries between ice polymorphs below 251 K are not drawn. Coexistence properties are interpolated from 600-row tables. There are no metastable states (supercooling, superheating) and no mixtures.
* **Lennard-Jones fluid:** 256 atoms, a truncated and shifted potential, a Berendsen thermostat (not canonical), O(N²) forces on the main thread, no long-range corrections. Qualitative states only. Hydrogen bonds and dipoles are not modelled.
* **Spectral atlas:**
  * ISO 20473 band edges are not shown. The standard is sold by ISO, iso.org blocks automated access, and values are not copied from secondary sources.
  * ISO 21348 values come from the summary table published by Space Environment Technologies (2016 archived copy), not the full ISO text. Its microwave letter bands are not bundled.
  * The plane wave is the vacuum solution only: no dispersion, absorption or sources.
  * The blackbody is an ideal model, not the observed solar spectrum. Displayed spectral colours are approximate sRGB.
  * Radio and X-ray examples are limited to verified sources. The 21 cm hydrogen line and Cu Kα were dropped because their primary papers are paywalled.
  * NIST lines cover 200–1000 nm only.
* **Wave laboratory:** linear waves only (no shocks, no nonlinear steepening). Analytic 2D two-source patterns ignore spreading and absorption. The finite-difference solver is 1D only. Attenuation α is illustrative and user-chosen. Fluid sound speeds are at 1 atm. There is no elastic-solid medium (P/S waves) because no cited solid sound speeds are bundled yet. The 3D view exaggerates displacement (stated); the plots show true values. Audio playback (Gate 9.6) covers the traveling, beats, standing-mode and Doppler demos.
* **FIELDS:** four layers only, all analytic. The gravity map is softened near each body and Newtonian. Coulomb charges are ideal points in vacuum (no dielectrics, no conductors, no magnetostatics yet). The plane wave is infinite and unbounded. Heat diffusion ignores convection, which dominates quickly in real fluids, and holds k, ρ and cₚ fixed at T₀; only the six NIST fluids at 1 atm have thermal data (solids show no temperature layer). Layers of different frames (lab metres vs au) cannot be drawn together.
* **Cross-mode links:** three relationship families (element ↔ spectrum, Sun ↔ Planck model, material ↔ optical/acoustic). Other stars, absorption spectra of molecules and solids, and real solar irradiance are not linked yet.
* **Landing page:** CELLULAR is a disabled placeholder until Biologic Mode (Phase 11).

## Phase 5
* **Nearby stars (Gate 5.1):**
  * Positions are at each catalogue epoch (J2016.0 for Gaia, J2000.0 or J1991.25 for others). Stellar motion over time is not propagated yet.
  * Within 10 pc the census is the published one: some cool brown dwarfs are certainly still missing (Reylé et al. 2021).
  * CNS5 between 10 and 20 pc is shown as points only (no spectral types). Objects near 20 pc may scatter across the boundary within their errors.
  * Stars too bright for Gaia (α Cen A/B and others) have no measured G in the 10 pc catalogue. Where CNS5 has a resolved Hipparcos-converted G it is shown; unresolved pairs are not split.
  * Spectral-type calibrations assume luminosity class V. Subgiants such as δ Eri or β Hyi get dwarf values (stated in the panel). White dwarfs and subdwarfs are not calibrated.
  * Point colours and sizes are illustrative.
  * Data were fetched from the CDS mirror at Harvard CfA while CDS Strasbourg was offline. The content is the same VizieR catalogue.
* **HR diagrams (Gate 5.2):**
  * T_eff on the theoretical diagram is the class V mean for each spectral type, not a measured temperature. Stars therefore line up in vertical stripes at each subtype.
  * L assumes the mean bolometric correction of the type. Unresolved binaries sit up to 0.75 dex too high (flagged when |ΔM| > 1.5 mag).
  * White dwarfs and most brown dwarfs (no G or V, or no calibration) appear only on the colour–magnitude diagram, or not at all.
  * Hipparcos-converted G in CNS5 can be off for the brightest stars (Sirius A +0.39 mag versus V + G−V); it is flagged, not corrected.
  * No evolutionary tracks or isochrones yet.
* **Exoplanets (Gate 5.3):**
  * Elements are exoplanet.eu's compilation, so the values for one planet can come from different papers. Per-field references are on the linked exoplanet.eu page, not bundled.
  * The NASA Exoplanet Archive was not used: its robots.txt disallows Anthropic agents by name.
  * Orbits are face-on schematics with no sky orientation (Ω is not bundled). Planet positions along their orbits are not computed: periastron times are missing or invalid for about half of the planets.
  * Three catalogued planets have no elements. Planets announced after the catalogue's 2023 update are not included.
  * No habitable-zone model yet.
* **Stellar spectra (Gate 5.4):**
  * Each star's spectrum is a single Planck curve at a class-mean temperature. There are no observed stellar spectra, line strengths or molecular bands.
  * Class → line links are qualitative (where each family of lines peaks), with Ca and Fe standing in for the metals.
  * Star links appear only after the catalogue has loaded in the session, or when the atlas is opened from a star.
* **Cross-links (Gate 5.5):** stars appear in universal search only after the first query has loaded the 10 pc catalogue (about 70 kB gzipped), so the very first keystroke may show them a moment later. The Sun is the only star with a composition. Other stars have no metallicities or abundances bundled.

## Phase 6

* **Relativity (Gate 6.1):**
  * Schwarzschild only: no spin (Kerr), charge, or cosmological constant. Real astrophysical black holes rotate, which moves the ISCO and photon orbits.
  * Light paths are drawn in the equatorial plane of a static hole; no ray-traced image, accretion disc, Doppler beaming or lensed background is rendered.
  * Weak-field checks compare with figures quoted in textbooks (Carroll's 43″ per century; Narayan & Bartelmann's 1.″7). No measurement papers for these tests are bundled. A GPS clock check was planned but not added: the review it would cite (Ashby 2003, Living Reviews in Relativity) is served behind a bot wall.
  * The Earth clock figure ignores Earth's rotation and the Sun's potential.
* **Compact objects (Gate 6.2):**
  * Only 4 of the 21 white dwarfs within 10 pc have a bundled mass (dynamical or lensing). The others show mass "unknown"; spectroscopic masses were not added.
  * All derived quantities assume non-rotating objects. The millisecond pulsars are oblate, and the black holes spin (GW150914 remnant a ≈ 0.67), so their ISCO and horizon differ from the values shown.
  * Neutron-star radii differ between analyses of the same data. Only Miller et al. (2021) is bundled for J0740+6620.
  * The EHT ring is not the shadow: emission, spin and resolution change its size by factors of order unity. The comparison is shown as a check, not as a test of general relativity.
  * Values are transcribed by hand; uncertainties keep each paper's interval type (1σ, 68 % or 90 %), so they are not directly comparable.
* **Lensing (Gate 6.3):**
  * Point lenses only: no binary lenses or caustics, no extended mass distributions (galaxies, clusters) and no finite-source effects in the light curves.
  * The galaxy-scale preset is a point mass at an effective distance, following Narayan & Bartelmann's order-of-magnitude example. It is not a model of a real lens system, and no observed strong-lens system is bundled.
  * The lens-plane brightness and colour are illustrative. Only the image geometry is computed.
* **Navigation:** the Cosmic chips are grouped into *Stars ▾* (Nearby stars, HR diagram, Exoplanets), *Gravity ▾* (Relativity, Black holes, Lensing) and, from Gate 7.1, *Universe ▾*. Below 1500 px the Encyclopedia, Sources, Notebook and Scale buttons show icons only in Cosmic and Atomic, so the top bar fits at 1440 px; the active menu shows its section in a tooltip, not in the chip.
* **Galaxies (Gate 6.4):**
  * The NFW fit holds Υ fixed and uses SPARC's random errors only (no inclination or distance systematics). V₂₀₀, c and Υ are degenerate, so the fitted halo parameters are indicative only. No other halo profiles (Burkert, pseudo-isothermal, Einasto) and no MOND/RAR comparison yet (planned for Phase 14.6).
  * H₀ = 73 km/s/Mpc is used for r₂₀₀ for consistency with the SPARC distances. Other H₀ values shift M₂₀₀.
  * Five rotation-curve reference keys used in SPARC Table 1 (Ba06, Bm05, Fr02, VB99, VdH93) have no entry in the table's own legend. They are shown as keys only.
  * The Milky Way has no baryonic mass model bundled. The stars-only Keplerian curve is an illustrative lower bound, not a fit. Bland-Hawthorn & Gerhard (R₀ = 8.2 kpc) and Eilers et al. (8.122 kpc) assume slightly different R₀.
  * No galaxy images or 3D galaxy models.
* **Nebulae and gallery (Gate 6.5):**
  * Seven images only, at 700 px. There is no zoom into the full-resolution originals (linked on the publisher pages) and no image search. The NASA Image Library and MAST were not used.
  * The distances of the Crab, Eagle and NGC 3324 are the approximate figures printed on the ESA image pages, not peer-reviewed measurements. Published distances for the Ring Nebula differ (“just over 2000 light-years” in the ESA/Hubble release, 2500 ly on its image page, 740 (+400/−200) pc in O’Dell et al. 2013).
  * Emission-line links exist only where a source names the emission: Orion → Hα, Ring → [N II] and [O III]. The Crab's synchrotron emission and Webb's molecular-hydrogen filters have no bundled spectra. [S II] is not in the NIST bundle.
  * The Crab pulsar is not a compact-object record (no published mass bundled).

## Phase 7
* **Expansion and distances (Gate 7.1):**
  * Homogeneous FLRW background only: no perturbations, structure, peculiar velocities or inhomogeneous lensing distances.
  * Dark energy is a cosmological constant. No w ≠ −1 or evolving dark energy, and no model fits to supernova or BAO data (the distance ladder is Gate 7.2).
  * Radiation is massless at all redshifts, and Planck's 0.06 eV neutrino is treated as matter at all redshifts. Ω_r is inferred from Planck's z_eq, not tabulated by Planck. Effects are at the 0.1 % level for z ≳ 100 and negligible below.
  * Planck parameters are the TT,TE,EE+lowE+lensing+BAO column only. They depend on base ΛCDM and are not a direct measurement of H₀; the H₀ tension with local distance-ladder values is shown in the Distance ladder view (Gate 7.2).
  * The distance modulus is bolometric: no k-corrections or extinction.
  * Hogg's lensing distance (eq. 19) is invalid for closed models, so it is not shown for them. The cosmological lens is a point mass; no observed strong-lens system is bundled.
  * Custom models keep Planck's radiation density whatever H₀ is chosen.
* **Distance ladder (Gate 7.2):**
  * The published relations are applied to user inputs. Nothing is refitted: no extinction, crowding, metallicity-gradient or covariance modelling. The SH0ES global fit (Cepheids, SNe and their covariances together) is not reproduced; the simple weighted mean of the 42 calibrator M⁰_B,i is shown next to the published M⁰_B and differs from it by 0.013 mag.
  * The 277 Hubble-flow SNe Ia (Pantheon+) are not bundled; only the fitted intercept a_B is. The Hubble-flow curves are ΛCDM predictions with Planck’s Ω; SH0ES use q₀ = −0.55 instead. TRGB host distances (CCHP) are not bundled; only the zero-point table is.
  * The papers write “±” without a probability level, so those intervals are read as 1σ and labelled “1σ (implied)”. Planck intervals are 68 % as stated.
  * The tension column (Δ/σ) assumes independent Gaussian errors and ignores shared systematics. It is labelled derived; each team’s own statement is quoted beside it.
  * CCHP 2025 has an erratum (ApJ 993, 252) whose content was not read, because iopscience.iop.org’s robots.txt disallows automated agents. The value is flagged in the view.
  * The Milky Way Cepheid anchor is represented only by its mean parallax (650 µas); the individual Gaia parallaxes are not bundled.
* **Cosmic microwave background (Gate 7.3):**
  * FIRAS: only the diagonal 1σ errors are bundled; correlations between frequencies are not. The errors exclude the absolute temperature scale, so χ² against T₀ = 2.72548 K is large (≈ 4000) although that value agrees with FIRAS within its quoted uncertainty; the view explains this. The intensities are rebuilt from the Table 4 residuals about 2.725 K with CODATA 2018 constants; LAMBDA’s own column (CODATA 1986 constants) differs by up to 7.6 kJy/sr.
  * The μ and y limits are quoted, not refitted, and the Galaxy model is shown but not fitted.
  * T(z) is measured only to z = 2.69 in the bundle (atomic-carbon, S-Z and higher-z measurements are not bundled). Noterdaeme et al. attach no probability level to Table 1, so it is read as 1σ (implied). The full-history curve and the 2973 K at last scattering are extrapolations of T₀(1 + z).
  * The power spectrum is TT only (no TE, EE or lensing), with diagonal errors; the covariance matrix is not bundled. The best-fit curve is Planck’s (TT,TE,EE+lowl+lowE+lensing, without BAO), so its parameters differ slightly from the Table 2 column used elsewhere. No spectrum is computed here (no Boltzmann code), and the peaks are local maxima of the thinned curve (± 2 in ℓ).
  * Planck data are CC BY-NC 3.0 IGO: non-commercial use only without ESA’s authorisation.
  * No CMB sky map image is shown (licence not checked).
* **Dark-matter evidence (Gate 7.4):**
  * Newtonian gravity throughout. The visible-matter column is what stars and gas would do under Newton’s law; modified gravity (MOND, the radial acceleration relation) is not modelled or fitted (planned for Phase 14.6). Nothing here identifies what dark matter is.
  * SPARC accelerations use random errors only (no distance or inclination systematics) and fixed Υ; V²R/G is the spherical approximation.
  * Bullet Cluster: only Table 2 (four 100 kpc apertures) and the quoted peak offsets are bundled; no κ map or X-ray image. The main-cluster κ peak is not drawn (its offset is given from two BCGs and Table 2 does not say which it lists). Stellar masses scale with the assumed M/L_I and are upper limits (no colour selection). The masses assume Clowe et al.’s cosmology (H₀ = 70, Ω_m = 0.3); ratios do not depend on it.
  * Coma: the mass model is Łokas & Mamon’s, recomputed from their equations; the measured velocity-dispersion and kurtosis profiles are published only as figures and are not bundled, so the σ_los curves are model predictions without data points. The model assumes spherical symmetry, equilibrium and constant anisotropy; Coma has substructure. M/L_B recomputes to 361 against the printed ≈ 351 (3 %). Gas parameters (Briel et al. 1992) are as quoted in the paper, not read from the original.
  * Cosmic census: Ω_c h² is a base-ΛCDM parameter fitted to the CMB, not a direct measurement; no visible-matter-only CMB spectrum is computed (no Boltzmann solver). BBN values are Cooke et al.’s, not recomputed; their stated 2σ agreement is with Planck 2015, and against Planck 2018 the same gap is 3.3σ (independent Gaussian errors).
  * Galaxy-cluster gas fractions from X-ray samples, the Zwicky (1937) analysis and weak-lensing masses of other clusters are not bundled.
* **Gravitational waves (Gate 7.5):**
  * Catalog values are the GWOSC medians with 90 % intervals. No posterior samples are bundled, so nothing is refitted and combinations of medians (𝓜 from median m₁ and m₂, M − M_f as radiated energy, detector-frame masses) are approximate. Correlations between parameters (e.g. distance and inclination) are lost.
  * 109 of 391 events have no parameters in the event API and show as unknown. GWOSC’s network SNR is not always the catalog paper’s (GW250114_082203: 78.6 vs 76.9 in GWTC-5.0 Table 3); it is labelled as GWOSC’s. GW240420_175625 lacks χ_eff in the API (the paper prints 0.00 +0.23 −0.25). GW170817 keeps its GWTC-1 values, with the remnant mass only as an upper bound and the host-galaxy redshift.
  * Marginal candidates, sky localisations, strain data, detector noise curves and population (rate) results are not bundled; FAR and p_astro are single values chosen by GWOSC across pipelines.
  * The chirp model is leading order (Newtonian orbit + quadrupole formula): circular, non-spinning point masses, no merger or ringdown, no higher harmonics, no detector response. Near the ISCO (x = 1/6, v/c ≈ 0.41) it is only a rough guide; the ISCO frequency is the test-particle Schwarzschild value. The strain is for an observer on the orbital axis, the largest any orientation gives.
  * GW170817: the speed bound uses the paper’s relation with a user-chosen emission lag; Lorentz-violation and Shapiro-delay tests are not reproduced. The standard-siren H₀ is the published posterior; the simple ratio v_H/d is shown only for comparison. The 2017 comparison values (Planck 2015, SH0ES 2016) are as quoted in that paper; later siren measurements are not bundled.
  * The GWTC-5.0 papers are arXiv preprints (2026); values may change on publication.

## Encyclopedia (Gate E.1)
* Only radiation is covered (8 NASA entries). Elements, molecules and celestial objects are listed as *coming soon*.
* The text is quoted as NASA published it in 2010 and is not edited. Some figures are rounded or differ from the bundled standards. NASA's visible range is "380 to 700 nanometers"; the CIE says the visible range has no precise limits, and ISO 21348 uses 380–760 nm. NASA's solar surface temperature is "5,500°C".
* Conventions differ on where microwaves begin. NASA calls 12 cm oven waves microwaves, but ISO 21348's microwave category is 1–15 mm, so the atlas shows the *Radio waves* entry at 12 cm (with a See also link to Microwaves). Matching uses only the bundled conventions (ISO 21348 categories and ITU-R V.431 bands up to EHF); the excerpts never set band limits.
* Sentences that refer to pictures on the NASA pages are omitted, because the pictures are not reproduced.
* The About section appears in the Spectral atlas only. The element view's spectrum and the stellar classes do not show it yet.
* On phones the top bar folds Encyclopedia, Sources, Notebook, Scale and Settings into a ☰ menu, and search is an icon that expands when tapped.

## Phase 8
* **Scale navigator (Gate 8.1):**
  * Only lengths are shown (no mass, time or energy axes). The 29 references are those already bundled; the nanostructure, microscopic, human and cosmic-web levels have none and stay planned.
  * Sizes mean different things and each says which: atoms are van der Waals diameters, molecules are nucleus-to-nucleus extents without the electron cloud, the proton is twice its rms charge radius, black holes are non-rotating horizon diameters, and Coma is twice a model virial radius for H₀ = 70.
  * Earth, Jupiter and the Earth–Moon distance are the NSSDC fact-sheet values, rounded as published, with no uncertainty shown. Water and glucose come from computed PubChem3D conformers.
  * The pre-existing level examples for *Subatomic* (quarks) and *Nuclei* (an r₀A^⅓ fit) are unchanged and are not reference objects.
* **Relationship explorer (Gate 8.2):**
  * It shows only the edges registered so far (140): 45 entities have none, so a missing path means a missing record, not a scientific absence.
  * The shortest path counts edges, not their strength; the explorer does not rank or weigh relationships, and a path is not an argument.
  * Stars of the 10 pc sample are included only after their catalogue is loaded (“Include nearby stars”). The map draws at most 90 second-step entities.
* **Integrated spectroscopy (Gate 8.3):**
  * Molecular infrared spectra, molecular bands of cool stars (TiO, VO) and an observed solar spectrum are not bundled; the view lists them as unknown. The plan named “NIST molecular IR (Phase 2)”, but no IR data was ever bundled.
  * NIST lines cover 200–1000 nm only; their relative intensities are source-specific and are not comparable between spectra or with the continuum track.
  * Blackbodies are ideal continua: no absorption lines, limb darkening or atmosphere. Stellar layers use class V mean T_eff (Pecaut & Mamajek), not individual stars.
  * Nebula lines are drawn at laboratory rest wavelengths with equal heights: the nebulae’s radial velocities and line strengths are not bundled. Only the Orion and Ring nebulae have lines in their records.
  * The (1 + z) transformation shifts wavelengths only; intensities are not dimmed and no line broadening or absorption is modelled.
  * On phones the Spectral sections (Atlas, Wave lab, Fields, Compare) are in the ☰ menu, not in chips.
* **Shared instruments (Gate 8.4):**
  * The ruler measures straight-line distances in each view’s own frame only; it does not transform between frames, and Cosmic distances inherit the accuracy of the approximate ephemeris (Horizons inside encounter windows).
  * Recorders keep the latest 400 samples of the current session only; they are not yet saved with notebook experiments (Gate 8.5).
  * Units without a registry entry (W/(m·K), J/(kg·K), m²/s, kg·km/s …) are shown as fixed labels and cannot be switched.
  * The Wave lab probe is one point along the medium; the 2D demos (two-source interference, Doppler) have no probe.
* **Encyclopedia E.2 (celestial objects, elements, molecules):**
  * Celestial objects: only the 12 bodies with a NASA “Facts” page; Eris, Haumea, Makemake, Phobos, Deimos, the spacecraft and the stars have no entry. NASA’s figures are rounded popular values and can differ from Voyager’s data panels.
  * Elements: LANL’s current pages are informal in places and are quoted as published. Jefferson Lab’s “It’s Elemental” is not used (its robots.txt disallows Anthropic agents and signals use=reference); the older LANL text mirrored by PubChem is not used because it can no longer be checked against LANL’s site.
  * Molecules: the text is PubChem’s description built from ChEBI data, credited to ChEBI, not ChEBI’s own page wording. Eight molecules have no openly licensed description (hydrogen peroxide, hydrogen chloride, hydrogen fluoride, hydrogen sulfide and anthracene, whose PubChem ChEBI items describe an atom or a class; cyanoacetylene, ketene and vinyl alcohol, which have none).
  * The registry gained 236 entities (bodies, all elements, all molecules) so every entry has one; most have no relationship edge yet (282 unlinked of 436).
* **Unified notebook (Gate 8.5):**
  * A snapshot records what the view displays (text as shown, rounded as shown), not the full state of a simulation; reopening the route reproduces URL-held parameters only. Views that keep state outside the URL (a paused sandbox run, Fields sliders) reopen at their defaults — use the sandbox and wave-lab *Save experiment* for full reproducibility.
  * The screenshot is the largest canvas only (3D scene or map), not SVG plots or panels.
  * Snapshots live in this browser’s IndexedDB; there is no sync or sharing.
* **Pathways (Gate 8.6):**
  * Five walks only, limited to the 140 registered edges; elements, molecules and planets added in E.2 have no edges yet beyond those listed, so they appear only as endpoints.

## Phase 9

* **Antennas (Gate 9.1):** thin, lossless wires in free space only: no ground plane, feed line, impedance mismatch, conductor loss or mutual coupling between array elements. Patterns of the short and half-wave dipoles are far-field (r ≫ λ, r ≫ L); only the Hertzian dipole's field is exact near the source. Other wire lengths (e.g. full-wave dipoles), loops, apertures and dishes are not modelled. The dipole field is shown in the antenna view; it is not yet a layer of the Fields explorer (whose lab frame is centimetres wide).
* **RF atlas (Gate 9.2):** U.S. (FCC) allocations only, and only a selection (broadcast, ISM, unlicensed, GPS, Voyager); no cellular, aviation, maritime, amateur, satellite-TV or radio-astronomy allocations yet, and no other country's table. Path loss is free space only: atmospheric absorption (oxygen and water-vapour lines at tens of GHz; ITU-R P.676 not bundled), rain, terrain and buildings are not modelled. The Voyager link budgets are 1996 predictions, not measurements. The GPS EIRP is only the free-space part of the specified budget.
* **Communications room (Gate 9.3):** geometric optics only: specular reflections up to 3, no diffraction, edge or surface scattering, no furniture, doors or people; plane-wave Fresnel coefficients applied to spherical waves; walls smooth and homogeneous (single slab), nothing outside the room; vertical half-wave dipoles only, both in each other's far field. The P.2040 fits cover roughly 1–100 GHz (some rows less); outside a row's range the nearest row is used and flagged. The coverage map is 120 points wide (72 with three reflections): in a 6 m room its 5 cm cells are coarser than λ/2 above about 3 GHz, so fine fading is under-sampled there (the line cut uses 140 points).
* **Modulation lab (Gate 9.4):** audio-scaled carrier frequencies (2–30 kHz) so cycles can be drawn; tone messages only; no PM, SSB, QAM or other multi-level signal sets, no pulse shaping or channel coding; AWGN only with perfect carrier and timing recovery. Johnson does not treat FM, so FM rests on the FCC definition and the Bessel expansion; the “Carson rule” bandwidth is not used (a 99 % power bandwidth is computed instead).
* **Acoustic lab (Gate 9.5):** free-field point sources (no walls, ground reflection or air absorption; ISO 9613-1 absorption is not bundled); incoherent addition only; normal incidence on one flat boundary; no hearing model (A-weighting, equal-loudness contours: Phase 13). No solids, tissues or transducer materials: their values came from an OpenStax table and no open replacement was found. Homick's familiar levels are sound pressure levels (re 20 µPa); the probe converts the model's intensity with the selected medium.
* **OpenStax terms (found 2026-11-27):** OpenStax book pages now state that a book “may not be used in the training of large language models or otherwise be ingested into large language models or generative AI offerings without OpenStax's prior written permission.” Earlier phases cite several OpenStax books, and Gate 9.5 read four pages (University Physics Vol. 1 §§17.3, 17.7, 17.8; College Physics 2e §17.7) before the notice was seen. No further OpenStax pages are read. On 2026-11-27 the project owner asked for replacements: every OpenStax citation was replaced by other open sources (Rayleigh, NASA, NIOSH, NIST/NBS, USGS, J. Phys. Chem. Ref. Data, the IAU OAE Glossary, Ellingson Vol. 1, Einstein 1905), and the six OpenStax entries were removed from the Source index. Where no open source was found the content was removed (tissue and transducer impedances) or reworded (H II temperature ≈ 9000 K after Henney 2006, not 10 000 K). Johnson's *Fundamentals of Electrical Engineering I* is kept: it is an original Rice/Connexions text (CC BY 1.0) hosted on LibreTexts, not an OpenStax book.
* **Audio (Gate 9.6):** playback depends on the browser's Web Audio support and may need a click first; the microphone recording is decimated without an anti-aliasing filter; no equal-loudness or hearing model (Phase 13). Sawtooth, triangle and rectified-sine coefficients are numerical integrals of Johnson's formulas (only the square wave's closed form is quoted).
* **Room acoustics (Gate 9.7):** rigid-wall modes only (no wall impedance, so no mode damping); Sabine's formula only (diffuse field, his 1900 coefficients at one pitch, 512 vibrations per second; no modern frequency-dependent coefficients, which have no open source bundled); the finite-difference room is two-dimensional, lossless and coarse (72 cells along the length). The Helmholtz resonator of the plan was not built: Rayleigh's resonator equations (§§303–306) were not yet checked on the page images.

## Phase 10 (Optics, Radiation & Energy)
* **Geometric optics (Gate 10.1):** rays only (no diffraction or interference); meridional rays in one plane (no skew rays, no astigmatism); air taken as n = 1, Drude's reference medium (real air is about 1.0003); materials only inside their dispersion formula's wavelength range (“unknown” outside); no absorption, coatings or Fresnel losses (Gate 10.3); the anisotropic crystals (rutile, quartz, sapphire) use their ordinary index only. The lens diagram stretches its vertical scale for long focal lengths, and says so.
* **Wave optics (Gate 10.2):** scalar Fraunhofer (far-field) diffraction at normal incidence; no Fresnel (near-field) diffraction, no circular apertures (Gate 10.6), no partial coherence or finite source size; the two-source sources have equal amplitudes; thin films use two beams of equal amplitude (no multiple reflections, no absolute reflectance) and the film colours are shown per wavelength, not as perceived colours (no colour-matching data bundled).
* **Polarisation (Gate 10.3):** Fresnel formulas for non-absorbing media only (metals need complex indices, not bundled); flat boundaries and plane waves; crystals give wave-normal indices only (no ray walk-off, no biaxial crystals, no optical activity of quartz); the Nörrenberg arrangement assumes two identical surfaces at exactly the polarizing angle; the crystals keep each formula's wavelength range (rutile 430–1530 nm).
* **Spectroscopy (Gate 10.4):** hydrogenic lines without fine structure, Lamb shift or hyperfine splitting (differences of a few pm from the NIST lines are that structure; NIST gives the blended Hα to two decimals only); no natural width (no open formula found in the Compendium); diatomic molecules in their ground electronic state with the listed constants only; no vibration–rotation (P and R branch) spectra and no line intensities: no open source for the branch formulas was found, and no infrared spectra are bundled. The WebBook values in parentheses or brackets (uncertain or derived in the compilation) are used as printed.
* **Thermal radiation (Gate 10.5):** grey bodies only, with a user-chosen emissivity (no measured spectral emissivities bundled); the planetary balance is a bare rotating sphere (no atmosphere, greenhouse effect, internal heat or day–night contrast). The NSSDCA black-body temperatures of Earth and Pluto do not follow from their listed albedos (they imply 0.306 and 0.486); both numbers are shown as printed. Conduction and convection are not modelled here: Fourier's law needs an open source that has not yet been read (Carslaw & Jaeger is not open), and no convection source was found.
* **Telescopes (Gate 10.6):** unobstructed circular apertures with perfect optics, in monochromatic light; the real Hubble and JWST images (central obstruction, spider vanes, segment gaps, aberrations, detector sampling) are not modelled, so only their scale is compared. JWST's aperture is taken as its documented “~6.5 m”, its focal length as the stated 131.4 m. No camera exposure or detector model.
* **Atmosphere (Gate 10.7):** molecular (Rayleigh) scattering only — no aerosols, ozone, water vapour or other absorption, so transmissions are upper limits; Rayleigh's μ − 1 = 0.0003 is used at every wavelength (the dispersion of air is neglected); plane-parallel air mass sec z (TM-82021 warns it fails beyond 62°; the view says so); sunlight is a 5772 K black body, not a measured solar spectrum (ASTM G173 and similar reference spectra are not openly licensed); no multiple scattering or sky polarisation. Landsat bands are drawn as boxes (no spectral response curves).
* **Universe map (Gate 10.8):** the Milky Way is an axisymmetric exponential-disc model (no arms, bar, bulge or halo); only catalogued objects are shown (no galaxy surveys beyond SPARC, no clusters or filaments); positions are heliocentric and static (no proper motions or the motion of the Sun); distances of the nebulae are approximate figures from image pages where no measurement is bundled; galaxy distances beyond ~100 Mpc and cosmological effects on positions are not drawn except the last-scattering sphere (comoving). McConnachie's catalogue lists Leo IV's Galactic coordinates about 1° off its own RA/Dec; the map uses RA/Dec. The CDS site refuses scripts, so the data came from the official VizieR mirror at the CfA.
* **Universe map, Phase 28 (2026-12-13):** the Gate 10.8 gaps above are partly filled; what remains:
  * The Kuiper Belt, Oort Cloud, bulge and disc are point *samples* of stated sizes, not maps of real objects. NASA's Oort Cloud figures disagree between pages (inner edge 1,000, 2,000–5,000 or 5,000 AU); the shell spans 2,000–100,000 AU.
  * Spiral arms are drawn only over the azimuths Reid et al. (2019) fitted, with a constant width (Table 2 width at R_kink) and Reid's R₀ = 8.15 kpc; the disc model uses 8.2 kpc and Sgr A* sits at 8.277 kpc. The far 3-kpc and Connecting arms have no fit and are not drawn. The long bar is a line at 30.5°, the middle of the 28°–33° range.
  * The Great Attractor's supergalactic centroid is not placed (no sourced supergalactic→Galactic transform is bundled); Laniakea is a circle of its quoted 160 Mpc diameter centred on the Norma Cluster, and its true boundary is irregular. The Local Void is described, not drawn.
  * 2MRS galaxies and SDSS quasars are placed by redshift (comoving distance, Planck 2018) without peculiar-velocity corrections, so clusters appear stretched along the line of sight; the 2MRS hole along the Galactic plane (|b| < 5°–8°) is real survey incompleteness. Only 1 in 25 DR16Q quasars is drawn.
  * Perseus and the Shapley core have no redshift-independent distance; their redshifts are converted to comoving distance. Norma's Fundamental-Plane distance is a CMB-frame velocity converted the same way.
  * GHZ2/GLASS-z12 and MACS0647-JD have redshifts but no SIMBAD or NED position, so they are not drawn. JADES galaxies and GN-z11 positions come from NED.
  * Voyager boundary markers are the JPL Horizons trajectory on NASA's crossing dates; their distances differ slightly from NASA's rounded AU figures (both are shown). Voyager 2's 119 AU heliopause distance comes from Strauss (2019), not a NASA page.

## Phase 11 (Biologic Foundations)
* **Scale of life (Gate 11.1):** typical sizes as their sources state them, many approximate (“~”, “about”), not measured distributions; no organism-to-organism variation. Left out because no allowed source was found: sizes of the water and glucose molecules as quoted numbers (derived from conformers instead), the DNA base-pair rise, lipid-bilayer thickness, *E. coli* dimensions, influenza and SARS-CoV-2 sizes (CDC and NIAID refused the robots.txt request), red-cell thickness and neuron length. The virus sizes of the PDB-101 flyer are read from its figure's scale bars.
* **Sources closed to the project (found 2026-11-28):** PubChem's robots.txt now disallows ClaudeBot (and `/rest/pug/` for all agents); the molecule data bundled before then is kept, but nothing new is fetched from PubChem. Also closed: book.bionumbers.org, europepmc.org, biodiversitylibrary.org and jbc.org (robots.txt); cdc.gov, niaid.nih.gov, rupress.org, photochemcad.com and nih.gov (robots.txt answered 403); nobelprize.org (terms forbid reproduction); physoc.onlinelibrary.wiley.com and pubs.acs.org (bot challenges). data.rcsb.org/rest is disallowed; PDB files come from files.rcsb.org.
* **Biomolecules (Gate 11.2):** 3D shapes are computed PubChem3D conformers of the neutral molecules (amino acids are drawn uncharged, not as the zwitterions found in water). ADP, NAD⁺, NADH and phospholipids are not bundled (PubChem now refuses ClaudeBot; ChEBI has them but without the 3D conformers the viewer needs). Only two of NCBI's genetic codes are bundled. Translation is a lookup: it does not find genes, splice introns or choose a reading frame, and alternative start codons are marked but never used to start. No amino-acid property classes (polarity, charge) are shown: no open source for a classification was read.
* **Structures (Gate 11.3):** seven bundled entries only (no live PDB search: data.rcsb.org's API is disallowed by robots.txt); first model and first alternate location; no hydrogens (absent from these X-ray files), no waters, no crystal symmetry (so 4INS shows the asymmetric unit, not the hexamer); secondary structure as deposited (1MBN's 1973 assignment is old), not recomputed; the backbone tube is a smooth curve through C-alpha atoms, not a cartoon with ribbons and arrows. No descriptions of protein function are written: only the file's compound names and keywords and the papers' titles are shown (PDB-101 Molecule of the Month text is copyrighted).
* **Cells (Gate 11.4):** a schematic: only sizes are to scale; shapes, positions and organelle numbers are not data. No plant cell drawing yet (Gate 11.7), no prokaryote internals (no open source with sizes was read), and no counts of organelles beyond the booklet's heart- and skin-cell mitochondria. The size-and-surface tab is sphere geometry; it does not model uptake or diffusion (Gate 11.6).
* **Membranes (Gate 11.5):** the squid giant axon only — no open source for mammalian ion concentrations was found (NCBI Bookshelf and PMC are behind reCAPTCHA; Europe PMC refuses ClaudeBot). Equation (4) is steady-state and, in the paper's words, “no more than a rough approximation”: no pumps, no time course (Hodgkin–Huxley is Phase 12), concentrations for activities, no liquid-junction potential J. Goldman (1943) was not read (rupress.org refused the robots.txt request), so the equation is credited to Hodgkin & Katz only. The bilayer drawing is a schematic with no thickness (none found).
* **Transport (Gate 11.6):** free diffusion in water — no crowding, binding or membranes, so cellular times are lower limits; ICT coefficients at 15 °C only (no temperature correction applied); no small-molecule gas coefficients (ICT gives O₂ only in salt solutions; not used). Osmotic pressure is van 't Hoff's ideal dilute limit. Michaelis–Menten: one substrate, initial rates, no inhibition; k from a figure, not a table. **Left out:** ATP yield per glucose (the open review found, Mookerjee et al. 2017, is on jbc.org and Europe PMC, both closed to this project), the water self-diffusion coefficient, and Johnson & Goody's English translation of Michaelis–Menten (open status not verified).
* **Plants and microbes (Gate 11.7):** chlorophyll maxima only (no spectra: OMLC states no licence and PhotochemCAD's own site refused the robots.txt request); in ether, not in leaves; sunlight is a black-body model (no measured solar spectrum is openly licensed); no photosynthetic efficiency, no chloroplast drawing or size (no open source with a size was read; NHGRI has no chloroplast entry), no plant-cell schematic beyond its quoted size range. **Not built in Phase 11:** glycolysis and cellular respiration as views (`process:glycolysis` and `process:cellular-respiration` stay *planned*): no allowed open source for the ATP yield or the pathway steps was found.

## Phase 23 (Meteorology — climate history and Earth systems)
* Oceans: the conveyor is a schematic, not a map; no AMOC transport numbers (AOML 403); no Mauna Loa–ALOHA comparison (GML robots); ENSO values as retrieved (revisable); biome what-if changes only the classification.
* Human activities: life-cycle values are medians only (NREL ranges only on a chart; NLR data catalogue offline); no DAC energy per tonne (no citable open source); EDGAR sector shares derived; aviation from the abstract only (publisher blocks bots); waste heat from an editorial (Flanner 2009 unreadable by allowed routes); U.S. water data are 2015.
* Future climate: NCA5 read from NOAA's mirror (the NCA5 site is offline); no global temperature by scenario for 2030/2050 and no CMIP6 ocean pH in an allowed source (IPCC not used); sea-level report has no DOI and its NOAA URL is 404 (earth.gov copy); US warming above 2 °C is our extrapolation of NCA5's per-degree rule; NCA5 figures adapted with permission are described in words only.
* Sandbox: global energy balance only (the seasonal chart is top-of-atmosphere sunlight; no dynamics); albedo, clouds and ice do not respond; grey layers are opaque and isothermal (N-layer rule is our extension); no potential-intensity cyclone model (no open source); Penn State albedos are CC BY-NC-SA; the CO₂ response is Earth-only; saved experiments live only in this browser.
* Deep time: no maps of past continents (no openly licensed reconstructions read); timeline events only where sourced; ICS chart numbers cited without its graphic.
* Ice ages: Berger & Loutre (1991), not La2004 (IMCCE refused access); Antarctic (not global) temperature; age scales differ between records (AICC2012 vs EDC3) and are modelled.

## Phase 22 (Meteorology — other worlds)
* No 3D atmospheric models (links go to the Cosmic 3D planets); no real images yet (credits recorded; one is CC BY-NC-SA); profiles are isothermal; no Jeans-escape formula (no NASA source printed one); Mars CO₂-freeze-out fraction, hexagon rotation period and Titan's Huygens pressure not sourced; giant-planet values are at 1 bar.

## Phase 21 (Meteorology — Earth weather)
* Temperature record: one analysis (NOAAGlobalTemp); no uncertainty band (not in the file); GISTEMP, HadCRUT and Berkeley Earth not compared.
* Regional climates: U.S. stations only (NCEI normals); no global Köppen map (Beck et al. maps unreachable: nature.com robots, figshare bot challenge); Peel’s criteria (C/D at 0 °C); normals flags not verified.
* Atlas: one year (2024) plus 1991–2020 climatologies; byte quantisation (step shown); GIBS-decoded layers are bin midpoints; cloud cover, water vapour, net radiation, pressure and wind are reanalysis; no observed CERES, IMERG or real topography (logins or robots); no isobars/contours. Storms: schematic drawings, no animation of storm structure, no IBTrACS tracks, no tornado life-cycle stages (not sourced).

## Phase 20 (Meteorology — atmospheric physics)
* The standard atmosphere is a fixed reference (no latitude, season or weather); the moist lapse rate is a user-chosen constant (no sourced formula read); no thermosphere/exosphere numbers; CO₂ 4.3 µm and CH₄ 7.7 µm bands, the Chapman mechanism by name and the Clausius–Clapeyron equation itself are not sourced; IPCC, NOAA JetStream (403), AMS journals (403), NASA Ozone Watch (TLS error) and SPC (robots) were not used. Gate 20.4: the circulation is the three-cell textbook picture (no seasons, monsoons or real data); convection uses Rayleigh’s free-boundary case and an ideal-gas conversion; no cloud photographs yet (WMO Cloud Atlas terms not checked); Coriolis 1835, Ferrel and Bénard originals not read.

## Phase 19 (Integrated Systems)
* Three builders (spacecraft, data centre, EV) rather than eight; the computer, neural network, circuit and robot link to the views that build them. The chains multiply sourced numbers but are our assembly; DC-to-RF efficiency, pack overheads, vehicle energy per km and mass budgets are not modelled (no sources); per-prompt energies are used at each source's own scope.

## Phase 18 (Aerospace & Space Systems)
* No spacecraft images yet (several NASA image credits were not confirmed); no 3D spacecraft models; Hohmann transfers assume circular coplanar orbits and the Δv formula is derived, not quoted; no gravity or drag losses in the rocket model; no CMOS-sensor source; Tsiolkovsky 1903 not read; voyager.jpl.nasa.gov (retired), descanso.jpl.nasa.gov and www.jpl.nasa.gov (403) and pluto.jhuapl.edu (robots) were not used.

## Phase 17 (Mechanical & Electrical Engineering)
* Ideal elements only: no friction, internal resistance, magnetic saturation or real engine losses; no Brayton, Rankine-steam or transformer formulas (no open source printing them); no vehicle models or cutaways yet; PID control not covered (no open source); fueleconomy.gov refused our connection, so its figures are not used.

## Phase 16 (Machine Learning & AI)
* Tiny networks only (two inputs, full-batch descent); attention on hand-set vectors, single head, no learned projections; no tokenizer beyond UTF-8 bytes (Information view). Model facts are what each developer states, read 2026-11-28 — they change; OpenAI and Meta web pages were not read (terms/notice). No IEA figures (bot wall). Turing's storage figure omitted (exponent illegible on the scan). The coding-agent walk-through is illustrative.

## Phase 15 (Computing & Computer Engineering)
* **Data centres (15.7):** U.S. totals only (LBNL scope excludes cryptocurrency mining); forecasts are LBNL scenarios; constant-load calculator. **Representative 3D/exploded device models** (laptop, phone, server rack) from the brief are not built yet: no openly licensed technical documentation of a specific device was found, and the brief and source rules exclude invented internals.
* **Networks (15.6):** one IPv4 header with no options, no routing tables, fragmentation, retransmission or congestion control; the capacity is the white-noise limit, not a model of any real link; no Wi-Fi, Ethernet or fibre figures (no open primary source found).
* **Information (15.5):** zero-order entropy of letter frequencies only (no context, no compression algorithm); grapheme clusters are shown as separate code points; no memory-hierarchy or storage-device figures (no open source with measured values found).
* **Stored-program computer (15.4):** a 16-word accumulator teaching machine, not the EDVAC’s code or timing; no input order, no subroutines, no binary arithmetic shown inside the accumulator (the adder is in Bits & logic).
* **Integrated circuits (15.3):** two founding patents and the planar process only — no transistor-count history (Moore 1965 not openly reachable), no lithography physics, no modern process nodes.
* **Semiconductors (15.2):** the ideal (Shockley) junction only — no series resistance, breakdown, recombination current or temperature dependence of I_s; I_s is a free parameter; no MOSFET or CMOS yet (no openly readable primary source found so far); silicon values from a CC BY-NC-SA course text (no open US-government source found).
* **Bits and logic (15.1):** ideal Boolean logic — no voltages, timing, propagation delay or fan-out (transistor behaviour comes in 15.2); NIST prefixes stop at exbi (zebi/yobi not on the NIST page); Shannon's 1938 thesis is view-only (the AIEE paper is used).

## Phase 14 (Advanced Foundations)
* **Particles (14.1):** values only — no interactions, decays, Feynman diagrams or hadrons; no generations grouping (no public-domain source); Fermilab pages are behind a bot challenge.
* **Quantum lab (14.2):** one dimension, time-independent, one particle; hard walls at the plot edges; no time evolution or spin.
* **Plasma (14.4):** single-species formulas only; no waves, instabilities or collisions; NRL 2009 edition (current edition behind a bot wall).
* **Relativity tests (14.5):** only the relativistic part of each perihelion advance; no Kerr formula (paper not openly readable); GP-B shown as published numbers.
* **Model comparison (14.6):** fixed Υ⋆ (no per-galaxy fits); no MOND interpolating-function choice beyond eq. (4); Milgrom 1983 not openly available. The view does not adjudicate between dark matter and modified gravity.
* **Nuclei (14.3):** NUBASE2020 masses may include extrapolated values (not flagged in the bundled table); the fit uses only A ≥ 16 and half-life ≥ 1 s to limit this. Liquid-drop model only — no shell effects, no fission barriers. Decay series: U-238 only (main branches). No full CNO cycle (no open source listing all its steps); no Bethe 1939 (not openly licensed).

* **Pathways (14.7):** curated chains only; a pathway cannot pass where the registry has no sourced edge (e.g. no sourced Sun → visible-light edge, so “quarks to leaves” goes through the photon).

## Phase 13 (Waves, Life & Imaging)
* **Senses (Gates 13.1–13.3):** the eye is Gullstrand's one-surface reduced eye — no accommodation, aberrations, retinal mosaic or acuity model; the diffraction curve leaves out aberrations, so it overstates sharpness for large pupils. Colour shows peak wavelengths only (CVRL tables are not licensed for redistribution): no sensitivity curves, no colour matching or colour-blindness simulation. Hearing gives Fletcher & Munson's intensity level only: their equal-loudness contours are not reproduced (figure, copyright of the reprint not verified); no 20 Hz–20 kHz range (no allowed open source found); NIDCD's dBA thresholds are a weighted scale. The ECG is a single dipole projected onto Einthoven's three leads — no waveform, no P-QRS-T timing (no open source for intervals found), no chest leads.

* **Imaging (Gates 13.4–13.7):** tissue dielectrics from the Gabriel model only (IFAC warns it is reliable above 1 MHz); the SAR is at a point for an assumed field — no body model, no 1-g or whole-body averaging. Microscopy: Abbe's limit as he states it (no refractive index written; immersion enters through his air-equivalent aperture); no electron-lens aberrations. X-rays: eight energies only (NIST SRD 126 is copyrighted; no full spectra), narrow-beam attenuation without scatter or build-up, no images. Ultrasound: normal incidence, midpoints of printed speed ranges, no bone speed (only seen in OCR text, not on a page image), no 1540 m/s scanner convention (no open source found), no beam or image formation. MRI: precession frequency and FDA criteria only — no relaxation, gradients, image formation or typical clinical field strengths (no allowed source).

## Phase 12 (Human Anatomy & Physiology)
* **Human body (Gate 12.1):** one anatomical model (BodyParts3D), not population averages and no variation between people; decimated meshes (fine detail lost, especially skull and vertebrae); no muscles, vessels (other than the lungs'), glands, skin, reproductive or lymphatic organs; lungs shown as airways and vessels only (no lung-tissue surface in this set); a few small bones are absent from the bone set (202 files against SEER's 206 named bones; some files may also join bones). Organ volumes are sums of the model's part volumes. Z-Anatomy (CC BY-SA, share-alike) and NIH 3D (per-model licences) were not used.
* **Movement (Gate 12.2):** Hill's constants are for frog sartorius at 0 °C, not human muscle; no length–tension relation, no lever model of joints (no open source for joint geometry or moment arms), no muscle count (SEER gives none).
* **Circulation (Gate 12.3):** no pressure waveform, no vessel network or pulsatile flow; Poiseuille's law in his own form and units (no viscosity term: the modern Hagen–Poiseuille form was not read in an open source); stroke volume is derived from a typical output, not measured; no lung volumes (not on SEER's page), no CO₂-transport proportions (no open government source found). The blood-pressure categories are NHLBI's for adults and are shown for learning, not diagnosis.
* **Nerves (Gate 12.4):** the squid giant axon at the paper's temperatures, not a human neuron; a space-clamped membrane action potential (no propagating wave: eq. 31 is not solved, only eq. 34's velocity); no synapse, myelin model or channel noise; Hursh's line is for cat nerve fibres. No conduction velocities for human nerves (no open government source found).
* **Organ systems (Gates 12.5–12.6):** quoted typical values only, no models of filtration, digestion or hormone dynamics; no hormone half-lives, blood-cell counts per µL, skin area or digestive transit time (none found in an allowed source; BioNumbers and PubMed were closed); NINDS and nih.gov refused robots.txt requests. GFR statements are quoted for learning, not diagnosis.
* **Body-to-molecule zoom (Gate 12.7):** sizes to scale, positions and shapes schematic; no tissue level (no open source with a tissue size read) and no nephron (NIDDK gives a count, not a size); a 2D drawing, not a zoom into the 3D body.
* Phones: the ☰ menu lists sub-views for Spectral and Meteorology only; other modes' section menus remain desktop-only (reachable on phones through in-page links).
