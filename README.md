# Smart Park

Smart Park helps drivers in Novi Pazar, Serbia find parking and book it before they arrive. Drivers find a location on the map, open its 2D layout, pick a free space and reserve it for a chosen time. Operators and administrators get their own dashboards in later milestones. The interface is in Serbian Latin, prices are in RSD, dates use DD.MM.YYYY and times use the 24-hour clock in the Europe/Belgrade time zone.

## What works today

- **Homepage** (`/`): map preview of Novi Pazar, availability statistics, how-it-works steps, a locations list and an operator section.
- **Parking discovery** (`/parking`): search, filters, sorting, "use my location", map markers and a detail panel. The URL can be shared with `?lokacija=<slug>`.
- **Parking layout and reservation** (`/parking/<slug>`): an interactive SVG layout with a full reservation flow, cancellation, an arrival countdown and automatic expiry.
- **Login and registration** (`/prijava`, `/registracija`): validated forms. Accounts are switched on in milestone 3.

All locations are **demonstration facilities**. Their map coordinates are approximate and do not represent real parking lots. For now, reservations live only in the open page and are not saved.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4 with a small custom design system (`src/app/globals.css`)
- Leaflet with OpenStreetMap through `react-leaflet`
- Lucide icons
- Hosted on Netlify. Netlify Database (Postgres + Drizzle) and Netlify Identity are planned (see `PLAN.md`)

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000
# or, with Netlify platform emulation:
netlify dev --port 8889
```

Copy `.env.example` to `.env` when the later milestones need it. Milestone 1 needs no variables.

## Project structure

```
src/app/                  routes (/, /parking, /parking/[slug], /prijava, /registracija)
src/components/site/      header, footer, logo
src/components/map/       Leaflet map (client-only)
src/components/discovery/ discovery list, filters, detail panel
src/components/lot/       SVG parking layout, reservation wizard, reservation card
src/components/auth/      auth forms
src/lib/                  types, data access, fixtures, formatting, pricing, validation
```

## Roadmap

See [PLAN.md](./PLAN.md). Next up are the data model and seed (Netlify Database with double-booking protection at the database level), then accounts and roles, the server-side reservation engine, the customer dashboard, realtime availability, the operator dashboard, the hardware simulator and the admin dashboard.
