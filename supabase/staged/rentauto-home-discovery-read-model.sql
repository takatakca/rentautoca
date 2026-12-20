-- STAGED ONLY — do not apply to production without separate authorization.
-- One bounded public read model for the anonymous Home discovery surface.
-- SECURITY INVOKER preserves the caller's grants/RLS on all underlying relations.

CREATE OR REPLACE FUNCTION rentauto.home_discovery_public(
  p_now timestamptz DEFAULT now(),
  p_limit integer DEFAULT 48
)
RETURNS TABLE (
  id uuid,
  make text,
  model text,
  year integer,
  base_daily_price_cents integer,
  location_label text,
  body_type text,
  fuel_type text,
  seats integer,
  airport_pickup_enabled boolean,
  monthly_enabled boolean,
  instant_book boolean,
  category text,
  included_km_per_day integer,
  lat double precision,
  lng double precision,
  created_at timestamptz,
  photo_url text,
  rating numeric,
  reviews integer,
  available_today boolean
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT
    c.id,
    c.make,
    c.model,
    c.year,
    c.base_daily_price_cents,
    c.location_label,
    c.body_type,
    c.fuel_type,
    c.seats,
    c.airport_pickup_enabled,
    c.monthly_enabled,
    c.instant_book,
    c.category,
    c.included_km_per_day,
    c.lat,
    c.lng,
    c.created_at,
    photo.url AS photo_url,
    reviews.rating,
    COALESCE(reviews.reviews, 0)::integer AS reviews,
    NOT EXISTS (
      SELECT 1
      FROM rentauto.availability_public a
      WHERE a.car_id = c.id
        AND a.start_at < p_now + interval '24 hours'
        AND a.end_at > p_now
    ) AS available_today
  FROM rentauto.cars_public c
  LEFT JOIN LATERAL (
    SELECT p.url
    FROM rentauto.car_photos p
    WHERE p.car_id = c.id
    ORDER BY p.sort_order, p.created_at, p.id
    LIMIT 1
  ) photo ON true
  LEFT JOIN LATERAL (
    SELECT
      round(avg(r.rating_overall)::numeric, 1) AS rating,
      count(*)::integer AS reviews
    FROM rentauto.reviews r
    WHERE r.car_id = c.id
  ) reviews ON true
  ORDER BY c.created_at DESC, c.id
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 48), 1), 48);
$$;

REVOKE ALL ON FUNCTION rentauto.home_discovery_public(timestamptz, integer)
FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rentauto.home_discovery_public(timestamptz, integer)
TO anon, authenticated;

COMMENT ON FUNCTION rentauto.home_discovery_public(timestamptz, integer)
IS 'STAGED: bounded public Home discovery read model. SECURITY INVOKER; no private vehicle fields.';
