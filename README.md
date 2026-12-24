# LeaveBy

LeaveBy is a Karachi commute-planning MVP built with React, Vite, Tailwind CSS, and Supabase. It uses Photon for location search and OSRM for a road-routing baseline.

## Run locally

1. Install packages:

   ```sh
   npm install
   ```

2. Set the client environment values in a root-level `.env`:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   VITE_GEMINI_API_KEY=your-gemini-api-key
   ```

3. In Supabase, enable Email under **Authentication → Providers**. Turn off **Confirm email** in Auth settings if new accounts should sign in without email verification.

4. Start Vite:

   ```sh
   npm run dev
   ```

## Existing Supabase tables

The app uses the existing `saved_locations`, `departure_history`, and `route_reports` tables without renaming columns or changing RLS. Authenticated users write their own saved places, trip calculations, and commuter reports. The reports feed subscribes to Postgres Changes on `public.route_reports`; enable that table in the `supabase_realtime` publication.

To allow Rickshaw history entries and save exact route coordinates for reliable history reloads, run [`20261225_allow_rickshaw_vehicle.sql`](./supabase/migrations/20261225_allow_rickshaw_vehicle.sql) in the Supabase SQL Editor. The migration is safe to run again after its first execution.

## Estimate notes

- Photon suggestions are biased to Karachi; OSRM provides the driving-distance and duration baseline.
- Vercel production routes Photon autocomplete through the same-origin rewrite in `vercel.json`; local development calls Photon directly.
- Bike, rickshaw, bus, and car times/fare cards use simple illustrative MVP estimates. They are not live operator quotes or public-transit schedules.
- Peak multipliers are applied to the requested arrival time in Asia/Karachi (07:30–10:30 and 17:00–20:30).
- Gemini 3.5 Flash Lite assistant answers in the user's Urdu or Roman Urdu style and should not be treated as live traffic or transit information.

## Gemini key disclosure

`VITE_GEMINI_API_KEY` is bundled into a browser app and is visible to users; it is not a secret. For the hackathon demo, restrict the key to the Gemini API and configure website/referrer restrictions where supported. Do not put a Supabase `service_role` key in any `VITE_` variable.

## Checks

```sh
npm run build
npm run lint
```
