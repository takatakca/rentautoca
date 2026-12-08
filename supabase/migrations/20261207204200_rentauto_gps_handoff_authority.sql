-- Preserve explicit withdrawal: check-in evidence can initialize, never overwrite.
CREATE FUNCTION rentauto.initialize_gps_from_handoff()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, rentauto AS $$
BEGIN
  IF NEW.phase = 'check_in' AND NEW.tracking_consent_at IS NOT NULL
     AND EXISTS (SELECT 1 FROM rentauto.trips t WHERE t.id = NEW.trip_id AND t.guest_id = NEW.submitted_by)
  THEN
    INSERT INTO rentauto.trip_gps_authorizations(trip_id, granted)
    VALUES (NEW.trip_id, true)
    ON CONFLICT (trip_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION rentauto.initialize_gps_from_handoff() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_initialize_gps_from_handoff
AFTER INSERT ON rentauto.trip_handoff_snapshots
FOR EACH ROW EXECUTE FUNCTION rentauto.initialize_gps_from_handoff();
