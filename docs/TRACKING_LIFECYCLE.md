# Tracking Lifecycle (Privacy by Design)

Rentauto tracking is gated on trip state. A device may send provider pings continuously, but the database stores and exposes location events only while the matching rental trip is active.

## Data lifecycle

1. Before check-in, no location event is stored, even if a registered device sends a ping.
2. At check-in, `rentauto-trip-transition` opens a `rentauto.trip_tracking_sessions` row with an active status and start time.
3. During an active trip, `rentauto-tracking-ingest` validates the provider secret. The service-only `public.rentauto_ingest_location` RPC resolves the registered device and active session, checks the trip is active and the timestamp/payload is valid, then inserts into `rentauto.vehicle_location_events`.
4. At check-out, `rentauto-trip-transition` closes the tracking session.
5. After check-out, further pings are not stored until another trip becomes active.

## Privacy rules

- Guests receive a tracking disclosure on the vehicle listing and during check-in.
- Authenticated guests can read location events for their own active trip.
- The host of the rented vehicle can read those events during that active trip.
- Admin access is limited by the same explicit active-trip policy.
- Location is not stored outside an active tracking session.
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

For Postgres Changes on a non-public schema, the table must be included in the `supabase_realtime` publication, the subscribing role must have SELECT permission, and RLS must constrain visible rows. Do not grant anonymous access merely to make Realtime work.

**Read-only shared V1 verification on 2026-12-14:** `rentauto.vehicle_location_events` is in `supabase_realtime`; `authenticated` has SELECT, `anon` does not, and RLS is enabled. Its SELECT policy restricts visibility to an authenticated guest on the active trip, the host of that trip's vehicle, or an admin. `rentauto.trip_tracking_sessions` is not in the publication, which is not required by this card. This is evidence about the observed shared V1 project only; it does not establish the topology or migration state of the separate Coolify target.

## Verification boundary

The UI's Realtime event invalidates the trip-scoped query; the query still reads the authoritative rows through the `rentauto` schema and is subject to the same RLS policy. If Realtime is unavailable, the card retains its 60-second polling fallback. A green frontend test does not prove the production publication, policies, or Coolify deployment; verify those independently before certification.
