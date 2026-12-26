# AGENTS.md — Cosmatomic

React 19 + TypeScript + Vite, three.js, zustand. Node 22 or newer. Deploys to Vercel (`dist`), with functions in `api/`.

| Folder | Role |
|---|---|
| `src/modes/` | One folder per feature area |
| `src/ui/` | Shared interface components |
| `src/core/`, `src/shared/`, `src/rendering/` | Shared infrastructure |
| `datasets/` | Data, imported as `@datasets/*` |
| `scripts/` | Ingestion, build, review, validation |
| `tests/science`, `tests/e2e` | Unit tests (vitest) and browser tests (Playwright) |
| `screenshots/` | Written by e2e tests and `scripts/review/shots.mjs`; excluded from deploys |

Commands: `npm run typecheck` · `npm test` · `npm run data:validate` · `npm run build` · `npm run test:e2e`.

Rules: keep the `@` and `@datasets` aliases; `api/_feed.js` imports `src/shared/news/feeds.js`; root documents named in code or tests (`ARCHITECTURE.md`, `SCIENTIFIC_MODELS.md`, `SCIENTIFIC_RELATIONSHIPS.md`, `KNOWN_LIMITATIONS.md`, `FIELDS_ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `HANDOFF_PHASE32.md`, `README.md`) must not move without updating those references; this repository is public, so no personal paths or private data; confirm with the owner before merge or deploy.

Documents: handoffs are in `docs/handoffs/`, briefs in `docs/briefs/`, status in `docs/status/current.md`. Older documents name handoffs by bare filename; look for them in `docs/handoffs/`.
