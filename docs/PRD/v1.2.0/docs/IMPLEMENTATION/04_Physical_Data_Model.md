# 04 — Physical Data Model Contract

This is the physical schema contract for PostgreSQL migrations. Naming is snake_case; primary keys are UUID; timestamps are `timestamptz` in UTC; mutable rows carry `created_at`, `updated_at`, and where useful `version`. JSONB is reserved for provider metadata or versioned flexible payloads, not core relational identity.

## 1. Shared conventions

- Every table has a primary key `id uuid` unless it is a pure join table with a composite key.
- User-owned rows include `user_id uuid NOT NULL REFERENCES users(id)` or a verifiable ownership path with an index.
- Foreign keys use restrictive deletion by default; explicit deletion service handles anonymization/cascade policy.
- Unique constraints enforce idempotency and natural uniqueness.
- Soft deletion uses `deleted_at` only where restore, moderation or retention needs it; otherwise hard delete/anonymize via service.
- All API-facing IDs are opaque UUIDs. Authorization is still mandatory.

## 2. Identity and access tables

### users
`id`, `email_normalized UNIQUE`, `password_hash`, `status` (`pending|active|suspended|deletion_pending|deleted`), `email_verified_at`, `created_at`, `updated_at`, `last_login_at`.

### profiles
`user_id PK/FK`, `display_name`, `avatar_asset_id NULL`, `timezone`, `native_mode_enabled boolean NOT NULL DEFAULT false`, `profile_visibility` (`private|friends|discoverable`), `presence_enabled boolean NOT NULL DEFAULT false`, `leaderboard_opt_in boolean NOT NULL DEFAULT false`, `created_at`, `updated_at`.

### invitations
`id`, `token_hash UNIQUE`, `created_by`, `intended_email NULL`, `role_ceiling`, `expires_at`, `max_uses DEFAULT 1`, `use_count DEFAULT 0`, `revoked_at`, `created_at`; redemption table has unique `(invitation_id,user_id)` and transactionally increments use count.

### sessions
`id`, `user_id`, `session_token_hash UNIQUE`, `created_at`, `last_seen_at`, `expires_at`, `revoked_at`, `device_label`, `user_agent_hash`, `ip_prefix_hash` (avoid full IP retention unless justified). Never store raw session token.

### roles, permissions, role_permissions, user_roles
Normalized RBAC tables. `user_roles` unique `(user_id,role_id)` and records `assigned_by`, `assigned_at`, `revoked_at`, `reason`.

## 3. Consent and privacy tables

### consent_policy_versions
`id`, `purpose`, `version`, `locale`, `content_hash`, `effective_at`, `retired_at`, `created_at`; unique `(purpose,version,locale)`.

### consent_records
`id`, `user_id`, `purpose`, `policy_version_id`, `status` (`granted|withdrawn|denied`), `captured_at`, `withdrawn_at`, `capture_method`, `request_id`, `metadata_minimal`; append-only status events preferred. Purposes are separate: `ai_text`, `ai_chat_shared`, `microphone`, `audio_storage`, `speech_provider`, `marketing` (if ever added). No bundled blanket consent.

### export_requests / deletion_requests
`id`, `user_id`, `status`, `requested_at`, `completed_at`, `expires_at`, `failure_code`, `audit_reference`. Export artifact stored privately with short expiry.

## 4. Learning catalogue tables

### skills
Seed controlled values: `vocabulary`, `grammar`, `reading`, `listening`, `writing`, `speaking`, `pronunciation`, `sentence_building`, `expressions`.

### cefr_levels
Seed `A1,A2,B1,B2,C1,C2`; `native_challenge` is NOT inserted here.

### content_items
`id`, `content_type`, `status`, `primary_skill_id`, `cefr_level_id`, `objective_code`, `estimated_minutes`, `difficulty_rank`, `prerequisite_item_id NULL`, `current_published_version_id NULL`, `created_by`, timestamps.

### content_versions
`id`, `content_item_id`, `version_number`, `title`, `objective`, `instruction_key`, `payload_jsonb`, `review_status`, `author_id`, `reviewer_id`, `reviewed_at`, `published_at`, `created_at`; unique `(content_item_id,version_number)`; published version immutable.

### content_localizations
`id`, `content_version_id`, `locale`, `title`, `instructions`, `explanation`, `payload_localized`, `translation_status`, `reviewer_id`; unique `(content_version_id,locale)`.

### exercises, questions, answer_options
Normalized where searchable/scorable. `question_type`, `prompt_payload`, `answer_key` stored server-side only, `rubric_version`, `points`, `explanation`, `media_asset_id`. Never send hidden answer key to learner client before submission.

### media_assets / media_rights
Private/public classification, storage key, MIME, size, checksum, creator, source, license, attribution, permitted use, territory, expiry, review status, scan status.

## 5. Assessment and progress

- `assessment_blueprints`, `assessment_items`, `assessment_attempts`, `assessment_responses`, `user_skill_estimates`.
- `lesson_attempts`: user, content version, started/completed, status, score summary, idempotency key unique per user.
- `answer_submissions`: attempt, question, submitted answer payload, correctness, awarded points, evaluated_by, rubric version.
- `progress_events`: append-only event type and source ID; unique idempotency key per user.
- `srs_items`: user, learning item, due_at, interval, ease_factor, repetitions, lapses, schedule_version.
- `srs_reviews`: event ID unique, response grade, reviewed_at, observed schedule version, computed result.
- `xp_ledger`: append-only, user, event key unique, amount, reason, source reference; never update balances directly.

## 6. Life Mode and cat tables

- `learning_sessions`: user, target_minutes, energy_checkin nullable, status, started_at, paused_at, ended_at, recommendation_version.
- `learning_session_items`: session, item, sequence, status, completed_at.
- `cat_definitions`: stable slug, approved name, appearance description, sex, coat, hair length, asset references, active.
- `user_cat_preferences`: user unique, cat_id, growth_mode (`grow|grown`), growth_stage, selected_at.
- `cat_progress_events`: user, cat, milestone, source event, created_at; unique source event prevents double growth.

Seed cat definitions exactly:
- `dbz-mickey`: male, orange, long-haired.
- `bryan`: male, all-white, long-haired.
- `mini`: female, all-black, fluffy.
- `amoy`: female, short-haired mackerel/tabby (“mujaer color”).
- `memey`: senior male, short-haired black-and-white naturally striped; zebra-like appearance, not a zebra.

## 7. Social and AI tables

- `friend_requests`: requester, recipient, status, created/updated; prevent duplicate active pair in either direction.
- `friendships`: canonical sorted user pair, created_at; unique pair.
- `user_blocks`: blocker, blocked, created_at; unique pair; no self-block.
- `conversations`, `conversation_members`, `messages`, `message_receipts`; conversation membership checked on every read/write.
- `reports`: reporter, subject, category, status, assigned moderator, timestamps.
- `reported_content_snapshots`: encrypted/minimized selected evidence, source message ID, retention_until, access case; never general log.
- `ai_feedback`: requester, source type/ref, provider adapter, model/version, output, confidence, consent record, visibility (`private|shared`), created_at, expiry; shared visibility requires consent from all participants represented.
- `ai_usage_events`: user, feature, token/audio units, cost estimate, provider, idempotency key, created_at. No raw prompt body in cost telemetry.

## 8. Speaking, competition, CMS, operations

- Speaking: `speaking_attempts`, `audio_assets`, `speech_jobs`, `speech_results`; raw audio private, expiry explicit, consent linked.
- Competition: `competition_seasons`, `match_rooms`, `match_participants`, `match_questions`, `match_answers`, `match_events`, `reward_ledger`; match question snapshot immutable once started.
- CMS: `review_tasks`, `publication_events`, `content_tags`, `content_rights_reviews`.
- Operations: `notifications`, `audit_events`, `feature_flags`, `outbox_events`, `background_jobs`, `sync_operations`, `download_packs`, `pack_versions`, `client_installations`, `offline_events`.

## 9. Required indexes and constraints

- Unique normalized email; invitation token hash; session token hash; consent purpose/version; content version number; user/idempotency keys; XP ledger event key; SRS review event ID; pack version; match participant pair.
- Index all foreign keys used for ownership filtering.
- Index `(user_id, due_at)` for SRS; `(status, created_at)` for moderation queues; `(conversation_id, created_at, id)` for message pagination; `(status, expires_at)` for invitations/sessions.
- Add check constraints for valid enum values, nonnegative points/XP, `expires_at > created_at`, `use_count <= max_uses`, and distinct block participants.
- Use partial unique indexes for active friend requests and active user pairs where supported.

## 10. Migration and deletion invariants

- Migrations are versioned, reviewed, tested against PostgreSQL and run once under deployment lock.
- Backups precede destructive migrations; large backfills are resumable.
- Account deletion service enumerates each domain and records tombstones for backup replay.
- Restored backup MUST apply deletion tombstones and revoked sessions before the application is opened to users.
- Published content versions and financial/reward ledgers are immutable; corrections create compensating events/new versions.
