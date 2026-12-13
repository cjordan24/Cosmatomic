# Handoff: Expansion Wave 1 → Wave 2/3 (2026-12-13)

## ▶ RESUME HERE
**Stage complete:** Wave 1 (repository intelligence and contracts). **Next:** Wave 2/3, the parallel build: launch 12 agents with the briefs in `EXPANSION_AGENT_BRIEFS.md`.
Safe to clear context now. Everything needed is on disk.

## State (with trust labels)
| Claim | Trust | Evidence |
|---|---|---|
| Worktree on branch `expansion/knowledge-index-librarian` at base b05166d | VERIFIED | `git worktree add` output |
| Baseline and contracts typecheck | VERIFIED | `npx tsc -b` exit 0 after the contracts were written |
| Contract files: `src/shared/knowledge/schema.ts`, `src/shared/simulation/contract.ts`, `src/shared/librarian/contract.ts` | VERIFIED | git status shows these 3 untracked dirs only |
| Coverage gaps (mitosis/meiosis/DNA replication, population genetics, Biot–Savart, tectonics) | VERIFIED | grep found no hits outside our contracts |
| Other coverage claims in manifest §4 | REPORTED (A1) | not individually opened |
| No implementation code beyond contracts | VERIFIED | git status |
| Wave 1 committed locally on the expansion branch (no push) | VERIFIED | `git log -1` (see the verification block) |

## Verification block: run BEFORE trusting this file
```bash
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion"
git branch --show-current            # expect: expansion/knowledge-index-librarian
git log -2 --format='%h %s'          # expect: <W1 commit> "Expansion W1: …" on top of b05166d "Fix Phase 27 phone test typing…"
git status --short                   # expect: empty (W1 is committed; node_modules symlink is excluded)
git diff --stat b05166d HEAD         # expect exactly 6 files: 3 EXPANSION/HANDOFF docs + schema.ts + 2 contract.ts
ls src/shared/knowledge src/shared/simulation src/shared/librarian   # expect schema.ts / contract.ts / contract.ts
npx tsc -b; echo $?                  # expect 0
```
If any line differs, **stop**. Read `git status`/`git diff` and update the manifest before launching agents. Someone or something changed the tree.

## Paste-ready resume prompt (after /clear)
> Resume the COSMOMATIC scientific expansion. Read, in order: `Cosmatomic-expansion/HANDOFF_EXPANSION_W1.md`
> (run its verification block first), `EXPANSION_MANIFEST.md`, `EXPANSION_AGENT_BRIEFS.md`. Then run Wave 2/3: launch
> the 12 task agents (T-K1, T-B1–B4, T-C1–C5, T-D2, T-E1, T-E4) in parallel. Send each one SHARED PREAMBLE + its task
> block verbatim. While they run, do T-INT (orchestrator-owned files only). When all have reported, update manifest §3/§5
> with REPORTED status, run the stage-end verification, and write `HANDOFF_EXPANSION_W3.md` using the same format as W1.
> Do not edit the main `Cosmatomic` tree.

## Stage-end checklist for the next handoff (W3 → W4)
- [ ] Every agent report saved verbatim to `research/expansion/reports/<task>.md`. Reports become evidence on disk, not memory.
- [ ] `npx tsc -b`, `npx vitest run tests/science/{knowledge,librarian,sim-*}.test.ts`, and the full `npm test`: record pass counts.
- [ ] Count concepts, terms and simulations with a node one-liner, not from agent claims.
- [ ] Grep every new `sources` id against SOURCES ∪ KNOWLEDGE_SOURCES (the knowledge test does this).
- [ ] Mark each manifest §3 row REPORTED → VERIFIED only on the evidence above.
- [ ] Local commit `Expansion W3: …` on the expansion branch (user-authorised 2026-12-13; never push, never touch main).
- [ ] Record the previous stage's commit hash in the new handoff, and add `git diff --stat <prev> HEAD` to its verification block.
- [ ] Send the handoff file to the user in the conversation (SendUserFile) and paste its RESUME block in the reply.
