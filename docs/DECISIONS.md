## 2026-12-06 — Finalisation LIVE — Taktak

Base main `209827b8157bf146476f1a188e7464f6df03fb40` (PR #46 merged), CI [47653596820](https://github.com/takatakca/rentautoca/actions/runs/47653596820) successful. Public apex/www revision and health probes inaccessible from this session; do not infer current deployment. Last recorded receipt #45 is for 86aa49f. Drive cutover notes reviewed: preserve identity mapping, inventory/reconciliation, private data, backup and owner gates; historical MochaHost/staging instructions superseded by Coolify and LIVE-only directive, not by bypassing safety. PostgreSQL hosting on Coolify is unverified; current app references shared Supabase. No migration or second outbox activation.

Turo comparison: https://turo.com/ca/en/car-rental/canada/turo-host-delivered and https://turo.com/ca/en/car-rental/canada/how-turo-works show delivery zones with per-zone fees, separate airport arrangements, assistance/protection and host onboarding. Rentauto source has radius/fee preferences, airport filters and host onboarding; zone-based pricing not established. Do not promise parity or active assistance without contracts. Implemented public copy corrections in Help, HowItWorks, IncludedInPriceCard, AirportRentals and Safety; added existing host onboarding CTA in empty Explore results (no synthetic inventory or external send). Candidate CI and exact live receipt pending. No paid dependencies.

Owner/operator gates: actual insurance/assistance terms and airport authorization, real host/car/guest, consent and authorized real rental/payment/settlement, GPS, PostgreSQL Coolify topology and backup, production operator access. No purchase, external send, fake account, test-mode payment or live debit. Next: verify candidate CI; promote only under release controls, verify both domains and complete real LC1. Do not mark 100% until evidence exists. — Taktak

# RENTAUTO.CA — ARCHITECTURE DECISIONS

## 2026-12-05 — Public rental verification

On baseline `e7e24b9d4454d086b049228c55d16d83e6189768`, both public inventory queries could classify cars as available after a failed calendar read. Only a successful overlap lookup may establish availability. Preserve strict overlap comparisons so a return at the next pickup time does not block it. Surface a retry on lookup failure.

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


## Recorded decisions (2026-10-14)
1. **Preserve application**: Rentauto stays a standalone product/UX with its own rental-domain tables; GROUPE TAKATAK remains master identity/entitlements and unified customer context. No shared-dashboard auto-merging.
2. **Release model**: GitHub `main` → CI → immutable Vite artifact → MochaHost Passenger installed `app.js` → `CURRENT` + health SHA → rollback on failure. No heavy frontend builds on MochaHost.
3. **External secrets**: `VITE_*` holds browser-safe values only. Stripe secret, webhook secret, SMS, tracking, service-role and TAKATAK integration secrets remain on backend.
4. **Outbox migration safety**: old `20260930161000_takatak_integration_outbox.sql` is not fit for the deployed shared schema. Never apply as-is; it assumes `public.trips`, `public.user_roles` and modifies global auth triggers. Create an additive isolated replacement only after verifying current schema and destination contract.
5. **Preexisting TAKATAK projection**: account bootstrap and `rentauto.sync_takatak_marketplace_order_trigger` already project data directly to shared master; do not duplicate those effects with a parallel sender until their semantics are reconciled.
6. **Indexing**: noindex on private account/trip/admin paths and saved concierge conversations is SEO hygiene, not authorization. Supabase RLS and authenticated backend operations remain mandatory.
7. **Completion**: a green CI, `/healthz`, or screenshot never proves a real rental loop; LC1 field sign-off is required.

New changes should be append-only decisions with date, reasoning and tradeoffs. Do not silently rewrite history.

8. **Live role table authority (2026-10-14)**: `rentauto.account_roles` with `auth_user_id` and `role` is the RLS-protected production role source; obsolete `public.user_roles` cannot authorize Rentauto pages. Frontend requires a Rentauto role for any private route. TAKATAK Auth identity alone cannot bypass Rentauto consent.

8. **Read-back correction (2026-10-14):** `rentauto.user_roles` is a compatibility view; it was not missing. Canonical membership is `rentauto.account_roles` with `auth_user_id` and per-user/admin RLS.
9. **In-database TAKATAK sync:** the existing server function `rentauto.project_trip_to_takatak_marketplace_order` already handles Rentauto `source_marketplace_orders`; do not duplicate it with a blind outbox migration. Keep issue #39 for new requirements rather than claiming all integration is missing.

10. **2026-10-15 shared-Supabase migration gate:** historical outbox migration is not compatible with current global identity and rentauto schemas. CI checks its known historical body and rejects future GitHub Actions auto database pushes or migration-up/reset paths until explicitly reconciled. This protects the shared tenant authority without deleting audit history or disabling valid frontend releases.

11. **2026-10-15 transport trust boundary:** TAKATAK receiver exists in the master Next.js source at `/api/integrations/rentauto/events`. Do not treat generic HTTP 2xx as acceptance; require JSON `accepted:true`, disable redirects to avoid leaking signed headers, and restrict HTTPS destination to TAKATAK domains or an explicitly configured staging origin. Sender remains un-deployed until issue #39's data separation, migration and operational configuration are validated.

12. **2026-10-15 staging-first outbox**: prepare a future Rentauto-owned durable event outbox only in `rentauto` schema. No global auth/profiles triggers, service-role-only RPCs and lease-fenced ack; enabled=false until TAKATAK master database separation and receiver flow are verified. Keep SQL outside `supabase/migrations` pending proper CLI-generated reviewed migration, and never apply obsolete global-trigger migration.

13. **2026-10-15 staging execution gate:** Run outbox SQL against a disposable GitHub Actions PostgreSQL 16 service, verify roles, RLS, gated account/payment triggers, lease fencing and retry. CI must block deploy on SQL failure, while production backend remains unchanged.

14. **2026-10-15 kill switch / legacy mapping:** The `enabled=false` database setting must stop both event creation and claiming pending work; an operator disable may still allow in-flight deliveries, but no new leases. Rentauto source profiles can preserve a historical external user ID, so use the existing master identity link as a fallback within the RENTAUTO source boundary.

15. **2026-10-15 executable SQL CI as release gate:** Never treat source-only static checks as proof staged SQL parses. The disposable PostgreSQL CI correctly caught an invalid PL/pgSQL delimiter; keep this job blocking release until fully green.

16. **2026-10-16 shared-DB identity authority:** Two TAKATAK V1 Prisma migrations are installed in the same Supabase database containing Rentauto trips and TAKATAK master projections. Existing Rentauto bootstrap and order trigger are the canonical server-scoped transactional integration. A second HTTP outbox sender in this same deployment would risk duplicate customer/payment mutations and must not be enabled until a distinct receiver datastore, authorization and idempotency needs are proven.

17. **2026-10-16 external receiver guarded by independent-store proof:** Do not assume that a populated endpoint and HMAC keys authorize a second TAKATAK writer. Outbox sender's backend requires exact `TAKATAK_RENTAUTO_SYNC_INDEPENDENT_STORE_CONFIRMED=true` before any claims; absent/false values fail closed. Never set the variable for the current co-resident Prisma/Supabase architecture.

## 2026-10-16 CI lint correctness
19. 2026-10-16: Gate new TypeScript changes in CI by comparing actual push/PR base to HEAD; preserve separate full-repository lint debt report.

20. **2026-10-16 lint remediation without rule suppressions:** Prefer typed domain records and Web Speech structural types, proper TypeScript imports and safe error narrowing; do not silence global lint through ignored files. Preserve browser voice processing disclosure accuracy.

21. **2026-10-16 remaining lint errors:** Replace concierge untyped tool-output shapes and unsafe ID access with bounded component props and explicit runtime type narrowing; use standard fetch signatures; fix preview timer binding. Promote `npm run lint` only after verifying all errors are actually cleared.

22. **2026-10-16 full-repository ESLint quality gate:** After actual CI proved no remaining lint errors, make `npm run lint` blocking rather than advisory. Existing 11 React Fast Refresh warnings are nonfatal; changes must not introduce new ESLint errors.

## 2026-12-05 — Reprise Taktak : décisions de sécurité

- Le SHA déployé après PR #45 est `86aa49f80557c43317437ad39336ca90ee5ad43c`; se fier au reçu exact des deux domaines, pas à un simple CI vert.
- Aucun véhicule/compte/trajet/traceur actif observé : pas d'acceptation commerciale LC1 possible à ce stade.
- L'intégration directe Rentauto→TAKATAK reste la projection canonique; outbox HTTP secondaire désactivée. Ne pas appliquer la migration historique globale incompatible.
- Le document Drive de cutover qui prescrit MochaHost et une variable d'approbation est historique et ne remplace pas la topologie Coolify vérifiée.
- Pour cette reprise, LIVE seulement; pas de parcours Stripe test-mode. Aucun débit LIVE sans hôte/invité consentants et approbation explicite du montant/procédure de remboursement.

Détails : `docs/RESUME_AUDIT_2026-12-05.md`. Signé Taktak.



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
