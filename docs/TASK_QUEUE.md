## 2026-12-25 — PR #54 consent counter (Lane C3)

Checked PR code SHA `e0bc18ee5b8a48677e626d6b4ea1d42f05a00462`, main `971e214a6161665230d2e26aa0ac06e049a10066`. Blocked on Pierre: (1) revision scope, per subject (recommended) or global; (2) retention and legal-hold policy before any purge grant. Then add the migration to the privacy SQL test.

## 2026-12-20 — PR #48 browser setup and release evidence

- The source candidate for comparison was `10cd56c3027434827ef09799856aa3762a84406d`. The latest prior browser job stopped during npm dependency installation. The browser workflow now uses the same frozen-install peer-dependency mode as the passing app job, uses that mode for the pinned Playwright setup, and points the test build at loopback. The corrected install and production build both passed on `9f684b8a`. The pinned Playwright then refused Ubuntu 26.04. The browser job uses Ubuntu 24.04, which the pinned release supports.
- The current main observed for this fix was `c2e7bf2dcef934676dd1089796464b182be10e85`. The branch integrates main; the shared SEO registry protects draft indexing and serves real 404 responses. Exact checks for the integrated tree are pending. The fresh-DB smoke stopped at the first REVOKE because the preceding function definition lacked its terminator. Three baseline definitions and one draft replacement had this issue. All four statements are terminated now. The five baseline body fingerprints match their originals.
- Free-standing public proof of this branch and the Rentauto production backup, isolated restore, release SHA and real lifecycle remain outstanding. On `84b34176` the isolated fresh database, booking concurrency and DST parity passed. The browser reached the page and reproduced a skip-link order defect. The application shell now places that link before the privacy and language controls, and standalone routes keep the same controls.

Signed — Codex, status attribution.

## 2026-12-14 — Current release queue — GPS freshness candidate green; production NO-GO

## 2026-12-14 — Next release gates after GPS freshness work

**Completed candidate work:** exact HEAD `f6f1b5f05c1fda0bd54a213064c2d2b396ec0289`; push/PR CI SUCCESS 6/6; 159 tests/24 files. LIVE badge now enforces source timestamp ≤120s, locally rechecked every 5s; invalid/future/missing/old = LAST KNOWN. Provider timestamp required. Turo Canada benchmark refreshed in `docs/COMPETITOR_TURO_CANADA.md`.

**Public production:** apex/www healthz=ok and both revision files = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`; candidate `f6f1b5f0` is not deployed. PR #48 remains OPEN/DRAFT/UNMERGED.

1. Obtain authorized read-only Coolify access; verify current RentAuto app/container SHA, PostgreSQL service/version, volume/network and app→DB mapping.
2. Approve a Supabase-compatible self-hosted PostgreSQL/Auth/API/RPC/RLS/Realtime/Storage/Edge architecture. Do not apply candidate migrations unchanged to plain PostgreSQL or shared Supabase V1.
3. Capture a real encrypted RentAuto-scoped production backup, record bytes + SHA-256, restore to a separate approved isolated target and validate schema/roles/RLS/grants/functions/triggers/publications/sequences/app smoke.
4. Obtain owner/legal/insurer approval for privacy/terms/retention, coverage, deductibles, roadside, claims, cancellations and host economics.
5. Recruit an authorized host, eligible car and guest; complete LC1 with the approved payment/refund procedure, check-in/out, photo evidence, consented GPS, review, incident and settlement.
6. Only after gates and rollback proof: deploy backend→Edge→frontend; then recheck apex/www exact SHA/health and complete real GPS/rental acceptance.

No purchase, email, external send, payment, reset, logout, merge or deployment. Product remains NO-GO LIVE.

1. **Coolify operator gate:** obtain authorized read-only access to the real RentAuto app, container/source SHA, PostgreSQL service/version, volume/network and app→DB mapping. Record environment-variable names only, never values.
2. **Architecture gate:** approve PostgreSQL plus Auth/API/RPC/Realtime/Storage/Edge compatibility. Preserve shared Supabase V1 and do not apply PR #48 migrations there.
3. **Production backup gate:** after target/destination approval, capture a real encrypted RentAuto-scoped backup, record size + SHA-256, restore to a different approved isolated target, and verify schema/data/roles/RLS/grants/functions/triggers/publications/app smoke. Synthetic CI proof does not satisfy this gate.
4. **Legal/product gates:** privacy officer/legal approval of policy, terms, retention and fulfilment; authorized real vehicle inventory; mobile/accessibility QA and genuine LC1.
5. **Release gate:** PR #48 stays OPEN/DRAFT/UNMERGED. Only after operator mapping, architecture, backup/restore and rollback approval: deploy backend→Edge→frontend, then fresh public dual-domain SHA/health and real Realtime/GPS/rental lifecycle checks.

**Completed in this tranche:** corrected LiveLocationCard Realtime subscription from public to rentauto.vehicle_location_events; added a component regression test and corrected tracking lifecycle docs. Fresh shared V1 metadata confirms table publication, authenticated-only SELECT, RLS and active-trip guest/host/admin policy. Exact push 49314021811 and PR 49314033605 both SUCCESS 6/6; 146 tests/21 files, typecheck/build pass. Public frontend endpoints were not freshly retrievable in this pass; previous same-day proof remains documented.

## 2026-12-14 — Remaining release gates — public main verified; PR candidate CI green; production NO-GO

1. **Coolify operator gate:** public `coolify.takatak.ca/login` now renders the sign-in page, but there is no authenticated browser session and no app/DB/volume/network mapping. Obtain authorized read-only operator access; record environment-variable names only, never values.
2. **Architecture gate:** approve PostgreSQL target plus Auth/API/RPC/Realtime/Storage/Edge Function compatibility; preserve shared Supabase V1 until an approved cutover. Do not apply PR #48 migrations to V1.
3. **Production backup gate:** after target scope and encrypted restricted destination approval, capture a real RentAuto-scoped backup; verify SHA-256 and archive listing; restore to a separate approved instance; validate schema, aggregates, roles, RLS, policies, grants, functions, triggers, publications, sequences and app smoke. CI synthetic proof is not a production receipt.
4. **Legal gate:** privacy policy, terms, insurance, help, cancellation and retention/fulfilment require owner/legal approval. PR now noindexes draft legal routes; do not remove draft notices or index these pages until approved.
5. **Inventory and acceptance:** real authorized vehicle inventory, login/OTP/OAuth, guest/host/admin, booking, non-charging checkout, webhook, GPS consent/tracking, cancellation, privacy centre backend, mobile/accessibility and genuine LC1.
6. **Release gate:** PR #48 stays OPEN/DRAFT/UNMERGED. Only after approval, backup/restore and rollback evidence: backend→Edge→frontend exact SHA; then fresh dual-domain health/revision and end-to-end certification.

**Completed this pass:** four fresh public endpoint reads matched main; synthetic PostgreSQL 16 backup/checksum/isolated restore passed both push and PR CI 6/6; sitemap + robots route added; draft legal/privacy-center noindex added; 145 tests/20 files pass.

## 2026-12-14 08:55 EST — RENTAUTO successor verification — public frontend LIVE / full product NO-GO

- Repository: `takatakca/rentautoca`; production `main` = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. Main CI run [48330304525](https://github.com/takatakca/rentautoca/actions/runs/48330304525) is completed SUCCESS (3/3).
- PR #48 remains OPEN / DRAFT / UNMERGED. Current PR documentation HEAD before this note was `1776f269783104bf9101bf328c3b65085d42a968`; source-code checkpoint remains `7708237ab9cda0ae76d32fd4736a61894a3693f7`. Compare: 149 ahead / 0 behind. Exact PR-event CI [49301971319](https://github.com/takatakca/rentautoca/actions/runs/49301971319) completed SUCCESS (5/5: typecheck/lint/tests/build, privacy PostgreSQL/RLS, staged outbox SQL/RLS/lease, TAKATAK projection SQL, GPS authorization PostgreSQL). No merge or deployment.
- Fresh read-only public verification: `https://rentauto.ca/healthz` and `https://www.rentauto.ca/healthz` both returned `ok`; both `/revision.txt` endpoints returned exactly `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. Both homepages render the Rentauto title/content. This proves the public frontend is serving current `main`; it does not certify backend or user journeys.
- Read-only Supabase V1 inventory: project `pcjfahhlozsseqqevimi` is ACTIVE_HEALTHY, PostgreSQL 17.6.1.147. Schema `rentauto`: 44/44 tables have RLS enabled; 92 migrations, latest `20261205213209`; 50 total Edge Functions, 24 `rentauto-*` ACTIVE. Critical tables `accounts`, `cars`, `trips`, `vehicle_tracking_devices`, `vehicle_location_events` each contain 0 rows. No privacy/consent tables or migrations are present; `rentauto-privacy-center` is absent; `rentauto-trip-transition` remains v3 (live digest `0ae591d5b270ee31d76f182fbdd0dd260e37d57e3ddffec75fb7d1576408741a`). Ten candidate migrations in PR #48 are not applied to V1. Four RLS-enabled tables without policies (`booking_holds`, `settlement_policy`, `stripe_disputes`, `stripe_webhook_events`) have no anon/authenticated grants; keep this service-only boundary.
- Architecture hold: open [Supabase Exit #556](https://github.com/takatakca/takatak-v1/issues/556) directs non-exempt projects including Rentauto to PostgreSQL on Coolify while preserving V1 Auth until all dependencies are migrated. The current V1 project is shared and is not an approved migration target. Do not apply PR #48 migrations to V1 or to plain PostgreSQL without an approved compatibility architecture.
- Coolify: user reports the control plane is currently returning 503. No Coolify connector surfaced in plugin discovery; Browser tab access requires the originating browser context. No current Coolify app/service/DB mapping, deployed container SHA, coherent backup checksum, or isolated restore receipt was obtained. Do not infer that the public app is down from the Coolify control-plane 503.
- Exact next step: once authorized read-only Coolify access is available, verify the current Rentauto app, PostgreSQL target, persistent volume/network, app-to-DB mapping and environment-variable names; then obtain a scoped backup SHA-256 and isolated restore proof. Confirm whether the target is a Supabase-compatible stack or plain PostgreSQL with separately approved Auth/API/Realtime/Storage/Edge replacements. Only after owner approval and rollback proof: backend migrations → Edge Functions → frontend, followed by fresh dual-domain SHA/health and complete E2E/mobile/LC1.
- No production DB write, migration, Edge deploy, frontend deploy, merge, secret/config/DNS change, payment, purchase, booking, refund, email, external send, logout, reset or account change occurred. BesoinAvocat was not accessed or changed; no Revenu Québec submission. No 100% product certification is claimed.

## 2026-12-14 — Remaining work after successor pass — NO-GO LIVE

1. Infrastructure gate: obtain authorized read-only Coolify access; verify the RentAuto app, PostgreSQL service, environment bindings and currently deployed SHA. No Coolify connector was found in plugin search.
2. Backup gate: verify automated backup freshness and checksum; perform isolated restore and compare schema, row counts, extensions, roles, RLS, grants, functions and Realtime publication.
3. Architecture gate: settle PostgreSQL/Auth/API/Storage/Realtime/Edge Function ownership; preserve shared V1 Auth until the approved cutover. Do not apply PR migrations to shared Supabase V1.
4. Backend release: apply the ten candidate migrations to the approved target in dependency order; verify all RLS/grants/triggers/functions; deploy rentauto-privacy-center and updated rentauto-trip-transition; confirm Edge source parity and API key/JWT behavior.
5. Frontend release: deploy only from an exact approved commit; verify /healthz and /revision.txt on apex and www, then all public and protected routes.
6. E2E certification: login/password, SMS OTP, Google OAuth, guest/host/admin roles, car listing, booking, checkout in non-charging mode, Stripe webhook idempotency, GPS consent/authorization, check-in/out, cancellation, admin and privacy rights.
7. Client QA: real mobile viewport/device and keyboard/screen-reader checks; run LC1 only with authorized test participants and vehicle.

Completed source-side corrections are recorded in the 2026-12-14 successor audit in AGENT_HANDOFF.md and PROJECT_STATUS.md. PR #48 stays draft/open/unmerged. No production DB write, deployment, purchase, email or logout was performed.

## 2026-12-14 — Read-only live recheck and connector recovery — NO-GO LIVE

**Choix de projet / non-duplication.** BesoinAvocat n'a pas été modifié : le contexte récent signalait une autre continuation BesoinAvocat. Pour éviter le doublon, cette passe a basculé vers le dépôt indépendant RENTAUTO, `takatakca/rentautoca`. Cette note identifie le projet choisi; elle ne certifie pas sa mise en production.

**GitHub et CI.**
- `main` reste à `e5ea0bc9fad46a3521d2616ff93eea99211be69a`.
- PR #48 « Loi 25 — politique de confidentialité trilingue » reste OPEN / DRAFT / UNMERGED; GitHub la déclarait mergeable. Le HEAD source+docs précédemment vérifié était `d6f7390d860c0c4a05ef7fa9f6cf7feb560c631f`, 140 commits ahead / 0 behind. Le commit `0413a84ca6ea20266ade19125f354f13435e17a8` est une prise de travail docs-only; il n'a changé aucun code. Le présent checkpoint est lui aussi limité aux notes.
- CI exact de `d6f7390`: push [49176039114](https://github.com/takatakca/rentautoca/actions/runs/49176039114) et PR [49176044328](https://github.com/takatakca/rentautoca/actions/runs/49176044328), SUCCESS 5/5 chacun. Les cinq logs PR ont été lus : staged outbox SQL/RLS/lease, projection TAKATAK, GPS authorization PostgreSQL, privacy rights PostgreSQL/RLS, puis typecheck/lint/tests/build. Les régressions SQL de retrait, quotas et concurrence sont PASS. Typecheck/build/tests réussis; lint = 0 erreur et 13 avertissements, dont `PrivacyCenter.tsx` useEffect sans dépendance `refreshHistory`. Ces reçus certifient `d6f7390`, pas automatiquement le nouveau HEAD docs-only; vérifier CI après ce commit.
- CI de `main`: [48330304525](https://github.com/takatakca/rentautoca/actions/runs/48330304525) SUCCESS 3/3, mais ce n'est pas une preuve de déploiement. PR #48 est la seule PR ouverte trouvée; aucun issue ouvert trouvé dans ce dépôt.

**État backend lu en direct, en lecture seule.**
- Projet partagé TAKATAK User Official Dashboard V1 `pcjfahhlozsseqqevimi`: ACTIVE_HEALTHY, eu-west-1, PostgreSQL 17.6.1.147; 92 migrations, dernière `20261205213209`.
- Schéma `rentauto`: 44 tables de base, 44/44 RLS activé, 0 désactivée. Quatre tables RLS-on n'ont aucune policy (`booking_holds`, `settlement_policy`, `stripe_disputes`, `stripe_webhook_events`); leurs grants observés sont limités à `postgres` et `service_role`, sans grant `anon`/`authenticated`. Ne pas ajouter de policy publique par réflexe : conserver le modèle service-only tant que l'architecture d'accès n'est pas revue.
- `rentauto.vehicle_location_events` est membre de la publication `supabase_realtime` : dépendance Realtime à préserver/cartographier avant migration.
- Aucune table `rentauto` dont le nom contient `privacy` ou `consent` n'est présente.
- 24 Edge Functions `rentauto-*` sont ACTIVE. `rentauto-privacy-center` est absente. `rentauto-trip-transition` est en version 3, digest live `0ae591d5b270ee31d76f182fbdd0dd260e37d57e3ddffec75fb7d1576408741a`; le candidat GitHub diffère (`6c794d12c5efa0687e23c923c6f5bc1b13dd24a0`) et ajoute l'action `gps_authorization`, le RPC `rentauto_my_gps_authorization`, l'exigence de consentement explicite au check-in, le rejet de l'horodatage fourni par le client et l'horodatage serveur. Ces changements ne sont pas LIVE.
- Filtrage des `edge_logs` sur les chemins contenant `rentauto` : aucun résultat ni 5xx correspondant dans les dernières 24 h. Cela ne prouve ni l'absence de trafic global ni une panne; c'est uniquement le résultat de ce filtre.

**Public, Coolify et décision d'architecture.**
- Les essais web de `https://rentauto.ca`, `https://www.rentauto.ca` et des routes `/revision.txt`, `/healthz` n'ont fourni aucune réponse HTTP exploitable. SHA servi, statut HTTP et santé runtime restent UNKNOWN / NOT CERTIFIED.
- Issue [Supabase Exit #556](https://github.com/takatakca/takatak-v1/issues/556) reste ouverte. Décision confirmée : garder V1 et ALKAO sur Supabase; migrer Rentauto et les autres projets non exemptés vers PostgreSQL sur Coolify; ne jamais fermer V1 Auth avant vérification de toutes ses dépendances.
- Aucun accès Coolify autorisé n'est disponible dans cette session Chat; le service PostgreSQL cible, son hostname/version, volume, réseau, mapping application→base et architecture Auth/API/RPC/Storage ne sont pas vérifiés. Aucun backup Rentauto cohérent, SHA-256 ou restore isolé n'est certifié. Ne pas appliquer les migrations Supabase du candidat telles quelles à un PostgreSQL autonome.
- Aucun déploiement Coolify ni receipt exact de SHA live n'a été obtenu. CI verte ≠ production live.

**Google Drive.** Le connecteur Google Docs est maintenant accessible dans cette session. Le document natif « RENTAUTO — Audit finalisation 2026-12-07 » a été relu; l'ancien état GitHub « Drive DISABLED_BY_ADMIN / NOT_AVAILABLE » est périmé et sera corrigé par synchronisation de ce checkpoint. Aucun courriel ni notification externe n'est envoyé.

**Actions de cette passe.** Lectures GitHub/Supabase/Drive, requêtes SQL SELECT de métadonnées et mise à jour des notes seulement. Aucun DDL, écriture DB, migration, publication Edge, déploiement frontend, merge, changement secret/config/DNS, paiement, achat, réservation, remboursement, reset, déconnexion, changement de compte, suppression ou envoi externe.

**Disposition : NO-GO LIVE, pas 100 %.** Étapes restantes :
1. Obtenir un accès Coolify strictement read-only et confirmer l'app Rentauto réelle ainsi que le PostgreSQL cible, volume, réseau et variables (noms seulement).
2. Décider/valider l'architecture cible Supabase-compatible ou PostgreSQL autonome avec remplacement Auth/API/RPC/Storage; préserver V1 Auth et la dépendance Realtime.
3. Obtenir une sauvegarde cohérente, checksum SHA-256 et restauration isolée vérifiée avant toute migration.
4. Corriger l'avertissement `refreshHistory` et terminer la revue confidentialité/retention sans purge non approuvée.
5. Après autorisation explicite et rollback prouvé seulement : backend/migrations → Edge Functions → frontend; vérifier le SHA et la santé exacts sur apex/www.
6. Exécuter LC1 avec hôte et invité réels consentants, véhicule approuvé, GPS, paiement/règlement et opérations autorisés. Aucun paiement, signature ou parcours réel n'a été effectué ici.

Signed: GPT-6 (checkpoint textuel; aucune approbation/signature de Matt implicite).

---

## 2026-12-13 — Fleet supervisor continuation — NO-GO LIVE

PR #48 rechecked OPEN, DRAFT, UNMERGED and mergeable=true. Before this documentation update, branch HEAD was 0237d5699f323f64d6cc6b2dab621894029d2a70, main was e5ea0bc9fad46a3521d2616ff93eea99211be69a, and compare was 138 ahead / 0 behind.

Exact pre-documentation-head CI passed on both push 49065639324 and PR 49065642719, 5/5 jobs each; all ten jobs were individually read. These runs do not certify the subsequent documentation SHA; exact-head CI must be read again after the docs-only update. Main CI 48330304525 was SUCCESS 3/3 on unchanged main, but is not a deployment receipt.

Public probes of https://rentauto.ca/revision.txt, https://www.rentauto.ca/revision.txt, https://rentauto.ca/healthz and https://www.rentauto.ca/healthz returned no usable HTTP response. The web verifier reports the four URLs inaccessible; independent curl GETs fail before HTTP with error 6, Could not resolve host, for both hostnames. This is a local DNS/tool-path failure, not evidence of a global site outage. Served SHA and runtime health remain UNKNOWN / NOT CERTIFIED.

Current branch supabase/config.toml and src/integrations/supabase/client.ts still name shared V1 project pcjfahhlozsseqqevimi and schema rentauto. Matt-confirmed Supabase Exit #556 directs non-exempt projects including Rentauto to PostgreSQL on Coolify while preserving V1 Auth until all dependencies are verified. The approved Rentauto Coolify PostgreSQL service, hostname/version, persistent volume/network, app-to-DB mapping and compatible Auth/API/RPC/Storage design are not verified. Plain PostgreSQL is not a drop-in replacement; do not apply this branch's Supabase migrations to it unchanged.

Historical items are not current proof: main deployment notes record a 2026-11-07 Coolify app id 24 / UUID rcsnisdtwllynxnoce6cehll and an older 2026-12-05 two-domain receipt for SHA 86aa49f80557c43317437ad39336ca90ee5ad43c. Neither proves the currently served SHA or identifies the approved target DB. The latest Supabase Exit note read in this pass (2026-12-13 17:47 EST) reports Rentauto CI success in the global repository audit but supplies no Rentauto target mapping or restore receipt.

Release workflow readback: .github/workflows/ci.yml is validation-only (PR/push checks); it does not deploy. .github/workflows/deploy-mochahost.yml is manual-only and guarded by confirm_mochahost=true plus RENTAUTO_DEPLOY_TARGET=mochahost; it is a legacy fallback, not the approved Coolify route. README documents Coolify as production runtime, but the live control plane was not read. No GitHub release is listed and no production backup/checksum/isolated-restore receipt was found.

No Coolify integration appears in the available plugin results. Browser access requires an originating-session authorization that was declined earlier; it was not retried or bypassed. Google Drive remains DISABLED_BY_ADMIN, installed=false, NOT_AVAILABLE; current Drive notes cannot be read or written. ChatGPT Library search did not locate a Rentauto-specific file, which does not establish anything about unindexed Drive content. Supabase is available in the plugin directory but not installed/connected in this session.

No main merge, rebase, deploy, migration, production DB write, secret/config/DNS change, payment, purchase, booking, refund, external email, external send, account switch/disconnect, reset or signature was performed. No LIVE completion is claimed.

Next work, in order:
1. Obtain read-only authorized Coolify access and verify the historical application id against the live control plane; identify the actual Rentauto app, DB service, host/version, volume, network and application routing. Read environment-variable names only; never expose secret values.
2. Obtain an explicit architecture decision for a self-hosted Supabase-compatible stack versus standalone PostgreSQL plus separately approved Auth/API/RPC/Storage. Do not migrate from the current shared V1 source by assumption.
3. Produce a consistent scoped backup, separate Auth/identity and object-storage backup as applicable, record SHA-256, and restore that exact artifact to an isolated disposable target. Preserve sanitized logs and a reproducible receipt.
4. Only after target and restore gates pass, stage and review migrations → matching Edge/API handlers → frontend promotion. Preserve rollback artifact and verify exact SHA, HTTP status, headers and health on apex and www.
5. Obtain administrative Google Drive enablement to read/sync project notes. Complete privacy-officer operational review, mobile QA, authorized SMTP/Stripe/GPS checks, then genuine consent-based LC1 with separate host and guest, approved vehicle, pickup/return, tracking, settlement and review. No purchase/payment/signature is authorized in this pass.

Keep PR #48 draft/unmerged and do not use the MochaHost fallback workflow. Never apply the obsolete issue #39 global outbox migration.

Signed: GPT-6 (textual checkpoint only; no owner approval implied).

---

## 2026-12-12 — Withdrawal reserve and controlled release proposal

Source/proposal 24cde952ad11f0083ee70438d2c86a65d7c1102a: SQL and all five push jobs 49029284339 passed. Final docs-head CI to be certified in PR #48 and Drive AFTER. Next: verify actual runtime and DB topology, backup/checksum/isolated restore and Coolify target; privacy officer review of retention/fulfilment proposal; design monotonic consent revisions before any purge; backend-first rollout only after named holds clear; certify exact main/live SHA and genuine LC1. Exclude obsolete issue #39 outbox migration. No email/reset/payment/secret/code/signature or production mutation. NO-GO LIVE. Signed: ChatGPT / GPT-6.2 (textual attribution only).

---

## 2026-12-12 14:14 EST — Taktak operator continuation — CI green / NOT 100% LIVE

**BEFORE:** Re-read `AGENTS.md`, the six continuity files, PR #48, current `main`, branch refs, workflow definitions and deployment notes. Operator scope accepted for non-Matt tasks only. Matt-only payment, verification code, secret entry and signature remain untouched. No reset, email, disconnection or personal-data action.

**DURING — source and branch integration:**
- Repository `takatakca/rentautoca`; `main` = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`; current feature branch HEAD = `a6b66d5b4566785054b67a57fb10277160a1fdf0`.
- Main was integrated into the feature branch via two-parent commit `dcf69c9aa6531701e372bc1cda7b3f24a54e09e8` (parents: previous feature head `c695a76d41fd82c8622eabb0d695ad6ceb3f0970`, then main `e5ea0bc9fad46a3521d2616ff93eea99211be69a`). It preserved the audited feature tree byte-for-byte; this was **not** a PR merge to main and did not deploy.
- After that merge, GitHub compare reported 0 behind main; current feature branch is 122 commits ahead, 0 behind. PR #48 stays OPEN + DRAFT + UNMERGED; GitHub reports `mergeable=true`. No PR-event run was returned for the current exact SHA.
- Exact push CI [49014776931](https://github.com/takatakca/rentautoca/actions/runs/49014776931) on `a6b66d5b4566785054b67a57fb10277160a1fdf0` completed SUCCESS, all 5 jobs: typecheck/edge parity/changed-file lint/tests/build/full lint; privacy PostgreSQL/RLS smoke; staged outbox/RLS/lease; existing TAKATAK direct projection; GPS PostgreSQL smoke.
- Consent ordering rollout correction: Edge/browser now use server revisions and an ordered write RPC; the legacy service-role boolean RPC remains compatible but now delegates through the same transaction-level advisory lock and ordered ledger. Disposable SQL tests apply the ordering migration, enforce grants and separate grant/refusal budgets, and mix legacy/new calls in concurrent visitor/account quota tests. This is branch-only; no shared production schema has been changed.

**DURING — live environment / connectors:**
- Public apex/www `/revision.txt` and `/healthz` re-probes are inaccessible through the current web verifier; no HTTP status/body or served SHA was obtained. Do not infer a site outage. Production runtime SHA and health remain UNKNOWN / NOT CERTIFIED.
- Browser access to the originating session is unavailable. No authorized Coolify control-plane session is present; no current Rentauto deployment receipt or verified database backup/restore evidence was obtained.
- Supabase integration is listed ENABLED/AVAILABLE but not installed or connected in this session; no Supabase action tool is exposed. Coolify has no connected integration here.
- Google Drive remains `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`. No Drive write, alternate-account access or bypass was attempted. Drive before/during/after notes cannot be synced until the administrator enables the connector.

**AFTER / safety:** Current feature head push CI is green 5/5 and PR #48 is reconciled to main (0 behind), but it is deliberately still draft and unmerged: merging it to main could auto-deploy the frontend before the required shared Supabase migration and Edge Function deployment are authorized, verified and ordered. Do not merge or deploy until backend access, topology and backup/restore are verified. No production database write/migration, Edge or app deploy, secret/config/DNS change, payment, booking/order, refund, external email, personal-data access, reset, disconnection, Matt verification code or Matt signature was used.

**Remaining release gates:** (1) administrative enablement of Drive; (2) connected, owner-authorized Supabase and Coolify runtime access; (3) verified live DB topology and Rentauto-specific backup/restore receipt; (4) apply reviewed migrations and deploy Edge Function before frontend promotion, then verify exact served SHA/health at apex + www; (5) privacy-officer fulfilment/retention and mobile QA; (6) Stripe LIVE/webhook, SMTP and GPS provider verification requiring owner-only secrets where applicable; (7) LC1 with genuine consenting host/guest, approved vehicle, real pickup/return, GPS and settlement/review. Payment/refund and Matt signature remain Matt-only. Overall: **NOT 100% LIVE**.

Signed: GPT-6 (ChatGPT assistant; textual status attribution only — not Matt's signature or approval, and not a cryptographic GitHub signature).

---

2026-12-12 — Continuity reconciliation (ChatGPT / GPT-6.2; textual attribution only). NO-GO LIVE. Source baseline fcc0c30c84e8c6eeb60a6f10c443c7083c08f52c, CI 48951704578 SUCCESS 5/5. Preserve all original branch history and archive main-only historical additions; no historical instruction authorizes email, reset, merge, deployment or production changes. Next: readback, exact-head CI, consent abuse/withdrawal/retention audit. Owner authorization not implied.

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

## 2026-12-11 — Reconciled priority queue (verified status)

| Priority | Task | Current evidence / exit criteria |
|---|---|---|
| P0 | Verify served release on both domains | Current `main` = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`; CI [48330304525](https://github.com/takatakca/rentautoca/actions/runs/48330304525) 3/3 SUCCESS. Current `/revision.txt` and `/healthz` probes did not return accessible HTTP evidence; do not infer outage or deployment. Obtain authorized independent runtime receipt for apex + www with exact SHA and rollback target. |
| P0 | Reconcile PR #48 to current main | PR head `8f1c6445b747b35a41195c4c2f26a06ad44243fc`; PR/push runs [48012125017](https://github.com/takatakca/rentautoca/actions/runs/48012125017) and [48012115790](https://github.com/takatakca/rentautoca/actions/runs/48012115790) each 5/5 SUCCESS. GitHub compare: 83 ahead / 7 behind, mergeable=false/dirty. Review all 34 changed paths, reconcile with main without dropping concurrent changes, rerun exact-head CI; keep DRAFT and do not merge without Matt's approval. |
| P0 | Confirm production data plane and recovery | Obtain authorized read-only inventory of existing Coolify app and intended PostgreSQL service; confirm topology, schema, migrations, backup retention and an actual restore receipt. Do not create a service, migrate, or substitute another project's database. |
| P0 | Preserve identity and tenant boundary | Confirm existing TAKATAK Auth authority and explicit Rentauto entitlements/source projection; no global trigger or duplicate outbox. Existing direct trip projection remains canonical; historical outbox migration must not be applied unchanged. |
| P0 | Complete real LC1 acceptance | Requires a real approved host/vehicle, a separate genuinely consenting guest, approved booking/payment/refund procedure, webhook reconciliation, pickup/check-in, GPS consent/tracking, return/check-out, review and settlement. No fake identities or synthetic transactions. This task forbids payments/orders; LC1 therefore remains blocked. |
| P1 | Privacy rights and consent operations | PR #48 code is branch-only. Review JWT/API-key validation, manual privacy-officer access/correction/deletion/portability fulfilment, retention/deletion propagation and end-to-end consent enforcement after approved rollout. |
| P1 | Mobile and provider readiness | Complete mobile QA and owner-authorized SMTP (non-send checks), Stripe/webhook and GPS provider verification. No external email or provider action without item-specific approval. |
| P1 | Drive record | Google Drive plugin currently `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`; owner/admin must make the connector available before a Drive update can be made. GitHub remains the active record. |

Do not close or downgrade a gate based on source code or CI alone. Issue #41's `not_planned` closure is not launch acceptance.

---

## 2026-12-08 — latest consent follow-up

Latest code SHA: `39cf10164658420f53cf2a608056f29540737e8d` (the later commits d3403e3 and d6c30b8 moved consent copy initialization before the handler and recorded prior grant → withdrawal distinctly; this SHA adds the same-visitor grant/withdraw regression assertion). PR #48 remains draft. Exact-head CI run #48011865580 (PR) and #48011855414 (push) are queued; earlier full green run #48009293295 predates the anonymous visitor consent chain. No production migration or Edge deployment, no secrets/config changes, no payment. LIVE aggregate remains empty. Actual privacy request fulfilment, mobile QA, SMTP, live release verification and LC1 remain open. Next: inspect all exact-head CI jobs; repair failures; do not merge/deploy without Matt.

## 2026-12-08 — Finalization checkpoint

1. [ ] Verify every job in exact-head CI run #48010659794 for branch code checkpoint `6333e9495aa5419ce4554ca54f81302ceba2b569`; repair failures and rerun exact SHA.
2. [ ] Review anonymous consent API manual authentication (public API key check plus JWT validation for account/admin actions); verify fail-closed UI and server-side ledger after staged deployment.
3. [ ] Complete privacy-officer operational workflow: secure identity verification, export, correction, deletion/retention decision and auditable closure. Do not automate destructive deletion without an approved retention map.
4. [ ] Complete mobile FR/EN/ES and accessibility QA; test visitor consent across refresh, tabs, sign-in/out and storage-disabled browsers.
5. [ ] Certify SMTP from owner-approved relay settings and recipient test; secrets remain server-only.
6. [ ] Owner-approved rollout in order: migrations, Edge Function, frontend; then exact-SHA /healthz + revision and real consent flow. No deployment before approval.
7. [ ] LC1 real acceptance with consenting host + guest, real vehicle, verified SMS/identity, Stripe test failure/replay/refund, approved live $1 procedure/refund, GPS, check-in/out, review, settlement and reconciliation.
8. [ ] Review Turo benchmark in `docs/COMPETITOR_TURO_CANADA.md`; decide photo-evidence depth and obtain insurer/legal approval for protection/roadside/cancellation terms.

Code checkpoint before documentation commits: `6333e9495aa5419ce4554ca54f81302ceba2b569`; main: `209827b8157bf146476f1a188e7464f6df03fb40`; PR #48 remains draft. Current exact-head CI run #48010659794 was queued at last check. Earlier run #48009293295 passed 5/5 on merge candidate 26ccaf8, but it predates anonymous visitor-consent migrations and the latest trilingual consent UI; do not count it as certification of 6333e9495aa5419ce4554ca54f81302ceba2b569.

Implemented on branch only: privacy-rights intake (access/rectification/deletion/portability), receipt/history, admin-only audited status workflow, FR/EN/ES privacy centre and admin queue, consent ledger for anonymous and authenticated visitors (grant/deny/withdraw distinct), fail-closed optional tools until consent write succeeds, and trilingual disclosure of the pseudonymous visitor identifier. Direct Rentauto→TAKATAK order projection minimization removes guest UUID, car ID, trip dates, pickup/return location and full pricing breakdown from shared collectedFields; customerReference is null. Disposable PostgreSQL tests cover these boundaries.

Read-only LIVE aggregate on 2026-12-08: 0 Rentauto accounts, master-linked accounts, host roles, cars/active cars, approved drivers/hosts, payout-ready Connect accounts, active tracking devices, Stripe webhook events (processed or failed), paid/completed trips, reviews, incidents, disputes and projected orders. The live privacy tables and Edge Function are not deployed. No production migration, secret/config change, payment or deployment occurred.

Remaining: exact-head CI; manual privacy-officer fulfilment of actual access/correction/deletion/portability (admin queue records disposition but does not autonomously export/delete); mobile QA; SMTP certification; staged owner-approved migration → Edge Function → frontend rollout and exact live SHA verification; LC1 with two genuinely consenting identities, real host/vehicle, SMS/identity, Stripe test/failure/replay/refund, approved live payment/refund procedure, GPS and completed return/review/settlement. Issue #41 is closed as not planned, but LC1 remains a release gate, not passed. The old HTTP outbox remains intentionally undeployed; direct projection is canonical. See `docs/COMPETITOR_TURO_CANADA.md` for the official competitor snapshot. No merge or deployment without Matt.

# RENTAUTO.CA — PRIORITY TASK QUEUE

## 2026-12-05 — Public rental verification

Baseline `e7e24b9d4454d086b049228c55d16d83e6189768` served an empty catalog. Validate the calendar-error correction in CI and on Coolify. With a consenting host, publish an approved vehicle and schedule a separate consenting renter for the [acceptance run](LC1_RUNBOOK.md). Record the payment, pickup, GPS stop, return and settlement evidence using redacted references.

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

Maintained newest first. One agent claims a task in `WORKLOG.md` before editing.

| Priority | Task | Status | Acceptance |
| --- | --- | --- | --- |
| P0 | #39 reconcile TAKATAK outbox with shared schema | blocked / in development | Non-destructive Rentauto-scoped migration; verify in staging; confirmed receiver/HMAC and runner secrets; deploy Edge + migrations; replay/idempotency tests |
| P0 | Intermittent MochaHost SSH command/upload reliability | in progress | Retry with hash verification, observe successful final live SHA; host SSH exec access may require operator fix |
| P0 | LC1 real rental loop | pending operational acceptance | Real verified host/guest, inventory, booking, Stripe test/live payments, refund, GPS, check-in/out, review and admin sign-off |
| P0 | Auth, Stripe, provider secrets and redirect verification | pending read-only operator validation | Phone OTP delivered, correct redirect, Edge Function auth and webhook signatures work on live |
| P1 | Privacy/RLS audit on rentauto schema and Edge functions | in progress (frontend role gate fixed) | Tests of owner/host/admin isolation, sensitive uploads, GPS privacy gate |
| P1 | Expand integration/quote/refund/role automated tests | pending | CI tests cover high-risk failures and replays |
| P1 | Update manual docs and remove obsolete assumptions | in progress | One deploy/runbook source of truth; no wrong schema, build or service instructions |
| Done | SEO private-route noindex, immutable MochaHost release pinning, CI | done | Github runs 38608642413 and 38608765943 passed at `98969f648124fac7eb4dc54e14158451246bf72a` |

Do not close blockers solely from successful frontend builds. Report only actual confirmations.

## Blocking deployment evidence (2026-10-14)

Issue #40: SSH authenticated but remote command channel rejected. GitHub build/test passes for code SHA `32d615164bf09f0c6778bccb7b6c340fd0f2972b`, but production cannot be reported updated until MochaHost accepts remote exec and health reports the exact SHA. Continue independent code work while the hosting permission problem is resolved; do not bypass security or repeatedly dispatch the same failing command without a new correction.

## 2026-10-15 priority update
- [x] Add automated guard preventing unsafe historical migration replay in current CI.
- [ ] #40 Restore reliable MochaHost command execution; then deploy the newest successful `main` SHA and verify live `/healthz`.
- [ ] #39 Reconcile existing direct TAKATAK projections with any proposed outbox before enabling a second delivery path. Stage and review RLS, grants, HMAC and idempotency.
- [ ] LC1 run a real host/guest/Stripe/tracking/refund scenario; production validation remains unverified.

## 2026-10-15 transport milestone
- [x] Review TAKATAK master HMAC receiver and build sender SSRF/redirect and ack protections with tests.
- [ ] #39 Replace obsolete historical outbox migration with Rentauto-scoped staged SQL and confirm receiver storage separation to avoid duplicated master projections.
- [ ] Configure and test secrets, scheduler, replay/idempotent delivery in staging before backend function deployment.
- [ ] #40 Follow intermittent SSH health, previous run 38841341501 succeeded; do not assume permanent host remediation.

## 2026-10-15 scoped outbox progress
- [x] Prepare default-off, Rentauto-only outbox SQL, lease tokens, dead-letter and narrow account/payment trigger sources; update sender and tests.
- [ ] Staging DB integration tests for RLS, idempotency, race/expired leases and lifecycle.
- [ ] Confirm TAKATAK receiver and shared database do not duplicate projections; reconcile old migration history; configure secrets and explicitly enable only after staging.

## 2026-10-15 CI staging
- [x] Add isolated Postgres SQL integration job to CI; runner refuses any database name besides `rentauto_outbox_ci`.
- [ ] Confirm job passes, then independently exercise schema-aligned isolated Supabase before any production migration/Edge activation.

## 2026-10-15 regression coverage
- [x] Add kill-switch protection to outbox claim and legacy-master-identity fallback for Rentauto-only account events.
- [x] Extend disposable PostgreSQL validation to assert disabled backlog stays pending and resumes after enabled.
- [ ] Verify new CI run and production frontend revision; keep backend activation pending actual schema/receiver validation.

## 2026-10-15 follow-up from failing real SQL smoke
- [x] Fix PL/pgSQL function opener flagged by disposable PostgreSQL CI and add automated delimiter regression.
- [ ] Continue isolating SQL syntax/permissions errors through real CI PostgreSQL until all checks pass; backend still staging only.

## 2026-10-16 direct projection milestone
- [x] Reconcile deployed TAKATAK V1 Prisma migrations with Rentauto shared Supabase database and active direct sync trigger.
- [x] Add executable disposable PostgreSQL direct projection regression job for draft, order, payment/refund, idempotency and two customers.
- [ ] Check new SQL job, CI and live MochaHost SHA. #39 requires architecture revision to avoid redundant HTTP sync.
- [ ] LC1 actual host/guest/Stripe/SMS/GPS verification remains open.

## 2026-10-16 fail-closed transport gate
- [x] Add explicit server-only receiver datastore separation confirmation to undeployed outbox sender; test default-deny and exact opt-in.
- [ ] Verify fresh CI and exact live web SHA; maintain canonical direct projection as TAKATAK's database authority.
- [ ] Actual host/guest, SMS, Stripe and GPS LC1 acceptance remains outstanding; avoid enabling redundant network writer.

## 2026-10-16 CI lint correctness
[x] Fix GitHub changed-file lint false empty diff on main. [ ] Verify new CI/test and MochaHost SHA; continue LC1 real acceptance.

## 2026-10-16 lint remediation
- [x] Fix the first set of historical ESLint issues using real TS types and non-destructive source changes.
- [ ] Confirm CI lint/build, then finish remaining typed concierge/AI/auto-generated integration lint debt without suppressing security checks.
- [ ] LC1 real accounts, bookings, payments and tracking acceptance remains.

## 2026-10-16 lint cleanup phase 2
- [x] Replace remaining six historical explicit any/const lint issues (concierge result, AI gateway, preview session broker).
- [ ] Confirm actual full lint has zero errors and typecheck/build succeed; promote full lint to a blocking gate when verified.

## 2026-10-16 code quality gate
- [x] Resolve all 20 pre-existing ESLint errors, verify full lint exit 0 despite 11 nonblocking Fast Refresh warnings.
- [x] Enforce full `npm run lint` in GitHub Actions, add regression check against continue-on-error bypass.
- [ ] Verify new CI and deploy; remaining React warning cleanups are optional quality work; LC1 provider/customer real acceptance is still outstanding.

## 2026-12-05 — Reprise Taktak : priorité commerciale LC1

- [x] Reconfirmer HEAD, PR/issue, CI et reçu Coolify après PR #45.
- [x] Relever l'état public et les agrégats d'inventaire en lecture seule.
- [ ] Obtenir hôte et invité réels consentants; faire valider et publier un véhicule réel.
- [ ] Exécuter LC1 LIVE après autorisation opérationnelle du montant et du remboursement : booking/webhook, prise en charge, GPS, retour, avis, remboursement/règlement et audit.
- [ ] Après chaque changement : CI, SHA exact sur apex + www, santé et parcours public.

Ne pas activer l'outbox HTTP secondaire ni la bascule backend historique; préserver les projections directes existantes. Voir `docs/RESUME_AUDIT_2026-12-05.md`. Signé Taktak.



---

## Historical main-only additions — archive, superseded by current restrictions

Source main e5ea0bc9fad46a3521d2616ff93eea99211be69a; common base 209827b8157bf146476f1a188e7464f6df03fb40. Original prefix and suffix preserved verbatim below. Historical instructions are not active authorizations.

### Main-only prefix

## 2026-12-06 — Finalisation LIVE — Taktak

Base main `209827b8157bf146476f1a188e7464f6df03fb40` (PR #46 merged), CI [47653596820](https://github.com/takatakca/rentautoca/actions/runs/47653596820) successful. Public apex/www revision and health probes inaccessible from this session; do not infer current deployment. Last recorded receipt #45 is for 86aa49f. Drive cutover notes reviewed: preserve identity mapping, inventory/reconciliation, private data, backup and owner gates; historical MochaHost/staging instructions superseded by Coolify and LIVE-only directive, not by bypassing safety. PostgreSQL hosting on Coolify is unverified; current app references shared Supabase. No migration or second outbox activation.

Turo comparison: https://turo.com/ca/en/car-rental/canada/turo-host-delivered and https://turo.com/ca/en/car-rental/canada/how-turo-works show delivery zones with per-zone fees, separate airport arrangements, assistance/protection and host onboarding. Rentauto source has radius/fee preferences, airport filters and host onboarding; zone-based pricing not established. Do not promise parity or active assistance without contracts. Implemented public copy corrections in Help, HowItWorks, IncludedInPriceCard, AirportRentals and Safety; added existing host onboarding CTA in empty Explore results (no synthetic inventory or external send). Candidate CI and exact live receipt pending. No paid dependencies.

Owner/operator gates: actual insurance/assistance terms and airport authorization, real host/car/guest, consent and authorized real rental/payment/settlement, GPS, PostgreSQL Coolify topology and backup, production operator access. No purchase, external send, fake account, test-mode payment or live debit. Next: verify candidate CI; promote only under release controls, verify both domains and complete real LC1. Do not mark 100% until evidence exists. — Taktak



### Main-only suffix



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
