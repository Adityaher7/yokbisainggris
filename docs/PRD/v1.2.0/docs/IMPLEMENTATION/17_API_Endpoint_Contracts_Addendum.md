# 17 — API Endpoint Contracts Addendum

This document closes endpoint families missing from `05_API_Contract.md`. It is normative with the global rules in that document. Base path `/api/v1`; all schemas use Pydantic request/response models. All user-owned reads and writes enforce ownership and RBAC server-side.

## 1. Shared wire conventions

- Success envelope: endpoint-specific JSON object; list endpoints use `{ "items": [...], "next_cursor": null }`.
- Error envelope remains `{ "error": { "code", "message", "field_errors", "request_id" } }`.
- Mutation retry: `Idempotency-Key` required for sync batches, notification actions with side effects, message sends, progress, moderation actions and ledger-affecting operations.
- `If-Match`/`version` required for mutable resources where concurrent edits are possible; stale writes return `409 VERSION_CONFLICT`.
- Never trust `user_id`, role, score, correctness, provider cost or client timestamp supplied by a client.

## 2. Offline packs and synchronization

| Method | Path | Auth / permission | Request | Response / behavior |
|---|---|---|---|---|
| GET | `/offline/packs` | authenticated learner | `locale?`, `cefr?`, `cursor?`, `limit?` | Published pack summaries, version, bytes, checksum, locale and CEFR. |
| GET | `/offline/packs/{pack_id}` | authenticated learner | none | Pack metadata and latest published manifest; no private storage key. |
| POST | `/offline/installations` | authenticated learner | `{installation_public_id,platform,app_version}` | Creates/reuses installation; returns opaque installation ID and one-time client secret material if needed. Secret is shown once and stored hashed server-side. |
| DELETE | `/offline/installations/{id}` | installation owner, recent auth | none | Revokes installation; future sync returns `410 INSTALLATION_REVOKED`. |
| POST | `/offline/sync` | authenticated installation | `{installation_id,batch_id,events:[{client_event_id,event_type,entity_ref,payload,occurred_at_client}]}` | `202` or completed `200`; per-event accepted/duplicate/rejected status; server time and authoritative progress cursor. Idempotent by `(user,installation,batch_id)` and event ID. |
| GET | `/offline/sync/{batch_id}` | batch owner | none | Batch state/result for retry/poll. |
| GET | `/offline/state` | authenticated learner | `cursor?` | Authoritative delta for progress, SRS schedule, pack revocations and entitlement changes; no other user's data. |
| DELETE | `/offline/packs/{pack_id}/download` | authenticated learner | none | Removes server-side installation association if tracked; client removes local bytes. |

Sync event payloads are allowlisted by event type. Initial allowed types: `lesson_started`, `answer_submitted`, `lesson_completed`, `srs_reviewed`, `life_session_updated`, `pack_removed`. XP and skill estimates are always computed by the server. Unknown event types return `SYNC_EVENT_REJECTED`; malformed individual events do not silently discard the entire valid batch unless the envelope itself is invalid. Client timestamps are informational and bounded for anomaly detection, never used as trusted reward time.

## 3. Notifications

| Method | Path | Auth / permission | Request | Response / behavior |
|---|---|---|---|---|
| GET | `/notifications` | own user | `unread_only?`, `cursor?`, `limit?` | Cursor-paginated minimal notification records. |
| GET | `/notifications/unread-count` | own user | none | `{unread_count}`. |
| POST | `/notifications/{id}/read` | recipient only | idempotency key | Marks one notification read; `204`. |
| POST | `/notifications/read-all` | own user | idempotency key | Marks current eligible notifications read; `204`. |
| GET | `/me/notification-preferences` | own user | none | In-app/email/push toggles, quiet hours and locale. |
| PATCH | `/me/notification-preferences` | own user | allowlisted preferences + version | Updates preferences; `200`. |
| POST | `/notifications/test-delivery` | admin/operator only, non-production or explicit test gate | channel | Test event only; never send unsolicited test to real users. |

Notification payload must contain only type, reference ID and safe localized summary. It must not include private message body, email address, AI feedback content or moderation evidence. Push/email channels remain disabled until a provider is selected and approved.

## 4. Moderation case lifecycle

| Method | Path | Auth / permission | Request | Response / behavior |
|---|---|---|---|---|
| GET | `/admin/reports` | `moderation.case.read` | status, category, assigned_to, cursor | Case metadata only; assignment scope enforced. |
| GET | `/admin/reports/{id}` | assigned moderator or elevated permission | none | Case detail, minimal selected evidence, redacted reporter/subject fields per policy. |
| POST | `/admin/reports/{id}/assign` | `moderation.case.assign` | `{moderator_user_id}` | Assign/reassign with reason and audit event. |
| POST | `/admin/reports/{id}/actions` | `moderation.case.act` | `{action,reason,duration?,evidence_refs[]}` | Applies documented warning, content restriction, temporary suspension or dismissal; action and reason audited. |
| POST | `/admin/reports/{id}/request-information` | `moderation.case.act` | `{message_template_key}` | Creates in-app notice; no disclosure of reporter identity. |
| POST | `/admin/reports/{id}/appeals` | subject user for eligible action | `{reason}` | Creates appeal; original moderator cannot be sole appeal reviewer. |
| GET | `/admin/appeals` | `moderation.appeal.read` | status, cursor | Appeal queue. |
| POST | `/admin/appeals/{id}/decision` | `moderation.appeal.decide` | `{decision,reason}` | Independent reviewer records uphold/reverse/modify; audited. |
| POST | `/admin/reports/{id}/close` | `moderation.case.close` | `{resolution,reason}` | Closes case and sets evidence retention expiry. |

Allowed action keys are a controlled enum: `content_remove`, `warning`, `chat_restriction`, `temporary_suspension`, `account_suspension`, `dismiss_report`, `no_action`. Duration is mandatory only for temporary actions and has configured min/max bounds. Moderators cannot access arbitrary private conversations; only the minimum evidence selected by the reporter and linked to a case is visible. All case evidence access is itself audited.

## 5. Content and CMS completeness

| Method | Path | Permission | Request / behavior |
|---|---|---|---|
| GET | `/admin/content/{id}` | `content.read` | Returns draft/version history to authorized staff. |
| POST | `/admin/content/{id}/versions` | `content.edit` | Creates a new immutable draft version; published version is never edited in place. |
| GET | `/admin/reviews` | `content.review` | Reviewer queue with assignment and filters. |
| POST | `/admin/reviews/{id}/assign` | `content.review.assign` | Assign reviewer; author cannot be assigned to own item. |
| POST | `/admin/content/{id}/unpublish` | `content.publish` | Stops new learner access; existing attempt snapshot remains readable as policy permits. |
| POST | `/admin/content/{id}/rights-review` | `content.rights.review` | Records rights approval/rejection and expiry. |
| GET | `/admin/media` | `media.read` | Metadata only, permission-scoped. |
| POST | `/admin/media` | `media.upload` | Upload-init; returns short-lived private upload URL and constraints. |
| POST | `/admin/media/{id}/scan-result` | service identity only | Internal malware/rights scan callback; not public client operation. |

## 6. Connect and message lifecycle additions

| Method | Path | Permission | Request / behavior |
|---|---|---|---|
| POST | `/friend-requests/{id}/withdraw` | recipient only | Withdraws pending request where policy permits; `204`. |
| POST | `/conversations/{id}/messages/{message_id}/delivered` | active recipient member | Records delivery receipt; idempotent. |
| POST | `/conversations/{id}/messages/{message_id}/read` | active recipient member | Records read receipt; presence remains independent. |
| POST | `/connect/sessions/{id}/decline` | invited participant | Declines invitation. |
| POST | `/connect/sessions/{id}/reconnect` | prior participant | Rejoins if state/window permits; no duplicate participant. |
| GET | `/connect/sessions/{id}` | participant only | State, participants, consent flags and reconnect window; no hidden participant data. |

## 7. Contract requirements per operation

Each operation must document:
1. HTTP method/path, auth requirement, permission key and ownership predicate.
2. Pydantic request model with required/optional fields, length/range/enum constraints.
3. Pydantic response model with nullable fields and pagination semantics.
4. Success status and every expected domain error.
5. Idempotency scope/retention or explicit statement that it is not applicable.
6. Rate-limit class and abuse control.
7. Audit event policy and data excluded from logs.
8. OpenAPI example and contract test.

A route is not implementation-complete until all eight items are present. The tables above close endpoint-family gaps; field-level schemas are generated from the named Pydantic models and must be checked into the API package with OpenAPI snapshot tests.
