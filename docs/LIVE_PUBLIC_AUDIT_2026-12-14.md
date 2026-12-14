# RENTAUTO — Live public audit — 2026-12-14

## 2026-12-14 — Fresh dual-domain public receipt (read-only)

TinyFish run `47b215af-c3ec-454a-a3bb-a935752b12c9` checked all six public endpoints:
- `https://rentauto.ca/healthz` → `ok`
- `https://www.rentauto.ca/healthz` → `ok`
- `https://rentauto.ca/revision.txt` → `e5ea0bc9fad46a3521d2616ff93eea99211be69a`
- `https://www.rentauto.ca/revision.txt` → same SHA
- Both homepages loaded fully, each without redirect. This verifies the currently deployed main frontend only.

Candidate PR #48 HEAD `f6f1b5f05c1fda0bd54a213064c2d2b396ec0289` is not deployed. Exact push 49328927321 and PR 49328942683 both SUCCESS 6/6; 159 tests/24 files. Do not equate candidate CI with production LIVE. Coolify/target architecture, real production backup+isolated restore, legal/insurance and LC1 remain blockers. No deployment was attempted.

Status: PUBLIC FRONTEND LIVE ON MAIN / FULL PRODUCT NO-GO / READ-ONLY AUDIT

## Public frontend and control plane

Fresh direct reads of `https://rentauto.ca/healthz` and `https://www.rentauto.ca/healthz` returned `ok`. Both apex and www `/revision.txt` returned `e5ea0bc9fad46a3521d2616ff93eea99211be69a`, exactly matching GitHub main. Both homepages render Rentauto content.

The documented Coolify control-plane host `https://coolify.takatak.ca` now renders the Coolify sign-in page at `/login`; the prior 503 is no longer reproduced by this public fetch. The reader does not expose the raw HTTP status, so do not claim a numeric 200 from this response. No authenticated browser profile/session is available, and no Coolify application, deployment, database service, volume, environment mapping or container SHA has been inspected. No login was attempted.

## Public marketplace state

The public `/explore` route renders `0 available` vehicles. Read-only aggregate SQL against the connected shared TAKATAK Supabase V1 project `pcjfahhlozsseqqevimi` returned:
- `rentauto.cars`: 0 rows
- `rentauto.cars_public`: 0 rows
- `rentauto.accounts`: 0 rows
- `rentauto.trips`: 0 rows

This is an observation about shared V1 only; the actual Coolify database target remains unmapped. Do not infer that these counts describe a different, uninspected Coolify database. The public catalogue currently offers no vehicles to book, and no booking/payment lifecycle has been exercised.

## Public legal and SEO routes

- `/privacy` on production is English-only, last updated October 14, 2026, explicitly marked draft for review. Adding `?lang=fr` or `?lang=es` does not change the rendered English content.
- `/privacy-center` currently renders the site's 404 page.
- PR #48's current branch version of `src/pages/legal/Privacy.tsx` contains FR/EN/ES sections and a privacy-centre link, but that version is not deployed to main/production.
- `/terms` remains the May 14, 2026 draft-for-review text on both main and PR branch. It requires owner/legal approval; do not silently promote draft legal terms.
- `/help` and `/cancellation-policy` also display draft-for-review notices.
- `/sitemap.xml` currently renders the site's 404 page.

## GitHub and backup CI

- Production main: `e5ea0bc9fad46a3521d2616ff93eea99211be69a`.
- PR #48 remains OPEN / DRAFT / UNMERGED at `5112e620af4e88653e88026c1f9b1ab176f85f4e`, 163 commits ahead / 0 behind main.
- Exact-head push run [49307140794](https://github.com/takatakca/rentautoca/actions/runs/49307140794) and PR run [49307152408](https://github.com/takatakca/rentautoca/actions/runs/49307152408) completed SUCCESS, 6/6 jobs each.
- The new PostgreSQL 16.16 CI fixture successfully created a custom-format archive, checked its SHA-256, restored to a separate disposable database and verified row fingerprints, RLS, grants, policy visibility and identity sequence. This is synthetic CI evidence only, not a production backup or restore receipt.

## Remaining release gates

1. Authorized read-only Coolify session and exact Rentauto app/container SHA, PostgreSQL service/database/host/port/version, volume/network and app-to-DB mapping. Record environment-variable names only.
2. Approved architecture for PostgreSQL plus Auth/API/Realtime/Storage/Edge Functions; preserve shared V1 Auth until its dependencies are migrated and verified. Do not apply PR #48 migrations to shared V1.
3. Real encrypted, restricted, Rentauto-scoped production backup with checksum and an isolated restore rehearsal on a separate service/instance.
4. Owner/legal approval of the FR/EN/ES privacy policy, terms, retention and fulfilment workflow; then approved backend → Edge → frontend release with rollback.
5. Populate real, authorized vehicle inventory and verify genuine login/host/guest/booking/checkout (non-charging), webhook, GPS, return/cancellation, mobile/accessibility and LC1 flows. No synthetic inventory or fake lifecycle data.
6. Fresh post-release dual-domain revision/health reads and evidence that the deployed SHA is the approved release.

No merge, production deployment, production database write/migration, DNS/secret/configuration change, payment, purchase, booking, refund, email, external send, reset, logout or account change was performed. BesoinAvocat was not touched; no Revenu Québec submission. Do not claim 100% LIVE.

## 2026-12-14 — PR candidate SEO corrections (not deployed)

- PR #48 now adds `public/sitemap.xml` with 10 canonical marketing URLs and a `Sitemap: https://rentauto.ca/sitemap.xml` directive in `robots.txt`.
- The candidate marks draft legal routes `/privacy`, `/terms`, `/insurance`, `/cancellation-policy`, `/help` and `/privacy-center` as noindex. The noindex policy is not access control; authentication/RLS remain required.
- Added tests for canonical unique sitemap URLs, exclusion of private/draft routes, and robots sitemap declaration. Exact-head push run 49309334991 and PR run 49309351276 both SUCCESS 6/6; 145 tests/20 files, typecheck/build pass.
- Production main remains at `e5ea0bc9fad46a3521d2616ff93eea99211be69a`; its `/sitemap.xml` remains 404 until an approved release. Legal copy remains draft and has not been promoted.
- PR #48 remains OPEN/DRAFT/UNMERGED. No production deployment, database write, operator login, email, payment, secret/config change or reset/logout occurred.

## 2026-12-14 — Read-only Realtime schema verification and candidate fix

- Live shared Supabase V1 metadata: `rentauto.vehicle_location_events` is in `supabase_realtime`; authenticated SELECT=true, anon SELECT=false, RLS enabled=true. The SELECT policy `rentauto_location_events_read` permits an authenticated guest of the active trip, the host of the vehicle on that trip, or an admin. `rentauto.trip_tracking_sessions` is not in the publication and is not needed by the location card.
- The frontend client defaults PostgREST to schema `rentauto`, but `LiveLocationCard` previously subscribed to schema `public`. Candidate commit `debd5d211f5bae558c467d5dcda440266c67eb1f` changes the Realtime subscription to schema `rentauto`, adds `src/test/live-location-card.test.tsx`, and updates `docs/TRACKING_LIFECYCLE.md` to the actual table/data path.
- Exact push CI [49314021811](https://github.com/takatakca/rentautoca/actions/runs/49314021811) and PR CI [49314033605](https://github.com/takatakca/rentautoca/actions/runs/49314033605) both SUCCESS 6/6; 146 tests / 21 files; typecheck/build pass. ESLint 0 errors / 12 Fast Refresh warnings.
- This was a read-only shared V1 catalog check plus feature-branch source change; no production grants/publication/migration or deployment was performed. This does not prove the separate Coolify target.
- Fresh public frontend health/revision endpoints were inaccessible to the verifiers in this pass; do not infer an outage or claim a refreshed public SHA. Earlier same-day apex/www proof remains healthz=ok and revision=e5ea0bc9.
- PR #48 remains OPEN/DRAFT/UNMERGED; full product remains NO-GO LIVE pending authorized Coolify topology, approved architecture, real encrypted backup + isolated restore, legal/inventory and LC1.
