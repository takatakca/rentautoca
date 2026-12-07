-- Authenticated renter only; identity is derived from JWT, never client input.
CREATE FUNCTION public.rentauto_my_gps_authorization(p_trip_id uuid, p_granted boolean DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, rentauto AS $$
DECLARE v_granted boolean;
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM rentauto.trips WHERE id = p_trip_id AND guest_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'trip_forbidden' USING ERRCODE = '42501';
  END IF;
  IF p_granted IS NOT NULL THEN
    PERFORM public.rentauto_set_gps_authorization(p_trip_id, p_granted);
  END IF;
  SELECT granted INTO v_granted FROM rentauto.trip_gps_authorizations WHERE trip_id = p_trip_id;
  RETURN COALESCE(v_granted, false);
END;
$$;
REVOKE ALL ON FUNCTION public.rentauto_my_gps_authorization(uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rentauto_my_gps_authorization(uuid,boolean) TO authenticated;
