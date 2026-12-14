## 2026-12-14 — Latest exact-head CI receipt

PR #48 HEAD `6b0f052ebe4757efccf6d4ca98a77f0ba46097b2`; push [49309334991](https://github.com/takatakca/rentautoca/actions/runs/49309334991) and PR [49309351276](https://github.com/takatakca/rentautoca/actions/runs/49309351276) both SUCCESS 6/6.

PR backup/restore output: PostgreSQL 16.16 source and restore; custom archive 3,572 bytes; SHA-256 `7fa25a4684b4ab7026e3c240c7c2cb3333439e52822fbefd2bc4623dade34eba`; 10 TOC entries; 2 restored rows with matching fingerprint; RLS=true; one policy and role preserved; SELECT grant preserved; app role sees one permitted row; identity next value 3. Push run passed with its own ephemeral SHA-256 `f628532afebd5c7f37e2af36c5c3bab2b8a7c4f44d53c75f185a84d3aed7ed46`.

This is synthetic CI-only evidence, not a production backup or Coolify restore. No production data was read or stored.

# RentAuto — PostgreSQL backup and isolated-restore runbook

Status: PREPARATION ONLY / NO PRODUCTION BACKUP RECEIPT / NO-GO LIVE

## What CI now proves

The `backup-restore-smoke` GitHub Actions job uses two separate disposable PostgreSQL 16 service containers:

- source: loopback port 5432, database `rentauto_backup_ci`;
- restore: loopback port 5433, new database `rentauto_restore_ci`.

The smoke creates synthetic RentAuto rows, a sequence, an RLS policy and a role grant; creates a custom-format `pg_dump`; writes and checks a SHA-256 sidecar; validates the archive with `pg_restore --list`; restores into a distinct empty database on the second PostgreSQL service; and compares row fingerprints, row count, RLS, policy role, grant, RLS-visible rows and the next identity value.

The script hard-fails unless both hosts are exactly `127.0.0.1`, the source and restore ports are exactly 5432 and 5433, and the database names are exactly the disposable CI names. It refuses to drop or overwrite an existing restore database. This is deliberately not a production backup script.

A green job proves that the archive/restore method works on a synthetic PostgreSQL 16 fixture. It does NOT prove that RentAuto production has a current backup, that Coolify's database is PostgreSQL 16, that the production schema is compatible, or that a real production restore has succeeded. No production data is copied into CI, GitHub artifacts or Drive.

## Operator preflight — blocked until Coolify read-only access and target approval

1. Confirm the real RentAuto Coolify application, current deployed source/container SHA, PostgreSQL service, database name, host, port, major version, persistent volume, network, TLS mode and app-to-database mapping. Record environment-variable names only; never put values or passwords in notes.
2. Confirm the database is a RentAuto-scoped database and not the shared TAKATAK Supabase V1 project `pcjfahhlozsseqqevimi`. Do not apply this PR's Supabase migrations to V1 or to standalone PostgreSQL without an approved Supabase-compatible/Auth/API/Realtime/Storage architecture.
3. Confirm an isolated restore target on a different service/instance with a distinct host/port and empty database. It must not share the production persistent volume. Use the same PostgreSQL major version as the source for the first restore rehearsal.
4. Confirm the backup destination is approved, encrypted at rest, access-restricted, outside the Git repository and outside general-purpose Drive. A database dump may contain personal, identity, financial, location and trip data. Do not upload it as a GitHub Actions artifact or put it in GitHub/Drive notes.

## Production-scoped backup capture — only after the above gates are cleared

Use the operator-approved secure terminal and secret manager. Do not paste connection strings or secret values into chat or logs. Set connection parameters through protected environment variables or a protected `.pgpass` file with mode 0600.

Example command sequence (not executed in this task):

```bash
umask 077
BACKUP_DIR=/approved/encrypted/backup/location
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
mkdir -p "$BACKUP_DIR"
pg_dump --format=custom --file "$BACKUP_DIR/rentauto-$STAMP.dump" "$PGDATABASE"
sha256sum "$BACKUP_DIR/rentauto-$STAMP.dump" > "$BACKUP_DIR/rentauto-$STAMP.dump.sha256"
sha256sum --check "$BACKUP_DIR/rentauto-$STAMP.dump.sha256"
pg_restore --list "$BACKUP_DIR/rentauto-$STAMP.dump" > "$BACKUP_DIR/rentauto-$STAMP.toc"
```

Do not use `--clean`, `--create`, or a command that targets the live database for restore. The archive is database-scoped; database roles and cluster-global objects are separate. Because Coolify may host other apps on the same PostgreSQL cluster, do not indiscriminately export or restore all cluster roles/tablespaces. Build a reviewed allow-list of required RentAuto roles, create corresponding least-privilege roles in the isolated target without copying password hashes, and verify ACL ownership and grants after restore.

## Isolated restore rehearsal — never restore over production

1. Create a new empty database on the separately approved restore instance; verify its host, port, cluster identity and database name differ from production.
2. Recreate only the reviewed RentAuto role names and required memberships in the isolated instance. Keep passwords and secrets in the approved secret manager; use temporary credentials scoped to the rehearsal.
3. Restore the custom archive into that new database with `pg_restore --exit-on-error --single-transaction`. Do not use `--clean`; do not point `pg_restore` at a production host.
4. Compare source and restored schema fingerprints, extensions, tables, row counts, identity/serial sequences, primary/foreign/check constraints, indexes, functions, triggers, RLS enablement, policies, grants, role memberships, publications and application connectivity. For sensitive data, compare aggregate counts/hashes only; do not export row contents into logs.
5. Run read-only app smoke tests against the isolated restore. Do not send email, invoke payment providers, issue webhooks, ingest real GPS, or expose restored personal data.
6. Record a receipt containing UTC timestamps, source/target instance identifiers (non-secret), PostgreSQL versions, database scope, archive byte size, SHA-256, restore duration, validation results, failed checks and operator identity. Keep only this metadata in GitHub/Drive notes; keep the encrypted dump in the approved restricted backup store.
7. Preserve the prior production artifact and documented rollback/forward-fix plan. Never reset or restore a shared database blindly.

## Required production evidence before migration

- Coolify app/service/volume/network and exact runtime/database mapping confirmed.
- Source database scope and major version verified.
- Approved encrypted backup artifact identity, UTC capture time, byte size and SHA-256 verified.
- Archive listing succeeds and SHA-256 check succeeds.
- Restore completed into a separate isolated PostgreSQL instance/database.
- Schema/data/roles/RLS/grants/functions/triggers/publications and application smoke checks pass.
- Recovery duration and rollback plan recorded.
- Matt/operator architecture approval and required access are present.

## Current blockers

- Coolify control plane/access is operator-gated and previously reported as HTTP 503; no live Coolify resource or database mapping has been read in this task.
- No production backup artifact, checksum or isolated-restore receipt was found in the RentAuto Drive audit or the accessible Drive search results.
- The connected Supabase V1 project is shared TAKATAK Auth infrastructure, not an approved RentAuto migration target.
- Therefore no production backup, production restore, migration, deployment or secret operation was attempted. The CI fixture is preparation evidence only.
