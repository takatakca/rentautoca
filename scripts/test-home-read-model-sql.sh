#!/usr/bin/env bash
set -euo pipefail

if [[ "${PGDATABASE:-}" != "rentauto_home_read_model_ci" ]]; then
  echo "Refusing to run outside disposable rentauto_home_read_model_ci" >&2
  exit 64
fi

psql -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA rentauto;

CREATE TABLE rentauto.cars_public (
  id uuid PRIMARY KEY,
  make text NOT NULL,
  model text NOT NULL,
  year integer NOT NULL,
  base_daily_price_cents integer NOT NULL,
  location_label text,
  body_type text,
  fuel_type text NOT NULL,
  seats integer NOT NULL,
  airport_pickup_enabled boolean NOT NULL,
  monthly_enabled boolean NOT NULL,
  instant_book boolean NOT NULL,
  category text NOT NULL,
  included_km_per_day integer NOT NULL,
  lat double precision,
  lng double precision,
  created_at timestamptz NOT NULL
);
CREATE TABLE rentauto.car_photos (
  id uuid PRIMARY KEY,
  car_id uuid NOT NULL,
  url text NOT NULL,
  sort_order integer NOT NULL,
  created_at timestamptz NOT NULL
);
CREATE TABLE rentauto.reviews (
  id uuid PRIMARY KEY,
  car_id uuid NOT NULL,
  rating_overall numeric NOT NULL
);
CREATE TABLE rentauto.availability_public (
  car_id uuid NOT NULL,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL
);

GRANT USAGE ON SCHEMA rentauto TO anon, authenticated;
GRANT SELECT ON rentauto.cars_public, rentauto.car_photos, rentauto.reviews, rentauto.availability_public TO anon, authenticated;

\i supabase/staged/rentauto-home-discovery-read-model.sql

INSERT INTO rentauto.cars_public VALUES
('00000000-0000-0000-0000-000000000001','Honda','Civic',2024,7000,'Montreal','sedan','gas',5,false,false,true,'Budget',200,45.50,-73.57,'2026-12-14T12:00:00Z'),
('00000000-0000-0000-0000-000000000002','Tesla','Model 3',2025,11000,'Laval','sedan','electric',5,true,true,true,'Electric',250,45.60,-73.70,'2026-12-14T13:00:00Z');

INSERT INTO rentauto.car_photos VALUES
('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','old.jpg',2,'2026-12-14T12:01:00Z'),
('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001','hero.jpg',1,'2026-12-14T12:02:00Z');

INSERT INTO rentauto.reviews VALUES
('20000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',4),
('20000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001',5);

INSERT INTO rentauto.availability_public VALUES
('00000000-0000-0000-0000-000000000002','2026-12-14T13:00:00Z','2026-12-14T20:00:00Z');

SET ROLE anon;

DO $$
DECLARE
  v_count integer;
  v_photo text;
  v_rating numeric;
  v_reviews integer;
  v_civic_available boolean;
  v_tesla_available boolean;
BEGIN
  SELECT count(*) INTO v_count
  FROM rentauto.home_discovery_public('2026-12-14T12:00:00Z', 48);
  IF v_count <> 2 THEN RAISE EXCEPTION 'expected 2 rows, got %', v_count; END IF;

  SELECT photo_url, rating, reviews, available_today
  INTO v_photo, v_rating, v_reviews, v_civic_available
  FROM rentauto.home_discovery_public('2026-12-14T12:00:00Z', 48)
  WHERE id='00000000-0000-0000-0000-000000000001';

  IF v_photo <> 'hero.jpg' THEN RAISE EXCEPTION 'wrong hero photo %', v_photo; END IF;
  IF v_rating <> 4.5 THEN RAISE EXCEPTION 'wrong rating %', v_rating; END IF;
  IF v_reviews <> 2 THEN RAISE EXCEPTION 'wrong review count %', v_reviews; END IF;
  IF v_civic_available IS DISTINCT FROM true THEN RAISE EXCEPTION 'civic should be available'; END IF;

  SELECT available_today INTO v_tesla_available
  FROM rentauto.home_discovery_public('2026-12-14T12:00:00Z', 48)
  WHERE id='00000000-0000-0000-0000-000000000002';
  IF v_tesla_available IS DISTINCT FROM false THEN RAISE EXCEPTION 'tesla should be blocked'; END IF;

  SELECT count(*) INTO v_count
  FROM rentauto.home_discovery_public('2026-12-14T12:00:00Z', 999);
  IF v_count > 48 THEN RAISE EXCEPTION 'limit exceeded'; END IF;
END $$;

RESET ROLE;

DO $catalog$
DECLARE
  v_def text;
  v_security_definer boolean;
BEGIN
  SELECT p.prosecdef
  INTO v_security_definer
  FROM pg_proc p
  WHERE p.oid = 'rentauto.home_discovery_public(timestamptz,integer)'::regprocedure;

  IF v_security_definer IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'function must remain SECURITY INVOKER';
  END IF;

  SELECT pg_get_functiondef('rentauto.home_discovery_public(timestamptz,integer)'::regprocedure)
  INTO v_def;
  IF v_def ~* '(vin|plate_number|registration_url|insurance_url)' THEN
    RAISE EXCEPTION 'private vehicle field leaked into read model';
  END IF;
END $catalog$;
SQL

echo "Rentauto staged Home read-model SQL passed."
