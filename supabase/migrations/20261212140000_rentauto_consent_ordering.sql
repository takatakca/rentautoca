-- Staged only. Serialize consent decisions across Edge instances.
-- Separate grant, denial and withdrawal budgets prevent denial floods consuming withdrawal capacity.
CREATE INDEX IF NOT EXISTS privacy_consent_global_recent_idx ON rentauto.privacy_consent_events(captured_at DESC,decision);
CREATE INDEX IF NOT EXISTS privacy_consent_visitor_revision_idx ON rentauto.privacy_consent_events(visitor_id,id DESC);
CREATE INDEX IF NOT EXISTS privacy_consent_account_revision_idx ON rentauto.privacy_consent_events(auth_user_id,id DESC) WHERE auth_user_id IS NOT NULL;

CREATE OR REPLACE FUNCTION rentauto.optional_consent_revision(p_visitor_id uuid,p_auth_user_id uuid)
RETURNS text LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = pg_catalog,rentauto AS $revision$
 SELECT greatest(
  coalesce((SELECT max(id) FROM rentauto.privacy_consent_events WHERE visitor_id=p_visitor_id),0),
  coalesce((SELECT max(id) FROM rentauto.privacy_consent_events WHERE auth_user_id=p_auth_user_id),0)
 )::text
$revision$;
REVOKE ALL ON FUNCTION rentauto.optional_consent_revision(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION rentauto.optional_consent_revision(uuid,uuid) TO service_role;

CREATE OR REPLACE FUNCTION rentauto.record_optional_consent_ordered(
 p_visitor_id uuid,p_auth_user_id uuid,p_decision text,p_source text,p_expected_revision text
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog,rentauto AS $$
DECLARE
 v_since timestamptz;
 v_grant boolean;
 v_priority_withdrawal boolean := false;
 v_global_limit integer := 900;
 v_visitor_limit integer := 30;
 v_account_limit integer := 60;
BEGIN
 IF p_visitor_id IS NULL OR p_decision IS NULL OR p_decision NOT IN ('granted','denied','withdrawn')
 OR p_source IS NULL OR p_source NOT IN ('global-preferences','privacy-center')
 OR (p_decision='granted' AND (p_expected_revision IS NULL OR p_expected_revision !~ '^[0-9]{1,19}$')) THEN
  RAISE EXCEPTION 'invalid consent event' USING ERRCODE='22023';
 END IF;
 -- All instances share this lock. Compare revision and write in one transaction.
 PERFORM pg_advisory_xact_lock(72103,1);
 v_grant := p_decision='granted';
 IF v_grant AND p_expected_revision <> rentauto.optional_consent_revision(p_visitor_id,p_auth_user_id) THEN
  RETURN 'stale';
 END IF;
 -- Reserve part of the existing withdrawal budget for ending an active grant.
 -- A redundant withdrawal still advances the revision when accepted; never
 -- acknowledge a no-op as a recorded withdrawal (it could leave a stale grant valid).
 IF p_decision='withdrawn' THEN
  v_priority_withdrawal := EXISTS (
   SELECT 1 FROM (
    SELECT DISTINCT ON (purpose) decision FROM rentauto.privacy_consent_events
    WHERE visitor_id=p_visitor_id ORDER BY purpose,id DESC
   ) latest WHERE decision='granted'
  ) OR (p_auth_user_id IS NOT NULL AND EXISTS (
   SELECT 1 FROM (
    SELECT DISTINCT ON (purpose) decision FROM rentauto.privacy_consent_events
    WHERE auth_user_id=p_auth_user_id ORDER BY purpose,id DESC
   ) latest WHERE decision='granted'
  ));
  IF NOT v_priority_withdrawal THEN
   v_global_limit := 720;
   v_visitor_limit := 21;
   v_account_limit := 45;
  END IF;
 END IF;
 v_since := clock_timestamp()-interval '1 minute';
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE captured_at>=v_since AND decision=p_decision)>v_global_limit-3
 OR (SELECT count(*) FROM rentauto.privacy_consent_events WHERE visitor_id=p_visitor_id AND captured_at>=v_since AND decision=p_decision)>v_visitor_limit-3
 OR (p_auth_user_id IS NOT NULL AND (SELECT count(*) FROM rentauto.privacy_consent_events WHERE auth_user_id=p_auth_user_id AND captured_at>=v_since AND decision=p_decision)>v_account_limit-3) THEN
  RETURN 'limited';
 END IF;
 INSERT INTO rentauto.privacy_consent_events(auth_user_id,visitor_id,purpose,decision,source,policy_version,captured_at)
 SELECT p_auth_user_id,p_visitor_id,purpose,p_decision,p_source,'2026-12-08',clock_timestamp()
 FROM unnest(ARRAY['optional_analytics','optional_marketing','optional_personalization']) AS t(purpose);
 RETURN 'accepted';
END;
$$;
REVOKE ALL ON FUNCTION rentauto.record_optional_consent_ordered(uuid,uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION rentauto.record_optional_consent_ordered(uuid,uuid,text,text,text) TO service_role;
-- Compatibility shim for an already-running older Edge function.
-- Both old and new entrypoints share the same transaction lock and ordered write path.
-- The old Edge contract still receives a boolean; grants without a revision fail closed.
-- Denials and withdrawals remain available through the legacy entrypoint.
CREATE OR REPLACE FUNCTION rentauto.record_optional_consent_bounded(
 p_visitor_id uuid,p_auth_user_id uuid,p_decision text,p_source text
) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog,rentauto AS $bounded$
DECLARE
 v_result text;
BEGIN
 PERFORM pg_advisory_xact_lock(72103,1);
 IF p_decision='granted' THEN
  RETURN false; -- A revisionless grant cannot establish the user's intent ordering.
 END IF;
 v_result := rentauto.record_optional_consent_ordered(
  p_visitor_id,p_auth_user_id,p_decision,p_source,NULL
 );
 RETURN v_result='accepted';
END;
$bounded$;
REVOKE ALL ON FUNCTION rentauto.record_optional_consent_bounded(uuid,uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION rentauto.record_optional_consent_bounded(uuid,uuid,text,text) TO service_role;
