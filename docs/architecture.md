# Architecture

Schedule Scout is a TypeScript monolith with a React UI and Fastify API in one repository.

## Overview

```txt
┌─────────────────┐     proxy      ┌──────────────────┐
│  Vite + React   │ ─────────────► │  Fastify API     │
│  (port 5173)    │   /api, /health│  (port 3001)     │
└─────────────────┘                └────────┬─────────┘
                                              │
                                              ▼
                                     ┌──────────────────┐
                                     │  SQLite (Drizzle)│
                                     │  sheet_sources   │
                                     └──────────────────┘
```

Future sync workers will poll Google Sheets by game ID and upsert rows into Airtable on a cadence.

## Directory layout

| Path | Purpose |
|------|---------|
| `src/client/` | Vite + React operations UI |
| `src/server/` | Fastify API, config, database |
| `src/shared/` | Shared TypeScript types |
| `drizzle/` | SQLite migrations |
| `brand/` | GOLS brand kit (logos, tokens) |
| `scripts/` | `dev`, `test`, `lint`, `setup-env` |

## API (v0)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness check |
| GET | `/api/sources` | List configured Google Sheet sources |
| POST | `/api/sources` | Register a sheet source |
| GET | `/api/sync/providers` | List upload sources (Kahuna Events, etc.) |
| GET | `/api/kahuna/competitions` | List Kahuna competitions for the configured tenant |
| POST | `/api/kahuna/sync` | Sync a competition's matches to Airtable |

## Data model

**sheet_sources**

| Column | Type | Notes |
|--------|------|-------|
| id | integer | Primary key |
| name | text | Display label |
| spreadsheet_id | text | Google Sheets ID |
| sheet_name | text | Tab name (default `Sheet1`) |
| created_at | text | ISO timestamp |

## Configuration

Environment variables are loaded from the mounted `.env` file. See `.env.example` and `docs/project-context.md`.

## Out of scope (v0 scaffold)

- Google Sheets and Airtable live sync
- Multi-user roles and auth
- Production deployment
