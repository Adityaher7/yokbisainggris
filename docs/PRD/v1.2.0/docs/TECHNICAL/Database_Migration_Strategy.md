# Database Migration Strategy

- Use versioned, reviewed migrations; never rely on manual production schema edits.
- Keep migrations forward-only for deployed environments unless a tested rollback is safe.
- Back up before destructive migrations.
- Test migrations against a production-like PostgreSQL instance.
- Separate schema changes from large data backfills.
- Make backfills resumable and observable.
- Add constraints after existing data is validated.
- Maintain migration notes and release compatibility.
- Rehearse restore and migration together before Private Alpha.
- Apply deletion tombstones after restoring backups.
