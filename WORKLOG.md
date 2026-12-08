2026-12-08 | ChatGPT | codex/privacy-trilingual-20261207 → PR #48 | active | Reopened failed privacy PostgreSQL CI: log shows job cancelled during postgres service startup, not a SQL assertion; latest main 209827b, branch c2561a1 (39 ahead), all other CI jobs passed. Revalidating exact SHA, privacy migration/test, GPS, minimization and release gates | Rerun cancelled job; fix verified defects; update all five continuity docs and Drive; keep production/merge gated on owner LC1 and CI
- 2026-12-08 | ChatGPT | codex/privacy-trilingual-20261207 → PR #48 | staged Loi 25 intake; CI pending/not returned for latest SHA | Added PostgreSQL privacy_requests + append-only receipt events + privacy_consent_events with RLS/service_role-only grants; authenticated rentauto-privacy-center Edge source for submit/list-own/withdraw all optional purposes; FR/EN/ES privacy centre UI, route and policy link; verify_jwt=true; PostgreSQL 16 CI smoke script/job. Latest branch SHA 25f6f3dc9e45a87bde38dd137f45a57d0f87acef. No migration applied and Edge Function not deployed to shared Supabase (live function inventory does not contain rentauto-privacy-center); request fulfillment remains manual; optional consent/trackers still require end-to-end review. SMTP settings cannot be read with available connector; no config/secrets changed. Mobile, LIVE, Turo final comparison and LC1 open | Next: obtain latest CI run and inspect every job; correct issues; add server-side accepted-consent persistence and connect all nonessential tools; complete privacy fulfillment workflow; mobile test; verify SMTP with owner-readable relay settings; stage/production approval then LIVE check; LC1 requires real consenting host/guest and payment/refund authorization

- 2026-12-08 | ChatGPT | codex/privacy-trilingual-20261207 → PR #48 | privacy rights intake staged; CI pending | Read Drive audit + WORKLOG/PROJECT_STATUS; added isolated rentauto privacy request, event history and consent audit tables, authenticated Edge endpoint (submit/list/withdraw), trilingual privacy centre route and link, JWT=true config, PostgreSQL 16 privacy migration smoke CI job; no shared DB migration applied, no secrets, no deploy | Verify latest PR head + all CI jobs including privacy SQL smoke; fix any errors; audit pricing_breakdown minimization; finish consent tool wiring, mobile, SMTP, live release and owner-dependent LC1

- 2026-12-05 | Taktak | codex/rentauto-resume-audit-20261205 → PR #46 | CI pending | Verified main 86aa49f, CI 47590285308, exact two-domain Coolify receipt, zero active inventory and LC1 blockers; appended audit + five continuity files; no runtime/DB/payment/secrets changed | Wait for PR #46 CI; then keep LC1 blocked until real consenting host/guest and approved LIVE payment/refund procedure

# Work log

- 2026-12-05 | Codex | codex/rentauto-release-20261205 | blocked on first real rental | Verified public baseline e7e24b9 and zero active cars/trips, corrected calendar failure handling and Coolify instructions | Verify CI and public revision, then execute LC1 with a real host, car and renter

- 2026-11-07 | Codex — ChatGPT Work | codex/sequential-release-20261107 | PR #43 merged; source verified | Integrate PR42, stamp uncached build revision, reconcile lockfile and retire obsolete MochaHost auto-trigger; five continuity files updated | Validate exact CI, deploy existing Coolify target and record public SHA; LC1 remains open

Newest first, one line per piece of work. Rule: `AGENTS.md` › Work log rule.
Format: `YYYY-MM-DD | agent | branch → PR | status | what | next step`

- 2026-10-16 | ChatGPT | main | done (CI pending) | Promote full ESLint from advisory to release-blocking after zero-error proof; add CI regression, update five handoff docs | Verify new CI and SHA live, continue LC1 real acceptance

- 2026-10-16 | ChatGPT | main | done (CI pending) | Remove final 6 full lint errors from concierge, AI gateway and preview auth broker, update handoff | Verify actual global lint and deploy SHA, then enforce full lint, continue LC1

- 2026-10-16 | ChatGPT | main | done (CI pending) | Fix first historical ESLint source errors with typed host/voice/compare/ui/auth/Tailwind implementations; update handoff | Confirm CI and deploy, finish remaining lint debt and LC1

- 2026-10-16 | ChatGPT | main | done (CI pending) | Repair GitHub main-push changed-file lint, add regression, update handoff | Verify actual changed TS lint and live SHA, continue LC1

- 2026-10-16 | ChatGPT | main | done (CI/deploy pending) | Block accidental external TAKATAK duplicate sync without explicit backend independent-store approval; add pure tests; update all five handoff docs | Verify CI/live SHA, reconcile #39; continue LC1

- 2026-10-16 | ChatGPT | main | done (CI/deploy pending) | Confirm shared Supabase includes TAKATAK V1 Prisma migrations, add real-SQL isolated direct projection tests and refresh all handoff docs | Verify CI and SHA; retire redundant HTTP transport; continue LC1 acceptance

- 2026-10-15 | ChatGPT | main | done (CI pending) | Fix PL/pgSQL AS $ delimiter after actual PostgreSQL staging test failed; add exact delimiter test and record live release baseline | Re-run SQL CI; confirm next validated MochaHost live SHA before declaring release

- 2026-10-15 | ChatGPT | main | done (CI pending) | Fix outbox kill-switch claim and legacy TAKATAK identity mapping; add full PostgreSQL regression smoke, update five continuity docs | Verify CI/deploy; stage-only SQL not applied to production

- 2026-10-15 | ChatGPT | main | done (CI pending) | Add disposable PostgreSQL 16 smoke job exercising staged outbox SQL, RLS, gated events, lease acknowledgements and retries; update five continuity docs | Inspect CI result and correct SQL; no backend rollout before staging and receiver reconciliation

- 2026-10-15 | ChatGPT | main | done (CI pending; backend staging only) | Add gated Rentauto-only outbox SQL, fenced claim/ack sender and contract tests, update five handoff files | Verify CI and frontend deploy; stage-run SQL and reconcile issue #39 before backend enable

- 2026-10-15 | ChatGPT | main | done (CI/deploy pending) | Verified TAKATAK receiver source, hardened undeployed Rentauto outbox sender against redirect/off-domain/false 2xx acknowledgements, unit tests, all five handoff files | Verify new commit CI and frontend deploy, continue staging-scoped outbox reconciliation #39

- 2026-10-15 | ChatGPT | main | done (CI pending) | Add fail-closed shared-Supabase migration safety check to CI; synchronize five handoff docs | Check new CI and deploy, resolve SSH #40 with operator, continue reconciliation #39

- 2026-10-14 | ChatGPT | main | blocked: hosting SSH exec issue #40 | Feature/fix CI green at 32d615164bf09f0c6778bccb7b6c340fd0f2972b; deploy failed before activation; last live 98969f648124 | Fix MochaHost remote command permissions, deploy latest SHA; independently continue issue #39

- 2026-10-14 | ChatGPT | main | done (CI/deploy pending) | Added bounded retry and SHA-256 validation for intermittent MochaHost upload failures | Verify live revision after CI and deploy; operator intervention if SSH exec remains unavailable

- 2026-10-14 | ChatGPT | main | done (CI/deploy pending) | Updated TAKATAK direct projection and schema compatibility documentation after live readback | Continue #39 only after receiver contract validation

- 2026-10-14 | ChatGPT | main | done (CI/deploy pending) | Corrected misleading cross-border data geography and retention statements in privacy copy; added tests | Verify CI/deploy; continue integration #39

- 2026-10-14 | ChatGPT | main | done (CI/deploy pending) | Hardened OAuth/login redirect parser against backslash and malformed URL redirect attacks; added tests | Verify CI/deploy then continue #39

- 2026-10-14 | ChatGPT | main | done (CI/deploy pending) | Fixed live account_roles auth lookup and per-product private-route gate, added regression tests | Verify latest release SHA, continue #39 and LC1

- 2026-10-14 | ChatGPT | main | done | Established canonical five-file agent handoff and CI continuity tests; audited actual shared TAKATAK schema | Continue #39 with isolated rentauto-schema implementation; do not run stale migration

- 2026-10-14 | ChatGPT | main → direct commit | done (CI/deploy succeeded, SHA 98969f648124fac7eb4dc54e14158451246bf72a) | Prevent prune from deleting active or PREVIOUS MochaHost Passenger release; add regression coverage | Verify production health SHA after CI and deploy

- 2026-10-14 | ChatGPT | main → direct commit | done (CI passed; release pipeline triggered) | Added SEO noindex for private, saved-concierge, and unknown routes; corrected MochaHost release-pointer and TAKATAK architecture docs | Review GitHub CI/deploy statuses; validate complete LC1 rental journey separately
- 2026-10-08 | claude (owner setup) | default branch | done | Added the work log rule, this log and the stop reminder | every agent follows AGENTS.md › Work log rule
