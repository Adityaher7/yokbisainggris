# 07 — API and Integration Specification

## Conventions

- Prefix: `/api/v1`.
- JSON request/response bodies.
- HTTPS required outside local development.
- Authentication: secure server-managed session or short-lived access token with refresh/revocation design; choose one implementation and document threat trade-offs before coding.
- Errors use a consistent envelope: `code`, safe `message`, optional `field_errors`, `request_id`.
- Validate all inputs server-side.
- Use pagination for collections.
- Use idempotency keys for non-repeatable writes.
- Do not expose internal stack traces or provider secrets.

## Initial endpoint catalogue

| Method | Path | Purpose | Auth |
|---|---|---|---|
| GET | `/health` | Liveness | Public, minimal |
| GET | `/ready` | Dependency readiness | Internal/monitoring |
| POST | `/api/v1/auth/register` | Invitation-gated registration | Invitation |
| POST | `/api/v1/auth/login` | Authenticate | Public, rate-limited |
| POST | `/api/v1/auth/logout` | Revoke current session | User |
| POST | `/api/v1/auth/recovery` | Start recovery | Public, rate-limited |
| GET | `/api/v1/me` | Current profile/preferences | User |
| PATCH | `/api/v1/me` | Update permitted profile fields | User |
| GET | `/api/v1/onboarding` | Read onboarding state | User |
| PUT | `/api/v1/onboarding` | Save onboarding | User |
| POST | `/api/v1/assessments` | Start assessment | User |
| POST | `/api/v1/assessments/{id}/answers` | Submit answer | Owner |
| GET | `/api/v1/assessments/{id}/result` | Skill estimates | Owner |
| GET | `/api/v1/content` | Search/filter published content | Public or user |
| GET | `/api/v1/content/{id}` | Read content | Public or user |
| POST | `/api/v1/lessons/{id}/attempts` | Submit lesson attempt | User |
| GET | `/api/v1/progress` | Read progress | User |
| GET | `/api/v1/reviews/due` | Due SRS reviews | User |
| POST | `/api/v1/reviews` | Submit review event | User |
| POST | `/api/v1/life-sessions` | Create Life Mode session | User |
| PATCH | `/api/v1/life-sessions/{id}` | Pause/resume/stop | Owner |
| GET | `/api/v1/packs` | List downloadable packs | User |
| POST | `/api/v1/sync` | Submit idempotent sync batch | User |
| GET | `/api/v1/friends` | Friend list | User |
| POST | `/api/v1/friend-requests` | Send request | User |
| POST | `/api/v1/conversations` | Create conversation | User |
| POST | `/api/v1/conversations/{id}/messages` | Send message | Member |
| POST | `/api/v1/ai/feedback` | Request opt-in feedback | User + consent |
| POST | `/api/v1/speaking/attempts` | Create speaking attempt | User + mic consent |
| POST | `/api/v1/competitions/matches` | Create/join match | User |
| GET | `/api/v1/notifications` | List notifications | User |
| POST | `/api/v1/data-exports` | Request export | Re-authenticated user |
| POST | `/api/v1/account-deletions` | Request deletion | Re-authenticated user |
| POST | `/api/v1/admin/invitations` | Create invitation | Admin |
| GET | `/api/v1/admin/reports` | Review reports | Moderator/admin |
| POST | `/api/v1/admin/content/{id}/publish` | Publish approved content | Editor/admin |

## Endpoint requirements

Each endpoint implementation must add:
- Pydantic request and response schemas.
- Authentication and permission dependency.
- Ownership checks.
- Input validation.
- Error mapping.
- Rate limit where abuse is possible.
- Audit event where security relevant.
- Unit/integration tests.
- OpenAPI documentation.

## External integrations

AI, email, speech, TTS, storage and analytics integrations must be behind interfaces. Provider adapters must normalize outputs, enforce timeouts, redact sensitive fields, and handle outages. No provider key may be shipped to the browser.
