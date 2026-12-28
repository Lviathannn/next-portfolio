# Asrul Portfolio Monorepo

Turborepo + pnpm monorepo powering Muhammad Asrul's portfolio and upcoming CMS.

## Structure

- `apps/web` (`@portfolio/web`) — Next.js 16 portfolio application
- `packages/types` (`@portfolio/types`) — Shared TypeScript types for Portfolio and CMS
- `packages/typescript-config` (`@portfolio/typescript-config`) — Shared TypeScript base & Next.js configs

## Commands

```bash
# Install dependencies for all workspaces
pnpm install

# Run all apps in development mode
pnpm dev

# Run only the portfolio web app
pnpm dev:web

# Build all apps and packages
pnpm build

# Lint and type-check across the monorepo
pnpm lint
pnpm check-types
```

## Adding the CMS App

Create your CMS inside `apps/cms` (e.g. `@portfolio/cms`) and add `"@portfolio/types": "workspace:*"` and `"@portfolio/typescript-config": "workspace:*"` to its `package.json`, then run `pnpm install`.
