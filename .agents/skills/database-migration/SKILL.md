---
name: database-migration
description: Designs, reviews, tests, and documents PostgreSQL SQLAlchemy/Alembic migrations for yokbisainggris.
---

# Database Migration Workflow

1. Read the active PRD data model, schema dictionary, migration strategy, and relevant ADR.
2. Inspect current models, migration history, database target configuration without reading
   secret values, and existing schema state through approved test/development configuration.
3. Confirm the migration target is an isolated development/test database. If unclear, stop.
4. Make the smallest model change required by approved scope.
5. Generate an Alembic revision as a draft; inspect every operation manually.
6. Verify names, types, nullability, defaults, FKs, deletion behavior, indexes, constraints,
   data migration safety, and downgrade/forward-repair implications.
7. Add/adjust model and migration tests.
8. Ask before applying any migration. Never apply to production.
9. After explicit approval, apply only to the designated development/test database.
10. Run `alembic current`, `alembic check`, and schema assertions where applicable.
11. Report revision ID, operations, exact checks, results, and risks.

Never print connection strings or passwords. Never run DROP, TRUNCATE, or destructive
migration operations without explicit approval and a verified backup/restore plan.
