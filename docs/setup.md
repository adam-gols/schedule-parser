# Setup

## Prerequisites

- Node 22+
- pnpm 9+ (`corepack enable` if needed)
- **1Password Teams** access (invite from admin)
- **1Password for Mac or Linux** (for mounted `.env`; Windows: see [secrets.md](./secrets.md#windows-and-op-run-fallback))
- **1Password Cursor plugin** (Cursor Settings → Plugins)

## First-time setup (new teammate)

**Just cloned this repo?** Start with [joining-a-project.md](./joining-a-project.md) for the full checklist.

```bash
git clone https://github.com/adam-gols/schedule-scout.git
cd schedule-scout
```

Then mount secrets **before** running the app (see next section).

## Mount 1Password Environment

This project's Environment name is in **`docs/project-context.md` → Secrets** (`schedule-scout Development`).

### Steps (Mac / Linux)

1. Open **1Password** → **Environments** → `schedule-scout Development`
2. **Destinations** → **Local `.env` file**
3. **Choose file path:** `/Users/adambrzyski/Documents/schedule-scout/.env` (use your absolute clone path)
4. **Mount .env file**
5. Verify:

```bash
./scripts/setup-env
cat .env    # approve 1Password prompt — you should see variables
```

Do **not** copy `.env.example` to `.env` — that conflicts with the 1Password mount.

### After mount

```bash
./scripts/dev    # API on :3001, UI on :5173
./scripts/test   # runs tests
./scripts/lint   # brand + eslint + prettier
```

## Environment variables

See `.env.example` for variable names and descriptions (fake values only). Real values live in the **1Password Environment**.

| Variable | Required | Description |
|----------|----------|-------------|
| `APP_ENV` | yes | Application environment |
| `APP_PORT` | no | API port (default `3001`) |
| `DATABASE_PATH` | no | SQLite file path |

Google Sheets credentials are optional. **Airtable credentials are required** for Kahuna → Airtable sync (`AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE_NAME`).

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Scripts not executable | `chmod +x scripts/*` |
| Missing `.env` | [joining-a-project.md](./joining-a-project.md) — mount Environment first |
| Mount fails | Delete any existing plaintext `.env`; remount |
| Vite restarts in a loop | `.env` is ignored in `vite.config.ts` `server.watch.ignored` |
| API unreachable from UI | Ensure `./scripts/dev` started both server and client |
| Windows | [secrets.md → op run fallback](./secrets.md#windows-and-op-run-fallback) |
