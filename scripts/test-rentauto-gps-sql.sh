#!/usr/bin/env bash
set -euo pipefail
# Disposable PostgreSQL database only.
[[ "$PGDATABASE" == rentauto_gps_ci ]] || exit 2
psql -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA rentauto; CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
CREATE TABLE rentauto.trips(id uuid PRIMARY KEY, guest_id uuid, status text);
CREATE TABLE rentauto.vehicle_tracking_devices(id uuid PRIMARY KEY, car_id uuid, provider text, device_identifier text, status text, last_seen_at timestamptz, updated_at timestamptz);
CREATE TABLE rentauto.trip_tracking_sessions(trip_id uuid, car_id uuid, status text, started_at timestamptz);
CREATE TABLE rentauto.vehicle_location_events(trip_id uuid, car_id uuid, lat numeric, lng numeric, speed_kmh numeric, heading numeric, accuracy_meters numeric, source text, recorded_at timestamptz);
CREATE TABLE rentauto.trip_handoff_snapshots(trip_id uuid, phase text, submitted_by uuid, tracking_consent_at timestamptz);
INSERT INTO rentauto.trips VALUES ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','active');
INSERT INTO rentauto.vehicle_tracking_devices VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000004','test','device','active',NULL,NULL);
INSERT INTO rentauto.trip_tracking_sessions VALUES ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000004','active',now());
SQL
for migration in 20261207184500_rentauto_trip_gps_authorization 20261207191000_rentauto_gps_guest_authorization 20261207204200_rentauto_gps_handoff_authority; do
  psql -X -v ON_ERROR_STOP=1 -f "supabase/migrations/${migration}.sql"
done
psql -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$ BEGIN
 IF (public.rentauto_ingest_location('test','device',45,-73)->>'recorded')::boolean IS DISTINCT FROM false THEN RAISE EXCEPTION 'initial refusal failed'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
SET ROLE authenticated;
SELECT public.rentauto_my_gps_authorization('00000000-0000-4000-8000-000000000001',true);
RESET ROLE;
DO $$ BEGIN
 IF (public.rentauto_ingest_location('test','device',45,-73)->>'recorded')::boolean IS DISTINCT FROM true THEN RAISE EXCEPTION 'authorization failed'; END IF;
END $$;
SET ROLE authenticated;
SELECT public.rentauto_my_gps_authorization('00000000-0000-4000-8000-000000000001',false);
RESET ROLE;
DO $$ BEGIN
 IF (public.rentauto_ingest_location('test','device',45,-73)->>'recorded')::boolean IS DISTINCT FROM false THEN RAISE EXCEPTION 'revocation failed'; END IF;
END $$;
INSERT INTO rentauto.trip_handoff_snapshots VALUES ('00000000-0000-4000-8000-000000000001','check_in','00000000-0000-4000-8000-000000000002',now());
DO $$ BEGIN
 IF (SELECT granted FROM rentauto.trip_gps_authorizations) IS DISTINCT FROM false THEN RAISE EXCEPTION 'reactivation failed'; END IF;
 IF has_function_privilege('authenticated','public.rentauto_set_gps_authorization(uuid,boolean)','EXECUTE') THEN RAISE EXCEPTION 'setter exposed'; END IF;
END $$;
SQL
# Concurrent revocation holds row lock while ingestion waits.
psql -X -v ON_ERROR_STOP=1 -c "SELECT public.rentauto_set_gps_authorization('00000000-0000-4000-8000-000000000001',true)"
psql -X -v ON_ERROR_STOP=1 -c "BEGIN; SELECT public.rentauto_set_gps_authorization('00000000-0000-4000-8000-000000000001',false); SELECT pg_sleep(4); COMMIT;" &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
result=$(psql -X -At -v ON_ERROR_STOP=1 -c "SELECT public.rentauto_ingest_location('test','device',45,-73)->>'recorded'")
wait "$pid"
trap - EXIT
[[ "$result" == false ]]
echo "GPS smoke scenarios passed"
