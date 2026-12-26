# Project rules

## Stack and commands

- This is a private Next.js 16 application using the App Router, React 19, and strict TypeScript 5.
- Styling uses Tailwind CSS 4. ESLint uses the Next.js Core Web Vitals and TypeScript configurations.
- The database layer is Prisma 6 with PostgreSQL. Authentication uses NextAuth 5 beta with credentials; forms and inputs use React Hook Form and Zod. The cart uses Zustand 5.
- Use the existing npm scripts: `npm run dev`, `npm run lint`, `npm run build`, and the `db:*` scripts for database operations. The build generates Prisma Client, deploys migrations, then builds Next.js.
- Use the `@/*` alias for imports rooted at the repository root.

## Repository layout

- `app/` contains App Router pages, layouts, loading/error boundaries, server actions, and API/route handlers. The `(storefront)` route group contains customer-facing routes; `admin/` contains login, panel, and document routes.
- `components/storefront/`, `components/admin/`, `components/ui/`, and `components/pdf/` contain reusable UI by feature.
- `lib/` contains server-side domain/data-access helpers, integrations, shared utilities, and `lib/validations/` Zod schemas.
- `store/` contains client-side Zustand stores; currently the persisted cart is in `store/cart.ts`.
- `prisma/` contains `schema.prisma`, migrations, and the seed script. `types/` contains shared type augmentations.

## Naming and implementation style

- Use lowercase kebab-case for file names, PascalCase for React components and TypeScript types, camelCase for functions/variables, and UPPER_SNAKE_CASE for enum values.
- Prisma models are singular PascalCase; model fields and relation fields are camelCase. Keep schema changes paired with Prisma migrations.
- Follow the existing TypeScript style: strict types, double-quoted imports/strings, semicolons, and trailing commas where multiline.
- Prefer named exports for components and helpers. Use `@/…` imports rather than deep relative paths.
- Keep UI styling in the existing Tailwind utility-class style and reuse the existing `components/ui/` primitives and feature components.
- Keep pages server-rendered by default. Add `"use client"` only for components that need browser APIs, event-driven interactivity, or client state.
- Use Next.js file conventions for routes and boundaries (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts`, and `actions.ts`).

## State, validation, and data access

- Fetch page data in async Server Components through focused helpers in `lib/`; avoid moving server data into client/global state.
- Use React component state for local UI state. Use the existing persisted Zustand store for cart state; extend it rather than introducing another global state library or store.
- Implement mutations as Next.js Server Actions or route handlers, following the existing feature-level `actions.ts` pattern. Validate untrusted input with the matching Zod schema in `lib/validations/`, return explicit action results/errors, and revalidate affected paths after successful changes.
- Keep Prisma access and domain logic in focused `lib/` modules. Reuse the shared `db` client from `lib/db.ts`; use `withDatabase` only for reads that intentionally support unavailable-database fallbacks.
- Use Prisma transactions for related writes and inventory/order operations. Preserve foreign-key and uniqueness constraints, and select only fields required by the caller, especially for public-facing data.
- Store monetary amounts as integers in the database's minor unit (kobo); convert at boundaries using helpers in `lib/money.ts`.
- Treat the Prisma schema and committed migrations as the source of truth for persistence. Update both when changing the database structure.

## Verification

- Run `npm run lint` for lint validation and use the relevant existing project command for broader changes.
- Do not add dependencies or new architectural patterns when the existing stack already covers the need.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
