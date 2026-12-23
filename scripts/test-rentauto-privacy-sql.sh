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
CREATE TYPE rentauto.app_role AS ENUM ('admin','host','guest');
CREATE TABLE rentauto.account_roles(auth_user_id uuid NOT NULL, role rentauto.app_role NOT NULL);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT null::uuid $$;
CREATE FUNCTION rentauto.has_role(p_role rentauto.app_role,p_user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT (auth.uid() IS NULL OR p_user_id = auth.uid())
 AND EXISTS(SELECT 1 FROM rentauto.account_roles r WHERE r.auth_user_id=p_user_id AND r.role=p_role)
$$;
INSERT INTO auth.users VALUES
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003'),
 ('00000000-0000-4000-8000-000000000005');
INSERT INTO rentauto.account_roles VALUES ('00000000-0000-4000-8000-000000000002','admin');
SQL
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261208001500_rentauto_privacy_rights_intake.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261208030000_rentauto_privacy_admin_workflow.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261208032000_rentauto_visitor_consent_ledger.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261208032500_rentauto_consent_denial_decision.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261212090000_rentauto_consent_write_bounds.sql
psql -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261212140000_rentauto_consent_ordering.sql
psql -X -v ON_ERROR_STOP=1 <<'SQL'
SET ROLE service_role;
INSERT INTO rentauto.privacy_requests(auth_user_id,request_type,message,receipt_code)
VALUES ('00000000-0000-4000-8000-000000000001','access','Please provide my account data','RA-TEST-000000000001');
RESET ROLE;
SELECT rentauto.admin_update_privacy_request(
 (SELECT id FROM rentauto.privacy_requests WHERE receipt_code='RA-TEST-000000000001'),
 'fulfilled','Verified export delivered','00000000-0000-4000-8000-000000000002'
);
DO $$
BEGIN
 IF (SELECT count(*) FROM rentauto.privacy_request_events) <> 2 THEN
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
 IF has_function_privilege('authenticated','rentauto.admin_update_privacy_request(uuid,text,text,uuid)','EXECUTE') THEN
  RAISE EXCEPTION 'admin workflow RPC exposed to authenticated clients';
 END IF;
 IF (SELECT status FROM rentauto.privacy_requests WHERE receipt_code='RA-TEST-000000000001') <> 'fulfilled' THEN
  RAISE EXCEPTION 'admin status update not persisted';
 END IF;
 IF (SELECT handled_at FROM rentauto.privacy_requests WHERE receipt_code='RA-TEST-000000000001') IS NULL THEN
  RAISE EXCEPTION 'handled timestamp missing';
 END IF;
END $$;
DO $$
BEGIN
 PERFORM rentauto.admin_update_privacy_request(
  (SELECT id FROM rentauto.privacy_requests WHERE receipt_code='RA-TEST-000000000001'),
  'declined','unauthorized','00000000-0000-4000-8000-000000000001'
 );
 RAISE EXCEPTION 'non-admin update unexpectedly succeeded';
EXCEPTION WHEN insufficient_privilege THEN
 NULL;
END $$;
DO $$
BEGIN
 PERFORM rentauto.admin_update_privacy_request(
  (SELECT id FROM rentauto.privacy_requests WHERE receipt_code='RA-TEST-000000000001'),
  'declined','','00000000-0000-4000-8000-000000000002'
 );
 RAISE EXCEPTION 'terminal status without handler note unexpectedly succeeded';
EXCEPTION WHEN SQLSTATE '22023' THEN
 NULL;
END $$;
DO $$ BEGIN
 IF (SELECT status FROM rentauto.privacy_requests WHERE receipt_code='RA-TEST-000000000001') <> 'fulfilled' THEN
  RAISE EXCEPTION 'invalid terminal update changed request status';
 END IF;
 IF (SELECT count(*) FROM rentauto.privacy_request_events) <> 2 THEN
  RAISE EXCEPTION 'invalid terminal update wrote an audit event';
 END IF;
END $$;
SET ROLE service_role;
INSERT INTO rentauto.privacy_consent_events(auth_user_id,visitor_id,purpose,decision,source)
VALUES
 ('00000000-0000-4000-8000-000000000001','33333333-3333-4333-8333-333333333333','optional_analytics','withdrawn','privacy-center'),
 ('00000000-0000-4000-8000-000000000001','33333333-3333-4333-8333-333333333333','optional_marketing','withdrawn','privacy-center'),
 ('00000000-0000-4000-8000-000000000001','33333333-3333-4333-8333-333333333333','optional_personalization','withdrawn','privacy-center'),
 (NULL,'22222222-2222-4222-8222-222222222222','optional_analytics','denied','global-preferences'),
 (NULL,'22222222-2222-4222-8222-222222222222','optional_marketing','denied','global-preferences'),
 (NULL,'22222222-2222-4222-8222-222222222222','optional_personalization','denied','global-preferences'),
 ('00000000-0000-4000-8000-000000000001','33333333-3333-4333-8333-333333333333','optional_analytics','granted','global-preferences'),
 ('00000000-0000-4000-8000-000000000001','33333333-3333-4333-8333-333333333333','optional_marketing','granted','global-preferences'),
 ('00000000-0000-4000-8000-000000000001','33333333-3333-4333-8333-333333333333','optional_personalization','granted','global-preferences');
RESET ROLE;
SET ROLE service_role;
INSERT INTO rentauto.privacy_consent_events(auth_user_id,visitor_id,purpose,decision,source)
VALUES ('00000000-0000-4000-8000-000000000003','44444444-4444-4444-8444-444444444444','optional_analytics','withdrawn','privacy-center');
RESET ROLE;
DELETE FROM auth.users WHERE id='00000000-0000-4000-8000-000000000003';
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM rentauto.privacy_consent_events
   WHERE auth_user_id IS NULL AND visitor_id='44444444-4444-4444-8444-444444444444') THEN
  RAISE EXCEPTION 'consent event did not survive account deletion';
 END IF;
END $$;
DO $$ BEGIN
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE decision='withdrawn') <> 4 THEN
  RAISE EXCEPTION 'all optional withdrawals were not persisted';
 END IF;
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE decision='denied' AND auth_user_id IS NULL AND visitor_id='22222222-2222-4222-8222-222222222222') <> 3 THEN
  RAISE EXCEPTION 'anonymous refusal was not persisted';
 END IF;
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE decision='granted' AND auth_user_id IS NOT NULL AND visitor_id='33333333-3333-4333-8333-333333333333') <> 3 THEN
  RAISE EXCEPTION 'authenticated grant was not persisted';
 END IF;
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE decision='withdrawn' AND visitor_id='33333333-3333-4333-8333-333333333333') <> 3 THEN
  RAISE EXCEPTION 'subsequent withdrawal was not persisted for the same visitor';
 END IF;
END $$;
-- New bounded ledger tests: disposable PostgreSQL only.
DO $$
BEGIN
 IF has_function_privilege('anon','rentauto.record_optional_consent_bounded(uuid,uuid,text,text)','EXECUTE')
 OR has_function_privilege('authenticated','rentauto.record_optional_consent_bounded(uuid,uuid,text,text)','EXECUTE') THEN
  RAISE EXCEPTION 'bounded consent RPC exposed to public clients';
 END IF;
 IF NOT has_function_privilege('service_role','rentauto.record_optional_consent_bounded(uuid,uuid,text,text)','EXECUTE') THEN
  RAISE EXCEPTION 'service role cannot record bounded consent';
 END IF;
 IF has_function_privilege('anon','rentauto.record_optional_consent_ordered(uuid,uuid,text,text,text)','EXECUTE')
 OR has_function_privilege('authenticated','rentauto.record_optional_consent_ordered(uuid,uuid,text,text,text)','EXECUTE')
 OR has_function_privilege('anon','rentauto.optional_consent_revision(uuid,uuid)','EXECUTE')
 OR has_function_privilege('authenticated','rentauto.optional_consent_revision(uuid,uuid)','EXECUTE') THEN
  RAISE EXCEPTION 'ordered consent RPC exposed to public clients';
 END IF;
 IF NOT has_function_privilege('service_role','rentauto.record_optional_consent_ordered(uuid,uuid,text,text,text)','EXECUTE')
 OR NOT has_function_privilege('service_role','rentauto.optional_consent_revision(uuid,uuid)','EXECUTE') THEN
  RAISE EXCEPTION 'service role cannot access ordered consent RPCs';
 END IF;
END $$;
SET ROLE service_role;
DO $$
DECLARE
 visitor uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
BEGIN
 FOR i IN 1..10 LOOP
  IF NOT rentauto.record_optional_consent_bounded(visitor,NULL,'denied','global-preferences') THEN
   RAISE EXCEPTION 'visitor quota prematurely exhausted';
  END IF;
 END LOOP;
 IF rentauto.record_optional_consent_bounded(visitor,NULL,'denied','global-preferences') THEN
  RAISE EXCEPTION 'visitor refusal quota bypassed';
 END IF;
 IF rentauto.record_optional_consent_bounded(visitor,NULL,'granted','global-preferences') THEN
  RAISE EXCEPTION 'legacy revisionless grant accepted';
 END IF;
 IF rentauto.record_optional_consent_ordered(visitor,NULL,'granted','global-preferences',rentauto.optional_consent_revision(visitor,NULL)) <> 'accepted' THEN
  RAISE EXCEPTION 'separate grant budget was consumed by refusal events';
 END IF;
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE visitor_id=visitor) <> 33 THEN
  RAISE EXCEPTION 'visitor refusal/grant quotas not atomic';
 END IF;
 IF (SELECT count(DISTINCT purpose) FROM rentauto.privacy_consent_events WHERE visitor_id=visitor) <> 3 THEN
  RAISE EXCEPTION 'consent batch missing purposes';
 END IF;
 IF NOT rentauto.record_optional_consent_bounded('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',NULL,'withdrawn','global-preferences') THEN
  RAISE EXCEPTION 'independent visitor incorrectly limited';
 END IF;
END $$;
DO $$
DECLARE
 account uuid := '00000000-0000-4000-8000-000000000002';
 visitor uuid;
BEGIN
 FOR i IN 1..20 LOOP
  visitor := gen_random_uuid();
  IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',rentauto.optional_consent_revision(visitor,account)) <> 'accepted' THEN
   RAISE EXCEPTION 'account quota prematurely exhausted';
  END IF;
 END LOOP;
 visitor := gen_random_uuid();
 IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',rentauto.optional_consent_revision(visitor,account)) <> 'limited' THEN
  RAISE EXCEPTION 'account grant quota bypassed using a new visitor';
 END IF;
 IF NOT rentauto.record_optional_consent_bounded(visitor,account,'withdrawn','privacy-center') THEN
  RAISE EXCEPTION 'withdrawal budget was consumed by grant events';
 END IF;
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE auth_user_id=account) <> 63 THEN
  RAISE EXCEPTION 'account grant/refusal quotas not atomic';
 END IF;
 IF EXISTS(SELECT 1 FROM rentauto.privacy_consent_events WHERE visitor_id=visitor AND decision='granted') THEN
  RAISE EXCEPTION 'rejected cross-visitor grant persisted rows';
 END IF;
END $$;
-- Ordered consent revision, stale-grant rejection and independent refusal budgets.
DO $ordered$
DECLARE
 visitor uuid := '99999999-9999-4999-8999-999999999999';
 revision text;
 result text;
BEGIN
 revision := rentauto.optional_consent_revision(visitor,NULL);
 IF revision <> '0' THEN RAISE EXCEPTION 'new visitor revision must be zero'; END IF;
 result := rentauto.record_optional_consent_ordered(visitor,NULL,'granted','global-preferences',revision);
 IF result <> 'accepted' THEN RAISE EXCEPTION 'fresh consent grant was not accepted: %',result; END IF;
 IF rentauto.record_optional_consent_ordered(visitor,NULL,'granted','global-preferences',revision) <> 'stale' THEN
  RAISE EXCEPTION 'stale grant was not rejected';
 END IF;
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE visitor_id=visitor) <> 3 THEN
  RAISE EXCEPTION 'stale grant wrote extra events';
 END IF;
 revision := rentauto.optional_consent_revision(visitor,NULL);
 IF revision = '0' THEN RAISE EXCEPTION 'revision did not advance after grant'; END IF;
 IF rentauto.record_optional_consent_ordered(visitor,NULL,'withdrawn','global-preferences',NULL) <> 'accepted' THEN
  RAISE EXCEPTION 'withdrawal should not require a grant revision';
 END IF;
 revision := rentauto.optional_consent_revision(visitor,NULL);
 IF rentauto.record_optional_consent_ordered(visitor,NULL,'granted','global-preferences',revision) <> 'accepted' THEN
  RAISE EXCEPTION 'grant with refreshed revision should succeed';
 END IF;
END $ordered$;
DO $ordered$
DECLARE
 visitor uuid := '88888888-8888-4888-8888-888888888888';
 account uuid := '00000000-0000-4000-8000-000000000005';
 result text;
BEGIN
 FOR i IN 1..10 LOOP
  result := rentauto.record_optional_consent_ordered(visitor,NULL,'denied','global-preferences',NULL);
  IF result <> 'accepted' THEN RAISE EXCEPTION 'visitor denial quota prematurely exhausted: %',result; END IF;
 END LOOP;
 IF rentauto.record_optional_consent_ordered(visitor,NULL,'denied','global-preferences',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'ordered visitor quota not enforced';
 END IF;
 FOR i IN 1..20 LOOP
  result := rentauto.record_optional_consent_ordered(gen_random_uuid(),account,'denied','global-preferences',NULL);
  IF result <> 'accepted' THEN RAISE EXCEPTION 'ordered account quota prematurely exhausted: %',result; END IF;
 END LOOP;
 IF rentauto.record_optional_consent_ordered(gen_random_uuid(),account,'denied','global-preferences',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'ordered account quota bypassed by rotating visitor identifiers';
 END IF;
END $ordered$;
-- Refusal floods must not consume the separate withdrawal quota, and
-- legacy callers cannot manufacture a fresh revision after a withdrawal.
DO $hardening$
DECLARE
 visitor uuid := '77777777-7777-4777-8777-777777777777';
 account uuid := '00000000-0000-4000-8000-000000000005';
 prior_revision text;
 after_revision text;
BEGIN
 prior_revision := rentauto.optional_consent_revision(visitor,account);
 IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',prior_revision) <> 'accepted' THEN
  RAISE EXCEPTION 'initial grant failed';
 END IF;
 prior_revision := rentauto.optional_consent_revision(visitor,account);
 FOR i IN 1..10 LOOP
  IF rentauto.record_optional_consent_ordered(visitor,NULL,'denied','global-preferences',NULL) <> 'accepted' THEN
   RAISE EXCEPTION 'denial quota unexpectedly exhausted';
  END IF;
 END LOOP;
 IF rentauto.record_optional_consent_ordered(visitor,NULL,'denied','global-preferences',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'denial quota not enforced';
 END IF;
 IF NOT rentauto.record_optional_consent_bounded(visitor,account,'withdrawn','privacy-center') THEN
  RAISE EXCEPTION 'withdrawal blocked by visitor/account denial quota';
 END IF;
 after_revision := rentauto.optional_consent_revision(visitor,account);
 IF rentauto.record_optional_consent_bounded(visitor,account,'granted','global-preferences') THEN
  RAISE EXCEPTION 'legacy grant accepted after withdrawal';
 END IF;
 IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',prior_revision) <> 'stale' THEN
  RAISE EXCEPTION 'stale ordered grant accepted after withdrawal';
 END IF;
 IF rentauto.optional_consent_revision(visitor,account) <> after_revision THEN
  RAISE EXCEPTION 'rejected grant advanced ledger revision';
 END IF;
 FOR i IN 1..6 LOOP
  IF rentauto.record_optional_consent_ordered(visitor,account,'withdrawn','privacy-center',NULL) <> 'accepted' THEN
   RAISE EXCEPTION 'withdrawal quota prematurely exhausted';
  END IF;
 END LOOP;
 IF rentauto.record_optional_consent_ordered(visitor,account,'withdrawn','privacy-center',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'ordinary withdrawal quota not bounded';
 END IF;
 -- A new valid grant makes the reserved withdrawal capacity available.
 -- Alternate real grants and withdrawals until the original hard cap.
 FOR i IN 1..3 LOOP
  prior_revision := rentauto.optional_consent_revision(visitor,account);
  IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',prior_revision) <> 'accepted' THEN
   RAISE EXCEPTION 'renewed grant failed';
  END IF;
  prior_revision := rentauto.optional_consent_revision(visitor,account);
  IF rentauto.record_optional_consent_ordered(visitor,account,'withdrawn','privacy-center',NULL) <> 'accepted' THEN
   RAISE EXCEPTION 'reserved withdrawal capacity unavailable';
  END IF;
  IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',prior_revision) <> 'stale' THEN
   RAISE EXCEPTION 'reserved withdrawal did not invalidate stale grant';
  END IF;
 END LOOP;
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE visitor_id=visitor AND decision='withdrawn') <> 30 THEN
  RAISE EXCEPTION 'withdrawal hard cap row count incorrect';
 END IF;
 prior_revision := rentauto.optional_consent_revision(visitor,account);
 IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',prior_revision) <> 'accepted' THEN
  RAISE EXCEPTION 'grant before hard cap check failed';
 END IF;
 after_revision := rentauto.optional_consent_revision(visitor,account);
 IF rentauto.record_optional_consent_ordered(visitor,account,'withdrawn','privacy-center',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'priority withdrawal bypassed hard cap';
 END IF;
 IF rentauto.optional_consent_revision(visitor,account) <> after_revision THEN
  RAISE EXCEPTION 'limited withdrawal advanced revision';
 END IF;
END $hardening$;
SELECT 'LEGACY GRANT AND WITHDRAWAL QUOTA REGRESSION PASSED';
RESET ROLE;
-- Account and global reserves are tested separately using synthetic ledger fixtures.
DO $reserve$
DECLARE
 account uuid := '00000000-0000-4000-8000-000000000006';
 visitor uuid := '66666666-6666-4666-8666-666666666666';
 other uuid := '55555555-5555-4555-8555-555555555555';
 remaining integer;
 revision text;
BEGIN
 INSERT INTO auth.users VALUES (account);
 FOR i IN 1..15 LOOP
  IF rentauto.record_optional_consent_ordered(gen_random_uuid(),account,'withdrawn','privacy-center',NULL) <> 'accepted' THEN
   RAISE EXCEPTION 'ordinary account withdrawal quota exhausted early';
  END IF;
 END LOOP;
 IF rentauto.record_optional_consent_ordered(visitor,account,'withdrawn','privacy-center',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'ordinary account quota bypassed';
 END IF;
 revision := rentauto.optional_consent_revision(visitor,account);
 IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',revision) <> 'accepted' THEN
  RAISE EXCEPTION 'account reserve setup grant failed';
 END IF;
 IF rentauto.record_optional_consent_ordered(visitor,account,'withdrawn','privacy-center',NULL) <> 'accepted' THEN
  RAISE EXCEPTION 'account reserve unavailable for active grant';
 END IF;
 FOR i IN 1..4 LOOP
  revision := rentauto.optional_consent_revision(visitor,account);
  IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',revision) <> 'accepted' THEN
   RAISE EXCEPTION 'account reserve renewed grant failed';
  END IF;
  IF rentauto.record_optional_consent_ordered(visitor,account,'withdrawn','privacy-center',NULL) <> 'accepted' THEN
   RAISE EXCEPTION 'account reserve prematurely exhausted';
  END IF;
 END LOOP;
 revision := rentauto.optional_consent_revision(visitor,account);
 IF rentauto.record_optional_consent_ordered(visitor,account,'granted','global-preferences',revision) <> 'accepted' THEN
  RAISE EXCEPTION 'account hard cap setup grant failed';
 END IF;
 IF rentauto.record_optional_consent_ordered(visitor,account,'withdrawn','privacy-center',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'account priority bypassed hard cap';
 END IF;
 -- Populate the ordinary global threshold using synthetic rows only.
 SELECT greatest(0,720-count(*))::integer INTO remaining
 FROM rentauto.privacy_consent_events WHERE decision='withdrawn' AND captured_at>=clock_timestamp()-interval '1 minute';
 INSERT INTO rentauto.privacy_consent_events(visitor_id,purpose,decision,source,policy_version,captured_at)
 SELECT gen_random_uuid(),'optional_analytics','withdrawn','privacy-center','2026-12-08',clock_timestamp()
 FROM generate_series(1,remaining);
 IF rentauto.record_optional_consent_ordered(other,NULL,'withdrawn','privacy-center',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'ordinary global withdrawal quota bypassed';
 END IF;
 revision := rentauto.optional_consent_revision(other,NULL);
 IF rentauto.record_optional_consent_ordered(other,NULL,'granted','global-preferences',revision) <> 'accepted' THEN
  RAISE EXCEPTION 'global reserve setup grant failed';
 END IF;
 IF rentauto.record_optional_consent_ordered(other,NULL,'withdrawn','privacy-center',NULL) <> 'accepted' THEN
  RAISE EXCEPTION 'global reserve unavailable for active grant';
 END IF;
 SELECT greatest(0,900-count(*))::integer INTO remaining
 FROM rentauto.privacy_consent_events WHERE decision='withdrawn' AND captured_at>=clock_timestamp()-interval '1 minute';
 INSERT INTO rentauto.privacy_consent_events(visitor_id,purpose,decision,source,policy_version,captured_at)
 SELECT gen_random_uuid(),'optional_analytics','withdrawn','privacy-center','2026-12-08',clock_timestamp()
 FROM generate_series(1,remaining);
 revision := rentauto.optional_consent_revision(other,NULL);
 IF rentauto.record_optional_consent_ordered(other,NULL,'granted','global-preferences',revision) <> 'accepted' THEN
  RAISE EXCEPTION 'global hard cap setup grant failed';
 END IF;
 IF rentauto.record_optional_consent_ordered(other,NULL,'withdrawn','privacy-center',NULL) <> 'limited' THEN
  RAISE EXCEPTION 'global priority bypassed hard cap';
 END IF;
END $reserve$;
SELECT 'WITHDRAWAL RESERVE REGRESSION PASSED';
SET ROLE service_role;
DO $ordered$
BEGIN
 PERFORM rentauto.record_optional_consent_bounded('cccccccc-cccc-4ccc-8ccc-cccccccccccc',NULL,'invalid','global-preferences');
 RAISE EXCEPTION 'invalid decision accepted';
EXCEPTION WHEN SQLSTATE '22023' THEN NULL;
END $ordered$;
RESET ROLE;
DO $$
BEGIN
 IF EXISTS(SELECT 1 FROM rentauto.privacy_consent_events WHERE visitor_id='cccccccc-cccc-4ccc-8ccc-cccccccccccc') THEN
  RAISE EXCEPTION 'invalid write persisted rows';
 END IF;
END $$;
SELECT 'PRIVACY SQL SMOKE PASSED';
SQL

# Concurrent sessions, synthetic subjects only; never point at a live database.
[[ "$PGDATABASE" == rentauto_privacy_ci ]] || exit 2
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
run_race() {
  local mode="$1" n="$2" i visitor account
  local -a pids=()
  for ((i=1;i<=n;i++)); do
    if [[ "$mode" == visitor ]]; then
      visitor='dddddddd-dddd-4ddd-8ddd-dddddddddddd'
      account='NULL'
    else
      printf -v visitor 'eeeeeeee-eeee-4eee-8eee-%012d' "$i"
      account="'00000000-0000-4000-8000-000000000004'::uuid"
    fi
    if (( i % 2 == 0 )); then
      psql -X -qAt -v ON_ERROR_STOP=1 -c "SET ROLE service_role; SELECT CASE WHEN rentauto.record_optional_consent_bounded('$visitor',$account,'denied','global-preferences') THEN 'accepted' ELSE 'limited' END;" >"$tmp/$mode-$i" &
    else
      psql -X -qAt -v ON_ERROR_STOP=1 -c "SET ROLE service_role; SELECT CASE WHEN rentauto.record_optional_consent_ordered('$visitor',$account,'denied','global-preferences',NULL)='accepted' THEN 'accepted' ELSE 'limited' END;" >"$tmp/$mode-$i" &
    fi
    pids+=("$!")
  done
  for pid in "${pids[@]}"; do wait "$pid"; done
}
psql -X -v ON_ERROR_STOP=1 -c "INSERT INTO auth.users VALUES ('00000000-0000-4000-8000-000000000004');"
run_race visitor 16
run_race account 26
[[ "$(grep -hcx accepted "$tmp"/visitor-* | awk '{s+=$1} END {print s}')" == 10 ]]
[[ "$(grep -hcx limited "$tmp"/visitor-* | awk '{s+=$1} END {print s}')" == 6 ]]
[[ "$(grep -hcx accepted "$tmp"/account-* | awk '{s+=$1} END {print s}')" == 20 ]]
[[ "$(grep -hcx limited "$tmp"/account-* | awk '{s+=$1} END {print s}')" == 6 ]]
psql -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE visitor_id='dddddddd-dddd-4ddd-8ddd-dddddddddddd') <> 30 THEN
  RAISE EXCEPTION 'concurrent visitor quota exceeded or lost rows';
 END IF;
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE auth_user_id='00000000-0000-4000-8000-000000000004') <> 60 THEN
  RAISE EXCEPTION 'concurrent account quota exceeded or lost rows';
 END IF;
 IF EXISTS (SELECT 1 FROM rentauto.privacy_consent_events WHERE auth_user_id='00000000-0000-4000-8000-000000000004' GROUP BY visitor_id HAVING count(*)<>3 OR count(DISTINCT purpose)<>3) THEN
  RAISE EXCEPTION 'partial concurrent consent batch';
 END IF;
END $$;
SELECT 'CONCURRENT CONSENT QUOTAS PASSED';
SQL
