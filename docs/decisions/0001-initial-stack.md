# Decision: Initial stack for Schedule Scout

## Context

Schedule Scout needs an operations UI, a backend for scheduled Google Sheets parsing, and persistence for source configuration and sync state. v1 targets a single Operations user without multi-user roles.

## Decision

- **Language:** TypeScript
- **Frontend:** Vite + React with GOLS brand kit
- **Backend:** Node Fastify
- **Database:** SQLite with Drizzle ORM
- **Auth:** None for v0
- **Tooling:** pnpm, Vitest, ESLint, Prettier

## Reasoning

TypeScript fits a web UI plus Google Sheets and Airtable integrations with shared types between client and server. Fastify provides a lightweight API for sync jobs without the overhead of a full framework. SQLite keeps local development simple for source configs before production scaling needs arise.

## Consequences

- Google Sheets and Airtable sync logic is stubbed; credentials will be added via 1Password when integration work starts.
- SQLite may need migration to PostgreSQL if concurrent sync workers or hosted deployment require it.
- Auth can be added later without changing the UI/API split.
