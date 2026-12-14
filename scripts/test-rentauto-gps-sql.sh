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
INSERT INTO rentauto.trips VALUES
  ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000002','active'),
  ('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000002','confirmed'),
  ('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000002','completed'),
  ('00000000-0000-4000-8000-000000000013','00000000-0000-4000-8000-000000000002','cancelled');
INSERT INTO rentauto.vehicle_tracking_devices VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000004','test','device','active',NULL,NULL);
INSERT INTO rentauto.trip_tracking_sessions VALUES ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000004','active',now());
SQL
for migration in 20261207184500_rentauto_trip_gps_authorization 20261207191000_rentauto_gps_guest_authorization 20261207204200_rentauto_gps_handoff_authority; do
  psql -X -v ON_ERROR_STOP=1 -f "supabase/migrations/${migration}.sql"
done
psql -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$ BEGIN
 IF (public.rentauto_ingest_location('test','device',45,-73)->>'recorded')::boolean IS DISTINCT FROM false THEN RAISE EXCEPTION 'initial refusal failed'; END IF;
 IF position(
      'FOR UPDATE'
      IN pg_get_functiondef('public.rentauto_my_gps_authorization(uuid,boolean)'::regprocedure)
    ) = 0 THEN
   RAISE EXCEPTION 'GPS authorization must lock the trip lifecycle row';
 END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
SET ROLE authenticated;
SELECT public.rentauto_my_gps_authorization('00000000-0000-4000-8000-000000000001',true);
-- A pre-rental confirmed trip may be granted so consent can be prepared for check-in.
SELECT public.rentauto_my_gps_authorization('00000000-0000-4000-8000-000000000011',true);
-- A finished or cancelled trip must not accept a new/re-enabled GPS grant.
DO $gps$
BEGIN
  BEGIN
    PERFORM public.rentauto_my_gps_authorization('00000000-0000-4000-8000-000000000012',true);
    RAISE EXCEPTION 'completed trip GPS grant unexpectedly allowed';
  EXCEPTION WHEN SQLSTATE '22023' THEN
    IF SQLERRM <> 'gps_authorization_not_available' THEN RAISE; END IF;
  END;
  BEGIN
    PERFORM public.rentauto_my_gps_authorization('00000000-0000-4000-8000-000000000013',true);
    RAISE EXCEPTION 'cancelled trip GPS grant unexpectedly allowed';
  EXCEPTION WHEN SQLSTATE '22023' THEN
    IF SQLERRM <> 'gps_authorization_not_available' THEN RAISE; END IF;
  END;
  IF public.rentauto_my_gps_authorization('00000000-0000-4000-8000-000000000012',false) IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'completed trip GPS withdrawal failed';
  END IF;
END
$gps$;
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
 IF (SELECT granted FROM rentauto.trip_gps_authorizations WHERE trip_id = '00000000-0000-4000-8000-000000000001') IS DISTINCT FROM false THEN RAISE EXCEPTION 'reactivation failed'; END IF;
 IF has_table_privilege('authenticated','rentauto.trip_gps_authorizations','INSERT,UPDATE,DELETE') OR has_table_privilege('anon','rentauto.trip_gps_authorizations','SELECT,INSERT,UPDATE,DELETE') THEN RAISE EXCEPTION 'authorization table exposed'; END IF;
 IF has_function_privilege('authenticated','public.rentauto_set_gps_authorization(uuid,boolean)','EXECUTE') THEN RAISE EXCEPTION 'setter exposed'; END IF;
END $$;
SQL
# Concurrent revocation: hold transaction open until PostgreSQL confirms blocking.
psql -X -v ON_ERROR_STOP=1 -c "SELECT public.rentauto_set_gps_authorization('00000000-0000-4000-8000-000000000001',true)"
tmp=$(mktemp -d)
mkfifo "$tmp/control"
exec 3<>"$tmp/control"
PGAPPNAME=gps_revoke psql -X -qAt -v ON_ERROR_STOP=1 <"$tmp/control" >"$tmp/revoke" &
rev=$!
ing=
trap 'kill "$rev" ${ing:-} 2>/dev/null || true; exec 3>&-; rm -rf "$tmp"' EXIT
printf '%s\n' "BEGIN;" "SELECT public.rentauto_set_gps_authorization('00000000-0000-4000-8000-000000000001',false);" "SELECT 'ready';" >&3
for i in $(seq 1 100); do
  grep -qx ready "$tmp/revoke" && break
  sleep 0.1
done
grep -qx ready "$tmp/revoke"
PGAPPNAME=gps_ingest psql -X -At -v ON_ERROR_STOP=1 -c "SELECT public.rentauto_ingest_location('test','device',45,-73)->>'recorded'" >"$tmp/result" &
ing=$!
blocked=false
for i in $(seq 1 100); do
  blocked=$(psql -X -At -v ON_ERROR_STOP=1 -c "SELECT EXISTS (SELECT 1 FROM pg_stat_activity a JOIN pg_stat_activity b ON b.pid = ANY(pg_blocking_pids(a.pid)) WHERE a.application_name='gps_ingest' AND b.application_name='gps_revoke')")
  [[ "$blocked" == t ]] && break
  sleep 0.1
done
[[ "$blocked" == t ]]
printf '%s\n' "COMMIT;" '\q' >&3
wait "$rev"
wait "$ing"
[[ "$(cat "$tmp/result")" == false ]]
echo "GPS smoke scenarios passed (blocking verified)"
