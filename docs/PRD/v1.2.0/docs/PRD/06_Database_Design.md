# 06 — Logical Database Design

## Recommended database

**Recommended:** PostgreSQL for production relational integrity, transactions, JSON support where justified, and migration tooling. For local prototyping, SQLite may be used only if the team avoids SQLite-specific assumptions and validates PostgreSQL behavior before Alpha. Do not select a database solely because it is currently installed.

## Core entities

| Domain | Entities | Phase |
|---|---|---|
| Identity | users, profiles, roles, permissions, user_roles, sessions, invitations | 0–Alpha |
| Consent | consent_records, consent_policy_versions | 1 |
| Learning | skills, cefr_levels, content_items, content_localizations, lessons, exercises, questions, answer_options | 1 |
| Progress | user_skill_estimates, lesson_attempts, progress_events, srs_items, srs_reviews | 1 |
| Life Mode | learning_sessions, session_items | 2 |
| Cats | cat_definitions, user_cat_preferences, cat_progress_events | 2 |
| Offline | downloadable_packs, pack_versions, sync_operations, client_installations | 2–3 |
| Social | friend_requests, friendships, blocks, conversations, conversation_members, messages | 3 |
| AI | ai_preferences, ai_feedback, ai_usage_events | 3+ |
| Speaking | audio_assets, speaking_attempts, speech_analysis_jobs | staged |
| Competition | competitions, matches, match_participants, match_questions, match_answers, reward_ledger | 3+ |
| CMS | content_versions, review_tasks, publication_events, media_rights | 1–2 |
| Operations | notifications, reports, reported_content_snapshots, audit_events, export_requests, deletion_requests, feature_flags | 0–Alpha |

## Key data rules

- Use UUID or another non-guessable identifier for externally exposed records.
- Every user-owned row must have an owner/user scope or a verifiable parent ownership path.
- Enforce ownership in server-side query policies; never rely on frontend filtering.
- Use foreign keys and unique constraints for integrity.
- Use UTC timestamps; convert for display.
- Store CEFR level and skill as normalized references or constrained values.
- Store locale explicitly for localized content (`en`, `id` initially); do not create duplicate progress rows for translations of the same learning objective.
- Use immutable event/ledger records for XP and reward accounting.
- Use idempotency keys for lesson completion, sync and reward transactions.
- Store consent policy version, purpose, actor, timestamp, and withdrawal state.
- Store only necessary personal data.
- Keep general audit events free of message body and raw audio.
- Reported-message evidence must be a narrowly scoped snapshot, access-controlled and time-limited.

## Deletion strategy

Use soft deletion only where it serves recovery, moderation or legal obligations. Define retention per entity. Account deletion should cascade or anonymize according to documented dependencies. Backups follow rotation and expiry; restored backups must reapply deletion tombstones before serving users.

## SRS conflict policy

Server is authoritative when online. Offline review events are appended with client event ID and observed schedule version. On sync, deduplicate by event ID, validate ordering and calculate the next schedule server-side. Do not overwrite a newer schedule blindly.

## ERD overview

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : owns
  USERS ||--o{ CONSENT_RECORDS : grants
  USERS ||--o{ LESSON_ATTEMPTS : completes
  USERS ||--o{ USER_SKILL_ESTIMATES : has
  CONTENT_ITEMS ||--o{ CONTENT_LOCALIZATIONS : translated_as
  CONTENT_ITEMS ||--o{ EXERCISES : contains
  USERS ||--o{ LEARNING_SESSIONS : starts
  USERS ||--o{ FRIEND_REQUESTS : sends
  USERS ||--o{ CONVERSATION_MEMBERS : joins
  CONVERSATIONS ||--o{ MESSAGES : contains
  USERS ||--o{ AI_FEEDBACK : receives
  USERS ||--o{ MATCH_PARTICIPANTS : competes
  MATCHES ||--o{ MATCH_PARTICIPANTS : includes
  USERS ||--o{ AUDIT_EVENTS : actor
```

This is a logical model, not a finalized physical migration. Field-level DDL must be generated and reviewed during implementation before production data exists.
