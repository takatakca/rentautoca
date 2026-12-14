-- Authenticated renter only; identity is derived from JWT, never client input.
-- A guest may read or withdraw their own GPS choice at any lifecycle stage.
-- New/re-enabled grants are accepted only close to or during the active rental.
CREATE FUNCTION public.rentauto_my_gps_authorization(p_trip_id uuid, p_granted boolean DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, rentauto AS $$
DECLARE
  v_granted boolean;
  v_status text;
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'trip_forbidden' USING ERRCODE = '42501';
  END IF;

  SELECT status
  INTO v_status
  FROM rentauto.trips
  WHERE id = p_trip_id
    AND guest_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'trip_forbidden' USING ERRCODE = '42501';
  END IF;

  IF p_granted IS TRUE
     AND v_status NOT IN ('confirmed', 'check_in_pending', 'active') THEN
    RAISE EXCEPTION 'gps_authorization_not_available' USING ERRCODE = '22023';
  END IF;

  IF p_granted IS NOT NULL THEN
    -- A false choice remains available after completion/cancellation so a
    -- previously granted authorization can always be withdrawn.
    PERFORM public.rentauto_set_gps_authorization(p_trip_id, p_granted);
  END IF;

  SELECT granted
  INTO v_granted
  FROM rentauto.trip_gps_authorizations
  WHERE trip_id = p_trip_id;

  RETURN COALESCE(v_granted, false);
END;
$$;
REVOKE ALL ON FUNCTION public.rentauto_my_gps_authorization(uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rentauto_my_gps_authorization(uuid,boolean) TO authenticated;
