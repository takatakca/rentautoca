#!/usr/bin/env bash
set -euo pipefail
psql -X -v ON_ERROR_STOP=1 <<'SQL'
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon NOLOGIN; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN CREATE ROLE service_role NOLOGIN; END IF;
END $$;
CREATE EXTENSION IF NOT EXISTS pgcrypto; CREATE SCHEMA rentauto;
CREATE TABLE rentauto.cars(id uuid primary key,status text,base_daily_price_cents int,included_km_per_day int,extra_km_price_cents int,currency text,year int,make text,model text);
CREATE TABLE rentauto.trips(id uuid primary key,guest_id uuid,car_id uuid,start_at timestamptz,end_at timestamptz,total_cents int,currency text,pricing_breakdown jsonb default '{}'::jsonb,stripe_session_id text,status text,payment_status text,updated_at timestamptz default now(),booking_reference text,stripe_payment_intent_id text);
CREATE TABLE rentauto.booking_holds(id uuid primary key,trip_id uuid,car_id uuid,status text,expires_at timestamptz,start_at timestamptz,end_at timestamptz,updated_at timestamptz default now());
CREATE TABLE rentauto.driver_verifications(user_id uuid primary key,status text,license_expires_on date);
CREATE TABLE rentauto.availability_blocks(id uuid primary key default gen_random_uuid(),car_id uuid,trip_id uuid,start_at timestamptz,end_at timestamptz,type text);
CREATE UNIQUE INDEX abs_trip ON rentauto.availability_blocks(trip_id) WHERE type='booking_self' AND trip_id IS NOT NULL;
CREATE TABLE rentauto.trip_events(id uuid primary key default gen_random_uuid(),trip_id uuid,actor_user_id uuid,event_type text,payload_json jsonb);
CREATE TABLE rentauto.notifications(id uuid primary key default gen_random_uuid(),user_id uuid,type text,title text,body text,link text,payload jsonb);
CREATE TABLE rentauto.accounts(auth_user_id uuid primary key,master_identity_id uuid);
CREATE TABLE rentauto.car_photos(id uuid primary key default gen_random_uuid(),car_id uuid,url text,sort_order int,created_at timestamptz default now());
CREATE TABLE rentauto.car_extras(id uuid primary key,car_id uuid,name text,price_cents int,pricing_type text,is_active boolean);
CREATE TABLE rentauto.protection_plans(id uuid primary key,name text,tier text,price_per_day_cents int,deductible_cents int,is_active boolean);
CREATE TABLE rentauto.cancellation_policies(id uuid primary key,name text,summary text,rules jsonb);
CREATE TABLE rentauto.car_policies(car_id uuid,cancellation_policy_id uuid);
CREATE TABLE public.source_profiles(id uuid primary key,"identityId" uuid,"sourceApplication" text,"lastSynchronizedAt" timestamptz,"updatedAt" timestamptz);
CREATE TABLE public.source_payment_summaries(id uuid primary key,"identityId" uuid,"sourceProfileId" uuid,"sourceApplication" text,"bookingNumber" text,status text,"amountMinor" int,"refundedAmountMinor" int,currency text,"transactionDate" timestamptz,"createdAt" timestamptz,"updatedAt" timestamptz);
CREATE TABLE public.source_synchronization_events(id uuid primary key,"eventId" text unique,"eventType" text,"sourceApplication" text,"sourceProfileId" uuid,"identityId" uuid,"payloadHash" text,"responsePayload" jsonb,status text,"processedAt" timestamptz,"createdAt" timestamptz);
SQL
psql -X -v ON_ERROR_STOP=1 -f supabase/draft-migrations/rentauto_booking_payment_authority.sql
CAR=11111111-1111-4111-8111-111111111111; G=22222222-2222-4222-8222-222222222222; T=33333333-3333-4333-8333-333333333333; H=44444444-4444-4444-8444-444444444444
A=$(printf 'a%.0s' {1..64}); B=$(printf 'b%.0s' {1..64})
psql -X -v ON_ERROR_STOP=1 <<SQL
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

[[ "$(psql -XAtqc "select to_regprocedure('rentauto.compute_trip_quote(uuid,timestamp with time zone,timestamp with time zone,uuid[],uuid,uuid)') is not null")" == t ]]
[[ "$(psql -XAtqc "select to_regprocedure('public.rentauto_finalize_paid_booking(uuid,text,text,integer,text,text,timestamp with time zone)') is not null")" == t ]]
[[ "$(psql -XAtqc "select to_regprocedure('public.rentauto_fail_checkout_session(uuid,text,text)') is not null")" == t ]]

# Install the checkout fixture only after quote/DST tests so its active hold cannot
# contaminate the 365-day quote interval.
psql -X -v ON_ERROR_STOP=1 <<SQL
INSERT INTO rentauto.driver_verifications VALUES('$G','approved',current_date+365);
INSERT INTO rentauto.trips(id,guest_id,car_id,start_at,end_at,total_cents,currency,status,payment_status,booking_reference) VALUES('$T','$G','$CAR',now()+interval '2 days',now()+interval '3 days',11498,'CAD','draft','unpaid','RA-CI-001');
INSERT INTO rentauto.booking_holds(id,trip_id,car_id,status,expires_at,start_at,end_at) VALUES('$H','$T','$CAR','active',now()+interval '40 minutes',now()+interval '2 days',now()+interval '3 days');
SQL
rm -f /tmp/ra-c-*.txt /tmp/ra-r-*.txt
for i in $(seq 1 12); do (psql -XAtqc "select public.rentauto_claim_checkout_generation('$T','$G','$A')->>'generation'" >"/tmp/ra-c-$i.txt") & done; wait
for f in /tmp/ra-c-*.txt; do [[ "$(cat "$f")" == 1 ]]; done
[[ "$(psql -XAtqc "select stripe_checkout_generation from rentauto.trips where id='$T'")" == 1 ]]
for i in $(seq 1 12); do (psql -XAtqc "select public.rentauto_record_checkout_session_v2('$T','$G','cs_test_same',1,'$A')->>'checkoutGeneration'" >"/tmp/ra-r-$i.txt") & done; wait
for f in /tmp/ra-r-*.txt; do [[ "$(cat "$f")" == 1 ]]; done
[[ "$(psql -XAtqc "select count(*) from rentauto.trip_events where trip_id='$T' and event_type='checkout_session_created'")" == 1 ]]
# A changed requested fingerprint must expose the current bound session without
# mutating its generation/fingerprint, so Edge can validate/expire then CAS-release.
[[ "$(psql -XAtqc "select public.rentauto_claim_checkout_generation('$T','$G','$B')->>'generation'")" == 1 ]]
[[ "$(psql -XAtqc "select public.rentauto_claim_checkout_generation('$T','$G','$B')->>'stripeSessionId'")" == cs_test_same ]]
[[ "$(psql -XAtqc "select stripe_checkout_fingerprint from rentauto.trips where id='$T'")" == "$A" ]]

[[ "$(psql -XAtqc "select public.rentauto_release_checkout_session('$T','$G','cs_test_same',1,'$A')->>'released'")" == true ]]
[[ "$(psql -XAtqc "select public.rentauto_claim_checkout_generation('$T','$G','$B')->>'generation'")" == 2 ]]
if psql -XAtqc "select public.rentauto_record_checkout_session_v2('$T','$G','cs_stale',1,'$A')" >/dev/null 2>&1; then exit 1; fi

[[ "$(psql -XAtqc "select has_function_privilege('service_role','public.rentauto_claim_checkout_generation(uuid,uuid,text)','EXECUTE')")" == t ]]
[[ "$(psql -XAtqc "select has_function_privilege('anon','public.rentauto_claim_checkout_generation(uuid,uuid,text)','EXECUTE')")" == f ]]
[[ "$(psql -XAtqc "select has_function_privilege('authenticated','public.rentauto_claim_checkout_generation(uuid,uuid,text)','EXECUTE')")" == f ]]

echo "fresh-db booking/payment + DST + concurrency smoke passed"
