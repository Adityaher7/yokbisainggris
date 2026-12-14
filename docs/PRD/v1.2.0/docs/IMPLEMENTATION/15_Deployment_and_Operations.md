# 15 — Deployment and Operations

## 1. Environments

- `local`: developer machine; synthetic data only; debug enabled; no production secrets.
- `test`: automated CI; ephemeral database; provider adapters mocked; no real user data.
- `staging`: production-like configuration; anonymized/synthetic data; migration/restore rehearsal.
- `production`: private Alpha then public only after release gates; debug off; HTTPS; restricted admin access.

Never copy production user data into local development. Environment secrets are injected at runtime and never committed.

## 2. Deployment sequence

1. Build immutable frontend/backend artifacts with version/commit metadata.
2. Run tests, dependency/secret scans and migration validation.
3. Take backup before destructive migration.
4. Apply backward-compatible migration.
5. Deploy backend; verify `/health` and `/ready`.
6. Deploy frontend assets.
7. Run smoke tests for auth, content read and lesson attempt.
8. Observe errors/latency/jobs; roll back application if thresholds breached.
9. Run data backfill separately with checkpoint and resume support.

## 3. Health and monitoring

`/health` reports process liveness only and contains no sensitive details. `/ready` checks required dependencies and is restricted to monitoring. Metrics/logs must not include password, session token, reset token, AI prompt body, message body, raw audio or private provider response.

Alerts: repeated 5xx, auth abuse, DB connection exhaustion, background job backlog, backup failure, storage threshold, provider budget threshold, unusual reward issuance, sync rejection spike.

## 4. Backup and recovery

- Automated encrypted database backup on a schedule supported by selected provider; target daily for Alpha.
- Separate encrypted backup for private media/object metadata where applicable.
- Retention baseline 30 days, subject to legal review/provider capability.
- Restore drill before Alpha and after material DB/storage architecture changes.
- Verify row counts, constraints, media access, session revocation, deletion tombstones and audit integrity after restore.
- Recovery targets: RPO ≤24h, RTO ≤8h initial Alpha objective.

## 5. Rollback and feature flags

Feature flags can disable AI, speech, feed, competition, social chat or offline sync independently. Disablement must not delete data or break core learning. Database migrations should be expand/contract: deploy additive schema, backfill, switch code, then remove old schema in a later release. Do not roll back destructive migrations without tested recovery.

## 6. Cost and provider operations

Before enabling provider: verify current price, free quota, terms, data retention, training policy, region, DPA availability, cancellation and export path. Set hard monthly cap, per-user quota, alert thresholds and kill switch. If provider pricing/terms change, disable or reapprove before charges or data handling changes.

## 7. Operational runbooks required before Alpha

- Deploy/rollback.
- DB backup/restore.
- Account compromise and session revocation.
- Suspected data exposure.
- AI provider disablement and data deletion request.
- Content takedown/copyright claim.
- User report and appeal.
- Queue backlog and failed job replay.
- Account export/deletion failure.
- Lost/revoked invitation and admin recovery.
