-- Rentauto privacy rights intake and consent audit; staged only.
CREATE TABLE IF NOT EXISTS rentauto.privacy_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  request_type text NOT NULL CHECK (request_type IN ('access','rectification','deletion','portability')),
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 4000),
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received','in_review','fulfilled','partially_fulfilled','declined')),
  receipt_code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  handled_at timestamptz,
  handler_note text
);
CREATE INDEX IF NOT EXISTS privacy_requests_owner_created_idx
  ON rentauto.privacy_requests(auth_user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS rentauto.privacy_request_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id uuid NOT NULL REFERENCES rentauto.privacy_requests(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type IN ('received','status_changed','note_added')),
  actor_auth_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  details jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE IF NOT EXISTS rentauto.privacy_consent_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  auth_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  purpose text NOT NULL CHECK (purpose IN ('optional_analytics','optional_marketing','optional_personalization')),
  decision text NOT NULL CHECK (decision IN ('granted','withdrawn')),
  captured_at timestamptz NOT NULL DEFAULT now(),
  source text NOT NULL DEFAULT 'privacy-center',
  policy_version text NOT NULL DEFAULT '2026-12-08'
);
CREATE INDEX IF NOT EXISTS privacy_consent_owner_idx
  ON rentauto.privacy_consent_events(auth_user_id, purpose, captured_at DESC);
ALTER TABLE rentauto.privacy_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE rentauto.privacy_request_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE rentauto.privacy_consent_events ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA rentauto TO service_role;
REVOKE ALL ON rentauto.privacy_requests, rentauto.privacy_request_events, rentauto.privacy_consent_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON rentauto.privacy_requests TO service_role;
GRANT SELECT, INSERT ON rentauto.privacy_request_events TO service_role;
GRANT SELECT, INSERT ON rentauto.privacy_consent_events TO service_role;
GRANT USAGE, SELECT ON SEQUENCE rentauto.privacy_request_events_id_seq, rentauto.privacy_consent_events_id_seq TO service_role;

CREATE OR REPLACE FUNCTION rentauto.record_privacy_request_received()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, rentauto AS $$
BEGIN
 INSERT INTO rentauto.privacy_request_events(request_id,event_type,actor_auth_user_id,details)
 VALUES(NEW.id,'received',NEW.auth_user_id,jsonb_build_object('receipt_code',NEW.receipt_code));
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION rentauto.record_privacy_request_received() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION rentauto.record_privacy_request_received() TO service_role;
CREATE TRIGGER privacy_request_received_event
AFTER INSERT ON rentauto.privacy_requests
FOR EACH ROW EXECUTE FUNCTION rentauto.record_privacy_request_received();
