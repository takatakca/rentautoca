-- Minimize the Rentauto -> TAKATAK projection: master order analytics needs
-- the booking/payment summary, not trip locations, guest UUIDs, car IDs or price detail.
CREATE OR REPLACE FUNCTION rentauto.project_trip_to_takatak_marketplace_order(p_trip_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path = rentauto, public, auth, pg_temp AS $$
DECLARE
  v_trip rentauto.trips%ROWTYPE;
  v_account rentauto.accounts%ROWTYPE;
  v_order_id uuid;
  v_payment_status text;
  v_fulfillment_status text;
  v_total numeric;
BEGIN
  SELECT * INTO v_trip FROM rentauto.trips WHERE id = p_trip_id;
  IF NOT FOUND OR v_trip.status = 'draft' THEN RETURN NULL; END IF;
  SELECT * INTO v_account FROM rentauto.accounts WHERE auth_user_id = v_trip.guest_id;
  v_payment_status := CASE lower(coalesce(v_trip.payment_status, 'pending'))
    WHEN 'paid' THEN 'PAID' WHEN 'refunded' THEN 'REFUNDED'
    WHEN 'partially_refunded' THEN 'PARTIALLY_REFUNDED'
    WHEN 'failed' THEN 'FAILED' ELSE 'PENDING' END;
  v_fulfillment_status := upper(coalesce(v_trip.status, 'UNKNOWN'));
  v_total := round(coalesce(v_trip.total_cents, 0)::numeric / 100.0, 2);
  INSERT INTO public.source_marketplace_orders(
    id, "sourceApplication", "externalOrderId", "externalOrderNumber",
    "identityId", "sourceMerchantId", "companyId", "customerReference",
    total, currency, "paymentStatus", "fulfillmentStatus", "occurredAt",
    "collectedFields", "createdAt", "updatedAt"
  ) VALUES (
    gen_random_uuid(), 'RENTAUTO', v_trip.id::text, v_trip.booking_reference,
    v_account.master_identity_id, NULL, NULL, NULL,
    v_total, upper(coalesce(v_trip.currency, 'CAD')), v_payment_status,
    v_fulfillment_status, timezone('UTC', coalesce(v_trip.created_at, now())),
    jsonb_build_object(
      'tripId', v_trip.id,
      'bookingReference', v_trip.booking_reference,
      'tripStatus', v_trip.status,
      'paymentStatus', v_trip.payment_status,
      'totalMinor', v_trip.total_cents,
      'currency', upper(coalesce(v_trip.currency, 'CAD'))
    ),
    timezone('UTC', now()), timezone('UTC', now())
  )
  ON CONFLICT ("sourceApplication", "externalOrderId") DO UPDATE SET
    "externalOrderNumber" = excluded."externalOrderNumber",
    "identityId" = excluded."identityId",
    "customerReference" = NULL,
    total = excluded.total, currency = excluded.currency,
    "paymentStatus" = excluded."paymentStatus",
    "fulfillmentStatus" = excluded."fulfillmentStatus",
    "collectedFields" = excluded."collectedFields",
    "updatedAt" = timezone('UTC', now())
  RETURNING id INTO v_order_id;
  RETURN v_order_id;
END;
$$;
REVOKE ALL ON FUNCTION rentauto.project_trip_to_takatak_marketplace_order(uuid)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION rentauto.project_trip_to_takatak_marketplace_order(uuid)
TO service_role;
