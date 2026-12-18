# Wellnest

A healthcare appointment booking platform.

- **Patients** find doctors and book appointments.
- **Doctors** manage their availability and appointments.
- **Admins** manage users, doctors and platform activity.

## Project layout

This is a **monorepo**: one repository that holds several related projects ("workspaces").

| Folder | Package name | What it is |
|---|---|---|
| `apps/web` | `@wellnest/web` | The website (Next.js). What users see. |
| `apps/api` | `@wellnest/api` | The backend server (Express + MongoDB). Handles data and security. |
| `packages/shared` | `@wellnest/shared` | Code used by both of the above (types, validation rules, constants). |

Root files:

- `package.json`: the shortcut commands for the whole project.
- `pnpm-workspace.yaml`: tells pnpm which folders are workspaces.
- `tsconfig.base.json`: TypeScript settings every workspace builds on.
- `.env.example`: a template of the settings (environment variables) we will need. Copy values into real `.env` files, which are never committed.
- `CLAUDE.md`: the project rules and architecture, for the AI assistant.

## Requirements

- Node.js 24 or newer
- pnpm 12

Check with:

```powershell
node -v
pnpm -v
```

## Getting started (PowerShell)

```powershell
cd "c:\sara folders\wellnest-healthcare-service-platform"
pnpm install
pnpm workspaces:list
pnpm typecheck
```

`pnpm workspaces:list` should show `wellnest`, `@wellnest/web`, `@wellnest/api` and `@wellnest/shared`.

## Useful commands

| Command | What it does |
|---|---|
| `pnpm install` | Installs all dependencies for every workspace |
| `pnpm workspaces:list` | Lists the workspaces pnpm found |
| `pnpm typecheck` | Checks TypeScript in all workspaces |
| `pnpm build` | Builds every workspace that has a build script |
| `pnpm dev:web` / `pnpm dev:api` | Starts the website or the API (available once those apps exist) |

## Status

Milestone 1 (monorepo foundation) is done. The web and api apps are empty placeholders for now.

## Security rules

- Never commit `.env` files or real passwords, keys or connection strings.
- Only `.env.example` (with fake values) belongs in Git.
