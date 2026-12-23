---
trigger: model_decision
description: Apply whenever designing SQLAlchemy models, PostgreSQL schema, Alembic migrations, indexes, constraints, or database operations.
---

# Database and Alembic Rules

- Read the active PRD Physical Data Model, Physical Schema Dictionary, and Database Migration
  Strategy before schema work.
- Use PostgreSQL, snake_case, UUID primary keys, and UTC timestamptz as specified.
- Add indexes for foreign keys used in ownership filtering and documented query paths.
- Use CHECK and UNIQUE constraints for documented invariants; enforce idempotency.
- Use restrictive foreign-key deletion by default. Deletion workflows belong in explicit
  domain services and must follow privacy/tombstone requirements.
- Keep JSONB for provider metadata or versioned flexible payloads, not core relational identity.
- Use Alembic autogenerate only as a draft. Manually review every generated migration.
- Include upgrade and downgrade/forward-repair reasoning; deployed environments may require
  forward-only migrations.
- Separate schema changes from large backfills. Make backfills resumable and observable.
- Never run a migration against a real or production database without explicit approval.
- After model changes, run the repository's model checks and `alembic check` only against
  the approved development/test database configuration.
