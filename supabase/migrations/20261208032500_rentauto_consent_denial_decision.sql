-- Record explicit refusal separately from a later withdrawal.
ALTER TABLE rentauto.privacy_consent_events
  DROP CONSTRAINT IF EXISTS privacy_consent_events_decision_check;
ALTER TABLE rentauto.privacy_consent_events
  ADD CONSTRAINT privacy_consent_events_decision_check
  CHECK (decision IN ('granted','denied','withdrawn'));
