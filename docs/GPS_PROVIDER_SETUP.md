# GPS Provider Setup

This guide describes the current RENTAUTO provider-ingest contract. Keep provider credentials server-side; never put the provider secret in a browser, mobile bundle, listing, log or public issue.

## Endpoint and authentication

Send HTTPS POST requests to:

```text
${SUPABASE_URL}/functions/v1/rentauto-tracking-ingest
```

Required header:

```text
x-provider-secret: <RENTAUTO_TRACKING_PROVIDER_SECRET>
```

The Edge Function validates this header against the server-side `RENTAUTO_TRACKING_PROVIDER_SECRET`. It is a custom-authenticated endpoint; do not send a user JWT in place of the provider secret.

## Required payload

```json
{
  "provider": "bouncie",
  "device_identifier": "provider-device-id",
  "lat": 45.5017,
  "lng": -73.5673,
  "speed_kmh": 42,
  "heading": 180,
  "accuracy_meters": 8,
  "recorded_at": "2026-12-14T18:30:00.000Z"
}
```

Required fields: `provider`, `device_identifier`, `lat`, `lng`, and `recorded_at`. Optional fields: `speed_kmh`, `heading`, `accuracy_meters`.

**The provider must send the original event timestamp in ISO-8601 format with an explicit timezone (normally UTC/Z).** Missing, invalid, or timezone-free timestamps receive HTTP 400. Never replace a delayed provider event's source time with the server's receipt time: doing so could make an old location appear current.

The database rejects timestamps more than 24 hours old or more than five minutes in the future. Latitude, longitude, speed, heading, accuracy and request size are validated server-side.

## Device and trip lifecycle

- The provider/device pair must already be registered in `rentauto.vehicle_tracking_devices` with `status = 'active'`; use approved host/admin tooling for registration.
- The service-only `public.rentauto_ingest_location` RPC resolves the device and active `rentauto.trip_tracking_sessions` row.
- A location event is stored only while the corresponding trip is `active` and the ping falls inside the active tracking window.
- Outside an active session, the function returns a successful non-recording result; do not retry it as a transient error.
- A missing/invalid provider secret, unregistered device or invalid payload is rejected. Never expose service-role credentials or call the RPC directly from a client.

## Freshness shown to users

The location card polls the source every 60 seconds and re-evaluates freshness locally every 5 seconds. It displays **LIVE** only when the source timestamp is valid, not in the future, and no more than **120 seconds** old. Otherwise it displays **LAST KNOWN**, removes the pulsing live indicator and explains that the map is only the last reported position.

The 120-second threshold is a conservative UI rule (two polling cycles), not a contractual provider SLA. Providers should send timestamped events at least once per minute. If a provider's documented cadence is slower, the UI must remain honest and show the last known position between updates; do not widen the threshold without measured delivery evidence and product approval.

## Provider-specific integration notes

### Bouncie
- Use the provider webhook and map its immutable device identifier to `device_identifier`.
- Translate the original event timestamp and location fields; do not substitute webhook receipt time for event time.

### Geotab
- Use a documented webhook or a controlled pull worker.
- Preserve the source event timestamp when forwarding.

### Teltonika
- Raw Codec 8 over TCP is not accepted directly. Use a maintained translator such as Traccar to decode and forward the JSON contract above.

## Verification boundary

A passing frontend/SQL test does not prove a provider is configured in production. The latest read-only production aggregate recorded zero registered tracking devices and zero location events. Per-trip GPS authorization in PR #48 is candidate code until the approved backend/Edge rollout is completed; do not claim that this candidate gate is active on the shared V1 backend. Complete an authorized provider/host/guest LC1 before launch certification.
