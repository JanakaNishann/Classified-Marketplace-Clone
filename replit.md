# ikman.lk Clone — Classified Marketplace

A full-stack multi-vendor classified marketplace modeled on ikman.lk (Sri Lanka's largest classifieds site). Orange primary color (#e8461e), white background, category navigation, ad listings, messaging, user accounts, and admin panel.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000/8080)
- `pnpm --filter @workspace/marketplace run dev` — run the React frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, Tailwind CSS, shadcn/ui, TanStack Query, Wouter
- API: Express 5 + Pino logging
- DB: PostgreSQL + Drizzle ORM
- Auth: JWT (jsonwebtoken) + bcryptjs
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — DB schema (users, categories, listings, conversations, messages, favorites)
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for API)
- `lib/api-client-react/` — generated React Query hooks (via Orval)
- `lib/api-zod/` — generated Zod schemas (via Orval)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, users, categories, listings, messages, favorites, stats, admin)
- `artifacts/marketplace/src/pages/` — 9 frontend pages
- `artifacts/marketplace/src/components/` — shared UI components

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed hooks + Zod schemas used by both client and server
- JWT auth stored in localStorage; `Authorization: Bearer <token>` header on all authenticated requests
- Images stored as PostgreSQL text[] array (not JSONB) — insert using `ARRAY[$1]` syntax
- Sub-resource endpoints (`/users/:id/listings`, `/categories/:id/listings`) were removed from the spec to avoid Orval naming collisions; use query params on `/listings` instead
- Express 5 wildcard routes use `/{*splat}` syntax

## Product

- Home: hero search + 12-category grid with listing counts + Top Ads carousel + Trending Ads list
- Search: listing grid/list toggle with sidebar filters (category, price range) and district selector
- Listing Detail: image gallery, seller info with Verified badge, Call/Chat CTAs, safety tips
- Post Ad: two-step wizard (category select → form with title, price, district, photos)
- My Account: tabs for My Ads, Favorites, Messages, Settings
- Messages: conversation list + chat window
- Admin: platform stats + listing approval/rejection table
- Public Profile: seller listings grid
- Login/Register: tabbed auth form

## Seed data (default password: `password`)

- admin@ikman.lk (admin role)
- kasun@example.com, nimal@example.com, amali@example.com (user role)
- 12 listings across Vehicles, Property, Electronics, Furniture categories

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- PostgreSQL `images` column is `text[]` array — use `ARRAY[$1]` syntax in raw SQL inserts, NOT `::jsonb` cast
- Run `pnpm run typecheck:libs` after any `lib/db` schema change before typechecking artifacts
- `setLocation()` from wouter must not be called directly during render — always wrap in `useEffect`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
