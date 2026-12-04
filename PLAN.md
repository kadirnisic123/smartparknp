# Smart Park — Product Roadmap

Smart Park is a parking discovery and reservation platform for Novi Pazar with separate driver, operator and administrator experiences. It ships in small milestones. Each one can be released and demoed by itself.

## Platform decisions

- **Hosting:** Netlify (Next.js App Router, built with the Netlify Next.js runtime). Server logic runs in Next.js route handlers and server actions.
- **Database:** Netlify Database (managed PostgreSQL) through `@netlify/database` and Drizzle ORM. The schema lives in `db/schema.ts`, and migrations are generated at deploy time.
- **Authentication:** Netlify Identity (`@netlify/identity`) for registration, login, logout, password reset and persistent sessions. Roles (`customer`, `operator`, `admin`) are stored in `app_metadata.authorization.roles` and in `profiles.role`. Every server route checks the role, not just the UI.
- **Realtime:** Server-Sent Events from a Next.js route that streams space-status changes (Postgres `LISTEN/NOTIFY`). Clients reconnect with back-off and fall back to 10 s polling. Subscriptions are cleaned up on unmount.
- **Maps:** Leaflet with OpenStreetMap tiles (already in use).

> The original brief named Supabase and Vercel. The project runs on Netlify, so the Netlify equivalents above take their place. The data access layer (`src/lib/data.ts`) is the only seam that changes. If you need Supabase specifically, swap that layer and the auth helper.

## Milestones

### 1. Product surface ✅ (live)
- Homepage with hero, live map preview, availability statistics, how-it-works, locations list, operator pitch and footer.
- Parking discovery: map, search, filters (availability, price, distance, type), sorting, geolocation, detail panel.
- Interactive 2D parking layout: lanes, driving direction, entrance and exit, cars in occupied bays, space numbers, accessible and EV bays, keyboard selection.
- Reservation flow: space → duration (30 min / 1 h / 2 h / 3 h / custom) → arrival time → vehicle (saved or new plate, validated) → summary → confirm. Also covers cancellation with a confirmation dialog, an arrival countdown and automatic expiry.
- Login and registration screens with full client validation.
- All data comes from `src/lib/fixtures.ts` through `src/lib/data.ts` (clearly marked demo locations).

### 2. Data model and seed
- Drizzle schema for `profiles`, `vehicles`, `operators`, `parking_locations`, `parking_spaces` (with `layout_position` jsonb), `reservations`, `parking_sessions`, `payments`, `hardware_events`, `activity_logs`, plus `platform_settings` (commission %, pending TTL, cancellation policy).
- Foreign keys, indexes (`reservations(parking_space_id, start_time)`, `reservations(user_id)`, `parking_spaces(parking_location_id)`), check constraints on statuses, prices and time ranges.
- **Double-booking protection:** a `btree_gist` exclusion constraint on `(parking_space_id, tstzrange(start_time, end_time))` for reservations in `pending|confirmed|active`. Reservations are created inside a transaction that locks the space row (`SELECT … FOR UPDATE`).
- Seed script that loads the same demo locations, layouts, demo customers, operators and reservations in mixed statuses.
- Swap `src/lib/data.ts` from fixtures to queries. Homepage stats become database aggregates.

### 3. Accounts and roles
- Netlify Identity signup, login, logout, password reset and session persistence. Profile row created on the signup event.
- Role-aware middleware for `/nalog`, `/operater`, `/admin`, plus server-side guards in every route handler.
- Documented demo account setup (accounts created by the seed or an invite script, with no credentials in code).

### 4. Reservation engine (server)
- `POST /api/reservations`: validates the space, opening hours and duration, computes the price on the server (client prices are ignored), applies the exclusion constraint and writes a `payments` row (pay at location, 10% commission split).
- Cancel endpoint with the policy (free until vehicle entry). A scheduled Netlify Function expires pending and no-show reservations.
- Rate limiting on reservation creation.

### 5. Customer dashboard
- Sidebar: Pregled, Pronađi parking, Moje rezervacije, Aktivno parkiranje, Istorija, Moja vozila, Podešavanja.
- Active and upcoming reservation cards, totals (reservations, parking hours), vehicle CRUD and profile settings.
- Active parking session with a live timer based on the server `entry_time`, plus the current estimated price.

### 6. Realtime availability
- SSE stream per location and a platform-wide summary. Wire it into the layout viewer, discovery list and map, homepage stats and dashboards. Handle reconnects.

### 7. Operator dashboard
- Scoped to the operator's own locations: overview KPIs (spaces, occupancy, today's reservations, estimated revenue), location and space management (prices, hours, availability), reservation inbox with plate search, arrival confirmation, exit registration, authorised cancellation, manual occupancy override on the live layout, and an activity log.

### 8. Hardware abstraction and simulator
- A `HardwareGateway` interface (barrier, LPR camera, occupancy sensor) with a `SimulatedGateway` implementation. The simulator panel, labelled as simulated, covers vehicle arrival, plate recognition, barrier opening, entry, departure and sensor changes. Every event is written to `hardware_events` and drives `parking_sessions` (separate from reservations).

### 9. Administrator dashboard
- Pregled, Korisnici (search, roles, suspend), Operateri (register, assign locations, access), Parking lokacije (create and edit, layout editor for adding, moving and deactivating spaces), Rezervacije (search, filter, details), Finansije (commission and operator revenue), Aktivnosti, Podešavanja (commission %, policies).

### 10. Hardening and launch
- RLS-equivalent checks in the data layer (customers see only their own rows, operators only their locations), input sanitisation, error boundaries, empty and loading states everywhere, accessibility pass and a responsive QA pass.
