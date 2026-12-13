# RentAuto — release manifest: backend → Edge → frontend
Date: 2026-12-12
Status: PREPARED / NOT EXECUTED / NO-GO LIVE
Branch: `codex/privacy-trilingual-20261207`
Starting HEAD: `2d8c94ab7aaa0837fee3e6a5751f529a5149d117`
Main at verification: `e5ea0bc9fad46a3521d2616ff93eea99211be69a`
PR #48: OPEN, DRAFT, UNMERGED, mergeable at last check. 137 commits ahead, 0 behind main.

## 1. Architecture decision is a hard gate

The older `RENTAUTO_SHARED_BACKEND_CUTOVER.md` proposes moving RentAuto's legacy Supabase backend to the shared TAKATAK Supabase V1 project. The later Matt-confirmed [Supabase Exit issue #556](https://github.com/takatakca/takatak-v1/issues/556) says to keep `takatak-v1` and ALKAO on Supabase and migrate all other projects in the 2026-12-07 inventory to PostgreSQL on Coolify. RentAuto is within that scope. The V1 Auth project `pcjfahhlozsseqqevimi` must not be closed or downgraded until all dependencies are migrated and verified.

The current RentAuto main branch and PR #48 still point at `pcjfahhlozsseqqevimi` in `supabase/config.toml`; `src/integrations/supabase/client.ts` uses the same shared Supabase URL and RentAuto schema. The source still depends on Supabase Auth, PostgREST/RPC, Supabase Edge Functions, roles `anon`, `authenticated`, `service_role`, and `auth.users`. The migrations and Edge sources in this PR are Supabase-specific. They are NOT directly portable to plain PostgreSQL.

**Do not publish this PR to the shared V1 project as an assumed interim target.** First reconcile whether the approved Coolify target is a self-hosted Supabase stack or standalone PostgreSQL with a separately approved Auth/session, API/RPC and object-storage design. If standalone PostgreSQL is intended, this migration/Edge set needs an architecture-specific port and review; do not run it unchanged. The old repository variable `RENTAUTO_SHARED_BACKEND_CUTOVER_APPROVED` is not readable through the available connector. The old cutover document says it must remain unset/false until all gates pass; do not set it.

## 2. Fresh read-only source/target evidence

- Supabase project `pcjfahhlozsseqqevimi`: name TAKATAK User Official Dashboard V1; ACTIVE_HEALTHY; region eu-west-1; managed PostgreSQL 17.6.1.147; host `db.pcjfahhlozsseqqevimi.supabase.co`.
- Read-only SQL metadata confirms database `postgres`, PostgreSQL 17.6, role `postgres`, 44 base tables in schema `rentauto`; all 44 have RLS enabled. No `privacy_requests`, `privacy_request_events` or `privacy_consent_events` tables exist.
- Live migration inventory: 92 rows; latest `20261205213209`. None of the ten PR #48 migrations below are registered.
- Live Edge inventory: 50 functions total, 24 `rentauto-*`. `rentauto-privacy-center` is absent. `rentauto-trip-transition` is ACTIVE version 3, current deployed digest `0ae591d5b270ee31d76f182fbdd0dd260e37d57e3ddffec75fb7d1576408741a`, `verify_jwt=true`.
- Current repository main and PR candidate config both identify the shared V1 project. This establishes source configuration and connected Supabase state, NOT the actual Coolify runtime environment or a production connection string.
- Historical Drive hosting notes identify Coolify app `rcsnisdtwllynxnoce6cehll` and auto-deploy from main; that record is not a fresh control-plane read. No Coolify connector or originating browser context was available in this pass. Current resource, deployed SHA, DB service, volume, network and runtime env names remain UNKNOWN.
- Targeted Drive searches returned project notes/runbooks, not a RentAuto-specific backup artifact, SHA-256 receipt or isolated restore record. No backup/export/restore action is exposed by the connected Supabase tools. No actual backup checksum or restore is certified.

## 3. Exact backend migration manifest — sorted and dependency-reviewed

Apply only to the architecture-approved isolated target first. Preserve these exact files and ordering; compare live migration history before execution.

| Order | Migration | Purpose / dependency |
|---|---|---|
| 1 | `20261207184500_rentauto_trip_gps_authorization.sql` | Creates `rentauto.trip_gps_authorizations`, RLS and service-role authorization/ingest functions. |
| 2 | `20261207191000_rentauto_gps_guest_authorization.sql` | Adds authenticated guest-owned GPS authorization RPC; depends on table/function from 1. |
| 3 | `20261207204200_rentauto_gps_handoff_authority.sql` | Adds handoff trigger that initializes authorization; depends on table from 1 and existing handoff snapshot contract. |
| 4 | `20261208001500_rentauto_privacy_rights_intake.sql` | Creates privacy request/event and initial consent ledger tables, RLS, service-role grants and received-event trigger; references `auth.users`. |
| 5 | `20261208024500_rentauto_takatak_projection_minimization.sql` | Replaces RentAuto→TAKATAK marketplace projection function and touches shared `public.source_marketplace_orders`; separate cross-tenant contract/privilege review required. |
| 6 | `20261208030000_rentauto_privacy_admin_workflow.sql` | Adds admin privacy request update RPC; depends on `privacy_requests` and event tables from 4. |
| 7 | `20261208032000_rentauto_visitor_consent_ledger.sql` | Makes consent identity nullable for visitors and changes auth FK deletion behavior; depends on table from 4. |
| 8 | `20261208032500_rentauto_consent_denial_decision.sql` | Extends consent decision constraint to include denial; depends on ledger from 4/7. |
| 9 | `20261212090000_rentauto_consent_write_bounds.sql` | Adds bounded consent-write RPC and visitor/account indexes; depends on ledger from 7/8. |
| 10 | `20261212140000_rentauto_consent_ordering.sql` | Adds monotonic revision reads, ordered write RPC and compatibility wrapper; depends on the ledger and bounded-write contract from 7/9. |

Before any production migration: confirm the approved target architecture, actual DB service ID/host/version, schemas/roles/extensions, Auth identity model, storage design, RLS/policies, function ownership/search_path, cross-tenant projection contract and migration-history equivalence. Do not run `supabase db push` blindly. Never apply obsolete `20260930161000_takatak_integration_outbox.sql` / issue #39 outbox path.

## 4. Backup and isolated restore gate

Required evidence, not yet obtained:
1. Read-only identify source project, exact target service/database, current app→DB mapping, network/TLS, persistent volume and owner-approved scope. Do not read or expose secret values.
2. Capture a transactionally consistent, project-scoped database backup and the separate Auth/identity mapping, Storage objects and required function/config artifacts. Do not treat a database dump alone as a complete application backup.
3. Record UTC capture time, source/target identifiers, tool/version, dump format, size, SHA-256, encryption/access scope and retention.
4. Restore that exact artifact to an isolated, disposable target matching the approved architecture. Never restore over shared V1 or any other tenant.
5. Verify restore completion, schema/table counts (not customer rows in logs), indexes, constraints, sequences, extensions, grants, RLS/policies, functions/triggers, Auth identity mapping, private object counts/checksums and application connectivity. Preserve sanitized logs and target destroy/retention plan.
6. Independently recompute SHA-256 and record equality to the source artifact. Record restore start/end, errors, row/schema fingerprints and recovery time.

No production write, reset, migration, deployment or destructive cleanup is authorized by this manifest. A synthetic CI PostgreSQL database is not a substitute for this backup/restore proof.

## 5. Edge Functions — only after backend is ready

Exact PR #48 source changes:
- New `supabase/functions/rentauto-privacy-center/index.ts` (source blob `0ec344cd214d2c376cd14a1f0849edab5f510c35`). It calls `privacy_requests`, `admin_update_privacy_request`, `optional_consent_revision` and `record_optional_consent_ordered`; therefore all required backend migrations must be applied and verified first. Config sets `verify_jwt=false`; the handler performs its own publishable-key check and validates optional bearer tokens through Auth. Confirm the final target's JWT/API-key behavior before deployment.
- Updated `supabase/functions/rentauto-trip-transition/index.ts` (source blob `6c794d12c5efa0687e23c923c6f5bc1b13dd24a0`). It adds GPS authorization and server-side check-in consent timestamp handling; config keeps `verify_jwt=true`. Requires migrations 1–3 and the existing trip transition RPC contract.

Deploy these exact function sources only to the approved runtime (self-hosted Supabase Edge runtime if that is the approved Coolify architecture, or a separately approved replacement API if standalone PostgreSQL is selected). Verify function version/digest, JWT mode, required environment-variable NAMES only, auth/role behavior and read-only health/synthetic isolated tests. Never deploy these functions to shared V1 merely because the current CLI config points there.

## 6. Frontend — last

Changed frontend paths:
- `src/App.tsx`
- `src/components/GlobalPreferences.tsx`
- `src/components/SignupInvitation.tsx`
- `src/components/concierge/ConciergeLauncher.tsx`
- `src/components/tracking/GpsAuthorizationCard.tsx`
- `src/lib/optional-consent.ts`
- `src/pages/AdminPanel.tsx`
- `src/pages/AdminPrivacyRequests.tsx`
- `src/pages/TripCheckIn.tsx`
- `src/pages/TripDetail.tsx`
- `src/pages/legal/Privacy.tsx`
- `src/pages/legal/PrivacyCenter.tsx`

Only after backend migrations and both Edge/API endpoints are verified: build and deploy the exact approved main/candidate SHA through the verified Coolify application, preserve the prior artifact, enable source-commit stamping, then verify uncached GET `/revision.txt`, `/healthz` and homepage on `rentauto.ca` and `www.rentauto.ca`. Record HTTP status, final URL, exact served SHA, response/body hashes, cache headers, container/image digest and UTC time. Do not use the manual MochaHost fallback workflow as the primary deployment path; it requires explicit workflow_dispatch confirmation and `RENTAUTO_DEPLOY_TARGET=mochahost`.

## 7. Holds and separate security finding

- PR #48 remains draft/unmerged. Exact prior HEAD CI was push 49029524110 and PR 49029529027, 5/5 each; 127/127 Vitest. This certifies the code candidate only, not production.
- Privacy retention proposal remains non-operative pending privacy-officer/legal approval and monotonic-revision/restore design. No purge.
- LC1, genuine consenting host/guest, vehicle, pickup/return, GPS and settlement remain unverified. Payment/refund and any owner-only secrets, codes or signatures remain held.
- No email, purchase, reset, disconnect, account switch, external send, merge, production migration or deployment in this pass.
- Shared V1 table introspection surfaced a separate critical security advisory: `isexy.schema_migrations` has RLS disabled and no policies. This is not a RentAuto table. Do not auto-fix it or apply the statement without policy design and owner review. Suggested RLS enablement statement for the owner to assess: `ALTER TABLE "isexy"."schema_migrations" ENABLE ROW LEVEL SECURITY;` Enabling RLS without policies will block anon/authenticated access; the appropriate least-privilege policies must be decided before execution.

## 8. Exact next action

Obtain an originating Coolify browser session or scoped read-only Coolify access. Inspect the historical RentAuto app UUID `rcsnisdtwllynxnoce6cehll` and prove current service mapping, deployed SHA, PostgreSQL target architecture/version, persistent volume, network and environment-variable names only. Reconcile this with issue #556. Then obtain a real scoped backup, SHA-256 and isolated restore receipt. Until both gates pass, keep all ten migrations and both Edge changes staged and do not publish the frontend.
