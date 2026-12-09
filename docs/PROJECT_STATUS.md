## 2026-12-06 — Finalisation LIVE — Taktak

Base main `209827b8157bf146476f1a188e7464f6df03fb40` (PR #46 merged), CI [47653596820](https://github.com/takatakca/rentautoca/actions/runs/47653596820) successful. Public apex/www revision and health probes inaccessible from this session; do not infer current deployment. Last recorded receipt #45 is for 86aa49f. Drive cutover notes reviewed: preserve identity mapping, inventory/reconciliation, private data, backup and owner gates; historical MochaHost/staging instructions superseded by Coolify and LIVE-only directive, not by bypassing safety. PostgreSQL hosting on Coolify is unverified; current app references shared Supabase. No migration or second outbox activation.

Turo comparison: https://turo.com/ca/en/car-rental/canada/turo-host-delivered and https://turo.com/ca/en/car-rental/canada/how-turo-works show delivery zones with per-zone fees, separate airport arrangements, assistance/protection and host onboarding. Rentauto source has radius/fee preferences, airport filters and host onboarding; zone-based pricing not established. Do not promise parity or active assistance without contracts. Implemented public copy corrections in Help, HowItWorks, IncludedInPriceCard, AirportRentals and Safety; added existing host onboarding CTA in empty Explore results (no synthetic inventory or external send). Candidate CI and exact live receipt pending. No paid dependencies.

Owner/operator gates: actual insurance/assistance terms and airport authorization, real host/car/guest, consent and authorized real rental/payment/settlement, GPS, PostgreSQL Coolify topology and backup, production operator access. No purchase, external send, fake account, test-mode payment or live debit. Next: verify candidate CI; promote only under release controls, verify both domains and complete real LC1. Do not mark 100% until evidence exists. — Taktak

# RENTAUTO.CA — PROJECT STATUS

## 2026-12-05 — Public rental verification

The unfiltered production search showed “No cars match your search”. A read-only aggregate found zero active vehicles in `rentauto.cars_public` and zero trips in `rentauto.trips`. The observed public revision was `e7e24b9d4454d086b049228c55d16d83e6189768`. Commercial acceptance remains blocked on a real listing and trip.

Signed by Codex.

## 2026-11-07 — Sequential release checkpoint (current)

Signature: Codex — ChatGPT Work.

- BEFORE: claimed `codex/sequential-release-20261107` from main `0f451af2743c0bad5b2798c75a7694a1b8d90b1a`; read AGENTS, continuity, issues #39/#40/#41 and PR #42. Historical KLEAN note merged by ancestry, not treated as current hosting proof.
- Verified production: DNS apex/www is `209.145.49.63`; existing Coolify application `rcsnisdtwllynxnoce6cehll` (id 24, controller on VPS2, actual destination VPS1), Nixpacks, `node server.cjs`, port 3000. Running image is the baseline main SHA; public HTML SHA-256 `d84c6ef912dc843ca42d0c13276ce060e6855b69047d60ad9493e6a97aa011ec` matches `/app/dist/index.html`. `/healthz` returns plain `ok`; `/revision.txt` is missing. No persistent container mounts. Configured shared Supabase hostname matches `pcjfahhlozsseqqevimi.supabase.co`.
- DURING: production build now stamps `dist/revision.txt` from SOURCE_COMMIT, then GITHUB_SHA, then git HEAD; malformed supplied revisions fail. Explicit revision route precedes long-lived static caching and returns no-store even when missing. Actual HTTP test covers success, missing revision and unchanged health response. Enable Coolify Include Source Commit in Build before deployment.
- Retire automatic MochaHost writes: legacy workflow retained for an explicitly selected manual rollback (`confirm_mochahost=true` and repository variable `RENTAUTO_DEPLOY_TARGET=mochahost`); no CI-completion trigger. This does not migrate DNS or alter the old host. Production remains the existing Coolify target.
- Lockfile reconciliation: existing package.json declared AI SDK/react-markdown packages absent from the lock. npm install filled 94 missing transitive entries and resolved use-sync-external-store 1.5.0 to 1.7.0; no package.json version changes. CI and deployment use npm ci with the committed lock and existing legacy-peer-deps setting. Exact candidate tests/build and both isolated PostgreSQL CI jobs must pass before merge/deploy.
- Branch reconciliation: historical host/guest/driver, booking, cancellation, reviews, payouts, support, tracking and identity branches have their feature files or equivalent consolidated commits in newer main. Do not merge old copies of App/types/Stripe handlers back over current source. Four fully patch-equivalent branches require no write. The fifth previously grouped reference, fix/mochahost-passenger-healthcheck, is obsolete rather than equivalent: it would restore push-triggered Passenger deployment and remove later guards. Old hosting diagnostic branches are not enabled; seo-legal-kit remains a separate unreviewed integration. Preserve all refs.
- Files changed: package.json/package-lock.json, server.cjs, scripts/write-release.mjs, release provenance tests, both workflow install commands, legacy workflow trigger, WORKLOG, historical note preface, and all five continuity files.
- Local verification completed: Node 22 frozen npm ci, typecheck, edge-source parity (24 canonical functions), migration guard, 102 tests / 15 files, production build, full lint (0 errors, 11 existing warnings). GitHub exact-candidate PostgreSQL jobs and main deployment receipt still pending.
- AFTER source integration: PR #43 merged as 3c7217a34c04c674261a448ddb610088e826d6da; candidate CI 42364852016/42364849109 and main CI 42364965047 succeeded including 102 tests and both PostgreSQL jobs. The exact production result is tracked in the signed PR receipt, not inferred from the merge. Exact SHA/run/container/public revision receipt will be posted on the release PR and #40 after checks. Rollback image must be retained first. No DB migration, Edge Function, secret, Stripe/SMS/GPS or real customer operation is included.
- Blockers retained: #39 second HTTP writer is disabled; shared direct projections remain canonical. Do not apply the obsolete global-auth/outbox migration. #41 LC1 real host/guest/payment/refund/return/GPS sign-off remains incomplete. Old MochaHost #40 errors are historical and not the active hosting diagnosis.
- Exact next action: run frozen dependency install, typecheck, edge parity, migration safety, tests/lint/build, then green candidate and main CI; deploy the exact main through the existing Coolify target and verify uncached public revision, runtime hashes and UI. Publish signed AFTER receipt and proceed to the next repository.

Earlier entries below are historical; this checkpoint supersedes their hosting assumptions.

Last reconciled: 2026-10-14 (UTC). Live GitHub evidence takes precedence over this snapshot.

## Source of truth
- Repository: https://github.com/takatakca/rentautoca
- Default branch: `main`.
- Last verified baseline SHA before this continuity update: `98969f648124fac7eb4dc54e14158451246bf72a`.
- Production: `https://rentauto.ca`, MochaHost Passenger, `/home/bolonca/rentauto_node`.
- GitHub Actions `Rentauto CI` + `Deploy rentauto.ca to MochaHost` both **succeeded** for baseline `98969f648124fac7eb4dc54e14158451246bf72a` (runs 38608642413, 38608765943).
- Shared identity and operational backend: Supabase project `pcjfahhlozsseqqevimi`. Cross-product data stays TAKATAK-owned; Rentauto has its own schema and UI.

## Verified implemented
- React/Vite frontend, account/role flows, host listings, trip/booking/checkout interfaces, Stripe/Connect Edge source, GPS/tracking interfaces, incidents/cancellations and admin workflow code.
- Production artifacts are built off-server, stored immutably as `releases/<sha>` and activated via `CURRENT`, Passenger restart, exact SHA health verification, and rollback to `PREVIOUS`.
- Canonical SEO and noindex for private routes; tested CI. On 2026-10-14 the deployed baseline matched the expected Git SHA.

## Verified unresolved
- **Issue #39 (P0 integration architecture):** the repository's legacy outbox migration targets obsolete `public.trips`/`public.user_roles` and overwrites shared `public.handle_new_user`. The live project has `rentauto.trips` and `rentauto.account_roles`; `public.integration_outbox`, its three related RPCs, and `takatak-sync-outbox` Edge Function are absent. Do not apply old migration.
- Production already has `rentauto.sync_takatak_marketplace_order_trigger` and `public.bootstrap_rentauto_account_authorized_impl` for direct TAKATAK projections. New sync must not duplicate or defeat those mechanisms.
- Live read-only snapshot of production on 2026-10-14: **0** `rentauto.accounts`, **0** `rentauto.trips`, **0** RENTAUTO `public.source_profiles`, **0** RENTAUTO `public.source_marketplace_orders`. No real host/guest rental acceptance was demonstrated.
- Existing Edge Functions are deployed, but deployment does not certify runtime secrets, SMS, Stripe configuration or an end-to-end transaction.
- LC1 checklist includes real host, guest, payment, webhook, GPS, return, review, refunds and operational approval; not yet evidenced complete.

## Definition of done
All approved requirements implemented, CI green, backend contracts deployed and verified, production exact revision verified, privacy/security controls reviewed, and LC1 acceptance recorded. No unsupported claim of complete/GA status.

## Fixed in pending release df6aed6362c8+
- Corrected browser role/membership queries to live `rentauto.account_roles.auth_user_id` and added explicit product membership gating. Verify CI/deploy for the new commit; do not treat this line as production proof.

## Current TAKATAK sync clarification
- The outbox issue #39 must not imply the absence of all sync: `rentauto.project_trip_to_takatak_marketplace_order` and the Rentauto account bootstrap are installed. External network outbox delivery is still absent and the original SQL is incompatible.
- Role compatibility: `rentauto.user_roles` exists as a view of `rentauto.account_roles`; canonical direct reads now use the latter.

## 2026-10-14 latest CI/deploy checkpoint

- Verified main code SHA `32d615164bf09f0c6778bccb7b6c340fd0f2972b` passed CI run 38615508682.
- The associated Deploy workflow 38615701658 failed at authenticated SSH remote exec, before activation. **Latest committed code is not confirmed in production.**
- Last independently confirmed live SHA remains `98969f648124fac7eb4dc54e14158451246bf72a` from successful workflow 38608765943.
- Hosting blocker: issue #40; TAKATAK outbox backend reconciliation: issue #39; LC1 end-to-end still unverified.

## 2026-10-15 continuation
- At start, `main` was `c1028a551b06e907cb81e00785d63f63f003dc44`: GitHub CI succeeded but latest MochaHost deploy failed. No newer production release asserted.
- Added a fail-closed CI migration safety gate: an automatic `supabase db push/migration up/reset` in GitHub Actions is prohibited until the shared-schema rollout is redesigned and reviewed. Existing production database untouched.
- Blockers remain #39, #40, and LC1 acceptance.

## 2026-10-15: cross-repo receiver verified
- Source-side TAKATAK Next.js endpoint `/api/integrations/rentauto/events` validates HMAC-SHA256, timestamp, content length, schema and event ID; responds with `accepted: true` on success. Its production enable flag and actual availability remain unverified.
- Rentauto's undeployed sender hardened: only HTTPS TAKATAK receiver (or explicitly approved origin), no redirects, and a positive receiver receipt required. No database migration or secret deployment performed.
- Last independently confirmed MochaHost deploy before this change: SHA `a0e2d5f2f5634d6f967f08d489e603b1934c1c7d` (run 38841341501 success, exact SHA verification).

## 2026-10-15 isolated outbox staged
- New Rentauto-only SQL staging artifact is versioned, defaults disabled, and never modifies global TAKATAK auth/projection triggers. It is NOT applied in production. The sender now requires fenced lease RPCs and ack; LC1 remains pending.
- Last confirmed production before this change: `548df074d96ade2b5756c431fa597a69d533db56` with CI 38843662002 and Deploy 38843721183 both successful.

## 2026-10-15 SQL execution check
- New CI job boots disposable PostgreSQL 16 and actually runs the staging SQL, role/RLS and outbox leasing checks. No production migrations or data writes. Verify job outcome before claiming passing SQL.
- Last verified deployed SHA prior to this change: `b297e6aebc6f50109d5ff9f8d8e12d621c068c3f` (Deploy 38844285977 success).

## 2026-10-15 outbox kill-switch and identity compatibility
- Scoped SQL now prevents claiming queued events while sync is disabled, not merely creating new events. It also looks up a prior Rentauto source profile by master identity when external user ID has been retained for legacy compatibility. Isolated PG tests cover both cases; live backend remains untouched.
- Previous confirmed deployed SHA `17612acb30f8a77608baebf165cf65cb713607f5` (CI 38844556167, MochaHost 38844631301).

## 2026-10-15 verified SQL failure and correction
- CI 38844815420 exposed a stage-only PL/pgSQL opening delimiter typo in the new outbox claim function. Fixed and added static regression. No production migration occurred; previous confirmed live SHA is `17612acb30f8a77608baebf165cf65cb713607f5`.

## 2026-10-16 — Verified shared TAKATAK database authority
- Read-only live Supabase `pcjfahhlozsseqqevimi` inspection found TAKATAK V1 Prisma migration entries `20261003152000_ahmv_product_catalog` and `20261004190000_community_content_moderation`, both present in `takatakca/takatak-v1/prisma/migrations`. Rentauto tables and master `public.source_profiles`/`public.source_marketplace_orders` are in the same database.
- Live `rentauto.trips` has `trg_sync_takatak_marketplace_order` on INSERT/UPDATE; account bootstrap and trip projection functions have server-restricted execution. Live RENTAUTO accounts/trips/orders count 0; no real LC1 flow can yet be certified.
- **Completed code:** added a CI job using isolated PostgreSQL 16 that executes the ACTUAL SQL defining `rentauto.project_trip_to_takatak_marketplace_order` and its trigger. It checks draft isolation, master identity, status/refund upsert/idempotency and separate guest identities.
- New code remains independent of live production data. **Issue #39:** second HTTP sender/outbox stays uninstalled and disabled because it risks replaying data already projected in the shared database.
- Last verified live web SHA at session start: `fc668ee922d808bc5aec047c3b1f4776c97252ac`, CI 38844933792 and MochaHost run 38845009659 success. New commit SHA is current `main` HEAD; read new CI/deploy separately.

## 2026-10-16 explicit external-sync opt-in
- The undeployed HTTP sender now refuses to run unless server-only `TAKATAK_RENTAUTO_SYNC_INDEPENDENT_STORE_CONFIRMED=true` is explicitly configured after independent datastore verification. A signed URL/runner secret alone is insufficient. Default in shared Supabase deployment: blocked.
- Last verified MochaHost web revision before this change `3a39c9b873ff0e6bf731439293bf4e4acc6e5d99` (run 38943130066). No Supabase production SQL or sender changes were deployed.

## 2026-10-16 CI lint correctness
Fixed CI changed-file lint: prior origin/main...HEAD comparison on push could be empty; use actual push before SHA and PR base. Regression test added. Last live SHA before change: 48bea913cabfac42bcfb2d04bdb80aed41e60933.

## 2026-10-16 lint debt progress
- GitHub full-lint report on SHA `fd0dbd061aa09ded90d6764f985f7f42eb5af9e9` showed 20 errors and 11 warnings, while changed-file gate passed. Started source-level fixes for host forms, comparison, Web Speech, favourites, UI prop types, OAuth sanitization and Tailwind import. Tests and build will validate behavior before deploy.

## 2026-10-16 remaining lint errors addressed
- After `5d172495fecffcd68a06b2e6641f447fecfebadf`, GitHub full lint reported only six errors and 11 Fast Refresh warnings. Updated typed concierge tool results, standard fetch parameters and the generated preview auth broker timer. Verify CI for new SHA; latest confirmed deployed SHA before changes: `5d172495fecffcd68a06b2e6641f447fecfebadf`.

## 2026-10-16 release lint enforced
- Confirmed full-repository ESLint: 0 errors, 11 warnings at SHA `1a7b5098adbcab875bd41bc68d07ccf5f92ea71f`, all CI tests passed, MochaHost 38944889082 deployed exact SHA. Updated GitHub CI to enforce full `npm run lint` as blocking rather than continue-on-error. New commit result requires separate run verification.

## 2026-12-05 — Reprise Taktak : audit de continuité

HEAD vérifié `86aa49f80557c43317437ad39336ca90ee5ad43c` (PR #45). CI main run 47590285308 SUCCESS; reçu post-fusion #45 : 105 tests/16 fichiers, deux suites PostgreSQL, ESLint 0 erreur/11 avertissements. Le reçu 7448800539 confirme les deux domaines sur le SHA exact, `/healthz` ok, accueil 200 et bundles identiques. La recherche publique de Montréal affiche 0 disponible; agrégats read-only : 0 compte, 0 véhicule, 0 trajet, 0 traceur. LC1 reste non acceptée; aucune transaction ni opération réelle exécutée. Détails et limites dans `docs/RESUME_AUDIT_2026-12-05.md`. Signé Taktak.



## 2026-12-09 — Rentauto finalisation continuation (ChatGPT)

- Re-read AGENTS.md, WORKLOG.md, all five continuity documents, docs/LC1_RUNBOOK.md, open PRs and current issues before acting. Repository: takatakca/rentautoca; production branch main.
- PR #47 merged by squash after its exact head `b2eeb0ff5035289d737c47c89382cd3358662f25` passed all three CI jobs (typecheck/changed-file lint/tests/build; staged outbox SQL/RLS/lease smoke; existing TAKATAK direct trip projection SQL). Merge commit: `1e88be415c08a0952b1d6c15adc24a3c69c78c9e`. Changes are truthful public protection/assistance wording, rental expectations, and a host-onboarding CTA for empty search; no fabricated inventory or customer communication.
- Main push CI for merge commit is running: 48330009125. Must verify its conclusion before considering release readiness.
- PR #48 remains draft/open. Exact latest head `8f1c6445b747b35a41195c4c2f26a06ad44243fc`; both exact-head PR CI 48012125017 and push CI 48012115790 passed all five jobs, including privacy rights PostgreSQL/RLS, GPS authorization PostgreSQL, staged outbox SQL/RLS/lease smoke, existing TAKATAK direct projection SQL, and typecheck/lint/tests/build.
- PR #48 adds privacy-rights intake/admin queue, consent grant/deny/withdraw ledger, GPS authorization work, projection minimization and additive migrations/Edge source. Do NOT deploy the frontend alone: migration and Edge Function deployment order and production DB target must be verified first. Existing PR note says no migrations/functions were applied. The current app README still names shared TAKATAK Supabase; owner-wide architecture requires PostgreSQL self-hosted on Coolify and SMTP-only, with Supabase retired only after safe replacement. Reconcile this architecture before production rollout. Never apply the obsolete global-auth/outbox migration from issue #39.
- Production release proof could not be obtained in this session: web probes to /revision.txt and /healthz on apex and www were inaccessible. Prior recorded production receipt was SHA 86aa49f on both domains; this is historical, not proof of the newly merged 1e88be4. No deployment is claimed.
- LC1 remains NOT PASSED. Existing runbook requires real consenting host and guest, an approved/equipped vehicle, identity/OTP, approved Stripe procedure, check-in, consented GPS pings, checkout, review, refunds/incident handling and host settlement. No real customer data or payment was created/read. Previously recorded live aggregate was empty (0 accounts, vehicles, trips and active trackers; PR #48 audit also reports zero host/guest, payout-ready accounts, events, reviews and projected orders).
- Competitor: Turo Canada benchmark in docs/COMPETITOR_TURO_CANADA.md. Current public pages show selectable guest protection tiers, host earnings/protection plans, $2M third-party liability, 24/7 roadside assistance, damage-photo evidence and cancellation rules. Rentauto should not claim parity without its own insurer/legal/roadside contracts. Proposed next improvements: structured evidence capture at pickup/return, transparent province-specific coverage/deductibles/exclusions, serviceable roadside process, policy-reviewed cancellation/no-show rules, delivery-zone pricing (if supported by operations), and explicit GPS consent/withdrawal.
- Next: verify main CI 48330009125; confirm exact live release SHA and health for both domains through Coolify/operator access; resolve self-hosted PostgreSQL + SMTP architecture and production migration/Edge sequencing; keep PR #48 isolated until backend is ready; then execute LC1 only with consented participants and operator-approved payment/refund process. No claim of 100% until all live evidence and owner/ops sign-off exist.
- External completion email not sent in this checkpoint; send only once mission can accurately be marked complete. No purchase, external customer send, payment, production DB write, secret/config change, or deployment occurred here.

Signed: ChatGPT — 2026-12-09.
