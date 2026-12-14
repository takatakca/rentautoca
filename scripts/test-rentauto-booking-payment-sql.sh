#!/usr/bin/env bash
set -euo pipefail

psql -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon NOLOGIN; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN CREATE ROLE service_role NOLOGIN; END IF;
END $$;

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE SCHEMA auth;
CREATE SCHEMA rentauto;

CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE TABLE public.master_identities(id uuid PRIMARY KEY);

CREATE TABLE rentauto.cars(
  id uuid PRIMARY KEY,
  status text NOT NULL,
  base_daily_price_cents integer NOT NULL,
  included_km_per_day integer NOT NULL,
  extra_km_price_cents integer NOT NULL,
  currency text NOT NULL,
  year integer NOT NULL,
  make text NOT NULL,
  model text NOT NULL
);

CREATE TABLE rentauto.trips(
  id uuid PRIMARY KEY,
  guest_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  car_id uuid NOT NULL REFERENCES rentauto.cars(id) ON DELETE RESTRICT,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  total_cents integer,
  currency text NOT NULL,
  pricing_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  stripe_session_id text,
  status text NOT NULL,
  payment_status text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  booking_reference text UNIQUE,
  stripe_payment_intent_id text,
  CONSTRAINT trips_check CHECK (end_at > start_at),
  CONSTRAINT trips_total_cents_check CHECK (total_cents IS NULL OR total_cents >= 0),
  CONSTRAINT trips_currency_check CHECK (char_length(currency) = 3),
  CONSTRAINT trips_status_check CHECK (status = ANY (ARRAY[
    'quote','requested','approved','declined','booked','draft','pending_payment',
    'confirmed','check_in_pending','active','check_out_pending','completed','cancelled','disputed'
  ])),
  CONSTRAINT trips_payment_status_check CHECK (payment_status = ANY (ARRAY[
    'unpaid','pending','paid','failed','refunded','partially_refunded'
  ]))
);
CREATE UNIQUE INDEX rentauto_trips_stripe_session_uidx
  ON rentauto.trips(stripe_session_id) WHERE stripe_session_id IS NOT NULL;
CREATE UNIQUE INDEX rentauto_trips_payment_intent_uidx
  ON rentauto.trips(stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;

CREATE TABLE rentauto.booking_holds(
  id uuid PRIMARY KEY,
  trip_id uuid NOT NULL UNIQUE REFERENCES rentauto.trips(id) ON DELETE CASCADE,
  car_id uuid NOT NULL REFERENCES rentauto.cars(id) ON DELETE CASCADE,
  guest_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL,
  expires_at timestamptz NOT NULL,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT booking_holds_check CHECK (end_at > start_at),
  CONSTRAINT booking_holds_status_check CHECK (status = ANY (ARRAY['active','converted','released','expired'])),
  CONSTRAINT rentauto_booking_holds_active_no_overlap
    EXCLUDE USING gist (car_id WITH =, tstzrange(start_at,end_at,'[)') WITH &&)
    WHERE (status = 'active')
);

CREATE TABLE rentauto.driver_verifications(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL,
  license_expires_on date,
  CONSTRAINT driver_verifications_status_check
    CHECK (status = ANY (ARRAY['not_started','pending','approved','rejected']))
);

CREATE TABLE rentauto.availability_blocks(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id uuid NOT NULL REFERENCES rentauto.cars(id) ON DELETE CASCADE,
  trip_id uuid REFERENCES rentauto.trips(id) ON DELETE CASCADE,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  type text NOT NULL,
  CONSTRAINT availability_blocks_check CHECK (end_at > start_at),
  CONSTRAINT availability_blocks_type_check
    CHECK (type = ANY (ARRAY['booking','booking_self','maintenance','blocked'])),
  CONSTRAINT rentauto_availability_booking_no_overlap
    EXCLUDE USING gist (car_id WITH =, tstzrange(start_at,end_at,'[)') WITH &&)
    WHERE (type = ANY (ARRAY['booking','booking_self']))
);
CREATE UNIQUE INDEX rentauto_availability_booking_trip_uidx
  ON rentauto.availability_blocks(trip_id)
  WHERE type='booking_self' AND trip_id IS NOT NULL;

CREATE TABLE rentauto.trip_events(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id uuid NOT NULL REFERENCES rentauto.trips(id) ON DELETE CASCADE,
  actor_user_id uuid,
  event_type text NOT NULL,
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE rentauto.notifications(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  link text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE rentauto.accounts(
  auth_user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  master_identity_id uuid REFERENCES public.master_identities(id)
);
CREATE TABLE rentauto.car_photos(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  car_id uuid NOT NULL REFERENCES rentauto.cars(id) ON DELETE CASCADE,
  url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE rentauto.car_extras(
  id uuid PRIMARY KEY,
  car_id uuid NOT NULL REFERENCES rentauto.cars(id) ON DELETE CASCADE,
  name text NOT NULL,
  price_cents integer NOT NULL,
  pricing_type text NOT NULL,
  is_active boolean NOT NULL
);
CREATE TABLE rentauto.protection_plans(
  id uuid PRIMARY KEY,
  name text NOT NULL,
  tier text NOT NULL,
  price_per_day_cents integer NOT NULL,
  deductible_cents integer NOT NULL,
  is_active boolean NOT NULL
);
CREATE TABLE rentauto.cancellation_policies(
  id uuid PRIMARY KEY,
  name text NOT NULL,
  summary text,
  rules jsonb
);
CREATE TABLE rentauto.car_policies(
  car_id uuid NOT NULL REFERENCES rentauto.cars(id) ON DELETE CASCADE,
  cancellation_policy_id uuid NOT NULL REFERENCES rentauto.cancellation_policies(id) ON DELETE CASCADE
);

CREATE TABLE public.source_profiles(
  id uuid PRIMARY KEY,
  "identityId" uuid NOT NULL REFERENCES public.master_identities(id) ON DELETE CASCADE,
  "sourceApplication" text NOT NULL,
  "lastSynchronizedAt" timestamptz,
  "updatedAt" timestamptz
);
CREATE TABLE public.source_payment_summaries(
  id uuid PRIMARY KEY,
  "identityId" uuid NOT NULL REFERENCES public.master_identities(id) ON DELETE CASCADE,
  "sourceProfileId" uuid NOT NULL REFERENCES public.source_profiles(id) ON DELETE CASCADE,
  "sourceApplication" text NOT NULL,
  "bookingNumber" text NOT NULL,
  status text NOT NULL,
  "amountMinor" integer,
  "refundedAmountMinor" integer,
  currency text,
  "transactionDate" timestamptz,
  "createdAt" timestamptz,
  "updatedAt" timestamptz,
  CONSTRAINT "source_payment_summaries_sourceApplication_bookingNumber_key"
    UNIQUE ("sourceApplication","bookingNumber")
);
CREATE TABLE public.source_synchronization_events(
  id uuid PRIMARY KEY,
  "eventId" text NOT NULL UNIQUE,
  "eventType" text NOT NULL,
  "sourceApplication" text NOT NULL,
  "sourceProfileId" uuid REFERENCES public.source_profiles(id) ON DELETE SET NULL,
  "identityId" uuid REFERENCES public.master_identities(id) ON DELETE SET NULL,
  "payloadHash" text,
  "responsePayload" jsonb,
  status text,
  "processedAt" timestamptz,
  "createdAt" timestamptz
);
SQL

# Phase 1: reconstruct the five immutable LIVE authorities exactly.
psql -X -v ON_ERROR_STOP=1 -f supabase/draft-migrations/rentauto_booking_payment_live_baseline.sql

psql -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$
DECLARE
  r record;
  fn_oid oid;
  got_md5 text;
  got_identity text;
  got_search_path text;
  got_owner text;
  got_definer boolean;
BEGIN
  FOR r IN
    SELECT *
    FROM (VALUES
      ('rentauto.compute_trip_quote(uuid,timestamp with time zone,timestamp with time zone,uuid[],uuid,uuid)',
       'p_car_id uuid, p_start_at timestamp with time zone, p_end_at timestamp with time zone, p_selected_extras uuid[], p_protection_plan_id uuid, p_ignore_hold_trip_id uuid',
       '8fedab24231cc40ddf8f5c943c0c1d00','search_path=""'),
      ('public.rentauto_prepare_checkout(uuid,uuid,timestamp with time zone)',
       'p_trip_id uuid, p_user_id uuid, p_hold_expires_at timestamp with time zone',
       '7f0a2b7b1d1a7d9851567ea3e46899b9','search_path=public, rentauto, auth, pg_temp'),
      ('public.rentauto_record_checkout_session(uuid,uuid,text)',
       'p_trip_id uuid, p_user_id uuid, p_session_id text',
       '20f4f547d461689dee8beef4b8b90271','search_path=public, rentauto, pg_temp'),
      ('public.rentauto_finalize_paid_booking(uuid,text,text,integer,text,text,timestamp with time zone)',
       'p_trip_id uuid, p_stripe_session_id text, p_payment_intent_id text, p_amount_total integer, p_currency text, p_event_id text, p_event_created_at timestamp with time zone',
       '1459698bbc74523ed767c05970c4f02d','search_path=public, rentauto, pg_temp'),
      ('public.rentauto_fail_checkout_session(uuid,text,text)',
       'p_trip_id uuid, p_stripe_session_id text, p_event_type text',
       '77cd2b3aa185a64de04a2f538172e3a9','search_path=public, rentauto, pg_temp')
    ) AS expected(signature, identity_args, prosrc_md5, search_path)
  LOOP
    fn_oid := to_regprocedure(r.signature);
    IF fn_oid IS NULL THEN
      RAISE EXCEPTION 'missing LIVE function %', r.signature;
    END IF;

    SELECT md5(p.prosrc), pg_get_function_identity_arguments(p.oid),
           array_to_string(p.proconfig,','), pg_get_userbyid(p.proowner), p.prosecdef
    INTO got_md5, got_identity, got_search_path, got_owner, got_definer
    FROM pg_proc p WHERE p.oid=fn_oid;

    IF got_md5 IS DISTINCT FROM r.prosrc_md5 THEN
      RAISE EXCEPTION 'LIVE fingerprint mismatch for %: got %, expected %', r.signature, got_md5, r.prosrc_md5;
    END IF;
    IF got_identity IS DISTINCT FROM r.identity_args THEN
      RAISE EXCEPTION 'LIVE signature mismatch for %: got %', r.signature, got_identity;
    END IF;
    IF got_search_path IS DISTINCT FROM r.search_path THEN
      RAISE EXCEPTION 'LIVE search_path mismatch for %: got % expected %', r.signature, got_search_path, r.search_path;
    END IF;
    IF got_owner <> 'postgres' OR NOT got_definer THEN
      RAISE EXCEPTION 'LIVE owner/SECURITY DEFINER mismatch for %', r.signature;
    END IF;
    IF NOT has_function_privilege('service_role',fn_oid,'EXECUTE')
       OR has_function_privilege('anon',fn_oid,'EXECUTE')
       OR has_function_privilege('authenticated',fn_oid,'EXECUTE') THEN
      RAISE EXCEPTION 'LIVE ACL mismatch for %', r.signature;
    END IF;
  END LOOP;

  IF to_regclass('rentauto.rentauto_trips_stripe_session_uidx') IS NULL
     OR to_regclass('rentauto.rentauto_trips_payment_intent_uidx') IS NULL
     OR to_regclass('rentauto.rentauto_availability_booking_trip_uidx') IS NULL THEN
    RAISE EXCEPTION 'required LIVE unique indexes missing';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='booking_holds_trip_id_key' AND contype='u')
     OR NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='rentauto_booking_holds_active_no_overlap' AND contype='x')
     OR NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='rentauto_availability_booking_no_overlap' AND contype='x')
     OR NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='trips_status_check' AND contype='c')
     OR NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='trips_payment_status_check' AND contype='c')
     OR NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='source_payment_summaries_sourceApplication_bookingNumber_key' AND contype='u')
     OR NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='source_synchronization_events_eventId_key' AND contype='u') THEN
    RAISE EXCEPTION 'required LIVE constraints missing';
  END IF;
END $$;
SQL

# Phase 2: apply the candidate-only delta after the LIVE reconstruction passed.
psql -X -v ON_ERROR_STOP=1 -f supabase/draft-migrations/rentauto_booking_payment_authority.sql

CAR=11111111-1111-4111-8111-111111111111
G=22222222-2222-4222-8222-222222222222
T=33333333-3333-4333-8333-333333333333
H=44444444-4444-4444-8444-444444444444
T2=55555555-5555-4555-8555-555555555555
H2=66666666-6666-4666-8666-666666666666
A=$(printf 'a%.0s' {1..64})
B=$(printf 'b%.0s' {1..64})

psql -X -v ON_ERROR_STOP=1 <<SQL
INSERT INTO auth.users(id) VALUES('$G');
INSERT INTO rentauto.cars VALUES('$CAR','active',10000,200,25,'CAD',2026,'Test','Car');
SQL

qd(){ psql -XAtqc "select (rentauto.compute_trip_quote('$CAR'::uuid,'$1'::timestamptz,'$2'::timestamptz)->>'days')::int"; }
[[ "$(qd '2026-11-01 00:00 America/Toronto' '2026-11-02 00:00 America/Toronto')" == 1 ]]
[[ "$(qd '2026-03-08 00:00 America/Toronto' '2026-03-09 00:00 America/Toronto')" == 1 ]]
[[ "$(qd '2026-07-01 00:00 America/Toronto' '2026-07-04 00:00 America/Toronto')" == 3 ]]
[[ "$(qd '2026-11-01 00:00 America/Toronto' '2026-11-08 00:00 America/Toronto')" == 7 ]]
[[ "$(qd '2028-02-28 00:00 America/Toronto' '2028-03-01 00:00 America/Toronto')" == 2 ]]
[[ "$(qd '2026-01-01 00:00 America/Toronto' '2027-01-01 00:00 America/Toronto')" == 365 ]]
if qd '2026-01-01 00:00 America/Toronto' '2027-01-02 00:00 America/Toronto' >/dev/null 2>&1; then exit 1; fi

psql -X -v ON_ERROR_STOP=1 <<SQL
INSERT INTO rentauto.driver_verifications(user_id,status,license_expires_on)
VALUES('$G','approved',current_date+365);
INSERT INTO rentauto.trips(id,guest_id,car_id,start_at,end_at,total_cents,currency,status,payment_status,booking_reference)
VALUES
('$T','$G','$CAR',now()+interval '2 days',now()+interval '3 days',11498,'CAD','draft','unpaid','RA-CI-001'),
('$T2','$G','$CAR',now()+interval '5 days',now()+interval '6 days',11498,'CAD','draft','unpaid','RA-CI-002');
INSERT INTO rentauto.booking_holds(id,trip_id,car_id,guest_id,status,expires_at,start_at,end_at)
VALUES
('$H','$T','$CAR','$G','active',now()+interval '40 minutes',now()+interval '2 days',now()+interval '3 days'),
('$H2','$T2','$CAR','$G','active',now()+interval '40 minutes',now()+interval '5 days',now()+interval '6 days');
SQL

# Same-fingerprint claim concurrency: one generation only.
rm -f /tmp/ra-c-*.txt /tmp/ra-r-*.txt /tmp/ra-conflict-*.txt
for i in $(seq 1 12); do
  (psql -XAtqc "select public.rentauto_claim_checkout_generation('$T','$G','$A')->>'generation'" >"/tmp/ra-c-$i.txt") &
done
wait
for f in /tmp/ra-c-*.txt; do [[ "$(cat "$f")" == 1 ]]; done
[[ "$(psql -XAtqc "select stripe_checkout_generation from rentauto.trips where id='$T'")" == 1 ]]

# Same-session record concurrency: exactly one transition event, all retries idempotent.
for i in $(seq 1 12); do
  (psql -XAtqc "select public.rentauto_record_checkout_session_v2('$T','$G','cs_test_same',1,'$A')->>'checkoutGeneration'" >"/tmp/ra-r-$i.txt") &
done
wait
for f in /tmp/ra-r-*.txt; do [[ "$(cat "$f")" == 1 ]]; done
[[ "$(psql -XAtqc "select count(*) from rentauto.trip_events where trip_id='$T' and event_type='checkout_session_created'")" == 1 ]]

# Conflicting provider sessions race on a second trip: one session wins and one event exists.
[[ "$(psql -XAtqc "select public.rentauto_claim_checkout_generation('$T2','$G','$A')->>'generation'")" == 1 ]]
for i in $(seq 1 12); do
  if (( i % 2 )); then SID="cs_conflict_a"; else SID="cs_conflict_b"; fi
  (
    if psql -XAtqc "select public.rentauto_record_checkout_session_v2('$T2','$G','$SID',1,'$A')" >/dev/null 2>&1; then
      echo "ok:$SID"
    else
      echo "conflict:$SID"
    fi
  ) >"/tmp/ra-conflict-$i.txt" &
done
wait
WINNER="$(psql -XAtqc "select stripe_session_id from rentauto.trips where id='$T2'")"
[[ "$WINNER" == "cs_conflict_a" || "$WINNER" == "cs_conflict_b" ]]
[[ "$(psql -XAtqc "select count(*) from rentauto.trip_events where trip_id='$T2' and event_type='checkout_session_created'")" == 1 ]]
[[ "$(grep -h '^conflict:' /tmp/ra-conflict-*.txt | wc -l | tr -d ' ')" -ge 1 ]]

# Replacement flow: stale fingerprint exposes the bound session, CAS release,
# then a new generation. Stale release/record are rejected.
[[ "$(psql -XAtqc "select public.rentauto_claim_checkout_generation('$T','$G','$B')->>'generation'")" == 1 ]]
[[ "$(psql -XAtqc "select public.rentauto_claim_checkout_generation('$T','$G','$B')->>'stripeSessionId'")" == cs_test_same ]]
[[ "$(psql -XAtqc "select stripe_checkout_fingerprint from rentauto.trips where id='$T'")" == "$A" ]]
[[ "$(psql -XAtqc "select public.rentauto_release_checkout_session('$T','$G','cs_test_same',1,'$A')->>'released'")" == true ]]
[[ "$(psql -XAtqc "select public.rentauto_claim_checkout_generation('$T','$G','$B')->>'generation'")" == 2 ]]
[[ "$(psql -XAtqc "select public.rentauto_release_checkout_session('$T','$G','cs_test_same',1,'$A')->>'released'")" == false ]]
if psql -XAtqc "select public.rentauto_record_checkout_session_v2('$T','$G','cs_stale',1,'$A')" >/dev/null 2>&1; then exit 1; fi
[[ "$(psql -XAtqc "select public.rentauto_record_checkout_session_v2('$T','$G','cs_test_replacement',2,'$B')->>'checkoutGeneration'")" == 2 ]]
[[ "$(psql -XAtqc "select stripe_session_id from rentauto.trips where id='$T'")" == cs_test_replacement ]]

# Candidate RPC ACLs remain service-role only.
for sig in   "public.rentauto_claim_checkout_generation(uuid,uuid,text)"   "public.rentauto_release_checkout_session(uuid,uuid,text,bigint,text)"   "public.rentauto_record_checkout_session_v2(uuid,uuid,text,bigint,text)"
do
  [[ "$(psql -XAtqc "select has_function_privilege('service_role','$sig','EXECUTE')")" == t ]]
  [[ "$(psql -XAtqc "select has_function_privilege('anon','$sig','EXECUTE')")" == f ]]
  [[ "$(psql -XAtqc "select has_function_privilege('authenticated','$sig','EXECUTE')")" == f ]]
done

echo "fresh-db LIVE baseline + candidate DST/concurrency smoke passed"
