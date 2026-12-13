# T-C2 report — cell-biology simulations

**Files** (`src/modes/sim/biology/`): divisionModel.ts 191, cellCycleModel.ts 102, replicationModel.ts 100, respirationModel.ts 86, MitosisView.tsx 140, MeiosisView.tsx 178, CellCycleView.tsx 140, DnaReplicationView.tsx 177, RespirationView.tsx 102, glyphs.tsx 85, useStagePlayer.ts 43, specs.ts 111 (5 specs); `tests/science/sim-biology.test.ts` 222.

**Tests:** `npx vitest run tests/science/sim-biology.test.ts` printed 1 file passed, 28 tests passed. A temporary server-render smoke test of all 5 views passed and was then deleted.
**tsc:** `npx tsc -b` exits 0 with no errors.

**Slugs / fidelity:** mitosis (conceptual), meiosis (conceptual), cell-cycle (qualitative), dna-replication (qualitative), cellular-respiration (conceptual).
**Concept slugs referenced:** mitosis, meiosis, cell-cycle, dna-replication, cellular-respiration.

**Sources used in specs** (existing ids only): nigms-inside-the-cell, berg-biochemistry-2019. dna-replication has `sources: []`.

**OpenStax correction:** I read the Biology 2e pages but never cited them. I removed the two "not cited" comments along with the moved file. The 9 new entries are all non-OpenStax and were moved out of my folder (proposal: `/private/tmp/claude-501/s/619340284438/scratchpad/T-C2-proposed-sources.ts`). I removed the uncited ATP figures (34 / 38 / ≤30).

**Unsourced until the merge:**
- per-stage respiration counts (2 NADH, 2 ATP, 4 NADH steps per pyruvate, FADH₂)
- semiconservative replication and multiple origins
- the c/n counting convention
- the 2²³ figure (Inside the Cell does say "more than 8 million")
- G1 and G2 DNA-damage checkpoints

Fork mechanics (helicase, primase, 5′→3′, Okazaki, ligase) have no source.

**Limitations:**
- Phase split, fork speed and fragment length are illustrative inputs.
- One crossover per pair.
- The shell shows "t = … s"; the cell cycle has its own model-hours readout.
- Only stage 0 was runtime-rendered.

**Requests to orchestrator:**
1. Add these entries (all opened 2026-12-13, robots.txt checked) to `src/shared/knowledge/sources/biology.ts`:
   - kimball-bio-cell-cycle (…/Biology_(Kimball)/07%3A_Cell_Division/7.02%3A_The_Cell_Cycle)
   - kimball-bio-meiosis (…/7.07%3A_Meiosis)
   - kimball-bio-glycolysis (…/04%3A_Cell_Metabolism/4.04%3A_Glycolysis)
   - kimball-bio-respiration (…/4.05%3A_Cellular_Respiration)
   - kimball-bio-dna-replication (…/05%3A_DNA/5.05%3A_DNA_Replication)
   - kimball-bio-meselson-stahl (…/5.06%3A_The_Meselson_-_Stahl_Experiment)
   - nickle-barrette-ng-dna-content (bio.libretexts.org/Bookshelves/Genetics/Online_Open_Genetics_(Nickle_and_Barrette-Ng)/02…/2.04…)
   - nigms-new-genetics-2010 (archive.org/details/ost-biology-thenewgenetics)
   - nhgri-glossary-cell-division (genome.gov/genetics-glossary/Mitosis)

   Kimball base URL: https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)
2. Then add them to the specs (list in the specs.ts header).
3. SimShell: allow a time unit or label for the clock.
