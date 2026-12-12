-- Admin-only privacy request workflow; status changes and audit events are atomic.
CREATE OR REPLACE FUNCTION rentauto.admin_update_privacy_request(
  p_request_id uuid,
  p_status text,
  p_handler_note text,
  p_actor_user_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, rentauto, auth
AS $$
DECLARE
  v_previous_status text;
BEGIN
  IF p_status NOT IN ('received','in_review','fulfilled','partially_fulfilled','declined') THEN
    RAISE EXCEPTION 'invalid_privacy_request_status' USING ERRCODE = '22023';
  END IF;
  IF char_length(coalesce(p_handler_note,'')) > 4000 THEN
    RAISE EXCEPTION 'privacy_handler_note_too_long' USING ERRCODE = '22023';
  END IF;
  IF p_status IN ('fulfilled','partially_fulfilled','declined')
     AND nullif(btrim(coalesce(p_handler_note,'')), '') IS NULL THEN
    RAISE EXCEPTION 'privacy_handler_note_required' USING ERRCODE = '22023';
  END IF;
  IF NOT rentauto.has_role('admin'::rentauto.app_role, p_actor_user_id) THEN
    RAISE EXCEPTION 'privacy_admin_required' USING ERRCODE = '42501';
  END IF;

  SELECT status INTO v_previous_status
  FROM rentauto.privacy_requests
  WHERE id = p_request_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'privacy_request_not_found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE rentauto.privacy_requests
  SET status = p_status,
      handler_note = nullif(btrim(coalesce(p_handler_note,'')), ''),
      updated_at = now(),
      handled_at = CASE WHEN p_status IN ('fulfilled','partially_fulfilled','declined') THEN now() ELSE NULL END
  WHERE id = p_request_id;

  INSERT INTO rentauto.privacy_request_events(
    request_id, event_type, actor_auth_user_id, details
  ) VALUES (
    p_request_id, 'status_changed', p_actor_user_id,
    jsonb_build_object('from',v_previous_status,'to',p_status,
      'handler_note',nullif(btrim(coalesce(p_handler_note,'')), ''))
  );
END;
$$;
REVOKE ALL ON FUNCTION rentauto.admin_update_privacy_request(uuid,text,text,uuid)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION rentauto.admin_update_privacy_request(uuid,text,text,uuid)
TO service_role;
