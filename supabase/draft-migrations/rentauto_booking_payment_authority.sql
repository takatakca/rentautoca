-- DRAFT ONLY — DO NOT APPLY TO PRODUCTION.
-- Read-only LIVE capture 2026-12-14 from pcjfahhlozsseqqevimi.
-- Promote only by creating a real migration with the current Supabase CLI after separate authorization.

CREATE OR REPLACE FUNCTION rentauto.compute_trip_quote(p_car_id uuid, p_start_at timestamp with time zone, p_end_at timestamp with time zone, p_selected_extras uuid[] DEFAULT ARRAY[]::uuid[], p_protection_plan_id uuid DEFAULT NULL::uuid, p_ignore_hold_trip_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_car rentauto.cars%ROWTYPE;
  v_days integer;
  v_base_price integer;
  v_discount_percent integer := 0;
  v_discounts integer := 0;
  v_extras_total integer := 0;
  v_protection_total integer := 0;
  v_subtotal integer;
  v_gst integer;
  v_qst integer;
  v_taxes integer;
  v_total integer;
  v_selected_extra_ids uuid[] := ARRAY[]::uuid[];
  v_extras_breakdown jsonb := '[]'::jsonb;
  v_protection_snapshot jsonb := NULL;
  v_cancellation_snapshot jsonb := NULL;
  v_extra record;
  v_plan rentauto.protection_plans%ROWTYPE;
  v_requested_extra_count integer := 0;
  v_found_extra_count integer := 0;
BEGIN
  IF p_car_id IS NULL OR p_start_at IS NULL OR p_end_at IS NULL THEN
    RAISE EXCEPTION 'invalid_trip_dates' USING ERRCODE = '22023';
  END IF;

  IF p_end_at <= p_start_at THEN
    RAISE EXCEPTION 'invalid_trip_dates' USING ERRCODE = '22023';
  END IF;

  IF ((p_end_at AT TIME ZONE 'America/Toronto')::date - (p_start_at AT TIME ZONE 'America/Toronto')::date) > 365 THEN
    RAISE EXCEPTION 'trip_duration_too_long' USING ERRCODE = '22023';
  END IF;

  SELECT *
  INTO v_car
  FROM rentauto.cars
  WHERE id = p_car_id
    AND status = 'active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'vehicle_not_available' USING ERRCODE = 'P0002';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM rentauto.availability_blocks b
    WHERE b.car_id = p_car_id
      AND b.start_at < p_end_at
      AND b.end_at > p_start_at
  ) THEN
    RAISE EXCEPTION 'dates_not_available' USING ERRCODE = '23P01';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM rentauto.booking_holds h
    WHERE h.car_id = p_car_id
      AND h.status = 'active'
      AND h.expires_at > now()
      AND h.start_at < p_end_at
      AND h.end_at > p_start_at
      AND (
        p_ignore_hold_trip_id IS NULL
        OR h.trip_id <> p_ignore_hold_trip_id
      )
  ) THEN
    RAISE EXCEPTION 'dates_temporarily_held' USING ERRCODE = '23P01';
  END IF;

  v_days := GREATEST(
    1,
    (p_end_at AT TIME ZONE 'America/Toronto')::date - (p_start_at AT TIME ZONE 'America/Toronto')::date
  );

  v_base_price := v_car.base_daily_price_cents * v_days;

  IF v_days >= 7 THEN
    v_discount_percent := 10;
  ELSIF v_days >= 3 THEN
    v_discount_percent := 5;
  END IF;

  v_discounts := ROUND(v_base_price * v_discount_percent / 100.0)::integer;

  SELECT COUNT(DISTINCT x)
  INTO v_requested_extra_count
  FROM unnest(COALESCE(p_selected_extras, ARRAY[]::uuid[])) AS x;

  FOR v_extra IN
    SELECT
      e.id,
      e.name,
      e.price_cents,
      e.pricing_type
    FROM rentauto.car_extras e
    WHERE e.car_id = p_car_id
      AND e.is_active = true
      AND e.id = ANY(COALESCE(p_selected_extras, ARRAY[]::uuid[]))
    ORDER BY e.name, e.id
  LOOP
    v_found_extra_count := v_found_extra_count + 1;
    v_selected_extra_ids := array_append(v_selected_extra_ids, v_extra.id);

    IF v_extra.pricing_type = 'per_day' THEN
      v_extras_total := v_extras_total + (v_extra.price_cents * v_days);
      v_extras_breakdown := v_extras_breakdown || jsonb_build_array(
        jsonb_build_object(
          'id', v_extra.id,
          'name', v_extra.name,
          'price_cents', v_extra.price_cents * v_days
        )
      );
    ELSE
      v_extras_total := v_extras_total + v_extra.price_cents;
      v_extras_breakdown := v_extras_breakdown || jsonb_build_array(
        jsonb_build_object(
          'id', v_extra.id,
          'name', v_extra.name,
          'price_cents', v_extra.price_cents
        )
      );
    END IF;
  END LOOP;

  IF v_found_extra_count <> v_requested_extra_count THEN
    RAISE EXCEPTION 'invalid_extra_selection' USING ERRCODE = '22023';
  END IF;

  IF p_protection_plan_id IS NOT NULL THEN
    SELECT *
    INTO v_plan
    FROM rentauto.protection_plans
    WHERE id = p_protection_plan_id
      AND is_active = true;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'invalid_protection_plan' USING ERRCODE = '22023';
    END IF;

    v_protection_total := v_plan.price_per_day_cents * v_days;
    v_protection_snapshot := jsonb_build_object(
      'id', v_plan.id,
      'name', v_plan.name,
      'tier', v_plan.tier,
      'price_per_day_cents', v_plan.price_per_day_cents,
      'deductible_cents', v_plan.deductible_cents,
      'total_cents', v_protection_total
    );
  END IF;

  SELECT jsonb_build_object(
    'id', cp.id,
    'name', cp.name,
    'summary', cp.summary,
    'rules', cp.rules
  )
  INTO v_cancellation_snapshot
  FROM rentauto.car_policies link
  JOIN rentauto.cancellation_policies cp
    ON cp.id = link.cancellation_policy_id
  WHERE link.car_id = p_car_id
  ORDER BY cp.name, cp.id
  LIMIT 1;

  v_subtotal :=
    v_base_price +
    v_extras_total +
    v_protection_total -
    v_discounts;

  IF v_subtotal < 0 THEN
    RAISE EXCEPTION 'invalid_price_result';
  END IF;

  v_gst := ROUND(v_subtotal * 0.05)::integer;
  v_qst := ROUND(v_subtotal * 0.09975)::integer;
  v_taxes := v_gst + v_qst;
  v_total := v_subtotal + v_taxes;

  RETURN jsonb_build_object(
    'pricing_version', 'qc-v1',
    'quoted_at', now(),
    'tax_jurisdiction', 'QC',
    'days', v_days,
    'base_price', v_base_price,
    'extras_total', v_extras_total,
    'extras_breakdown', v_extras_breakdown,
    'selected_extra_ids', to_jsonb(v_selected_extra_ids),
    'protection_plan_id', p_protection_plan_id,
    'protection_total', v_protection_total,
    'protection_snapshot', v_protection_snapshot,
    'discounts', v_discounts,
    'discount_percent', v_discount_percent,
    'gst', v_gst,
    'gst_rate', 0.05,
    'qst', v_qst,
    'qst_rate', 0.09975,
    'taxes', v_taxes,
    'total_before_tax', v_subtotal,
    'total_after_tax', v_total,
    'included_km_total', v_car.included_km_per_day * v_days,
    'extra_km_price', v_car.extra_km_price_cents,
    'currency', upper(v_car.currency),
    'cancellation_policy_snapshot', v_cancellation_snapshot
  );
END;
$function$

REVOKE ALL ON FUNCTION rentauto.compute_trip_quote(uuid,timestamptz,timestamptz,uuid[],uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION rentauto.compute_trip_quote(uuid,timestamptz,timestamptz,uuid[],uuid,uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.rentauto_finalize_paid_booking(p_trip_id uuid, p_stripe_session_id text, p_payment_intent_id text, p_amount_total integer, p_currency text, p_event_id text, p_event_created_at timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'rentauto', 'pg_temp'
AS $function$
DECLARE
  v_trip rentauto.trips%ROWTYPE;
  v_hold rentauto.booking_holds%ROWTYPE;
  v_account rentauto.accounts%ROWTYPE;
  v_source_profile_id uuid;
  v_payment_summary_id uuid;
  v_sync_event_id text;
BEGIN
  IF p_amount_total IS NULL OR p_amount_total < 0 THEN
    RAISE EXCEPTION 'invalid_payment_amount' USING ERRCODE = '22023';
  END IF;

  SELECT *
  INTO v_trip
  FROM rentauto.trips
  WHERE id = p_trip_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'trip_not_found' USING ERRCODE = 'P0002';
  END IF;

  IF v_trip.payment_status = 'paid' AND v_trip.status = 'confirmed' THEN
    IF v_trip.stripe_session_id IS DISTINCT FROM p_stripe_session_id THEN
      RAISE EXCEPTION 'stripe_session_mismatch' USING ERRCODE = '22023';
    END IF;

    RETURN jsonb_build_object(
      'tripId', v_trip.id,
      'bookingReference', v_trip.booking_reference,
      'status', v_trip.status,
      'paymentStatus', v_trip.payment_status,
      'duplicate', true
    );
  END IF;

  IF v_trip.status NOT IN ('draft','pending_payment') THEN
    RAISE EXCEPTION 'invalid_trip_status_for_payment' USING ERRCODE = '22023';
  END IF;

  IF v_trip.stripe_session_id IS DISTINCT FROM p_stripe_session_id THEN
    RAISE EXCEPTION 'stripe_session_mismatch' USING ERRCODE = '22023';
  END IF;

  IF v_trip.total_cents IS NULL OR v_trip.total_cents <> p_amount_total THEN
    RAISE EXCEPTION 'payment_amount_mismatch' USING ERRCODE = '22023';
  END IF;

  IF upper(v_trip.currency) <> upper(COALESCE(p_currency, '')) THEN
    RAISE EXCEPTION 'payment_currency_mismatch' USING ERRCODE = '22023';
  END IF;

  SELECT *
  INTO v_hold
  FROM rentauto.booking_holds
  WHERE trip_id = p_trip_id
  FOR UPDATE;

  IF NOT FOUND OR v_hold.status <> 'active' THEN
    RAISE EXCEPTION 'booking_hold_not_active' USING ERRCODE = 'P0002';
  END IF;

  IF p_event_created_at IS NULL OR p_event_created_at > v_hold.expires_at THEN
    RAISE EXCEPTION 'payment_completed_after_hold_expiry' USING ERRCODE = '22023';
  END IF;

  INSERT INTO rentauto.availability_blocks (
    car_id,
    trip_id,
    start_at,
    end_at,
    type
  )
  VALUES (
    v_trip.car_id,
    v_trip.id,
    v_trip.start_at,
    v_trip.end_at,
    'booking_self'
  )
  ON CONFLICT (trip_id)
    WHERE type = 'booking_self' AND trip_id IS NOT NULL
  DO NOTHING;

  UPDATE rentauto.booking_holds
  SET
    status = 'converted',
    updated_at = now()
  WHERE id = v_hold.id;

  UPDATE rentauto.trips
  SET
    status = 'confirmed',
    payment_status = 'paid',
    stripe_payment_intent_id = p_payment_intent_id,
    updated_at = now()
  WHERE id = p_trip_id
  RETURNING * INTO v_trip;

  INSERT INTO rentauto.trip_events (
    trip_id,
    actor_user_id,
    event_type,
    payload_json
  )
  VALUES (
    p_trip_id,
    NULL,
    'payment_confirmed',
    jsonb_build_object(
      'from', 'pending_payment',
      'to', 'confirmed',
      'amount_total', p_amount_total,
      'currency', upper(p_currency)
    )
  );

  INSERT INTO rentauto.notifications (
    user_id,
    type,
    title,
    body,
    link,
    payload
  )
  VALUES (
    v_trip.guest_id,
    'booking_confirmed',
    'Booking confirmed',
    'Your Rentauto booking is confirmed.',
    '/trips/' || v_trip.id::text,
    jsonb_build_object(
      'tripId', v_trip.id,
      'bookingReference', v_trip.booking_reference
    )
  );

  SELECT *
  INTO v_account
  FROM rentauto.accounts
  WHERE auth_user_id = v_trip.guest_id;

  IF v_account.master_identity_id IS NOT NULL THEN
    SELECT sp.id
    INTO v_source_profile_id
    FROM public.source_profiles sp
    WHERE sp."identityId" = v_account.master_identity_id
      AND sp."sourceApplication" = 'RENTAUTO'
    ORDER BY sp."lastSynchronizedAt" DESC
    LIMIT 1;

    IF v_source_profile_id IS NOT NULL THEN
      SELECT s.id
      INTO v_payment_summary_id
      FROM public.source_payment_summaries s
      WHERE s."sourceApplication" = 'RENTAUTO'
        AND s."bookingNumber" = v_trip.booking_reference
      LIMIT 1
      FOR UPDATE;

      IF v_payment_summary_id IS NULL THEN
        v_payment_summary_id := gen_random_uuid();

        INSERT INTO public.source_payment_summaries (
          id,
          "identityId",
          "sourceProfileId",
          "sourceApplication",
          "bookingNumber",
          status,
          "amountMinor",
          "refundedAmountMinor",
          currency,
          "transactionDate",
          "createdAt",
          "updatedAt"
        )
        VALUES (
          v_payment_summary_id,
          v_account.master_identity_id,
          v_source_profile_id,
          'RENTAUTO',
          v_trip.booking_reference,
          'PAID',
          p_amount_total,
          NULL,
          upper(p_currency),
          COALESCE(p_event_created_at, now()),
          now(),
          now()
        );
      ELSE
        UPDATE public.source_payment_summaries
        SET
          status = 'PAID',
          "amountMinor" = p_amount_total,
          currency = upper(p_currency),
          "transactionDate" = COALESCE(p_event_created_at, now()),
          "updatedAt" = now()
        WHERE id = v_payment_summary_id;
      END IF;

      v_sync_event_id := 'rentauto-stripe-' || left(COALESCE(p_event_id, gen_random_uuid()::text), 220);

      INSERT INTO public.source_synchronization_events (
        id,
        "eventId",
        "eventType",
        "sourceApplication",
        "sourceProfileId",
        "identityId",
        "payloadHash",
        "responsePayload",
        status,
        "processedAt",
        "createdAt"
      )
      VALUES (
        gen_random_uuid(),
        v_sync_event_id,
        'PAYMENT_SUMMARY_UPDATED',
        'RENTAUTO',
        v_source_profile_id,
        v_account.master_identity_id,
        md5(v_trip.booking_reference || ':' || p_amount_total::text || ':' || upper(p_currency)),
        jsonb_build_object(
          'bookingNumber', v_trip.booking_reference,
          'status', 'PAID',
          'amountMinor', p_amount_total,
          'currency', upper(p_currency)
        ),
        'PROCESSED',
        now(),
        now()
      )
      ON CONFLICT ("eventId") DO NOTHING;

      UPDATE public.source_profiles
      SET
        "lastSynchronizedAt" = now(),
        "updatedAt" = now()
      WHERE id = v_source_profile_id;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'tripId', v_trip.id,
    'bookingReference', v_trip.booking_reference,
    'status', v_trip.status,
    'paymentStatus', v_trip.payment_status,
    'duplicate', false
  );
END;
$function$

REVOKE ALL ON FUNCTION public.rentauto_finalize_paid_booking(uuid,text,text,integer,text,text,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.rentauto_finalize_paid_booking(uuid,text,text,integer,text,text,timestamptz) TO service_role;

CREATE OR REPLACE FUNCTION public.rentauto_fail_checkout_session(p_trip_id uuid, p_stripe_session_id text, p_event_type text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'rentauto', 'pg_temp'
AS $function$
DECLARE
  v_trip rentauto.trips%ROWTYPE;
BEGIN
  SELECT *
  INTO v_trip
  FROM rentauto.trips
  WHERE id = p_trip_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('updated', false, 'reason', 'trip_not_found');
  END IF;

  IF v_trip.stripe_session_id IS DISTINCT FROM p_stripe_session_id THEN
    RETURN jsonb_build_object('updated', false, 'reason', 'session_mismatch');
  END IF;

  IF v_trip.status <> 'pending_payment' THEN
    RETURN jsonb_build_object('updated', false, 'reason', 'status_changed');
  END IF;

  UPDATE rentauto.trips
  SET
    status = 'cancelled',
    payment_status = 'failed',
    updated_at = now()
  WHERE id = p_trip_id
  RETURNING * INTO v_trip;

  UPDATE rentauto.booking_holds
  SET
    status = 'released',
    updated_at = now()
  WHERE trip_id = p_trip_id
    AND status = 'active';

  INSERT INTO rentauto.trip_events (
    trip_id,
    actor_user_id,
    event_type,
    payload_json
  )
  VALUES (
    p_trip_id,
    NULL,
    'checkout_failed',
    jsonb_build_object('provider_event_type', left(COALESCE(p_event_type,'unknown'), 100))
  );

  INSERT INTO rentauto.notifications (
    user_id,
    type,
    title,
    body,
    link,
    payload
  )
  VALUES (
    v_trip.guest_id,
    'payment_issue',
    'Payment not completed',
    'Your Rentauto payment was not completed. You can review the trip for next steps.',
    '/trips/' || v_trip.id::text,
    jsonb_build_object(
      'tripId', v_trip.id,
      'bookingReference', v_trip.booking_reference
    )
  );

  RETURN jsonb_build_object(
    'updated', true,
    'tripId', v_trip.id,
    'bookingReference', v_trip.booking_reference,
    'status', v_trip.status,
    'paymentStatus', v_trip.payment_status
  );
END;
$function$

REVOKE ALL ON FUNCTION public.rentauto_fail_checkout_session(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.rentauto_fail_checkout_session(uuid,text,text) TO service_role;


ALTER TABLE rentauto.trips
  ADD COLUMN IF NOT EXISTS stripe_checkout_generation bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS stripe_checkout_fingerprint text,
  ADD COLUMN IF NOT EXISTS stripe_checkout_expires_at timestamptz;

CREATE OR REPLACE FUNCTION public.rentauto_claim_checkout_generation(p_trip_id uuid,p_user_id uuid,p_fingerprint text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','rentauto','pg_temp'
AS $function$
DECLARE v_trip rentauto.trips%ROWTYPE; v_hold rentauto.booking_holds%ROWTYPE;
BEGIN
  IF p_fingerprint IS NULL OR p_fingerprint !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'invalid_checkout_fingerprint' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_trip FROM rentauto.trips WHERE id=p_trip_id FOR UPDATE;
  IF NOT FOUND OR v_trip.guest_id<>p_user_id THEN RAISE EXCEPTION 'trip_not_found' USING ERRCODE='P0002'; END IF;
  IF v_trip.status NOT IN ('draft','approved','pending_payment') THEN RAISE EXCEPTION 'trip_not_payable' USING ERRCODE='22023'; END IF;
  IF NOT EXISTS (SELECT 1 FROM rentauto.driver_verifications v WHERE v.user_id=p_user_id AND v.status='approved' AND v.license_expires_on>=current_date)
    THEN RAISE EXCEPTION 'driver_verification_required' USING ERRCODE='42501'; END IF;
  SELECT * INTO v_hold FROM rentauto.booking_holds WHERE trip_id=p_trip_id AND status='active' AND expires_at>now() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'booking_hold_expired' USING ERRCODE='P0002'; END IF;
  -- A bound provider session is returned as-is even when its fingerprint is stale.
  -- The Edge function must inspect/expire it first, then CAS-release it before a
  -- new generation can be claimed. This keeps the replacement path reachable
  -- without ever allowing two payable sessions to be created concurrently.
  IF v_trip.stripe_session_id IS NULL AND (
       v_trip.stripe_checkout_fingerprint IS DISTINCT FROM p_fingerprint
       OR v_trip.stripe_checkout_expires_at IS NULL
       OR v_trip.stripe_checkout_expires_at <= now()+interval '30 minutes'
     ) THEN
    IF v_hold.expires_at < now()+interval '33 minutes' THEN RAISE EXCEPTION 'booking_hold_too_short_for_checkout' USING ERRCODE='22023'; END IF;
    UPDATE rentauto.trips SET stripe_checkout_generation=stripe_checkout_generation+1,
      stripe_checkout_fingerprint=p_fingerprint,stripe_checkout_expires_at=now()+interval '32 minutes',updated_at=now()
      WHERE id=p_trip_id RETURNING * INTO v_trip;
  END IF;
  RETURN jsonb_build_object('generation',v_trip.stripe_checkout_generation,'stripeSessionId',v_trip.stripe_session_id,
    'checkoutExpiresAt',v_trip.stripe_checkout_expires_at,'fingerprint',v_trip.stripe_checkout_fingerprint);
END;$function$;

CREATE OR REPLACE FUNCTION public.rentauto_release_checkout_session(p_trip_id uuid,p_user_id uuid,p_expected_session_id text,p_generation bigint,p_fingerprint text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','rentauto','pg_temp'
AS $function$
DECLARE v_trip rentauto.trips%ROWTYPE;
BEGIN
  SELECT * INTO v_trip FROM rentauto.trips WHERE id=p_trip_id FOR UPDATE;
  IF NOT FOUND OR v_trip.guest_id<>p_user_id THEN RAISE EXCEPTION 'trip_not_found' USING ERRCODE='P0002'; END IF;
  IF v_trip.stripe_session_id IS DISTINCT FROM p_expected_session_id OR v_trip.stripe_checkout_generation<>p_generation
    OR v_trip.stripe_checkout_fingerprint IS DISTINCT FROM p_fingerprint
    THEN RETURN jsonb_build_object('released',false,'reason','stale_checkout_generation'); END IF;
  UPDATE rentauto.trips SET stripe_session_id=NULL,stripe_checkout_fingerprint=NULL,stripe_checkout_expires_at=NULL,updated_at=now() WHERE id=p_trip_id;
  RETURN jsonb_build_object('released',true);
END;$function$;

CREATE OR REPLACE FUNCTION public.rentauto_record_checkout_session_v2(p_trip_id uuid,p_user_id uuid,p_session_id text,p_generation bigint,p_fingerprint text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','rentauto','pg_temp'
AS $function$
DECLARE v_trip rentauto.trips%ROWTYPE; v_duplicate boolean:=false;
BEGIN
  IF p_session_id IS NULL OR btrim(p_session_id)='' OR char_length(p_session_id)>255 THEN RAISE EXCEPTION 'invalid_stripe_session_id' USING ERRCODE='22023'; END IF;
  IF p_generation IS NULL OR p_generation<1 OR p_fingerprint IS NULL OR p_fingerprint !~ '^[0-9a-f]{64}$'
    THEN RAISE EXCEPTION 'invalid_checkout_generation' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_trip FROM rentauto.trips WHERE id=p_trip_id FOR UPDATE;
  IF NOT FOUND OR v_trip.guest_id<>p_user_id THEN RAISE EXCEPTION 'trip_not_found' USING ERRCODE='P0002'; END IF;
  IF v_trip.status NOT IN ('draft','approved','pending_payment') THEN RAISE EXCEPTION 'trip_not_payable' USING ERRCODE='22023'; END IF;
  IF v_trip.stripe_checkout_generation<>p_generation OR v_trip.stripe_checkout_fingerprint IS DISTINCT FROM p_fingerprint
    THEN RAISE EXCEPTION 'stale_checkout_generation' USING ERRCODE='40001'; END IF;
  IF NOT EXISTS (SELECT 1 FROM rentauto.driver_verifications v WHERE v.user_id=p_user_id AND v.status='approved' AND v.license_expires_on>=current_date)
    THEN RAISE EXCEPTION 'driver_verification_required' USING ERRCODE='42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM rentauto.booking_holds h WHERE h.trip_id=p_trip_id AND h.status='active' AND h.expires_at>now())
    THEN RAISE EXCEPTION 'booking_hold_expired' USING ERRCODE='P0002'; END IF;
  IF v_trip.stripe_session_id IS NOT NULL THEN
    IF v_trip.stripe_session_id IS DISTINCT FROM p_session_id THEN RAISE EXCEPTION 'checkout_session_conflict' USING ERRCODE='40001'; END IF;
    v_duplicate:=true;
  ELSE
    UPDATE rentauto.trips SET stripe_session_id=p_session_id,status='pending_payment',payment_status='pending',updated_at=now()
      WHERE id=p_trip_id RETURNING * INTO v_trip;
    INSERT INTO rentauto.trip_events(trip_id,actor_user_id,event_type,payload_json)
      VALUES(p_trip_id,p_user_id,'checkout_session_created',jsonb_build_object('status','pending_payment','checkout_generation',p_generation));
  END IF;
  RETURN jsonb_build_object('tripId',v_trip.id,'bookingReference',v_trip.booking_reference,'status',v_trip.status,
    'paymentStatus',v_trip.payment_status,'duplicate',v_duplicate,'checkoutGeneration',p_generation);
END;$function$;

REVOKE ALL ON FUNCTION public.rentauto_claim_checkout_generation(uuid,uuid,text) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.rentauto_release_checkout_session(uuid,uuid,text,bigint,text) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.rentauto_record_checkout_session_v2(uuid,uuid,text,bigint,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.rentauto_claim_checkout_generation(uuid,uuid,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.rentauto_release_checkout_session(uuid,uuid,text,bigint,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.rentauto_record_checkout_session_v2(uuid,uuid,text,bigint,text) TO service_role;
