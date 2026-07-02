# Project Context

> Agents: treat `project-context.md` as authoritative product and stack facts.

## Product

| Field | Value |
|-------|-------|
| Name | Schedule Scout |
| One-line summary | UI that takes in a variety of schedule formats (API, Google Sheet, Excel sheet, etc.), parses them on a cadence, and updates info to Airtable accordingly |
| Problem | Operations struggles to quickly upload schedules to Airtable. Manual schedule handling takes hours to do correctly. |
| Primary users | Operations |

### Core workflows

1. Connect a Google Sheet as a schedule source
2. Listen for updates to each game using the game ID
3. Update Airtable accordingly when game data changes

### Business rules

- Game rows are keyed by game ID when detecting changes
- Airtable is the system of record for synced schedule data

### Out of scope (for now)

- Multi-user roles

## Tech stack

| Layer | Choice | Version | Notes |
|-------|--------|---------|-------|
| Runtime | Node | 22 | Fastify API + scheduled sync jobs |
| Frontend | Vite + React | | Operations UI for sheet connections and sync status |
| Backend | Node — Fastify | | Google Sheets polling, Airtable updates |
| Database | SQLite | | Source configs, sync state, game ID mappings |
| Auth | none | | Single ops user; multi-user roles out of scope |
| Package manager | pnpm | | |
| Test runner | Vitest | | |

## Repository map

| Path | Purpose |
|------|---------|
| `src/client/` | Vite + React UI |
| `src/server/` | Fastify API and database |
| `src/shared/` | Shared TypeScript types |
| `scripts/` | dev, test, lint entrypoints |
| `docs/` | Project documentation |

## Commands

| Command | Purpose |
|---------|---------|
| `./scripts/dev` | Start API (:3001) and Vite UI (:5173) |
| `./scripts/test` | Run Vitest suite |
| `./scripts/lint` | Brand validation, ESLint, Prettier |

## Repository

| Field | Value |
|-------|-------|
| Project slug | `schedule-scout` |
| Local path | `~/Documents/schedule-scout` |
| Git initialized | `yes` |
| GitHub remote | `yes` |
| Remote URL | `https://github.com/adam-gols/schedule-scout.git` |
| Default branch | `main` |
| Visibility | `public` |

## Git workflow

| Rule | Value |
|------|-------|
| Default branch | `main` |
| Day-to-day work | Feature branches (`feature/`, `fix/`, `chore/`, `docs/`) |
| Updates to `main` | Pull requests only |
| Direct push to `main` | Bootstrap initial commit only |
| Docs | [CONTRIBUTING.md](../CONTRIBUTING.md), [git-workflow.md](./git-workflow.md) |

## Secrets (1Password)

| Field | Value |
|-------|-------|
| Team secrets source | `1Password Environment: schedule-scout Development` |
| .env mount path | `.env` (project root) |
| Cursor plugin | 1Password (Cursor Marketplace) |
| 1Password setup complete | partial (Environment created; mount after bootstrap) |
| Local setup | Mount Environment → `.env`; run `./scripts/setup-env` to verify |
| First clone guide | [joining-a-project.md](./joining-a-project.md) |
| CI secrets | GitHub Actions — when CI exists |
| Policy | Real values never in git — see [secrets.md](./secrets.md) |

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `APP_ENV` | yes | Application environment |
| `APP_PORT` | no | API listen port (default 3001) |
| `DATABASE_PATH` | no | SQLite database file path |
| `AIRTABLE_API_KEY` | yes (for sync) | Airtable personal access token |
| `AIRTABLE_BASE_ID` | yes (for sync) | Target Airtable base ID |
| `AIRTABLE_TABLE_NAME` | yes (for sync) | Schedule table name (exact field names) |
| `KAHUNA_TENANT_NAME` | no | Kahuna tenant lookup (default `Kahuna Events`) |

See `.env.example` for fake values.

## Integrations

| Service | Purpose | Env vars | Docs |
|---------|---------|----------|------|
| Google Sheets | Schedule source — read game rows by game ID | `GOOGLE_*` (planned) | TBD |
| Kahuna Events | Schedule source — competition matches API | `KAHUNA_TENANT_NAME` (optional) | [kahuna-events-api.md](./integrations/kahuna-events-api.md) |
| Airtable | Destination — upsert game schedule data | `AIRTABLE_*` | [kahuna-airtable-mapping.md](./integrations/kahuna-airtable-mapping.md) |

## Data model (high level)

| Entity | Description |
|--------|-------------|
| `sheet_sources` | Connected Google Sheet: name, spreadsheet ID, sheet tab |

## Users and permissions

| Role / group | Capabilities |
|------|--------------|
| Operations | Configure schedule sources, run or monitor parsing jobs, and verify Airtable updates |

## Deployment

| Environment | URL / target | Notes |
|-------------|--------------|-------|
| Local | `localhost:5173` (UI), `localhost:3001` (API) | `./scripts/dev` |
| Production | TBD | |

## Priorities

1. Google Sheet source configuration UI and API
2. Game ID change detection and Airtable sync

## Known issues

- None yet

## Dependencies policy

New packages require:

1. Justification in PR or ADR
2. Fit with stack table above
3. Active maintenance
