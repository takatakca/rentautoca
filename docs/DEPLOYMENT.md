## 2026-12-25 — PR #54 consent counter (Lane C3)

Checked PR code SHA `e0bc18ee5b8a48677e626d6b4ea1d42f05a00462`, main `971e214a6161665230d2e26aa0ac06e049a10066`. Nothing deployed or applied. Live release not checked in this pass. Production backup and restore proof still required before applying the migration.

## 2026-12-20 — PR #48 browser setup and release evidence

- The source candidate for comparison was `10cd56c3027434827ef09799856aa3762a84406d`. The latest prior browser job stopped during npm dependency installation. The browser workflow now uses the same frozen-install peer-dependency mode as the passing app job, uses that mode for the pinned Playwright setup, and points the test build at loopback. The corrected install and production build both passed on `9f684b8a`. The pinned Playwright then refused Ubuntu 26.04. The browser job uses Ubuntu 24.04, which the pinned release supports.
- The current main observed for this fix was `c2e7bf2dcef934676dd1089796464b182be10e85`. The branch integrates main; the shared SEO registry protects draft indexing and serves real 404 responses. Exact checks for the integrated tree are pending. The fresh-DB smoke stopped at the first REVOKE because the preceding function definition lacked its terminator. Three baseline definitions and one draft replacement had this issue. All four statements are terminated now. The five baseline body fingerprints match their originals.
- Free-standing public proof of this branch and the Rentauto production backup, isolated restore, release SHA and real lifecycle remain outstanding. On `84b34176` the isolated fresh database, booking concurrency and DST parity passed. The browser reached the page and reproduced a skip-link order defect. The application shell now places that link before the privacy and language controls, and standalone routes keep the same controls.

Signed — Codex, status attribution.

## 2026-12-14 — Realtime schema correction candidate CI — production NO-GO

## 2026-12-14 — Public production verified; candidate not deployed

**Fresh read-only browser receipt:** both `https://rentauto.ca/healthz` and `https://www.rentauto.ca/healthz` returned `ok`; both `/revision.txt` returned `e5ea0bc9fad46a3521d2616ff93eea99211be69a`; both homepages loaded without redirects. Run 47b215af-c3ec-454a-a3bb-a935752b12c9. The candidate branch SHA `f6f1b5f0` is not public.

**Candidate CI:** HEAD `f6f1b5f05c1fda0bd54a213064c2d2b396ec0289`; push 49328927321 SUCCESS 6/6; PR 49328942683 SUCCESS 6/6. 159 tests/24 files, TypeScript, Edge source parity, lint and Vite build pass. Synthetic PostgreSQL backup/checksum/isolated restore job passed, but this is not a production backup receipt.

**GPS candidate:** LIVE only when source timestamp is valid, not future and ≤120 seconds old; UI rechecks every 5 seconds and queries every 60 seconds. Otherwise LAST KNOWN. Ingest requires explicit timezone-aware `recorded_at`; no receipt-time fallback. This is candidate code only until approved backend/Edge deployment.

**NO-GO:** Coolify target/app/DB mapping, approved Supabase-compatible architecture, real encrypted backup + isolated restore, legal/insurance approval, authorized supply and LC1 remain outstanding. PR #48 OPEN/DRAFT/UNMERGED. No merge or deployment.

**Code commit:** `debd5d211f5bae558c467d5dcda440266c67eb1f` on PR #48 feature branch. Changed `LiveLocationCard` Realtime subscription to schema `rentauto`, table `vehicle_location_events`, trip filter unchanged. Added component test and updated tracking lifecycle documentation.

**Fresh shared V1 metadata (read-only):** project ACTIVE_HEALTHY PostgreSQL 17.6.1.147; `rentauto.vehicle_location_events` is in `supabase_realtime`, authenticated SELECT allowed, anon SELECT denied, RLS enabled; active-trip guest/host/admin policy. No production SQL write/grant/publication change.

**Exact CI:** push [49314021811](https://github.com/takatakca/rentautoca/actions/runs/49314021811) and PR [49314033605](https://github.com/takatakca/rentautoca/actions/runs/49314033605) both SUCCESS 6/6. 146 tests / 21 files; typecheck and build pass; ESLint 0 errors / 12 Fast Refresh warnings.

**Public frontend:** fresh apex/www reads could not be obtained this pass (browser automation failed before run ID; direct fetcher marked endpoints inaccessible). Do not interpret as outage. Earlier same-day proof remains apex/www healthz=ok and revision=e5ea0bc9, matching main. No deployment occurred; code candidate is not live.

**Still NO-GO:** Coolify operator mapping; approved PostgreSQL/Auth/API/Realtime/Storage/Edge architecture; real production encrypted backup + isolated restore; legal approval, authorized inventory, mobile/accessibility and genuine LC1. PR #48 remains OPEN/DRAFT/UNMERGED. No production write, migration, publication/grant change, backup/restore, merge or deployment.

## 2026-12-14 — Public main proof, candidate sitemap/noindex, backup CI — production NO-GO

**Fresh public main proof:** apex/www `/healthz` both body `ok`; apex/www `/revision.txt` both full SHA `e5ea0bc9fad46a3521d2616ff93eea99211be69a`; no redirects or load errors. Browser did not expose raw HTTP status. This matches main, not PR #48.

**Public audit:** Coolify host `/login` sign-in page loads, but no authenticated session or app/DB mapping. Production explore has zero available vehicles; shared Supabase V1 aggregate counts are cars=0, cars_public=0, accounts=0, trips=0 (not evidence about unmapped Coolify DB). Production privacy is English-only draft; privacy-center and sitemap are 404; terms/help/cancellation are drafts.

**PR #48 candidate:** HEAD `6b0f052ebe4757efccf6d4ca98a77f0ba46097b2`; OPEN/DRAFT/UNMERGED; 166 ahead / 0 behind. Added 10-URL canonical `public/sitemap.xml`, robots sitemap directive, and noindex for draft legal routes plus privacy center. Not deployed to main. Legal copy remains draft.

**Exact-head CI:** push [49309334991](https://github.com/takatakca/rentautoca/actions/runs/49309334991) and PR [49309351276](https://github.com/takatakca/rentautoca/actions/runs/49309351276) SUCCESS 6/6; 145 tests / 20 files; typecheck/build pass; ESLint 0 errors / 12 warnings. Backup/restore smoke passed on two disposable PostgreSQL 16.16 services; PR archive 3,572 bytes, ephemeral SHA-256 `7fa25a4684b4ab7026e3c240c7c2cb3333439e52822fbefd2bc4623dade34eba`, 10 TOC entries, 2 rows, RLS=true, policy/grant preserved, app sees one row, identity next value 3. Push archive SHA `f628532afebd5c7f37e2af36c5c3bab2b8a7c4f44d53c75f185a84d3aed7ed46`. Synthetic only; no production backup/restore.

**Still blocked:** operator-approved Coolify mapping; PostgreSQL/Auth/API/Realtime/Storage/Edge architecture; real encrypted production backup and isolated restore; legal approval; real inventory; approved release/rollback; mobile/accessibility and LC1. No production DB operation, backup, restore, migration or deployment occurred. Preserve shared Supabase V1.

## 2026-12-14 08:55 EST — RENTAUTO successor verification — public frontend LIVE / full product NO-GO

- Repository: `takatakca/rentautoca`; production `main` = `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. Main CI run [48330304525](https://github.com/takatakca/rentautoca/actions/runs/48330304525) is completed SUCCESS (3/3).
- PR #48 remains OPEN / DRAFT / UNMERGED. Current PR documentation HEAD before this note was `1776f269783104bf9101bf328c3b65085d42a968`; source-code checkpoint remains `7708237ab9cda0ae76d32fd4736a61894a3693f7`. Compare: 149 ahead / 0 behind. Exact PR-event CI [49301971319](https://github.com/takatakca/rentautoca/actions/runs/49301971319) completed SUCCESS (5/5: typecheck/lint/tests/build, privacy PostgreSQL/RLS, staged outbox SQL/RLS/lease, TAKATAK projection SQL, GPS authorization PostgreSQL). No merge or deployment.
- Fresh read-only public verification: `https://rentauto.ca/healthz` and `https://www.rentauto.ca/healthz` both returned `ok`; both `/revision.txt` endpoints returned exactly `e5ea0bc9fad46a3521d2616ff93eea99211be69a`. Both homepages render the Rentauto title/content. This proves the public frontend is serving current `main`; it does not certify backend or user journeys.
- Read-only Supabase V1 inventory: project `pcjfahhlozsseqqevimi` is ACTIVE_HEALTHY, PostgreSQL 17.6.1.147. Schema `rentauto`: 44/44 tables have RLS enabled; 92 migrations, latest `20261205213209`; 50 total Edge Functions, 24 `rentauto-*` ACTIVE. Critical tables `accounts`, `cars`, `trips`, `vehicle_tracking_devices`, `vehicle_location_events` each contain 0 rows. No privacy/consent tables or migrations are present; `rentauto-privacy-center` is absent; `rentauto-trip-transition` remains v3 (live digest `0ae591d5b270ee31d76f182fbdd0dd260e37d57e3ddffec75fb7d1576408741a`). Ten candidate migrations in PR #48 are not applied to V1. Four RLS-enabled tables without policies (`booking_holds`, `settlement_policy`, `stripe_disputes`, `stripe_webhook_events`) have no anon/authenticated grants; keep this service-only boundary.
- Architecture hold: open [Supabase Exit #556](https://github.com/takatakca/takatak-v1/issues/556) directs non-exempt projects including Rentauto to PostgreSQL on Coolify while preserving V1 Auth until all dependencies are migrated. The current V1 project is shared and is not an approved migration target. Do not apply PR #48 migrations to V1 or to plain PostgreSQL without an approved compatibility architecture.
- Coolify: user reports the control plane is currently returning 503. No Coolify connector surfaced in plugin discovery; Browser tab access requires the originating browser context. No current Coolify app/service/DB mapping, deployed container SHA, coherent backup checksum, or isolated restore receipt was obtained. Do not infer that the public app is down from the Coolify control-plane 503.
- Exact next step: once authorized read-only Coolify access is available, verify the current Rentauto app, PostgreSQL target, persistent volume/network, app-to-DB mapping and environment-variable names; then obtain a scoped backup SHA-256 and isolated restore proof. Confirm whether the target is a Supabase-compatible stack or plain PostgreSQL with separately approved Auth/API/Realtime/Storage/Edge replacements. Only after owner approval and rollback proof: backend migrations → Edge Functions → frontend, followed by fresh dual-domain SHA/health and complete E2E/mobile/LC1.
- No production DB write, migration, Edge deploy, frontend deploy, merge, secret/config/DNS change, payment, purchase, booking, refund, email, external send, logout, reset or account change occurred. BesoinAvocat was not accessed or changed; no Revenu Québec submission. No 100% product certification is claimed.

## 2026-12-14 — Deployment gate refresh — NO-GO LIVE

- Production runtime is documented as Coolify (node server.cjs, port 3000); the current Coolify application and container SHA could not be inspected directly in this session.
- Main remains e5ea0bc9fad46a3521d2616ff93eea99211be69a. Previous direct checkpoint 13:00Z recorded apex and www /healthz 4/4 and /revision.txt at e5ea0bc9; current HTTP reader could not reopen either domain, so no new served-SHA proof is claimed.
- Supabase V1 remains active and is not the target for the candidate migrations. The ten candidate migrations are absent there; privacy-center Edge Function absent; trip-transition remains v3.
- The MochaHost workflow is a manual rollback only: requires workflow_dispatch, confirm_mochahost=true and RENTAUTO_DEPLOY_TARGET=mochahost. No manual run for main SHA was found. Do not use it for the Coolify production target.
- Release order after approval: Coolify topology and target confirmation; verified backup + isolated restore; approved PostgreSQL/Auth/Realtime/Storage architecture; migrations; Edge Functions; frontend; fresh dual-domain health/revision; complete E2E + mobile/LC1.
- No merge or deployment in this pass. PR #48 remains draft/open/unmerged. No production DB write, secret/config change, payment, email or external send.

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

Current deployment disposition: no new deployment was run. Public DNS resolution failed locally for apex and www before any HTTP response; web probes were also inaccessible. Do not interpret this as proof of an origin outage. No current HTTP status, cache header, response hash, source revision, container/image digest, health payload or deployment timestamp is available.

Historical records: 2026-11-07 notes identify Coolify app id 24 / UUID rcsnisdtwllynxnoce6cehll; 2026-12-05 receipt identifies 86aa49f80557c43317437ad39336ca90ee5ad43c on apex and www. They are stale relative to current main and candidate; revalidate in Coolify before using the app id or treating the SHA as live.

Do not deploy yet: confirm the real Coolify resource and DB service, target architecture, schema/migration inventory, backup SHA-256 and isolated restore. Determine whether the target is a self-hosted Supabase-compatible stack or plain PostgreSQL with separately approved Auth/API/RPC/Storage. Stage backend migrations and matching Edge/API changes before frontend. Preserve previous compatible artifact and a tested rollback. After an approved rollout, collect uncached /revision.txt, /healthz, homepage and functional evidence for both apex and www. Do not invoke the legacy MochaHost manual workflow as a substitute.

No production-side operation occurred in this pass.

Signed: GPT-6 (textual release status only; no deployment receipt asserted).

---

## 2026-12-12 — Controlled release and retention proposal

Canonical proposal: docs/PRIVACY_RETENTION_RELEASE_PROPOSAL.md at 24cde952ad11f0083ee70438d2c86a65d7c1102a. Source push CI jobs 49029284339 5/5 success. Final docs-head CI evidence in PR #48 and Drive AFTER. No LIVE certification. Before any release verify actual Coolify/PostgreSQL topology and target-specific checksum/isolated restoration receipt; apply only reviewed dependency-ordered migrations and matching Edge functions before frontend promotion, exclude obsolete issue #39 migration, retain previous compatible artifact, verify exact main and uncached revision/health on apex and www. Never reset or restore shared database blindly. No retention purge or approval implied. Privacy officer/LC1/payment/code/secret/signature holds remain. No production mutation or email. Signed: ChatGPT / GPT-6.2 (textual attribution only).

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
