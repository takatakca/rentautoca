# Tracking Lifecycle (Privacy by Design)

Rentauto tracking is gated on trip state. A device may send provider pings continuously, but the database stores and exposes location events only while the matching rental trip is `active`.

## Data lifecycle

1. Before check-in, no location event is stored, even if a registered device sends a ping.
2. At check-in, `rentauto-trip-transition` opens a `rentauto.trip_tracking_sessions` row with an active status and start time.
3. During an active trip, `rentauto-tracking-ingest` validates the provider secret. The service-only `public.rentauto_ingest_location` RPC resolves the registered device and active session, checks the trip is `active` and the timestamp/payload is valid, then inserts into `rentauto.vehicle_location_events`.
4. Starting check-out changes the trip status from `active` to `check_out_pending`. The active session row remains until check-out is completed, but ingestion rejects new pings because the trip is no longer `active`, and the location-event RLS policy no longer permits reads. `TripDetail` therefore hides the live-location card during `check_out_pending` so cached last-known coordinates are not presented as live.
5. Completing check-out changes the trip to `completed` and ends the tracking session. Further pings are not stored until another trip becomes active.

## Privacy rules

- Guests receive a tracking disclosure on the vehicle listing and during check-in.
- Authenticated guests can read location events for their own active trip.
- The host of the rented vehicle can read those events during that active trip.
- Admin access is limited by the same explicit active-trip policy.
- Location is not stored or exposed outside an active trip.
- Retention and deletion schedules require privacy-officer/legal approval; this document does not authorize a purge job.

## Tables

| Schema and table | Purpose |
|---|---|
| `rentauto.vehicle_tracking_devices` | Provider/device to vehicle mapping and device status |
| `rentauto.trip_tracking_sessions` | Active/ended tracking window for a trip |
| `rentauto.vehicle_location_events` | Stored location events linked to trip and vehicle |

## Realtime location card

The Supabase client in `src/integrations/supabase/client.ts` sets its default PostgREST schema to `rentauto`, so `supabase.from("vehicle_location_events")` reads from that schema.

`LiveLocationCard` subscribes to INSERT events on:

```ts
supabase
  .channel(`location-${tripId}`)
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "rentauto",
      table: "vehicle_location_events",
      filter: `trip_id=eq.${tripId}`,
    },
    handler,
  )
  .subscribe();
```

For Postgres Changes on a non-public schema, the table must be in the `supabase_realtime` publication. The subscribing role must have `USAGE` on the schema and `SELECT` on the table, with RLS enabled and a policy that constrains visible rows. Do not grant anonymous table SELECT merely to make Realtime work. See the [Supabase private-schema requirements](https://supabase.com/docs/guides/realtime/postgres-changes#private-schemas).

**Read-only shared V1 verification on 2026-12-14:** `rentauto.vehicle_location_events` is in `supabase_realtime`; `authenticated` has schema USAGE and table SELECT, `anon` has schema USAGE but no table SELECT, and RLS is enabled. Its SELECT policy restricts visibility to an authenticated guest on the active trip, the host of that trip's vehicle, or an admin. `rentauto.trip_tracking_sessions` is not in the publication, which is not required by this card. This is evidence about the observed shared V1 project only; it does not establish the topology or migration state of the separate Coolify target.

## Verification boundary

The UI's Realtime event invalidates the trip-scoped query; the query still reads authoritative rows through the `rentauto` schema and is subject to the same RLS policy. If Realtime is unavailable, the card retains its 60-second polling fallback. The card is rendered only while the trip is `active`; it is hidden as soon as check-out begins. A green frontend test does not prove the production publication, policies, or Coolify deployment; verify those independently before certification.


## GPS freshness status (UI contract)

- The card polls its query every 60 seconds and re-evaluates the badge locally every 5 seconds, so the label changes promptly when the source event crosses the freshness threshold.
- The green pulsing **LIVE** label is allowed only when the latest provider event has a valid source `recorded_at` timestamp that is not in the future and is no more than 120 seconds old.
- After 120 seconds, or when the timestamp is invalid/future, the card changes to **LAST KNOWN**, removes the live pulse, and explicitly says the map is only the last reported position.
- The 120-second window is a conservative UI freshness rule (two refresh cycles), not a provider delivery SLA. No GPS provider cadence is currently guaranteed by the provider setup contract. Integrations should send source-timestamped pings at least once per minute; do not widen the live window to conceal delayed or missing pings.
- `rentauto-tracking-ingest` now requires the provider's original timezone-aware `recorded_at`; it no longer substitutes server receipt time. The database still rejects timestamps more than 24 hours old or more than five minutes in the future. A delayed ping may be stored as history during an active trip, but it must never be presented as live.
