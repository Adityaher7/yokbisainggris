# 10 — Offline Library and Synchronization Protocol

## 1. Offline scope

Offline v1 supports explicitly downloadable, reviewed learning packs containing lesson text, exercise payloads, permitted audio/images and localization metadata. Social chat, AI, live competition, provider speech analysis and presence are online-only and must be labeled as such.

Each pack includes `pack_id`, `version`, `content_version_ids`, locale, CEFR coverage, skill coverage, compressed size, checksum, rights expiry and minimum app version. Pack manifest is signed or checksum-verified by the server.

## 2. Client storage

Use IndexedDB for web offline data. Store only pack content and minimal queued learning events. Session credentials remain in secure cookie; no auth token in IndexedDB/localStorage. Users can view storage usage and delete individual packs/all offline data. Cache is encrypted only where platform capability provides meaningful protection; never claim browser storage is secure against a device owner.

## 3. Offline event format

Each queued event has:
`event_id UUID`, `user_id` (bound to authenticated account at sync, not trusted from client), `installation_id`, `event_type`, `entity_id`, `content_version_id`, `occurred_at_client`, `client_sequence`, `payload`, `schema_version`, `idempotency_key`.

Allowed events v1: `lesson_started`, `answer_submitted`, `lesson_completed`, `srs_review_submitted`, `life_session_started`, `life_session_ended`. Server validates event type, content version, payload shape, account status and replay policy. Client time is informational; server receipt time is authoritative for ordering when clocks conflict.

## 4. Sync protocol

1. Client authenticates and requests sync capability/version.
2. Client submits bounded batch (default max 100 events / 256 KiB).
3. Server validates each event independently and returns `accepted`, `duplicate`, `rejected` with stable reason code.
4. Accepted events are applied in a database transaction with unique idempotency constraint.
5. XP/reward and SRS schedule are computed server-side.
6. Client marks accepted/duplicate as reconciled; rejected events remain visible with retry/discard guidance.
7. Client downloads changed pack manifests and progress snapshot.

Partial batch acceptance is allowed; response must identify every event. Retrying same event ID returns same outcome. A malicious or malformed event must not poison the entire valid batch unless request-level authentication fails.

## 5. Conflict policy

- Lesson completion is append-only and deduplicated; duplicate completion does not award duplicate XP.
- SRS: server schedule wins; offline reviews are appended and recalculated against current schedule version. If multiple offline reviews conflict, order by client sequence then server receipt; flag implausible future timestamps.
- Profile/preferences: online latest server version wins; Native Mode is a simple preference with optimistic version. Do not sync privileged account changes offline.
- Cat growth and XP are server-derived from accepted learning events.
- Content version mismatch: accept only if the exact version remains eligible; otherwise reject with `CONTENT_VERSION_EXPIRED` and offer updated pack.

## 6. Security and limits

- No offline privilege, admin, social, AI or reward issuance.
- Enforce batch size, event count, content entitlement and rate limits.
- Never trust client score, XP, level estimate, due date or ownership ID.
- Revoked/deleted accounts cannot sync; queued events are not transferred to another account.
- Device change/reinstall may lose local unsynced events; UI warns users before clearing data.

## 7. Acceptance tests

Offline pack opens in airplane mode; missing assets show graceful placeholders; user sees offline state; duplicate event awards once; out-of-order SRS is reconciled; invalid payload rejected without losing valid events; pack deletion frees local storage; revoked account cannot sync; client cannot set XP or CEFR estimate.
