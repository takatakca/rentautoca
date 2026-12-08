#!/usr/bin/env bash
set -euo pipefail
[[ "$PGDATABASE" == rentauto_privacy_ci ]] || exit 2
psql -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE ROLE service_role BYPASSRLS;
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE SCHEMA rentauto;
INSERT INTO auth.users VALUES ('00000000-0000-4000-8000-000000000001');
SQL
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261208001500_rentauto_privacy_rights_intake.sql
psql -X -v ON_ERROR_STOP=1 <<'SQL'
SET ROLE service_role;
INSERT INTO rentauto.privacy_requests(auth_user_id,request_type,message,receipt_code)
VALUES ('00000000-0000-4000-8000-000000000001','access','Please provide my account data','RA-TEST-000000000001');
RESET ROLE;
DO $$
BEGIN
 IF (SELECT count(*) FROM rentauto.privacy_request_events) <> 1 THEN
  RAISE EXCEPTION 'receipt event must be atomic with request';
 END IF;
 IF has_table_privilege('anon','rentauto.privacy_requests','SELECT,INSERT,UPDATE,DELETE') THEN
  RAISE EXCEPTION 'anon has direct privacy request access';
 END IF;
 IF has_table_privilege('authenticated','rentauto.privacy_requests','SELECT,INSERT,UPDATE,DELETE') THEN
  RAISE EXCEPTION 'authenticated has direct privacy request access';
 END IF;
 IF NOT has_schema_privilege('service_role','rentauto','USAGE') THEN
  RAISE EXCEPTION 'service role cannot use rentauto schema';
 END IF;
 IF NOT has_table_privilege('service_role','rentauto.privacy_requests','INSERT') THEN
  RAISE EXCEPTION 'service role cannot submit requests';
 END IF;
END $$;
SET ROLE service_role;
INSERT INTO rentauto.privacy_consent_events(auth_user_id,purpose,decision)
VALUES
 ('00000000-0000-4000-8000-000000000001','optional_analytics','withdrawn'),
 ('00000000-0000-4000-8000-000000000001','optional_marketing','withdrawn'),
 ('00000000-0000-4000-8000-000000000001','optional_personalization','withdrawn');
RESET ROLE;
DO $$ BEGIN
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE decision='withdrawn') <> 3 THEN
  RAISE EXCEPTION 'all optional withdrawals were not persisted';
 END IF;
END $$;
SELECT 'PRIVACY SQL SMOKE PASSED';
SQL
