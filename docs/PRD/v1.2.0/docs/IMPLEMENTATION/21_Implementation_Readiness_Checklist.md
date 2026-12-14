# 21 — Implementation Readiness and Phase 0 Checklist

This is the execution gate for the first development phase. It is not a requirement to provision paid services. Local development uses synthetic data and current repository stack.

## 1. Phase 0 entry conditions

- [ ] v1.2.0 package extracted and version recorded in repository.
- [ ] Git working tree clean; current work committed or safely backed up.
- [ ] Root workspace, React/Vite app and FastAPI app build/check successfully.
- [ ] `.env` files remain untracked; `.env.example` contains placeholders only.
- [ ] Python/Node dependency lockfiles are committed and reproducible.
- [ ] Architecture Decision Records and requirement IDs referenced in tickets.
- [ ] No external provider credentials or real user data required.

## 2. Phase 0 deliverables

1. Repository conventions: formatting, lint, type check, tests and CI workflow.
2. Backend modular-monolith skeleton with config validation and health/readiness endpoints.
3. PostgreSQL local development profile and migration tool baseline; SQLite only for isolated unit tests.
4. Initial migration for users, profiles, roles, permissions, sessions and invitation tables.
5. Authentication/session/CSRF skeleton with secure cookie behavior and test fixtures.
6. RBAC dependency and user-ownership query helper.
7. Structured error envelope, request ID, safe logging and audit event foundation.
8. OpenAPI generation and contract snapshot test.
9. Frontend app shell, routing, localization catalog and one Native Mode boolean preference model.
10. Test fixtures for two isolated users and at least learner/admin roles.

## 3. Phase 0 exit criteria

- `pnpm check` passes for web.
- Backend lint, type checks (if configured), unit and integration tests pass.
- PostgreSQL migration applies from empty database and migration status is clean.
- Invitation redemption transaction concurrency test passes.
- Login creates HttpOnly/Secure/SameSite cookie in HTTPS test configuration; CSRF protects mutations.
- Session revocation blocks subsequent requests.
- User A cannot read/update User B profile or any seeded owned resource.
- RBAC denies every ungranted action by default.
- OpenAPI contract snapshot is generated and checked.
- No secrets, `.env`, user data or raw tokens in git.
- README documents exact local startup, tests, migrations and reset procedure.

## 4. Recommended implementation order

| Slice | Work | Depends on | Exit evidence |
|---|---|---|---|
| 0A | Repository quality gates and configuration | Existing repo | Reproducible check commands |
| 0B | PostgreSQL + migrations + data access | 0A | Empty DB migration and rollback/repair rehearsal |
| 0C | Identity, invitation, session, CSRF | 0B | Auth/security integration tests |
| 0D | RBAC, ownership helpers, audit/error envelope | 0C | Role matrix + BOLA tests |
| 0E | Frontend shell, localization, Native Mode | 0A, 0C | ON/OFF E2E and translation coverage |
| 0F | CI, OpenAPI and docs workflow | 0A–0E | CI green; contract snapshot |

## 5. Do not start these before prerequisites

- Social/chat before identity, block, moderation and member authorization are tested.
- AI/speech provider before purpose-specific consent and provider approval.
- Offline sync before server-authoritative progress and idempotency are implemented.
- Competition rewards before XP/reward ledger and anti-replay tests.
- Public registration before age/legal/security/operations approvals.
- Production deployment before provider cost, region, backup, restore and exit review.

## 6. No silent decision rule

If an implementation issue is not covered, record an issue with: affected requirement ID, observed gap, proposed default, product/privacy/cost impact, whether owner approval is required, and test impact. Continue only with a reversible technical default that does not alter confirmed product behavior or legal/privacy promises.
