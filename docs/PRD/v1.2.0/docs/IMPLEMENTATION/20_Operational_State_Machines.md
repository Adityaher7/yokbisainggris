# 20 — Operational State Machines and Failure Semantics

This document defines deterministic state transitions for cross-domain operations that must not be left to frontend interpretation.

## 1. Notification lifecycle

States: `unread → read`; optional `unread/read → expired`. A notification is created from a committed domain event through transactional outbox. Deduplication key is unique per user. Delivery failure never rolls back the source action. Push/email are optional provider channels; in-app inbox remains canonical. Read-all affects only notifications visible to the authenticated user at request transaction time.

## 2. Offline synchronization lifecycle

Batch states: `received → validating → partially_applied | applied | rejected`; retry-safe terminal states return the stored result. Event states: `accepted | duplicate | rejected`. Validate installation ownership, event type, payload schema, pack/content entitlement, sequence constraints and replay window. Process each accepted event in a transaction with its unique client event ID. A malformed batch envelope rejects the batch; an invalid event rejects only that event unless later events depend on it. Server computes progress, XP and SRS. Client timestamps never determine rewards or override server ordering.

Conflict policy:
- Duplicate event ID and same canonical payload: return `duplicate` with original result.
- Duplicate event ID and different payload: reject `IDEMPOTENCY_CONFLICT`, record security signal.
- Stale SRS schedule version: accept review evidence once, recompute against current server schedule; do not overwrite a newer schedule blindly.
- Content version withdrawn after download: preserve already-started attempt snapshot if safety/legal policy allows; prevent new starts and explain unavailable item.
- Account deletion pending: reject new sync writes; allow export/deletion worker to finish.

## 3. Moderation lifecycle

Report states: `submitted → queued → assigned → investigating → actioned | dismissed → closed`. Appeal states: `submitted → queued → reviewing → upheld | reversed | modified → closed`. Every transition requires permission, actor, timestamp and reason where action changes user access/content. Reporter identity is not disclosed to the reported user by default. Evidence is limited to the selected reported content snapshot and expires at `retention_until` unless documented legal hold. A moderator may not decide their own appeal alone.

## 4. Content publication lifecycle

Content version states: `draft → submitted → in_review → changes_requested | approved → published → unpublished | archived`. A submitted version is immutable while in review; edits create a new version or return to draft under a new revision. Author cannot approve own version. Publish requires approved version, valid rights, required localization status and media scan status. Publishing updates current published version atomically and emits outbox event. Unpublish prevents new access; active attempts follow snapshot policy. No published version is edited in place.

## 5. Export lifecycle

`queued → processing → ready → expired` or `failed/cancelled`. Export is scoped to the requesting user, generated from a consistent snapshot boundary, excludes secrets and other users' private content, and includes a manifest/schema version. Artifact is encrypted/private and expires after the configured short window. Download requires current authenticated owner and recent auth. Repeated request with same idempotency key returns the same request.

## 6. Deletion lifecycle

`queued → processing → completed` or `on_hold/failed`. Immediately on acceptance: revoke sessions, disable login, discovery, new friend requests, new messages and sync writes. Worker processes domain adapters, private media, AI/speech provider deletion where supported, exports and social references. Retained records must be minimized and justified by approved policy. Tombstones are replayed after every backup restore before user traffic. Failure remains visible as a state and alerts operator; never report completed while required domain deletion failed.

## 7. Competition match lifecycle

`created → waiting → ready → active → completed`; terminal alternatives: `cancelled`, `forfeited`, `voided`. Match configuration and question snapshot freeze at `active`. Server time determines answer windows. Reconnect is permitted only before configured deadline; late answer is rejected. One answer per participant/question unless the mode explicitly allows retry. Tie-break sequence: correctness score, then number of correct answers, then total response time among correct answers, then declared draw. Speed never outweighs correctness. Disconnect handling follows `08_Competition_Specification.md`; no client can declare a winner.

## 8. Background job reliability

Jobs use lease locks, bounded exponential retry with jitter, attempt count and terminal dead-letter state. Job handlers must be idempotent. Outbox rows are committed in the same transaction as domain changes; publisher marks delivery only after downstream acknowledgement. Alerts cover queue age, retry exhaustion, provider failure and stuck deletion/export. Never place raw message bodies, passwords, tokens or audio bytes in job payloads; store references with scoped authorization.
