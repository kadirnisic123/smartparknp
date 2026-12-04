# AGENTS.md — Smart Park

**Continue from [PLAN.md](./PLAN.md).** Milestone 1 (the product surface) is complete. The next milestone is 2 (data model and seed).

## Architecture
- Next.js 16 App Router on Netlify. Server code belongs in route handlers and server actions. Do not add a separate Netlify Server, because the Next.js runtime takes all routes.
- Persistence (planned): Netlify Database through `@netlify/database` and Drizzle (`db/schema.ts`). Auth (planned): Netlify Identity. Do not use Supabase, localStorage or in-memory stores for app data.
- **Data seam:** UI code reads data only through `src/lib/data.ts`. Today it returns `src/lib/fixtures.ts`. Milestone 2 replaces the function bodies with DB queries and keeps the signatures.
- `src/lib/availability.ts` is pure, so client components can import it without pulling in the fixtures.

## Key directories
- `src/app` — routes. `/parking/[slug]` is statically generated from `getLocations()`.
- `src/components/lot` — `lot-svg.tsx` renders the layout from `LotLayout` and `ParkingSpace.x/y/w/h` (viewBox units). `lot-viewer.tsx` owns selection and reservation state. `reservation-panel.tsx` holds the wizard and the reservation card.
- `src/components/map` — Leaflet is client-only, loaded with `next/dynamic` in `map-client.tsx`. Leaflet CSS is imported in the root layout.
- `src/lib` — `format.ts` (RSD, DD.MM.YYYY, 24h, Europe/Belgrade), `pricing.ts` (price and commission), `reservation.ts` (draft window, opening-hours checks, statuses), `validation.ts` (plates, email, password).

## Conventions
- All UI copy is Serbian Latin. Use helpers from `format.ts` for money, dates and times, and never `toLocaleString` with defaults.
- Design tokens live in `globals.css` `@theme` (`navy`, `brand`, `ok`, `warn`, `danger`, `canvas`, `surface`, `ink`, `muted`, `line`). Component classes: `.btn`, `.btn-primary`, `.btn-dark`, `.btn-outline`, `.btn-ghost`, `.btn-sm`, `.input`, `.label`, `.panel`, `.eyebrow`, `.plate`. Keep corners small (4–8px), avoid gradients and emoji icons, and use Lucide.
- Time-dependent UI uses `useNow()` (null on first render) to avoid hydration mismatches.
- Status colours: green available, red occupied, amber reserved, blue selected or the user's own space.

## Non-obvious decisions
- Demo locations are deliberately labelled "Demo" with approximate coordinates. Do not present them as real facilities.
- Fixture space statuses are generated deterministically from a hash. Never use `Math.random()` for statuses or statistics.
- Reservation and physical occupancy are separate concepts. A reservation never marks a space `occupied`. Only arrival (operator or hardware) does.
- Server must recompute price and validate availability. Client values are previews only.
- TypeScript is pinned to 5.9 because Next's build-time type check doesn't support TS 7 yet.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
