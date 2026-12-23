-- Staged only: atomic, bounded per-visitor and per-account consent writes.
CREATE OR REPLACE FUNCTION rentauto.record_optional_consent_bounded(
 p_visitor_id uuid, p_auth_user_id uuid, p_decision text, p_source text
) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, rentauto AS $$
DECLARE
 v_since timestamptz := clock_timestamp() - interval '1 minute';
BEGIN
 IF p_visitor_id IS NULL OR p_decision IS NULL OR p_decision NOT IN ('granted','denied','withdrawn')
 OR p_source IS NULL OR p_source NOT IN ('global-preferences','privacy-center') THEN
  RAISE EXCEPTION 'invalid consent event' USING ERRCODE = '22023';
 END IF;
 -- Separate namespaces; account lock first for a consistent lock order.
 IF p_auth_user_id IS NOT NULL THEN
  PERFORM pg_advisory_xact_lock(72101, hashtext(p_auth_user_id::text));
 END IF;
 PERFORM pg_advisory_xact_lock(72102, hashtext(p_visitor_id::text));
 IF (SELECT count(*) FROM rentauto.privacy_consent_events WHERE visitor_id=p_visitor_id AND captured_at>=v_since) >= 30
 OR (p_auth_user_id IS NOT NULL AND (SELECT count(*) FROM rentauto.privacy_consent_events WHERE auth_user_id=p_auth_user_id AND captured_at>=v_since) >= 60) THEN
  RETURN false;
 END IF;
 INSERT INTO rentauto.privacy_consent_events(auth_user_id,visitor_id,purpose,decision,source,policy_version)
 SELECT p_auth_user_id,p_visitor_id,purpose,p_decision,p_source,'2026-12-08'
 FROM unnest(ARRAY['optional_analytics','optional_marketing','optional_personalization']) AS t(purpose);
 RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION rentauto.record_optional_consent_bounded(uuid,uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION rentauto.record_optional_consent_bounded(uuid,uuid,text,text) TO service_role;
CREATE INDEX IF NOT EXISTS privacy_consent_visitor_recent_idx ON rentauto.privacy_consent_events(visitor_id,captured_at DESC);
CREATE INDEX IF NOT EXISTS privacy_consent_account_recent_idx ON rentauto.privacy_consent_events(auth_user_id,captured_at DESC) WHERE auth_user_id IS NOT NULL;
