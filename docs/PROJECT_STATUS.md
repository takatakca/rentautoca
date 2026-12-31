## 2026-12-25 — PR #54 consent counter (Lane C3)

Checked PR code SHA `e0bc18ee5b8a48677e626d6b4ea1d42f05a00462`, main `971e214a6161665230d2e26aa0ac06e049a10066`. Draft, not merged. Migration `20261223150000` ran on disposable PostgreSQL 16; the privacy SQL suite fails with it (`new visitor revision must be zero`). Existing CI does not apply it.

## 2026-12-20 — PR #48 browser setup and release evidence

- The source candidate for comparison was `10cd56c3027434827ef09799856aa3762a84406d`. The latest prior browser job stopped during npm dependency installation. The browser workflow now uses the same frozen-install peer-dependency mode as the passing app job, uses that mode for the pinned Playwright setup, and points the test build at loopback. The corrected install and production build both passed on `9f684b8a`. The pinned Playwright then refused Ubuntu 26.04. The browser job uses Ubuntu 24.04, which the pinned release supports.
- The current main observed for this fix was `c2e7bf2dcef934676dd1089796464b182be10e85`. The branch integrates main; the shared SEO registry protects draft indexing and serves real 404 responses. Exact checks for the integrated tree are pending. The fresh-DB smoke stopped at the first REVOKE because the preceding function definition lacked its terminator. Three baseline definitions and one draft replacement had this issue. All four statements are terminated now. The five baseline body fingerprints match their originals.
- Free-standing public proof of this branch and the Rentauto production backup, isolated restore, release SHA and real lifecycle remain outstanding. On `84b34176` the isolated fresh database, booking concurrency and DST parity passed. The browser reached the page and reproduced a skip-link order defect. The application shell now places that link before the privacy and language controls, and standalone routes keep the same controls.

Signed — Codex, status attribution.

## 2026-12-14 — RENTAUTO successor — private-schema Realtime correction verified; production NO-GO

## 2026-12-14 — GPS freshness badge + Turo Canada competitor review — candidate green; production NO-GO

**Exact candidate and CI**
- Repository: `takatakca/rentautoca`; branch: `codex/privacy-trilingual-20261207`; candidate HEAD: `f6f1b5f05c1fda0bd54a213064c2d2b396ec0289`.
- Production `main`: `e5ea0bc9fad46a3521d2616ff93eea99211be69a`.
- PR #48: OPEN / DRAFT / UNMERGED / mergeable; 192 commits ahead, 0 behind. No merge/deploy.
- Exact-head push CI [49328927321](https://github.com/takatakca/rentautoca/actions/runs/49328927321) SUCCESS 6/6; exact-head PR CI [49328942683](https://github.com/takatakca/rentautoca/actions/runs/49328942683) SUCCESS 6/6.
- TypeScript, changed-file lint, full lint, Vite production build and Edge source parity passed. 24 test files / 159 tests passed. ESLint: 0 errors / 12 Fast Refresh warnings. All six SQL/application jobs passed: GPS authorization, privacy/RLS, synthetic backup/checksum/isolated restore, staged outbox, TAKATAK projection and app verify.
- CI backup/restore is synthetic PostgreSQL 16 only; it is not a production backup/restore receipt.

**Implemented in candidate**
- `LiveLocationCard` displays LIVE only when source `recorded_at` is valid, not future and ≤120 seconds old. Older/missing/invalid/future timestamps display LAST KNOWN, an amber notice, no pulse, and the heading/map title says last known.
- UI freshness is re-evaluated locally every 5 seconds; source query still polls every 60 seconds. The 120-second window is a conservative UI threshold (two polling cycles), not a verified provider SLA.
- Added helper and tests for fresh, exact boundary, stale, future, invalid and missing timestamps; component test proves the badge ages from LIVE to LAST KNOWN without waiting for a network fetch.
- Provider ingestion now requires the original timezone-aware ISO-8601 `recorded_at`. Missing/invalid/timezone-free timestamps return HTTP 400; server receipt time is never substituted, preventing queued old pings from looking current. Database timestamp guard remains 24h past / 5m future.
- Updated `docs/GPS_PROVIDER_SETUP.md`, `docs/EDGE_FUNCTIONS.md`, `docs/TRACKING_LIFECYCLE.md`.
- Refreshed `docs/COMPETITOR_TURO_CANADA.md` with current Canadian host/guest protection, host take rates, photo evidence, cancellation, roadside and community-signal comparison. Community posts are explicitly anecdotal, not representative.

**Fresh public LIVE proof (read-only TinyFish run 47b215af-c3ec-454a-a3bb-a935752b12c9)**
- `https://rentauto.ca/healthz` = `ok`; `https://www.rentauto.ca/healthz` = `ok`.
- Both `/revision.txt` endpoints = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`.
- Both homepages fully loaded; no redirects observed. Six endpoint/homepage checks succeeded.
- **Critical distinction:** public production still serves `main` SHA `e5ea0bc9`; candidate `f6f1b5f0` is NOT LIVE. The badge fix has not been deployed.

**Direct competitor**
- Turo Canada is the direct peer-to-peer benchmark. Current public terms list host shares of 65/75/85% with damage responsibility of $0/$250/$2,000, $2M third-party liability, guest protection choices of $0/$500/$2,000, 24/7 roadside, 15 exterior + 8 interior photos and published cancellation/no-show rules. Full sourced comparison and product priorities are in `docs/COMPETITOR_TURO_CANADA.md`.
- RENTAUTO's potential Québec-first, trilingual and consent-first positioning is a product opportunity, not a proven live advantage. Latest read-only production aggregates recorded 0 cars, trips, tracking devices and location events; LC1 remains NOT PASSED.

**Production blockers — do not bypass**
1. Authorized read-only Coolify access and current app/container/PostgreSQL service, volume/network and app→DB mapping are still unverified.
2. PR #48 migrations/Edge functions are not safe to apply unchanged to plain standalone PostgreSQL: they rely on Supabase roles, `auth.users`, `auth.uid()`, Supabase Auth/service role, RLS/Realtime and a shared TAKATAK projection contract. Preserve shared V1; obtain an approved Supabase-compatible self-hosted architecture or explicit compatibility design.
3. Real encrypted RentAuto-scoped production backup with SHA-256 and restore to a separate approved isolated target remains missing. CI synthetic restore does not satisfy it.
4. Owner/legal/insurer approval for privacy/terms/retention, coverage/deductibles, roadside/claims, host economics and cancellation remains required.
5. Authorized real host + eligible vehicle + guest and full LC1 (identity, booking, approved payment/refund path, check-in/out evidence, consented GPS, review, incident/cancellation and settlement) remain outstanding.

**Safety boundary:** no production DB write/migration/grant/publication change, no Coolify login, backup/restore, merge, deployment, DNS/secret/config change, payment, purchase, booking, customer email, external send, reset or logout. BesoinAvocat untouched; no Revenu Québec submission. Overall product remains **NO-GO LIVE**.


**Git state.** Repository `takatakca/rentautoca`; `main` = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. Code correction commit: `debd5d211f5bae558c467d5dcda440266c67eb1f`. PR #48 remains OPEN / DRAFT / UNMERGED / mergeable=true. No merge or deployment. This checkpoint is candidate-branch verification, not a production release.

**Independent defect fixed.** `src/components/tracking/LiveLocationCard.tsx` read location rows through the client whose default PostgREST schema is `rentauto`, but subscribed to Postgres Changes using `schema: "public"`. Changed the subscription to `schema: "rentauto"` for `vehicle_location_events`, retaining the trip-specific `trip_id` filter. Added `src/test/live-location-card.test.tsx` to assert the exact schema/table/filter and subscription. Rewrote `docs/TRACKING_LIFECYCLE.md` to use the current tables and data flow instead of the obsolete `trip_tracking_pings` / public-schema description.

**Fresh read-only live backend proof (shared Supabase V1, 2026-12-14).** Project `pcjfahhlozsseqqevimi` is ACTIVE_HEALTHY, PostgreSQL 17.6.1.147. Read-only catalog query:
- `rentauto.vehicle_location_events`: member of `supabase_realtime`; `authenticated` SELECT=true; `anon` SELECT=false; RLS enabled=true; RLS forced=false.
- `rentauto.trip_tracking_sessions`: not in the Realtime publication (not required by this card); authenticated SELECT=true; anon SELECT=false; RLS enabled=true.
- Live SELECT policy `rentauto_location_events_read` is for authenticated and requires an active trip plus guest ownership, vehicle host ownership, or admin role.
- No SQL writes, grants, publication changes, migration, or data reads were performed. This evidence is for the observed shared V1 project only; it is not proof of the separate Coolify target.

**Supabase Realtime documentation checked.** Current Supabase docs for Postgres Changes state that private-schema subscriptions are supported when the table is in the publication and the subscribing role has SELECT; RLS must constrain rows. Official reference: https://supabase.com/docs/guides/realtime/postgres-changes#private-schemas. Changelog scan showed no current Realtime breaking change affecting this usage; the July 2026 Realtime schema lock-down concerns the internal `realtime` schema, not application schemas.

**Exact-head CI.** Code SHA `debd5d211f5bae558c467d5dcda440266c67eb1f`:
- Push run [49314021811](https://github.com/takatakca/rentautoca/actions/runs/49314021811) — SUCCESS 6/6.
- Pull Request run [49314033605](https://github.com/takatakca/rentautoca/actions/runs/49314033605) — SUCCESS 6/6.
- Typecheck and production build passed; 21 test files / 146 tests passed, including the new Realtime regression test. ESLint: 0 errors, 12 existing Fast Refresh warnings. All six PostgreSQL / application jobs passed in both events.

**Public frontend proof limitation this pass.** A fresh browser automation attempt failed before returning a run ID; direct web fetches for apex/www `/healthz`, `/revision.txt`, `/robots.txt` and `/sitemap.xml` reported inaccessible. This is a verifier-path limitation, not evidence of an outage. The latest earlier same-day verified public proof remains apex and www `/healthz=ok`, `/revision.txt=e5ea0bc9fad46a3521d2616ff93eea99211be69a`, matching main. Do not claim this pass refreshed the public frontend proof.

**Remaining blockers / next steps.**
1. Authorized read-only Coolify operator access to verify actual RentAuto app/container SHA, PostgreSQL service/version, volume/network, app→DB mapping and environment-variable names only.
2. Owner-approved PostgreSQL/Auth/API/RPC/Realtime/Storage/Edge architecture. Preserve shared Supabase V1; do not apply candidate migrations there.
3. Real encrypted, scoped production backup with bytes + SHA-256 and restore to a distinct approved isolated target; validate schema/data/roles/RLS/grants/functions/triggers/publications/app smoke. Synthetic CI backup/restore is not a production receipt.
4. Owner/legal approval of privacy policy, terms, retention/fulfilment, authorized vehicle inventory, mobile/accessibility and genuine LC1 with authorized test accounts, vehicle and trip.
5. After release authorization and rollback proof, backend→Edge→frontend deployment; then fresh apex/www health/revision and live Realtime/location acceptance on the approved target.

**Safety.** No production DB read of customer records, write, migration, publication/grant change, backup/restore, Coolify login, secret/config/DNS change, payment, purchase, booking, email, external send, reset, logout, account change, merge or deployment occurred. PR #48 remains draft/unmerged. Full product remains NO-GO LIVE.

## 2026-12-14 — RENTAUTO successor — public proof + backup CI + SEO/legal indexing fixes — production NO-GO

**GitHub state.** Repository `takatakca/rentautoca`; `main` = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`; PR #48 HEAD = `6b0f052ebe4757efccf6d4ca98a77f0ba46097b2`, OPEN / DRAFT / UNMERGED, 166 commits ahead and 0 behind. No merge or deployment.

**Fresh public frontend proof (2026-12-14, read-only).** Four exact URLs loaded successfully, without redirects, errors or authentication barriers. The browser did not expose raw HTTP status codes; no numeric status is asserted:
- `https://rentauto.ca/healthz` → `ok`.
- `https://www.rentauto.ca/healthz` → `ok`.
- Apex and www `/revision.txt` both → `e5ea0bc9fad46a3521d2616ff93eea99211be69a`.
Both domains serve the same full SHA, equal to current `main`. This verifies the public frontend only; PR #48 HEAD is not live.

**Other public audit findings (read-only).** The public Coolify host `coolify.takatak.ca/login` renders a sign-in page; no authenticated browser session/profile was available, no login was attempted, and no Coolify application, database service, volume, environment mapping or container SHA was inspected. The earlier 503 was not reproduced by that public fetch, but operator access remains unavailable. Production `/explore` showed 0 available vehicles. Shared Supabase V1 aggregate counts were cars=0, cars_public=0, accounts=0, trips=0; those counts do not establish the state of the unmapped Coolify database. Production `/privacy` is English-only and draft; `/privacy-center` is 404; `/terms`, `/help`, `/cancellation-policy` remain drafts; production `/sitemap.xml` is 404. No booking/payment/GPS lifecycle is certified.

**PR software corrections added in this pass.**
- Added `public/sitemap.xml` with 10 canonical public marketing URLs and added the canonical sitemap directive to `public/robots.txt`.
- Updated SEO indexing so draft legal pages (`/privacy`, `/terms`, `/insurance`, `/cancellation-policy`, `/help`) and `/privacy-center` are noindex. This is indexing hygiene, not access control.
- Added tests proving sitemap URLs are canonical/unique, draft/private routes are excluded, and robots advertises the sitemap.
- These files are only in PR #48. They do not fix the production main site's current 404 until an approved release; legal content remains draft and is not being promoted.

**Exact-head CI.** Push run [49309334991](https://github.com/takatakca/rentautoca/actions/runs/49309334991) and PR run [49309351276](https://github.com/takatakca/rentautoca/actions/runs/49309351276) both SUCCESS 6/6. Typecheck/build succeeded; 20 test files and 145 tests passed. ESLint: 0 errors and 12 existing Fast Refresh warnings. The 6 jobs include privacy PostgreSQL/RLS, staged outbox SQL/RLS/lease, TAKATAK projection, GPS authorization and backup/restore smoke.

**Synthetic PostgreSQL backup/restore receipt (not production).** Both CI events used two distinct disposable PostgreSQL 16.16 services. PR event archive: custom format, 3,572 bytes, SHA-256 `7fa25a4684b4ab7026e3c240c7c2cb3333439e52822fbefd2bc4623dade34eba`, 10 TOC entries, 2 rows restored with matching fingerprint, RLS=true, one policy/role preserved, SELECT grant preserved, app role sees one permitted row, identity next value 3. Push event archive: SHA-256 `f628532afebd5c7f37e2af36c5c3bab2b8a7c4f44d53c75f185a84d3aed7ed46`, same checks passed. The checksum and archive are ephemeral synthetic CI evidence only. No production data or backup was read, stored, restored or uploaded. The runbook is `docs/POSTGRES_BACKUP_RESTORE_RUNBOOK.md`.

**Remaining gates / next actions.**
1. Obtain authorized read-only Coolify access and confirm RentAuto app, database service, host/port, PostgreSQL major version, volume/network, app-to-database mapping and environment-variable names (never values). A public login page is not operator access.
2. Approve the PostgreSQL/Auth/API/RPC/Realtime/Storage/Edge Function target architecture. Preserve shared Supabase V1; do not apply PR #48 migrations there or to plain PostgreSQL without the approved compatibility plan.
3. After target and encrypted restricted backup destination are approved, capture a real RentAuto-scoped production backup, verify SHA-256/archive listing, and restore to a different isolated instance. Compare schema/data/roles/RLS/grants/functions/triggers/publications and application smoke checks. Keep the dump outside GitHub and Drive; record only non-sensitive receipt metadata.
4. Obtain legal/owner approval for privacy policy, terms, retention and fulfilment workflow; populate real authorized vehicle inventory; then approved backend→Edge→frontend release with rollback.
5. After release, refresh dual-domain health/revision and certify login/OTP/OAuth, host/guest/admin, booking, non-charging checkout, webhook, GPS, cancellation, mobile/accessibility and genuine LC1.

**Safety.** No Coolify login/operator action, production DB read/write, migration, backup, restore, merge, deployment, secret/config/DNS change, payment, purchase, booking, email, external send, reset, logout or account change was performed. PR #48 remains draft/unmerged. Full product remains NO-GO LIVE.

## 2026-12-14 08:55 EST — RENTAUTO successor verification — public frontend LIVE / full product NO-GO

- Repository: `takatakca/rentautoca`; production `main` = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. Main CI run [48330304525](https://github.com/takatakca/rentautoca/actions/runs/48330304525) is completed SUCCESS (3/3).
- PR #48 remains OPEN / DRAFT / UNMERGED. Current PR documentation HEAD before this note was `1776f269783104bf9101bf328c3b65085d42a968`; source-code checkpoint remains `7708237ab9cda0ae76d32fd4736a61894a3693f7`. Compare: 149 ahead / 0 behind. Exact PR-event CI [49301971319](https://github.com/takatakca/rentautoca/actions/runs/49301971319) completed SUCCESS (5/5: typecheck/lint/tests/build, privacy PostgreSQL/RLS, staged outbox SQL/RLS/lease, TAKATAK projection SQL, GPS authorization PostgreSQL). No merge or deployment.
- Fresh read-only public verification: `https://rentauto.ca/healthz` and `https://www.rentauto.ca/healthz` both returned `ok`; both `/revision.txt` endpoints returned exactly `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. Both homepages render the Rentauto title/content. This proves the public frontend is serving current `main`; it does not certify backend or user journeys.
- Read-only Supabase V1 inventory: project `pcjfahhlozsseqqevimi` is ACTIVE_HEALTHY, PostgreSQL 17.6.1.147. Schema `rentauto`: 44/44 tables have RLS enabled; 92 migrations, latest `20261205213209`; 50 total Edge Functions, 24 `rentauto-*` ACTIVE. Critical tables `accounts`, `cars`, `trips`, `vehicle_tracking_devices`, `vehicle_location_events` each contain 0 rows. No privacy/consent tables or migrations are present; `rentauto-privacy-center` is absent; `rentauto-trip-transition` remains v3 (live digest `0ae591d5b270ee31d76f182fbdd0dd260e37d57e3ddffec75fb7d1576408741a`). Ten candidate migrations in PR #48 are not applied to V1. Four RLS-enabled tables without policies (`booking_holds`, `settlement_policy`, `stripe_disputes`, `stripe_webhook_events`) have no anon/authenticated grants; keep this service-only boundary.
- Architecture hold: open [Supabase Exit #556](https://github.com/takatakca/takatak-v1/issues/556) directs non-exempt projects including Rentauto to PostgreSQL on Coolify while preserving V1 Auth until all dependencies are migrated. The current V1 project is shared and is not an approved migration target. Do not apply PR #48 migrations to V1 or to plain PostgreSQL without an approved compatibility architecture.
- Coolify: user reports the control plane is currently returning 503. No Coolify connector surfaced in plugin discovery; Browser tab access requires the originating browser context. No current Coolify app/service/DB mapping, deployed container SHA, coherent backup checksum, or isolated restore receipt was obtained. Do not infer that the public app is down from the Coolify control-plane 503.
- Exact next step: once authorized read-only Coolify access is available, verify the current Rentauto app, PostgreSQL target, persistent volume/network, app-to-DB mapping and environment-variable names; then obtain a scoped backup SHA-256 and isolated restore proof. Confirm whether the target is a Supabase-compatible stack or plain PostgreSQL with separately approved Auth/API/Realtime/Storage/Edge replacements. Only after owner approval and rollback proof: backend migrations → Edge Functions → frontend, followed by fresh dual-domain SHA/health and complete E2E/mobile/LC1.
- No production DB write, migration, Edge deploy, frontend deploy, merge, secret/config/DNS change, payment, purchase, booking, refund, email, external send, logout, reset or account change occurred. BesoinAvocat was not accessed or changed; no Revenu Québec submission. No 100% product certification is claimed.

## 2026-12-14 — Succession follow-up — NO-GO LIVE

**État confirmé sur le candidat.** main reste à e5ea0bc9fad46a3521d2616ff93eea99211be69a. La PR #48 demeure ouverte, brouillon et non fusionnée. Le HEAD de code vérifié avant ce checkpoint documentaire est 7708237ab9cda0ae76d32fd4736a61894a3693f7. La CI PR exacte 49300439686 a réussi 5/5, avec 137 tests sur 20 fichiers, typecheck et build réussis; ESLint a 0 erreur et 12 avertissements Fast Refresh. Le commit documentaire qui suit doit lui-même repasser la CI avant toute décision ultérieure.

**Corrections de code faites sur la branche PR #48.**
- PrivacyCenter.tsx: dépendance React corrigée, types et statuts traduits FR/EN/ES, état d'erreur d'historique distinct d'un historique vide, bouton de réessai, retrait désactivé pendant une opération et texte de demande rendu exact (enregistrée pour examen, sans prétendre qu'un courriel est envoyé).
- rentauto-privacy-center: reconnaissance des clés publiques Supabase SUPABASE_PUBLISHABLE_KEYS, du repli local SUPABASE_PUBLISHABLE_KEY et de l'ancienne SUPABASE_ANON_KEY; une clé publique miroir dans Authorization n'est pas traitée comme un JWT utilisateur; les vrais JWT restent vérifiés. Tests HTTP d'API ajoutés.
- AdminPrivacyRequests.tsx: changement de langue réactif au changement de langue global; test ajouté.

**État du backend Supabase V1 observé en lecture seule.** Projet actif, PostgreSQL 17.6.1.147. Les 44 tables rentauto ont RLS activé; les quatre tables sans politiques restent sans privilèges anon/authenticated et sont réservées au rôle de service. Les cinq tables critiques contrôlées (accounts, cars, trips, vehicle_tracking_devices, vehicle_location_events) ont 0 ligne. Les dix migrations candidates de la PR ne sont pas présentes dans cette base; rentauto-privacy-center n'est pas déployée; rentauto-trip-transition reste en version 3. Aucun avis warning de sécurité/santé ciblant RentAuto n'est ressorti du contrôle filtré. Les journaux montrent 29 lectures REST cars_public réussies (HTTP 200) sur 24 h, dernière à 13:06Z, et aucune invocation de /functions/v1/rentauto-* sur cette période.

**Production et preuve LIVE.** La dernière preuve directe retrouvée dans le checkpoint précédent (commentaire PR 7699714125, 13:00Z) indiquait /healthz 4/4 et /revision.txt égal à e5ea0bc9 sur rentauto.ca et www.rentauto.ca. Dans cette présente passe, le lecteur HTTP n'a pas pu ouvrir ces deux domaines; le hash servi n'a donc pas été rafraîchi ici. Le README cible le runtime Coolify (node server.cjs, port 3000, Include Source Commit in Build). Le workflow MochaHost est uniquement un fallback manuel, conditionné à workflow_dispatch et RENTAUTO_DEPLOY_TARGET=mochahost; aucun lancement manuel n'existe pour le SHA main. Aucun accès direct Coolify n'est disponible dans cette session.

**Décision de sécurité.** L'issue Supabase Exit #556 reste le guide d'architecture: PostgreSQL sur Coolify, en préservant les dépendances Auth/Realtime/Storage et les fonctions; ne pas appliquer les migrations de cette PR à la base Supabase V1 partagée. Aucun déploiement, fusion, écriture DB de production, changement de secret/configuration, paiement, achat, courriel, notification ou déconnexion n'a été effectué.

**À faire, dans l'ordre.**
1. Obtenir un accès opérateur en lecture seule à Coolify et confirmer l'application RentAuto, le service PostgreSQL cible et le SHA réellement servi.
2. Valider l'architecture de migration (Auth, rôles, API, Realtime, Storage, Edge Functions), puis produire une sauvegarde vérifiée SHA-256 et une restauration isolée.
3. Appliquer les migrations candidates uniquement sur le PostgreSQL cible approuvé; vérifier RLS, grants, fonctions, triggers, publications Realtime et données avant de déployer les Edge Functions.
4. Déployer ensuite le frontend depuis un commit exact; vérifier fraîchement /healthz et /revision.txt sur les deux domaines et tester les routes publiques.
5. Certifier login/OTP/OAuth, rôles guest/host/admin, réservation, transition de voyage, tracking GPS, Stripe en mode non facturant, annulation et file d'administration/privacy.
6. Effectuer la QA réelle mobile/accessibilité et le parcours LC1 avec participants et véhicule de test autorisés. Garder la PR en brouillon et non fusionnée tant que les gates d'infrastructure, sauvegarde/restauration et autorisation ne sont pas levés.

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

Status: source candidate CI is green at the pre-documentation SHA; the docs-only candidate needs exact-head CI after this checkpoint. Production, database target and backup/restore are not certified. PR #48 remains deliberately unmerged because its migrations and Edge function require a proven architecture-specific backend release sequence.

Release blockers: authorized Coolify read access; exact target PostgreSQL service and full Auth/API/Storage architecture; Rentauto-specific consistent backup with SHA-256 and isolated restore receipt; exact served SHA/health on both domains; administrative Google Drive enablement; privacy-officer fulfilment/retention review, mobile QA and real LC1 acceptance. Stripe/webhook, SMTP and GPS checks still require authorized operator setup; payment/refund remains separately reserved.

Signed: GPT-6 (textual checkpoint only; not Matt's approval or signature).

---

## 2026-12-12 — Withdrawal reserve and controlled release proposal

Source/proposal SHA 24cde952ad11f0083ee70438d2c86a65d7c1102a. Exact push 49029284339 jobs 5/5 success; SQL logs confirm withdrawal reserve, legacy grant, privacy smoke and concurrency. Ordinary withdrawals 240 global/7 visitor/15 account per minute, hard ceilings 300/10/20. Targeted hard-cap exhaustion remains possible. Retention/release proposal in docs/PRIVACY_RETENTION_RELEASE_PROPOSAL.md is non-operative; no purge. Final docs-head CI evidence in PR48 and Drive AFTER. NO-GO LIVE: topology, backup/restore, Coolify, public exact SHA, retention/fulfilment approval and LC1 remain held. No production mutation, email or reset. Signed: ChatGPT / GPT-6.2 (textual attribution only).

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

## 2026-12-11 — Independent continuation checkpoint — NOT 100% LIVE

Repository: `takatakca/rentautoca`. Current `main`: `e5ea0bc9fad46a3521d2616ff93eea99211be69a` (directly fetched). Main CI [48330304525](https://github.com/takatakca/rentautoca/actions/runs/48330304525) = SUCCESS, all 3 jobs: Typecheck/changed-file lint/tests/build; staged Rentauto outbox SQL/RLS/lease smoke; existing TAKATAK direct trip projection SQL. PR #47 was merged 2026-12-09 at `1e88be415c08a0952b1d6c15adc24a3c69c78c9e`.

### Privacy/GPS implementation remains branch-only

PR [#48](https://github.com/takatakca/rentautoca/pull/48) is OPEN and DRAFT, current head `8f1c6445b747b35a41195c4c2f26a06ad44243fc`. Exact-head PR CI [48012125017](https://github.com/takatakca/rentautoca/actions/runs/48012125017) and push CI [48012115790](https://github.com/takatakca/rentautoca/actions/runs/48012115790) both completed SUCCESS, 5/5 jobs each, including privacy PostgreSQL/RLS and GPS PostgreSQL smoke. GitHub compare against current main reports 83 commits ahead and 7 behind; PR is dirty / `mergeable=false`. Its privacy rights centre, consent ledger, GPS authorization and projection-minimization migrations/Edge changes remain PR content only. No migration or Edge Function is deployed, and the PR must stay unmerged until its branch is reconciled and owner release approval is obtained.

### Production evidence and current limits

- Current probes for `https://rentauto.ca/revision.txt`, `https://www.rentauto.ca/revision.txt`, and the apex/www `/healthz` endpoints did not yield accessible HTTP responses from the available verifier. This does **not** prove a global outage. The presently served production SHA is therefore UNKNOWN / NOT CERTIFIED against current main.
- The last production aggregate recorded in the PR notes is from 2026-12-08, not a fresh measurement today: 0 Rentauto accounts, host roles, cars, approved drivers/hosts, payout-ready Stripe Connect accounts, tracking devices, Stripe webhook events, paid/completed trips, reviews, incidents, disputes or projected orders.
- Issue #41 is closed with reason `not_planned`; this is not LC1 acceptance and does not waive the actual launch gate.
- Google Drive is unavailable: plugin discovery reports Google Drive `DISABLED_BY_ADMIN` and installation `NOT_AVAILABLE`. No Drive write or reauthorization was attempted.

### Status

Source/main CI: verified green. Privacy/GPS code: green exact-head CI on a draft PR, not merged. Production deployment/revision: not independently verified. Database/Auth/backup, privacy operations, provider configuration, mobile, and actual rental lifecycle: not certified. Overall: **NOT 100% LIVE**. No merge, deployment, migration, secret/config change, payment, booking/order, refund, DNS change or external email occurred in this continuation.

---

## 2026-12-08 — latest consent follow-up

Latest code SHA: `39cf10164658420f53cf2a608056f29540737e8d` (the later commits d3403e3 and d6c30b8 moved consent copy initialization before the handler and recorded prior grant → withdrawal distinctly; this SHA adds the same-visitor grant/withdraw regression assertion). PR #48 remains draft. Exact-head CI run #48011865580 (PR) and #48011855414 (push) are queued; earlier full green run #48009293295 predates the anonymous visitor consent chain. No production migration or Edge deployment, no secrets/config changes, no payment. LIVE aggregate remains empty. Actual privacy request fulfilment, mobile QA, SMTP, live release verification and LC1 remain open. Next: inspect all exact-head CI jobs; repair failures; do not merge/deploy without Matt.

## 2026-12-08 — Privacy, consent ledger and projection minimization

Code checkpoint before documentation commits: `6333e9495aa5419ce4554ca54f81302ceba2b569`; main: `209827b8157bf146476f1a188e7464f6df03fb40`; PR #48 remains draft. Current exact-head CI run #48010659794 was queued at last check. Earlier run #48009293295 passed 5/5 on merge candidate 26ccaf8, but it predates anonymous visitor-consent migrations and the latest trilingual consent UI; do not count it as certification of 6333e9495aa5419ce4554ca54f81302ceba2b569.

Implemented on branch only: privacy-rights intake (access/rectification/deletion/portability), receipt/history, admin-only audited status workflow, FR/EN/ES privacy centre and admin queue, consent ledger for anonymous and authenticated visitors (grant/deny/withdraw distinct), fail-closed optional tools until consent write succeeds, and trilingual disclosure of the pseudonymous visitor identifier. Direct Rentauto→TAKATAK order projection minimization removes guest UUID, car ID, trip dates, pickup/return location and full pricing breakdown from shared collectedFields; customerReference is null. Disposable PostgreSQL tests cover these boundaries.

Read-only LIVE aggregate on 2026-12-08: 0 Rentauto accounts, master-linked accounts, host roles, cars/active cars, approved drivers/hosts, payout-ready Connect accounts, active tracking devices, Stripe webhook events (processed or failed), paid/completed trips, reviews, incidents, disputes and projected orders. The live privacy tables and Edge Function are not deployed. No production migration, secret/config change, payment or deployment occurred.

Remaining: exact-head CI; manual privacy-officer fulfilment of actual access/correction/deletion/portability (admin queue records disposition but does not autonomously export/delete); mobile QA; SMTP certification; staged owner-approved migration → Edge Function → frontend rollout and exact live SHA verification; LC1 with two genuinely consenting identities, real host/vehicle, SMS/identity, Stripe test/failure/replay/refund, approved live payment/refund procedure, GPS and completed return/review/settlement. Issue #41 is closed as not planned, but LC1 remains a release gate, not passed. The old HTTP outbox remains intentionally undeployed; direct projection is canonical. See `docs/COMPETITOR_TURO_CANADA.md` for the official competitor snapshot. No merge or deployment without Matt.


## 2026-12-08 — Privacy rights intake staged, not deployed

- 2026-12-08 | ChatGPT | codex/privacy-trilingual-20261207 → PR #48 | staged Loi 25 intake; CI pending/not returned for latest SHA | Added PostgreSQL privacy_requests + append-only receipt events + privacy_consent_events with RLS/service_role-only grants; authenticated rentauto-privacy-center Edge source for submit/list-own/withdraw all optional purposes; FR/EN/ES privacy centre UI, route and policy link; verify_jwt=true; PostgreSQL 16 CI smoke script/job. Latest branch SHA 25f6f3dc9e45a87bde38dd137f45a57d0f87acef. No migration applied and Edge Function not deployed to shared Supabase (live function inventory does not contain rentauto-privacy-center); request fulfillment remains manual; optional consent/trackers still require end-to-end review. SMTP settings cannot be read with available connector; no config/secrets changed. Mobile, LIVE, Turo final comparison and LC1 open | Next: obtain latest CI run and inspect every job; correct issues; add server-side accepted-consent persistence and connect all nonessential tools; complete privacy fulfillment workflow; mobile test; verify SMTP with owner-readable relay settings; stage/production approval then LIVE check; LC1 requires real consenting host/guest and payment/refund authorization

The rights centre accepts authenticated access, rectification, deletion and portability requests; records receipt and history; and records withdrawal of optional analytics, marketing and personalization. It does not automatically export, rectify or erase production data: privacy officer review and fulfilment remain manual. The migration and Edge Function are only in PR #48; live Supabase function inventory confirms the new function is not deployed. The shared Supabase project was not modified. No secrets or SMTP settings were read or changed. Do not claim Loi 25 certification or production availability until migrations/function are approved and deployed and full end-to-end tests pass.

## 2026-12-08 — Loi 25 rights intake staged

- 2026-12-08 | ChatGPT | codex/privacy-trilingual-20261207 → PR #48 | privacy rights intake staged; CI pending | Read Drive audit + WORKLOG/PROJECT_STATUS; added isolated rentauto privacy request, event history and consent audit tables, authenticated Edge endpoint (submit/list/withdraw), trilingual privacy centre route and link, JWT=true config, PostgreSQL 16 privacy migration smoke CI job; no shared DB migration applied, no secrets, no deploy | Verify latest PR head + all CI jobs including privacy SQL smoke; fix any errors; audit pricing_breakdown minimization; finish consent tool wiring, mobile, SMTP, live release and owner-dependent LC1

Important: the migration and Edge Function are committed to the PR branch only. They are NOT applied/deployed to the shared production Supabase project. Request fulfilment remains a manual privacy-officer workflow; submission, receipt, and history are implemented, but actual access/correction/deletion fulfilment is not automated. The optional-consent withdrawal endpoint currently records optional_analytics withdrawal only; GPS authorization remains a separate trip-level control. SMTP, mobile, production deployment and real rental LC1 remain uncertified.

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
