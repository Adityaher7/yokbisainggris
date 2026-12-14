# 16 — Physical Schema Dictionary and Migration Contract

Status: normative implementation supplement to `04_Physical_Data_Model.md`.
Database: PostgreSQL. Naming: `snake_case`. UUID primary keys. `timestamptz` stored in UTC.
All tenant-owned records must be authorized through `user_id` or a documented ownership join.
Unless stated otherwise, mutable records include `created_at`, `updated_at`, and `version integer NOT NULL DEFAULT 1`.
Use `CHECK` constraints for enums/ranges and indexes for every FK used in access paths.

## 1. Identity and access

| Table | Required columns and constraints | Indexes / invariants |
|---|---|---|
| `users` | `id uuid PK`, `email_normalized text NOT NULL UNIQUE`, `password_hash text NOT NULL`, `status text CHECK(pending,active,suspended,deletion_pending,deleted)`, `email_verified_at timestamptz NULL`, timestamps, `last_login_at` | Unique normalized email; never return password hash. |
| `profiles` | `user_id uuid PK FK users`, `display_name text NOT NULL`, `avatar_asset_id uuid NULL`, `timezone text NOT NULL`, `native_mode_enabled boolean NOT NULL DEFAULT false`, `profile_visibility text CHECK(private,friends,discoverable) DEFAULT private`, `presence_enabled boolean NOT NULL DEFAULT false`, `leaderboard_opt_in boolean NOT NULL DEFAULT false`, timestamps, version | Index visibility/status discovery query; validate IANA timezone. |
| `invitations` | `id`, `token_hash UNIQUE`, `created_by FK users`, `intended_email text NULL`, `role_ceiling text`, `expires_at`, `max_uses int CHECK >0`, `use_count int DEFAULT 0 CHECK 0<=use_count<=max_uses`, `revoked_at`, timestamps | Index `(revoked_at,expires_at)`; redeem in serializable/locked transaction. |
| `invitation_redemptions` | `invitation_id FK`, `user_id FK`, `redeemed_at`, composite PK `(invitation_id,user_id)` | Unique redemption; invitation use counter updated atomically. |
| `sessions` | `id`, `user_id FK`, `session_token_hash UNIQUE`, `csrf_token_hash`, `created_at`, `last_seen_at`, `expires_at`, `revoked_at`, `device_label`, `user_agent_hash`, `ip_prefix_hash` | `(user_id,revoked_at,expires_at)`; raw tokens never stored. |
| `roles` | `id`, `key text UNIQUE`, `description` | Seed `learner`, `editor`, `reviewer`, `publisher`, `moderator`, `admin`, `security_admin`. |
| `permissions` | `id`, `key text UNIQUE`, `description` | Permission keys are stable API policy identifiers. |
| `role_permissions` | `role_id FK`, `permission_id FK`, composite PK | Changes require audited privileged action. |
| `user_roles` | `id`, `user_id FK`, `role_id FK`, `assigned_by FK`, `assigned_at`, `revoked_at`, `reason` | Partial unique active `(user_id,role_id)`; enforce role ceiling. |

## 2. Consent, requests and privacy

| Table | Required columns and constraints | Indexes / invariants |
|---|---|---|
| `consent_policy_versions` | `id`, `purpose`, `version`, `locale`, `content_hash`, `effective_at`, `retired_at`, `created_at` | Unique `(purpose,version,locale)`; immutable once referenced. |
| `consent_records` | `id`, `user_id FK`, `purpose`, `policy_version_id FK`, `status CHECK(granted,withdrawn,denied)`, `captured_at`, `withdrawn_at`, `capture_method`, `request_id`, `metadata_minimal` | Append-only events preferred; index `(user_id,purpose,captured_at DESC)`. |
| `export_requests` | `id`, `user_id FK`, `status CHECK(queued,processing,ready,failed,expired,cancelled)`, `format CHECK(json,csv_bundle)`, `requested_at`, `started_at`, `completed_at`, `expires_at`, `failure_code`, `artifact_key`, `audit_reference` | `(user_id,requested_at DESC)`; artifact private and expires. |
| `deletion_requests` | `id`, `user_id FK`, `status CHECK(queued,processing,completed,failed,on_hold)`, `requested_at`, `started_at`, `completed_at`, `failure_code`, `legal_hold_reference`, `audit_reference` | One active request per user; tombstone retained per approved policy. |
| `privacy_tombstones` | `id`, `subject_user_id`, `domain`, `source_record_id`, `deletion_request_id`, `created_at`, `applied_at` | Unique `(subject_user_id,domain,source_record_id)`; applied after restore before traffic. |

## 3. Learning catalogue and content

| Table | Required columns and constraints | Indexes / invariants |
|---|---|---|
| `skills` | `id`, `key UNIQUE`, `display_order`, `active` | Seed controlled skill keys from `04_Physical_Data_Model.md`. |
| `cefr_levels` | `id`, `key UNIQUE CHECK(A1,A2,B1,B2,C1,C2)`, `rank` | `native_challenge` is never a CEFR row. |
| `content_items` | `id`, `content_type`, `status`, `primary_skill_id FK`, `cefr_level_id FK NULL`, `objective_code`, `estimated_minutes CHECK >0`, `difficulty_rank`, `prerequisite_item_id FK NULL`, `current_published_version_id FK NULL`, `created_by FK`, timestamps | Index `(status,cefr_level_id,primary_skill_id)`; native challenge stored as category/tag. |
| `content_versions` | `id`, `content_item_id FK`, `version_number`, `title`, `objective`, `instruction_key`, `payload_jsonb`, `review_status`, `author_id FK`, `reviewer_id FK NULL`, `reviewed_at`, `published_at`, `created_at` | Unique `(content_item_id,version_number)`; published rows immutable. |
| `content_localizations` | `id`, `content_version_id FK`, `locale`, `title`, `instructions`, `explanation`, `payload_localized`, `translation_status`, `reviewer_id` | Unique `(content_version_id,locale)`; same content/version identity across locales. |
| `exercises` | `id`, `content_version_id FK`, `sequence`, `question_type`, `prompt_payload`, `rubric_version`, `points CHECK >=0`, `explanation`, `media_asset_id NULL` | Unique `(content_version_id,sequence)`. |
| `questions` | `id`, `exercise_id FK`, `sequence`, `prompt_payload`, `answer_key jsonb`, `rubric_version`, `points CHECK >=0` | Answer key never appears in learner response schema. |
| `answer_options` | `id`, `question_id FK`, `sequence`, `option_payload`, `is_correct` | Correctness hidden from learner API until evaluation. |
| `media_assets` | `id`, `storage_key UNIQUE`, `mime_type`, `byte_size CHECK >=0`, `checksum_sha256`, `visibility`, `scan_status`, `created_by`, timestamps | Private objects served only through short-lived authorized URLs. |
| `media_rights` | `id`, `media_asset_id FK`, `source`, `creator`, `license_code`, `attribution`, `permitted_use`, `territory`, `expires_at`, `review_status` | Publish blocked unless rights review is approved and valid. |
| `content_tags` | `content_item_id FK`, `tag_key`, composite PK | Index `(tag_key,content_item_id)`. |
| `review_tasks` | `id`, `content_version_id FK`, `assigned_reviewer_id`, `status`, `decision_reason`, timestamps | Author cannot approve own version. |
| `publication_events` | `id`, `content_version_id FK`, `publisher_id`, `action`, `occurred_at`, `request_id` | Append-only audit trail. |

## 4. Assessment, learning activity and reward

| Table | Required columns and constraints | Indexes / invariants |
|---|---|---|
| `assessment_blueprints` | `id`, `key UNIQUE`, `version`, `skills jsonb`, `active`, `created_at` | Versioned; no claim of psychometric validity without validation. |
| `assessment_items` | `id`, `blueprint_id FK`, `content_question_id FK`, `skill_id FK`, `difficulty_rank`, `weight` | Unique blueprint/question; server chooses items. |
| `assessment_attempts` | `id`, `user_id FK`, `blueprint_id FK`, `status`, `started_at`, `completed_at`, `confidence`, `result_summary jsonb` | `(user_id,started_at DESC)`. |
| `assessment_responses` | `id`, `attempt_id FK`, `assessment_item_id FK`, `response_payload`, `evaluated_result`, `submitted_at`, `idempotency_key` | Unique `(attempt_id,idempotency_key)`; answer key private. |
| `user_skill_estimates` | `id`, `user_id FK`, `skill_id FK`, `cefr_level_id FK NULL`, `confidence`, `evidence_count`, `estimated_at`, `method_version` | Unique current estimate `(user_id,skill_id,method_version)` or maintain history explicitly. |
| `lesson_attempts` | `id`, `user_id FK`, `content_version_id FK`, `status`, `started_at`, `completed_at`, `score_summary`, `idempotency_key` | Unique `(user_id,idempotency_key)`; immutable completion event. |
| `answer_submissions` | `id`, `lesson_attempt_id FK`, `exercise_id FK`, `response_payload`, `correctness`, `awarded_points`, `rubric_version`, `submitted_at`, `idempotency_key` | Unique `(lesson_attempt_id,idempotency_key)`. |
| `progress_events` | `id`, `user_id FK`, `event_type`, `source_type`, `source_id`, `event_key`, `payload_minimal`, `created_at` | Unique `(user_id,event_key)`; append-only. |
| `srs_items` | `id`, `user_id FK`, `learning_item_id`, `due_at`, `interval_seconds`, `ease_factor`, `repetitions`, `lapses`, `schedule_version` | `(user_id,due_at)`. |
| `srs_reviews` | `id`, `srs_item_id FK`, `event_id`, `response_grade`, `reviewed_at`, `observed_schedule_version`, `computed_result` | Unique `event_id`; stale schedule version handled deterministically. |
| `xp_ledger` | `id`, `user_id FK`, `event_key`, `amount`, `reason`, `source_type`, `source_id`, `created_at` | Unique `(user_id,event_key)`; no client-set balance. |
| `learning_sessions` | `id`, `user_id FK`, `target_minutes`, `energy_checkin`, `status`, `started_at`, `paused_at`, `ended_at`, `recommendation_version` | State transition validated; elapsed time is advisory. |
| `learning_session_items` | `id`, `session_id FK`, `content_item_id FK`, `sequence`, `status`, `completed_at` | Unique `(session_id,sequence)`. |

## 5. Cat companion

| Table | Required columns and constraints | Indexes / invariants |
|---|---|---|
| `cat_definitions` | `id`, `slug UNIQUE`, `approved_name`, `appearance_description`, `sex`, `coat`, `hair_length`, `asset_refs jsonb`, `active` | Seed exactly five approved identities. |
| `user_cat_preferences` | `user_id PK/FK`, `cat_id FK`, `growth_mode CHECK(grow,grown)`, `growth_stage`, `selected_at` | One selected cat per user; changing cat never resets learning progress. |
| `cat_progress_events` | `id`, `user_id FK`, `cat_id FK`, `milestone`, `source_event_key`, `created_at` | Unique `(user_id,source_event_key)`; no inactivity decay. |

## 6. Social, messaging, AI and speaking

| Table | Required columns and constraints | Indexes / invariants |
|---|---|---|
| `friend_requests` | `id`, `requester_id FK`, `recipient_id FK`, `status`, timestamps | No self request; one active pair regardless of direction; blocked pair rejected. |
| `friendships` | `id`, `user_low_id FK`, `user_high_id FK`, `created_at` | Check low < high; unique pair. |
| `user_blocks` | `id`, `blocker_id FK`, `blocked_id FK`, `created_at` | Unique pair; no self-block; enforce on all social writes/reads. |
| `conversations` | `id`, `conversation_type`, `created_by`, timestamps | Initial 1:1 only unless later spec expands group chat. |
| `conversation_members` | `conversation_id FK`, `user_id FK`, `joined_at`, `left_at`, composite PK | Every message read/write requires active membership. |
| `messages` | `id`, `conversation_id FK`, `sender_id FK`, `body_text`, `status`, `client_message_id`, `created_at`, `edited_at`, `deleted_at` | Unique `(sender_id,client_message_id)`; cursor `(conversation_id,created_at,id)`. |
| `message_receipts` | `message_id FK`, `user_id FK`, `delivered_at`, `read_at`, composite PK | Recipient-only status; do not reveal presence if disabled. |
| `reports` | `id`, `reporter_id FK`, `subject_user_id NULL`, `category`, `description NULL`, `status`, `assigned_moderator_id NULL`, timestamps | Case access scoped; reporter cannot access moderator-only notes. |
| `reported_content_snapshots` | `id`, `report_id FK`, `source_message_id NULL`, `encrypted_snapshot`, `retention_until`, `access_case_id` | Only selected evidence; access logged; delete at retention expiry unless legal hold. |
| `ai_feedback` | `id`, `requester_id FK`, `source_type`, `source_ref`, `provider_key`, `model_version`, `output_json`, `confidence`, `consent_record_id FK`, `visibility`, `expires_at`, `created_at` | Shared output requires consent from every represented participant. |
| `ai_usage_events` | `id`, `user_id FK`, `feature`, `input_units`, `output_units`, `audio_seconds`, `estimated_cost`, `provider_key`, `idempotency_key`, `created_at` | Unique idempotency key; no prompt/message body. |
| `speaking_attempts` | `id`, `user_id FK`, `content_item_id NULL`, `status`, `mic_consent_id FK`, `speech_consent_id FK NULL`, `created_at`, `completed_at` | User-owned; provider processing disabled without current consent. |
| `audio_assets` | `id`, `user_id FK`, `storage_key`, `mime_type`, `byte_size`, `duration_ms`, `checksum_sha256`, `retention_until`, `consent_record_id FK` | Private; retention enforced by worker. |
| `speech_jobs` | `id`, `speaking_attempt_id FK`, `provider_key`, `status`, `queued_at`, `completed_at`, `failure_code` | Idempotent per attempt/provider/model. |
| `speech_results` | `id`, `speech_job_id FK`, `transcript`, `observations_json`, `confidence`, `audio_quality`, `created_at` | Never claim exact pronunciation truth; preserve uncertainty. |

## 7. Competition

| Table | Required columns and constraints | Indexes / invariants |
|---|---|---|
| `competition_seasons` | `id`, `key UNIQUE`, `starts_at`, `ends_at`, `status` | UTC boundaries. |
| `match_rooms` | `id`, `mode`, `skill_id FK`, `cefr_level_id FK NULL`, `challenge_category`, `status`, `question_set_version`, `current_round`, `started_at`, `ended_at`, `created_at` | Native challenge uses category, not CEFR FK. |
| `match_participants` | `id`, `match_id FK`, `user_id FK`, `role`, `status`, `score`, `joined_at`, `last_seen_at` | Unique `(match_id,user_id)`; score changed only by match service. |
| `match_questions` | `id`, `match_id FK`, `question_snapshot jsonb`, `sequence`, `points`, `answer_window_ms` | Unique `(match_id,sequence)`; immutable once match starts; snapshot excludes answer key to client. |
| `match_answers` | `id`, `match_id FK`, `question_id FK`, `user_id FK`, `answer_payload`, `is_correct`, `awarded_points`, `response_ms`, `idempotency_key`, `submitted_at` | Unique `(user_id,idempotency_key)`; server clock and rubric authoritative. |
| `match_events` | `id`, `match_id FK`, `event_type`, `payload_minimal`, `occurred_at`, `sequence` | Unique `(match_id,sequence)`; append-only. |
| `reward_ledger` | `id`, `user_id FK`, `match_id FK`, `event_key`, `reward_type`, `amount`, `created_at` | Unique `(user_id,event_key)`; compensating event for reversal. |

## 8. Offline, notifications and operations

| Table | Required columns and constraints | Indexes / invariants |
|---|---|---|
| `download_packs` | `id`, `key UNIQUE`, `status`, `title`, `locale`, `cefr_level_id NULL`, `size_bytes`, `manifest_version`, timestamps | Only published/approved packs downloadable. |
| `pack_versions` | `id`, `pack_id FK`, `version`, `checksum_sha256`, `manifest_json`, `storage_key`, `published_at` | Unique `(pack_id,version)`; immutable published version. |
| `client_installations` | `id`, `user_id FK`, `installation_key_hash`, `platform`, `last_sync_at`, `revoked_at` | Unique active installation hash; no raw device secret. |
| `offline_events` | `id`, `user_id FK`, `installation_id FK`, `client_event_id`, `event_type`, `payload`, `occurred_at_client`, `received_at_server`, `validation_status`, `rejection_code` | Unique `(user_id,client_event_id)`; client time is untrusted. |
| `sync_operations` | `id`, `user_id FK`, `installation_id FK`, `batch_key`, `status`, `received_at`, `completed_at`, `result_summary` | Unique `(user_id,installation_id,batch_key)`. |
| `notifications` | `id`, `user_id FK`, `type`, `payload_minimal`, `created_at`, `read_at`, `expires_at`, `dedupe_key` | Unique `(user_id,dedupe_key)`; no private message body in push payload. |
| `notification_preferences` | `user_id PK/FK`, `in_app_enabled`, `email_enabled`, `push_enabled`, `quiet_hours_json`, `updated_at` | Channel availability separately gated by provider consent/config. |
| `audit_events` | `id`, `actor_user_id NULL`, `action`, `target_type`, `target_id`, `reason`, `request_id`, `metadata_redacted`, `created_at` | Append-only; never store credentials, tokens or normal chat body. |
| `feature_flags` | `id`, `key UNIQUE`, `enabled`, `rules_json`, `updated_by`, `updated_at` | Admin changes audited; no secret values. |
| `outbox_events` | `id`, `event_type`, `aggregate_type`, `aggregate_id`, `payload_minimal`, `created_at`, `published_at`, `attempt_count` | Transactional outbox; retry safe. |
| `background_jobs` | `id`, `job_type`, `payload_minimal`, `status`, `run_after`, `locked_at`, `attempt_count`, `last_error_code`, timestamps | Lease/lock; bounded retry and dead-letter handling. |

## 9. Cross-table invariants

1. A foreign key does not grant access; every query still scopes to authenticated principal and permission.
2. Never cascade-delete audit, ledger, or published version history without an explicit retention rule.
3. Use transactions for invitation redemption, XP/reward posting, friend acceptance, sync ingestion, and content publication.
4. Every client-retryable mutation has an idempotency key with a documented scope and retention.
5. `answer_key`, `is_correct` before submission, provider secrets, raw session tokens, and private evidence are never exposed to unauthorized clients.
6. For user deletion, domain services create tombstones; restore process applies tombstones and session revocations before serving traffic.
7. JSONB is not a substitute for relational ownership, uniqueness, or frequently queried state.

## 10. Migration acceptance

- Migration creates all tables, FKs, unique/partial indexes, check constraints and seed reference data.
- Migration runs against supported PostgreSQL major version in CI and a clean local database.
- Upgrade and rollback/forward-repair strategy is documented; destructive operations require backup and explicit approval.
- Concurrency tests cover invitation redemption, friend pair creation, idempotent progress, XP posting, sync batch ingestion and content publication.
