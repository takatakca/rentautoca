-- KLEAN P0-13. Staged only; no automatic purge.
SELECT pg_advisory_xact_lock(72103,1);
CREATE TABLE IF NOT EXISTS rentauto.consent_revision_counter (
 id int PRIMARY KEY CHECK (id=1),
 revision bigint NOT NULL CHECK (revision>=0)
);
INSERT INTO rentauto.consent_revision_counter(id,revision)
SELECT 1,coalesce(max(id),0) FROM rentauto.privacy_consent_events
ON CONFLICT (id) DO NOTHING;
ALTER TABLE rentauto.consent_revision_counter ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON rentauto.consent_revision_counter FROM PUBLIC,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION rentauto.optional_consent_revision(p_visitor_id uuid,p_auth_user_id uuid)
RETURNS text LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=pg_catalog,rentauto AS $$
DECLARE v_revision bigint;
BEGIN
 PERFORM pg_advisory_xact_lock(72103,1);
 SELECT revision INTO STRICT v_revision FROM rentauto.consent_revision_counter WHERE id=1;
 RETURN v_revision::text;
END;
$$;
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
 UPDATE rentauto.consent_revision_counter SET revision=revision+1 WHERE id=1;
 IF NOT FOUND THEN RAISE EXCEPTION 'missing consent counter'; END IF;
 RETURN 'accepted';
END;
$$;
REVOKE ALL ON FUNCTION rentauto.record_optional_consent_ordered(uuid,uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION rentauto.record_optional_consent_ordered(uuid,uuid,text,text,text) TO service_role;

-- Only explicitly reviewed event IDs; preserve latest decisions in both scopes.
-- Caller must establish lawful retention and absence of legal holds for each ID.
CREATE OR REPLACE FUNCTION rentauto.purge_reviewed_consent_events(p_ids bigint[],p_before timestamptz)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,rentauto AS $$
DECLARE n bigint;
BEGIN
 PERFORM pg_advisory_xact_lock(72103,1);
 IF p_before IS NULL OR p_before>clock_timestamp()-interval '12 months' THEN
  RAISE EXCEPTION 'invalid retention cutoff';
 END IF;
 DELETE FROM rentauto.privacy_consent_events e
 WHERE e.id=ANY(p_ids) AND e.captured_at<p_before
 AND EXISTS (SELECT 1 FROM rentauto.privacy_consent_events x WHERE x.visitor_id=e.visitor_id AND x.purpose=e.purpose AND x.id>e.id)
 AND (e.auth_user_id IS NULL OR EXISTS (SELECT 1 FROM rentauto.privacy_consent_events x WHERE x.auth_user_id=e.auth_user_id AND x.purpose=e.purpose AND x.id>e.id));
 GET DIAGNOSTICS n=ROW_COUNT;
 RETURN n;
END;
$$;
REVOKE ALL ON FUNCTION rentauto.purge_reviewed_consent_events(bigint[],timestamptz) FROM PUBLIC,anon,authenticated,service_role;
-- No execution grant until retention policy and legal hold process approved.
