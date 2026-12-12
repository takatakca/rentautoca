## 2026-12-11 19:42 EST — Direct PR/CI/public-probe recheck — NOT 100% LIVE

**Before:** Re-read the current branch and all continuity files. PR #48 remains OPEN/DRAFT and unmerged. No owner authorization was assumed.

**During — source and CI:** Current `main` is `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. PR [#48](https://github.com/takatakca/rentautoca/pull/48) and branch `codex/privacy-trilingual-20261207` both report exact HEAD `a673b2cdcc7198b73f04786897157141b1b95c68`. Compare: 91 commits ahead / 7 behind, diverged. PR is OPEN, DRAFT, `merged=false`, `mergeable=false`. Exact-head push run [48859138157](https://github.com/takatakca/rentautoca/actions/runs/48859138157) = SUCCESS, 5/5. Individually inspected: typecheck/changed-file lint/tests/build/full lint; privacy PostgreSQL/RLS; GPS PostgreSQL; staged outbox SQL/RLS/lease; existing TAKATAK direct projection SQL — all SUCCESS. Search for exact-head `pull_request` event returned no run; do not conflate push CI with PR-event CI. No failed job or autonomous code fix was needed. No code files changed. No reset, rebase, merge, deployment or branch-protection change.

**During — public proof:** Four direct HTTPS GET attempts to apex/www `/revision.txt` and `/healthz` failed before HTTP with curl error 6, `Could not resolve host`; the four browser probes are inaccessible as well. No status code, response body, served SHA or health evidence was obtained. This is a local DNS/verifier resolution failure and is not proof of a production outage. Runtime SHA/health remain UNKNOWN / NOT CERTIFIED.

**Drive:** Fresh Google Drive and Google Docs connector search returned Google Drive `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`. No Drive write path is currently authorized; no bypass or reauthorization was attempted. The final recheck is recorded in GitHub PR comment [7640346472](https://github.com/takatakca/rentautoca/pull/48#issuecomment-7640346472). Drive notes remain blocked until an administrator enables the connector.

**After:** All 5/5 current push checks passed; PR still diverged and draft. Production not certified. No database write/migration, Edge or app deployment, secret/config/DNS mutation, payment, booking/order, refund, external email, personal-data access, reset or disconnection occurred.

**Next exact step:** Obtain read-only authorized production DNS/HTTPS and Coolify evidence for current deployed SHA and health. Then reconcile PR #48 carefully and run exact PR-event CI. Keep it unmerged/undeployed until separately authorized. For Drive, await administrative enablement.

Signed: GPT-6 (ChatGPT assistant; status attribution only — not Matt's approval and not a cryptographic GitHub signature).

---

## 2026-12-11 14:28 EST — Independent continuation verification — NOT 100% LIVE

**Before / scope:** Read `AGENTS.md` work-log rules and the six continuity files; verified repository, `main`, PR #48, current branch ref, exact-head Actions, and Drive connector status. No owner approval was assumed.

**During / source and CI:** Repository `takatakca/rentautoca`; default branch `main` is `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. Main run [48330304525](https://github.com/takatakca/rentautoca/actions/runs/48330304525) completed SUCCESS (3/3 jobs). Existing PR [#48](https://github.com/takatakca/rentautoca/pull/48) remains OPEN and DRAFT; current branch head is `fccb346e313c1207a2e07b527d37b5d430784d99`. Exact-head push run [48848840172](https://github.com/takatakca/rentautoca/actions/runs/48848840172) completed SUCCESS (5/5: typecheck/lint/tests/build; privacy PostgreSQL/RLS; GPS PostgreSQL; staged outbox/RLS/lease; TAKATAK direct-projection SQL). No `pull_request`-event run was returned for this exact head, so do not call that PR-event CI. GitHub compare says **90 commits ahead / 7 behind**, diverged; PR `mergeable=false`. GitHub also reports the default branch is not protected and has no required status checks. Do not rebase, reset, merge, or change branch protection in this continuation.

**During / production evidence:** Anonymous web probes for apex and www `/revision.txt` and `/healthz` were inaccessible; independent curl GETs failed local DNS resolution for both hostnames. This is a verifier/DNS limitation and is **not proof of a production outage**. The served SHA and current health are UNKNOWN / NOT CERTIFIED. The last production aggregate recorded in the project notes is dated 2026-12-08 and is historical, not a fresh measurement.

**During / Drive:** Plugin registry reports Google Drive `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`; no Drive write was possible, and no bypass or reauthorization was attempted. Keep the GitHub handoff as the available record until the administrator enables the connector.

**After / safety:** No application code, SQL migration, Edge Function, production deployment, DB write, secret/configuration, DNS, payment, booking/order, refund, reset, merge, external email, or disconnection was performed. PR migrations and Edge Function remain branch-only. Overall status: **NOT 100% LIVE**.

**Remaining gates:** (1) authorized production/runtime evidence for apex + www exact served SHA and health; (2) owner-authorized Coolify + PostgreSQL topology and verified backup/restore; (3) careful review/reconciliation of the 90-ahead/7-behind PR before any merge, followed by exact PR-event CI; (4) separate approval and staged order for DB migrations and Edge Function; (5) privacy-officer fulfilment/retention and mobile QA; (6) SMTP, Stripe/webhook, GPS and provider verification; (7) LC1 with genuine consenting host/guest, approved vehicle and authorized booking/payment/refund process, pickup/return, GPS, review and settlement. A real transaction is prohibited in this continuation, so LC1 remains open. Drive notes must be synced after administrator-enabled access.

Signed: GPT-6 (ChatGPT assistant; status attribution only — not Matt's approval and not a cryptographic GitHub signature).

---

## 2026-12-11 — Release evidence checkpoint — NO-GO for production change

- Verified source head: `main` = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`.
- Exact main Actions run [48330304525](https://github.com/takatakca/rentautoca/actions/runs/48330304525): SUCCESS, 3/3 jobs (typecheck/lint/tests/build; staged Rentauto outbox SQL/RLS/lease smoke; existing TAKATAK direct trip projection SQL).
- PR #48 head `8f1c6445b747b35a41195c4c2f26a06ad44243fc`: exact PR run [48012125017](https://github.com/takatakca/rentautoca/actions/runs/48012125017) SUCCESS, 5/5; exact push run [48012115790](https://github.com/takatakca/rentautoca/actions/runs/48012115790) SUCCESS, 5/5. These runs validate the PR branch, not production.
- Current apex/www `/revision.txt` and `/healthz` checks did not return accessible HTTP evidence via the available verifier. Do not assert an outage; do not claim that `e5ea0bc9fad46a3521d2616ff93eea99211be69a` is currently served.
- Production hosting control plane, PostgreSQL topology and backup/restore receipt are not accessible/confirmed here. No manual deployment, migration, Edge publish, secret/config mutation, feature-flag change, DNS modification or rollback was performed.
- The previous production aggregate is dated 2026-12-08 and recorded no live inventory/transactions; refresh through an authorized read-only production path before any operational assertion.
- PR #48 remains draft and dirty against current main. It must be reconciled and retested before owner review; no production promotion is authorized by CI alone.
- Google Drive remains inaccessible because the connector is disabled by administrator. GitHub is the only writable handoff surface available in this session.

**Release decision: NO-GO.** A green test pipeline does not equal a live rental marketplace. No live booking/payment/refund test may be fabricated; the current task disallows payment/orders.

---

## 2026-12-08 — latest consent follow-up

Latest code SHA: `39cf10164658420f53cf2a608056f29540737e8d` (the later commits d3403e3 and d6c30b8 moved consent copy initialization before the handler and recorded prior grant → withdrawal distinctly; this SHA adds the same-visitor grant/withdraw regression assertion). PR #48 remains draft. Exact-head CI run #48011865580 (PR) and #48011855414 (push) are queued; earlier full green run #48009293295 predates the anonymous visitor consent chain. No production migration or Edge deployment, no secrets/config changes, no payment. LIVE aggregate remains empty. Actual privacy request fulfilment, mobile QA, SMTP, live release verification and LC1 remain open. Next: inspect all exact-head CI jobs; repair failures; do not merge/deploy without Matt.

## 2026-12-08 — Staged changes are NOT deployed

The new privacy request/consent migrations and `rentauto-privacy-center` Edge Function are branch-only. The projection-minimization migration is also branch-only. No production database mutation, Edge deployment, secret/config change, payment or release occurred. The live Edge Function inventory did not include `rentauto-privacy-center` at the prior read-only check. The latest code checkpoint is `6333e9495aa5419ce4554ca54f81302ceba2b569`; CI run #48010659794 is pending. The prior 2026-12-05 Coolify receipt is historical and does not certify this branch or current main.

Rollout, only after Matt's explicit approval: backup/confirm schema → apply additive migrations in order → deploy `rentauto-privacy-center` with manual JWT validation and `verify_jwt=false` → deploy frontend → verify visitor grant/refusal, user withdrawal, rights submission/history/admin workflow, projection minimization and exact revision on both public hostnames. Do not apply the historical incompatible HTTP outbox migration. No live payment until an approved LC1 procedure.

Code checkpoint before documentation commits: `6333e9495aa5419ce4554ca54f81302ceba2b569`; main: `209827b8157bf146476f1a188e7464f6df03fb40`; PR #48 remains draft. Current exact-head CI run #48010659794 was queued at last check. Earlier run #48009293295 passed 5/5 on merge candidate 26ccaf8, but it predates anonymous visitor-consent migrations and the latest trilingual consent UI; do not count it as certification of 6333e9495aa5419ce4554ca54f81302ceba2b569.

Implemented on branch only: privacy-rights intake (access/rectification/deletion/portability), receipt/history, admin-only audited status workflow, FR/EN/ES privacy centre and admin queue, consent ledger for anonymous and authenticated visitors (grant/deny/withdraw distinct), fail-closed optional tools until consent write succeeds, and trilingual disclosure of the pseudonymous visitor identifier. Direct Rentauto→TAKATAK order projection minimization removes guest UUID, car ID, trip dates, pickup/return location and full pricing breakdown from shared collectedFields; customerReference is null. Disposable PostgreSQL tests cover these boundaries.

Read-only LIVE aggregate on 2026-12-08: 0 Rentauto accounts, master-linked accounts, host roles, cars/active cars, approved drivers/hosts, payout-ready Connect accounts, active tracking devices, Stripe webhook events (processed or failed), paid/completed trips, reviews, incidents, disputes and projected orders. The live privacy tables and Edge Function are not deployed. No production migration, secret/config change, payment or deployment occurred.

Remaining: exact-head CI; manual privacy-officer fulfilment of actual access/correction/deletion/portability (admin queue records disposition but does not autonomously export/delete); mobile QA; SMTP certification; staged owner-approved migration → Edge Function → frontend rollout and exact live SHA verification; LC1 with two genuinely consenting identities, real host/vehicle, SMS/identity, Stripe test/failure/replay/refund, approved live payment/refund procedure, GPS and completed return/review/settlement. Issue #41 is closed as not planned, but LC1 remains a release gate, not passed. The old HTTP outbox remains intentionally undeployed; direct projection is canonical. See `docs/COMPETITOR_TURO_CANADA.md` for the official competitor snapshot. No merge or deployment without Matt.

# RENTAUTO.CA — DEPLOYMENT STATE

## 2026-12-05 — Public rental verification

The public revision returned HTTP 200 and `e7e24b9d4454d086b049228c55d16d83e6189768` on the apex. Its [main CI](https://github.com/takatakca/rentautoca/actions/runs/42365789399) passed. [PR #44](https://github.com/takatakca/rentautoca/pull/44#issuecomment-6705916978) identifies the Coolify production application. Verify both hostnames against the next merged SHA.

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


## Source and topology
- Repository `takatakca/rentautoca`, branch `main`.
- GitHub workflow: `.github/workflows/ci.yml` validates code.
- After successful main CI, `.github/workflows/deploy-mochahost.yml` builds the immutable frontend, stamps a git SHA, uploads over SSH, and atomically switches `CURRENT`.
- Hosting: MochaHost cPanel / Passenger, application root `/home/bolonca/rentauto_node`, startup script **installed** `app.js` resolving the `CURRENT` release. Do not build on shared hosting or replace the installed startup with repo `server.cjs`.
- Domain `https://rentauto.ca`. The deploy job demands matching `/healthz` `ok:true` and `revision` and rolls back on failure.

## Last verified deployment before this handoff update
- Commit: `98969f648124fac7eb4dc54e14158451246bf72a`.
- CI run: https://github.com/takatakca/rentautoca/actions/runs/38608642413 — success.
- Deploy run: https://github.com/takatakca/rentautoca/actions/runs/38608765943 — success.
- **Later commits must be checked separately**; the baseline success does not automatically prove a new revision live.

## Backend separately deployed
- Shared TAKATAK Supabase project `pcjfahhlozsseqqevimi` has Rentauto Edge Functions active; no automated database migration deployment is configured by the MochaHost frontend workflow.
- The outbox function and its DB authority are absent in the production project; see issue #39.
- Backend schema updates and function releases must be validated independently, with least-privilege grants and deployment readback.

## Read-only verification
```bash
curl -fsS https://rentauto.ca/healthz
curl -fsS https://rentauto.ca/revision.txt
curl -I https://rentauto.ca/
```
Compare `/healthz` revision to a successful **specific** GitHub deployment run. Inspect run steps, logs, `CURRENT`, `PREVIOUS` for mismatch.

See `DEPLOY_MOCHAHOST.md` and `docs/MOCHAHOST_DEPLOYMENT.md` for details.

## 2026-10-14 incident update

- Successful release baseline: `98969f648124fac7eb4dc54e14158451246bf72a`, GitHub Deploy run `38608765943`.
- Latest code commit at incident checkpoint: `32d615164bf09f0c6778bccb7b6c340fd0f2972b`, GitHub CI `38615508682` **success**.
- Its GitHub Deploy run `38615701658` **failure**: `Verify MochaHost remote command access` (SSH exec channel refused, before activation).
- Production live revision for later commits **not confirmed**. See GitHub issue #40 for SSH operator diagnostics and exact resume procedure.

## 2026-10-15 read-back
- Starting main SHA: `c1028a551b06e907cb81e00785d63f63f003dc44`.
- CI run 38616084653: success. Deploy run 38616259955: failure. Last confirmed active deployment SHA still `98969f648124fac7eb4dc54e14158451246bf72a`.
- The new CI migration guard is validation-only; it does not deploy Supabase migrations or change MochaHost settings. Wait for a fresh successful deployment run and exact live SHA read-back.

## 2026-10-15 release checkpoint
- Verified exact-SHA frontend deployment `a0e2d5f2f5634d6f967f08d489e603b1934c1c7d`: [CI 38841266269](https://github.com/takatakca/rentautoca/actions/runs/38841266269) and [MochaHost 38841341501](https://github.com/takatakca/rentautoca/actions/runs/38841341501) succeeded, including live revision verification. Previous #40 SSH refusal is intermittent; latest success is not proof of permanent host repair.
- Current change alters source for `takatak-sync-outbox` Edge Function but it is NOT deployed. GitHub frontend deployments cannot publish it. This change does not modify shared production data or secrets.
- New setting `TAKATAK_RENTAUTO_SYNC_ALLOWED_ORIGIN` optional for controlled non-`*.takatak.ca` staging; never set to an untrusted endpoint. Receiver must be HTTPS at `/api/integrations/rentauto/events`.

## 2026-10-15 staging SQL release gate
- `supabase/staged/rentauto-takatak-outbox-v1.sql` is deliberately outside auto-applied migrations. SQL and new Edge RPC code have NOT run on shared Supabase. Gate starts `enabled=false`; promotion requires isolated staging validation and a reviewed migration generated with the Supabase CLI.
- Last confirmed deployed frontend SHA: `548df074d96ade2b5756c431fa597a69d533db56`, successful CI 38843662002 and MochaHost 38843721183 with exact revision. Confirm subsequent runs independently.

## 2026-10-15 disposable PostgreSQL validation
- GitHub Actions `outbox-sql-smoke` runs staged SQL against disposable Postgres 16 `rentauto_outbox_ci`, **without production secrets**. Script refuses non-CI database names. Frontend deploy does not enable the Supabase outbox.
- Latest confirmed live frontend before this change: `b297e6aebc6f50109d5ff9f8d8e12d621c068c3f` (run 38844285977).

## 2026-10-15 staged outbox operational control
- The reviewed staging-only SQL has a fail-closed outbox claim gate and master-identity-compatible source profile lookup. No production Supabase writes; the latest confirmed frontend deploy before these edits was `17612acb30f8a77608baebf165cf65cb713607f5` in run 38844631301.

## 2026-10-15 SQL test failure/repair
- CI run 38844815420 blocked frontend release after real PostgreSQL identified `AS $` typo. New commit corrects this; no production rollout was made for failing SHA. Last confirmed live remains `17612acb30f8a77608baebf165cf65cb713607f5` (run 38844631301).

## 2026-10-16 master direct projection
- TAKATAK V1 Prisma migration rows and Rentauto tables coexist in the same live Supabase PostgreSQL instance. A second HTTP event sender remains UNDEPLOYED. New CI job `direct-projection-sql-smoke` uses only disposable PostgreSQL database `rentauto_projection_ci` and the actual versioned direct SQL from `supabase/migrations/20261001041000_rentauto_takatak_order_projection.sql`.
- Last confirmed deployed frontend before this change: `fc668ee922d808bc5aec047c3b1f4776c97252ac`, GitHub run 38845009659. Check new CI/revision before declaring a new release.

## 2026-10-16 duplicate-writer deployment safety
- The HTTP `takatak-sync-outbox` code is **not installed**. It refuses requests (after runner authentication) unless `TAKATAK_RENTAUTO_SYNC_INDEPENDENT_STORE_CONFIRMED=true` is explicitly present as a server-only setting. This flag is forbidden as a Vite public variable and must only be set with verified independent master datastore and accepted deduplication/consent tests.
- In the current same-database architecture, **do not set it**. Direct in-DB projections already provide master authority. Frontend deploy does not activate a Supabase Edge Function.
- Last verified web release before this change: `3a39c9b873ff0e6bf731439293bf4e4acc6e5d99`, run 38943130066.

## 2026-10-16 CI lint correctness
Main push ESLint gate now compares github.event.before with HEAD, not origin/main...HEAD. PRs use base SHA. Last confirmed release before update: 48bea913cabfac42bcfb2d04bdb80aed41e60933 (deploy 38943517693).

## 2026-10-16 TypeScript debt cleanup
- Historical lint errors found in the optional full lint report; selected fixes are behind changed-file ESLint, TS typecheck, tests, real Postgres CI and immutable SHA deployment. Last confirmed live SHA before changes: `fd0dbd061aa09ded90d6764f985f7f42eb5af9e9`, run 38943989916.

## 2026-10-16 lint remediation phase 2
- No schema or Edge Function deployment in this change. Frontend changes ship only after ESLint on actual changed files, TypeScript, Vitest, both disposable PostgreSQL tests and exact-SHA MochaHost health. Last confirmed live SHA: `5d172495fecffcd68a06b2e6641f447fecfebadf`, run 38944537116.

## 2026-10-16 full lint now mandatory
- CI no longer uses `continue-on-error` on the full ESLint step, so any future lint errors block downstream deployment. This was enabled only after the previous run reported 0 errors (11 warnings) and deployed SHA `1a7b5098adbcab875bd41bc68d07ccf5f92ea71f` successfully via MochaHost run 38944889082.

## 2026-12-05 — Reçu post-PR #45

Le commit main `86aa49f80557c43317437ad39336ca90ee5ad43c` passe CI 47590285308. Le commentaire post-déploiement #45 (7448800539) atteste `/revision.txt` exact et sans cache sur `rentauto.ca` et `www.rentauto.ca`, accueil HTTP 200, `/healthz` ok sur les deux, bundles JS/CSS identiques. Coolify est la cible active; MochaHost reste un fallback manuel approuvé seulement. Pas de migration DB, Edge Function, secret ni opération client dans cette release. Le catalogue reste vide et LC1 non acceptée. Détails : `docs/RESUME_AUDIT_2026-12-05.md`. Signé Taktak.

