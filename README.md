# RENTAUTO.CA

Peer-to-peer vehicle rental marketplace for Canada, integrated with GROUPE TAKATAK identity services while keeping Rentauto rental operations, trips, vehicles, payments, tracking and host workflows independently scoped.

## Production

- Public site: `https://rentauto.ca`
- Source of truth: this GitHub repository
- Production branch: `main`
- Frontend: React + TypeScript + Vite
- Production runtime: Coolify, running `node server.cjs` on port 3000
- Shared identity/backend: TAKATAK Supabase
- Payments and host payouts: Stripe / Stripe Connect

## Local development

Requirements: Node.js 22 and npm.

```bash
npm install --legacy-peer-deps
npm run dev
```

Before opening a pull request, run:

```bash
npm run typecheck
npm run qa:edge-sources
npm test
npm run build
npm run lint
```

## Deployment model

Rentauto CI validates typecheck, Edge Function source parity, lint, tests, the production build and both PostgreSQL suites. After the exact main commit passes CI, deploy it through the existing Rentauto application in Coolify with **Include Source Commit in Build** enabled.

Verify `/healthz` returns `ok` and `/revision.txt` returns the exact main SHA on both `rentauto.ca` and `www.rentauto.ca`. Open the public vehicle search to check the client experience. The production receipts and rental acceptance procedure are in [the deployment log](docs/DEPLOYMENT.md) and [the LC1 runbook](docs/LC1_RUNBOOK.md).

The MochaHost workflow is reserved for an explicitly approved manual fallback. Its Passenger probes and release pointer apply only to that host.

## Architecture boundaries

RENTAUTO is an independent application under GROUPE TAKATAK.

- TAKATAK is the master identity authority.
- A TAKATAK login does not silently opt a person into RENTAUTO; explicit Rentauto authorization/consent is required.
- Rentauto owns rental-domain operational truth: vehicles, availability, trips, booking holds, tracking, incidents and host operations.
- Pricing, taxes, booking holds and payment state are server-authoritative.
- Stripe webhooks are idempotent and transactional.
- Browser clients never receive service-role, Stripe secret or tracking-provider credentials.

## Supabase Edge Functions

Canonical production function names use the `rentauto-*` prefix. See `docs/EDGE_FUNCTIONS.md` for the current function inventory and authentication rules.

## Important production files

- `.github/workflows/ci.yml` — validation pipeline
- `.github/workflows/deploy-mochahost.yml` — manual MochaHost fallback
- `supabase/config.toml` — Edge Function JWT policy
- `supabase/migrations/` — database authority and security changes
- `docs/EDGE_FUNCTIONS.md` — Edge Function runtime guide
- `docs/MOCHAHOST_DEPLOYMENT.md` — legacy hosting notes
