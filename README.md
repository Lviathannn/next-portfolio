# Asrul Portfolio Monorepo

Turborepo + pnpm monorepo powering Muhammad Asrul's portfolio, backend API, and CMS.

## Structure

- `apps/web` (`@portfolio/web`) — Next.js 16 portfolio application
- `apps/api` (`@portfolio/api`) — Hono.js + Drizzle + PostgreSQL + BetterAuth API server
- `apps/cms` (`@portfolio/cms`) — React Vite + Shadcn UI + TanStack Query + Axios + Formik + Zod CMS admin app
- `packages/db` (`@portfolio/db`) — Shared Drizzle ORM schema & PostgreSQL client
- `packages/types` (`@portfolio/types`) — Shared TypeScript types
- `packages/typescript-config` (`@portfolio/typescript-config`) — Shared TypeScript configs

## Commands

```bash
# Install dependencies for all workspaces
pnpm install

# Run all apps in development mode
pnpm dev

# Run individual apps
pnpm dev:web
pnpm dev:api
pnpm dev:cms

# Drizzle database commands (requires DATABASE_URL in packages/db/.env)
pnpm db:generate
pnpm db:push
pnpm db:migrate
pnpm db:studio

# Build, lint, and type-check across the monorepo
pnpm build
pnpm lint
pnpm check-types
```
