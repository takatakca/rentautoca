-- Persist optional-consent decisions for signed-in users and anonymous visitors.
ALTER TABLE rentauto.privacy_consent_events
  ALTER COLUMN auth_user_id DROP NOT NULL;
ALTER TABLE rentauto.privacy_consent_events
  ADD COLUMN IF NOT EXISTS visitor_id uuid;
ALTER TABLE rentauto.privacy_consent_events
  DROP CONSTRAINT IF EXISTS privacy_consent_events_auth_user_id_fkey;
ALTER TABLE rentauto.privacy_consent_events
  ADD CONSTRAINT privacy_consent_events_auth_user_id_fkey
  FOREIGN KEY (auth_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE rentauto.privacy_consent_events
  ADD CONSTRAINT privacy_consent_events_has_subject
  CHECK (auth_user_id IS NOT NULL OR visitor_id IS NOT NULL);
CREATE INDEX IF NOT EXISTS privacy_consent_visitor_idx
  ON rentauto.privacy_consent_events(visitor_id, purpose, captured_at DESC)
  WHERE visitor_id IS NOT NULL;
