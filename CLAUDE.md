# Wellnest: project rules for Claude

Wellnest is a healthcare appointment booking platform. Patients book doctors, doctors manage availability and appointments, admins manage users, doctors and activity. The goal is a working MVP in three days, favoring essentials, security and stability over complexity.

## The developer

A beginner. Write the code, but explain important files and decisions in simple language. The user makes their own Git commits; do not commit unless asked.

## Approved architecture

- pnpm workspaces monorepo. **No Turborepo or Nx.**
- `apps/web` (`@wellnest/web`): Next.js App Router, React, TypeScript, Tailwind CSS v4, shadcn/ui
- `apps/api` (`@wellnest/api`): Express.js, TypeScript, MongoDB Atlas via Mongoose, REST API under `/api/v1`
- `packages/shared` (`@wellnest/shared`): shared TypeScript types, Zod validation schemas, constants
- Auth: JWT stored in an **HttpOnly cookie** (never localStorage)
- Frontend calls `/api/...` on its own origin; a Next.js rewrite forwards to Express (no CORS trouble)
- Roles: patient, doctor, admin. Role checks are enforced in Express middleware.
- Dev tools: `tsx` for running the API, `tsup` for the API production build, `concurrently` to run both apps

## Rules

- Stay inside the approved stack. If something outside it seems needed, explain why and ask first.
- Do not add dependencies that are not needed for the current task. Use stable, compatible versions.
- Never put real credentials or secrets in any file. Only `.env.example` is committed.
- Validate all input with Zod schemas from `@wellnest/shared`, on both client and server.
- Hash passwords with `bcryptjs`. Use `helmet`, rate limiting and safe error handling.
- Store times in UTC. Prevent double booking with a unique index on doctor + start time.
- Keep Windows PowerShell compatibility: no Unix-only commands in scripts, quote paths (the folder name contains a space).
- Do not overwrite existing files without reading them first.
- Do not start the next milestone without being asked.

## Commands (run from the repo root, in PowerShell)

- `pnpm install`
- `pnpm workspaces:list`
- `pnpm typecheck`
- `pnpm build`
- `pnpm dev:web`, `pnpm dev:api`

## Milestones

1. Monorepo foundation (done)
2. Express API skeleton, MongoDB Atlas connection, health check
3. Auth: user model, register, login, logout, `/me`, HttpOnly cookie
4. Next.js app setup, Tailwind v4, shadcn/ui, rewrite, login and register pages
5. Doctors, availability, search, booking, appointment management
6. Admin features, hardening, polish, seed script
