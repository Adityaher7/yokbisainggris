# 05 — API Contract

## 1. Global rules

- Base path `/api/v1`; JSON UTF-8; HTTPS outside localhost.
- Cookie session: `Secure`, `HttpOnly`, `SameSite=Lax` (use `Strict` where compatible); CSRF token required for state-changing cookie-authenticated requests. Never put session token in localStorage.
- All timestamps are ISO-8601 UTC. IDs are UUID strings.
- Request body size default 1 MiB; upload endpoints have explicit lower/higher per-type limits.
- Pagination: cursor-based `{items,next_cursor}`; max page size 100, default 25.
- Mutation endpoints accept `Idempotency-Key` where retry could duplicate state.
- Standard error: `{ "error": { "code": "stable_code", "message": "safe localized message", "field_errors": {}, "request_id": "..." } }`.
- Never return stack traces, raw SQL, provider errors, hidden answer keys, private user fields or secrets.

## 2. Authentication and account

| Method | Path | Contract |
|---|---|---|
| POST | `/auth/register` | invitation token + email + password; atomic redemption; 201 |
| POST | `/auth/login` | email/password; generic 401; session cookie + CSRF token |
| POST | `/auth/logout` | revoke current session; 204 |
| POST | `/auth/logout-all` | recent-auth required; revoke all sessions; 204 |
| POST | `/auth/recovery/start` | generic 202 regardless of account existence |
| POST | `/auth/recovery/complete` | single-use expiring token + new password |
| GET | `/auth/sessions` | list current user's sessions, no token hashes |
| DELETE | `/auth/sessions/{session_id}` | revoke own session; 204 |
| GET | `/me` | current profile and preferences |
| PATCH | `/me` | allowlisted profile fields only; optimistic version |
| GET | `/me/preferences` | Native Mode, timezone, reminders, privacy preferences |
| PATCH | `/me/preferences` | one `native_mode_enabled` boolean; other independent preferences |
| POST | `/me/export-requests` | recent-auth; 202 + request status |
| POST | `/me/deletion-requests` | recent-auth + confirmation; 202; disables login immediately |

## 3. Onboarding and assessment

| Method | Path | Contract |
|---|---|---|
| GET/PUT | `/onboarding` | resumable onboarding state; PUT is idempotent |
| POST | `/assessments` | assessment blueprint and skills; creates attempt |
| GET | `/assessments/{id}` | own attempt status and next item; no answer key |
| POST | `/assessments/{id}/responses` | submit response with idempotency key |
| POST | `/assessments/{id}/complete` | finalize when completion rules met |
| GET | `/assessments/{id}/results` | per-skill estimate, confidence, rationale |
| GET | `/me/skill-estimates` | current estimates and evidence date |

## 4. Learning and progress

| Method | Path | Contract |
|---|---|---|
| GET | `/content` | filter by skill, CEFR, topic, duration, type, locale |
| GET | `/content/{content_id}` | published learner-safe content version only |
| POST | `/lessons/{content_id}/attempts` | create attempt; return sanitized lesson payload |
| POST | `/lesson-attempts/{attempt_id}/answers` | evaluate one response; answer key remains server-side |
| POST | `/lesson-attempts/{attempt_id}/complete` | finalize; XP idempotent |
| GET | `/me/progress` | aggregate by skill/objective/content |
| GET | `/reviews/due` | due SRS queue |
| POST | `/reviews` | append review event; server calculates next schedule |
| GET | `/me/xp-ledger` | cursor-paginated ledger, no direct balance mutation |
| POST | `/life-sessions` | create plan with target minutes and optional energy |
| PATCH | `/life-sessions/{id}` | action enum `pause|resume|end`; ownership check |
| GET | `/life-sessions/{id}` | current state and ordered items |
| GET/PATCH | `/me/cat` | selected cat and growth preference |

## 5. Social and communication

| Method | Path | Contract |
|---|---|---|
| GET | `/users/search?q=` | discoverable profiles only; rate-limited; minimal fields |
| POST | `/friend-requests` | recipient ID; reject self/blocked/duplicate |
| GET | `/friend-requests` | incoming/outgoing cursor lists |
| POST | `/friend-requests/{id}/accept` | recipient only; creates canonical friendship |
| POST | `/friend-requests/{id}/reject` | recipient only |
| DELETE | `/friend-requests/{id}` | requester may cancel; recipient may withdraw according to state |
| GET | `/friends` | current user's friends only |
| DELETE | `/friends/{user_id}` | remove friendship |
| POST | `/blocks` | block user; immediate policy enforcement |
| DELETE | `/blocks/{user_id}` | unblock |
| POST | `/reports` | category, subject and optional selected message evidence |
| GET | `/conversations` | only memberships for current user |
| POST | `/conversations` | create allowed 1:1 conversation with friend |
| GET | `/conversations/{id}/messages` | cursor history, membership required |
| POST | `/conversations/{id}/messages` | send text; idempotency; membership/block check |
| POST | `/connect/sessions` | create/invite practice session |
| POST | `/connect/sessions/{id}/join` | accept invite and join |
| POST | `/connect/sessions/{id}/leave` | leave cleanly |
| POST | `/connect/sessions/{id}/end` | host ends session |

Realtime events are delivery hints only; REST history is authoritative. Reconnect clients fetch missed messages/events by cursor.

## 6. AI, speaking and competition

| Method | Path | Contract |
|---|---|---|
| POST | `/ai/feedback` | source reference, purpose, locale; validates consent and privacy scope |
| GET | `/ai/feedback/{id}` | requester only unless explicitly shared |
| POST | `/ai/feedback/{id}/share` | verifies all affected participants opted in |
| DELETE | `/ai/feedback/{id}` | requester removes own feedback where retention permits |
| POST | `/speaking/attempts` | creates attempt; mic consent required |
| POST | `/speaking/attempts/{id}/audio` | signed private upload; strict MIME/size/duration validation |
| POST | `/speaking/attempts/{id}/analyze` | requires speech-provider consent; queued job |
| GET | `/speaking/attempts/{id}` | own attempt/result and confidence metadata |
| POST | `/competitions/matches` | mode, skill, CEFR tier, matchmaking rules |
| POST | `/competitions/matches/{id}/join` | validate eligibility/capacity |
| GET | `/competitions/matches/{id}` | participant-only match state |
| POST | `/competitions/matches/{id}/answers` | server validates question/current turn/time; idempotent |
| POST | `/competitions/matches/{id}/reconnect` | resume if within reconnect window |
| GET | `/leaderboards` | opt-in display names only; filters and pagination |

## 7. CMS and administration

| Method | Path | Permission |
|---|---|---|
| POST/GET | `/admin/invitations` | admin invitation permission |
| POST | `/admin/invitations/{id}/revoke` | admin |
| GET/POST/PATCH | `/admin/content` | editor |
| POST | `/admin/content/{id}/submit-review` | editor, cannot self-approve |
| POST | `/admin/reviews/{id}/approve` | reviewer |
| POST | `/admin/reviews/{id}/request-changes` | reviewer |
| POST | `/admin/content/{id}/publish` | publisher, approved version only |
| POST | `/admin/content/{id}/archive` | publisher/admin |
| GET | `/admin/reports` | moderator, assigned/case scope |
| POST | `/admin/reports/{id}/actions` | moderator with reason |
| GET | `/admin/audit-events` | security/admin scope, redacted |

## 8. Status codes and stable error codes

- `400 invalid_request`; `401 unauthenticated`; `403 forbidden`; `404 not_found`; `409 conflict`; `410 expired_or_revoked`; `422 validation_failed`; `429 rate_limited`; `503 dependency_unavailable`.
- Domain codes include `INVITATION_INVALID`, `INVITATION_REDEEMED`, `SESSION_REVOKED`, `CONSENT_REQUIRED`, `BLOCKED_RELATIONSHIP`, `NOT_CONVERSATION_MEMBER`, `CONTENT_NOT_PUBLISHED`, `IDEMPOTENCY_CONFLICT`, `MATCH_NOT_ACTIVE`, `ANSWER_WINDOW_CLOSED`, `SYNC_EVENT_REJECTED`.
- Use generic auth/recovery errors to prevent account enumeration.

## 9. OpenAPI and implementation requirements

Every endpoint MUST have Pydantic request/response models, auth/permission dependency, ownership tests, validation, error mapping, rate limit classification, audit policy, idempotency policy, and examples. CI must compare generated OpenAPI for unintended breaking changes. API version changes require migration notes and backward-compatibility plan.
