<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Repo reality check

- This is a fresh Next.js 16 App Router scaffold (`src/app/page.tsx` is still the create-next-app starter), not the full marketplace described in `DOCS.md`. `README.md` and `DOCS.md` are boilerplate/aspirational; trust actual `src/` and config files.
- `migration.sql` is a standalone Supabase/Postgres schema (`listings`, `messages`, storage bucket/policies). There is no Supabase client, API route, upload, or messaging code in `src/` yet.
- No tests, CI, or env files exist. Only `src/`, `package.json`, configs, and `migration.sql` are real sources.

## Commands

- Package manager: pnpm (`packageManager: pnpm@10.23.0`). Use `pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`.
- `pnpm lint` runs bare `eslint` (flat config in `eslint.config.mjs`); target files with `pnpm lint src/app/page.tsx` or `pnpm exec eslint <path>`.
- No `typecheck` or `test` script; use `pnpm exec tsc --noEmit` for typechecking.

## Stack quirks

- Next 16 with `cacheComponents: true` and `partialPrefetching: true` in `next.config.ts`; docs are bundled locally at `node_modules/next/dist/docs/`.
- Tailwind CSS v4 is wired through a Turbopack loader (`@tailwindcss/turbopack`) in `next.config.ts`; there is no `tailwind.config.*`. Theme tokens live in `src/app/globals.css` (`@theme inline`, `:root`, `.dark`).
- shadcn config is `style: "base-vega"` (`components.json`) and uses `@base-ui/react` primitives, not Radix. `src/components/ui/button.tsx` is the only component added so far.
- `cn` comes from the `cn` package (`src/lib/utils.ts` re-exports it), not `clsx`/`tailwind-merge`. Import alias `@/*` maps to `src/*`.
- `layout.tsx` uses Next's generated global `LayoutProps<"/">` type; keep these generated types (`.next/types`) intact.
