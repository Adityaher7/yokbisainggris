# 05 — Technical Architecture

## Architecture decision

**Recommended baseline:** modular monolith with a React web client and FastAPI API. Separate deployable services are not justified for the current scale.

## Logical architecture

```text
Browser (React + TypeScript + Vite)
  ├─ UI / design system / routes
  ├─ feature modules
  ├─ API client and session handling
  └─ limited local cache / offline pack storage
          │ HTTPS + JSON API
          ▼
FastAPI application
  ├─ identity and access module
  ├─ user/profile/onboarding module
  ├─ learning/content module
  ├─ assessment/progress/SRS module
  ├─ Life Mode module
  ├─ social/chat module (later)
  ├─ AI integration boundary (later)
  ├─ media/speaking boundary (later)
  ├─ competition module (later)
  ├─ CMS/admin/moderation module
  └─ export/retention/operations module
          │
          ├─ relational database
          ├─ object/media storage (when needed)
          ├─ background worker (when needed)
          └─ external AI/email providers (optional)
```

## Current stack preservation

- Frontend: React, TypeScript, Vite.
- Backend: Python, FastAPI, Uvicorn, Pydantic Settings.
- Frontend package manager: pnpm.
- Python tooling: uv.
- Existing health endpoint and configuration foundation should be retained and hardened.

## Module boundaries

Each domain owns its business rules and repository/service interfaces. API routes should remain thin. Cross-domain operations use explicit application services and database transactions. Avoid circular imports and direct access to another module's tables without a defined interface.

## Deployment topology

- Local development: frontend and API run separately; database can be a local service or managed free-tier only after evaluation.
- Private Alpha: one web deployment, one API deployment, one managed relational database or controlled self-hosted database, private object storage if needed, HTTPS, backups and monitoring.
- Public production: scale components only when measured load, reliability or security needs justify it.

## Background work

Do not add a queue until there are genuine asynchronous workloads. Initially, simple database-backed tasks or scheduled jobs may suffice. For email delivery, exports, media processing and notifications at scale, introduce a worker and queue with retries, idempotency and dead-letter handling.

## Integration boundaries

AI, speech recognition, TTS, email and media storage must be provider-abstracted. The core domain must not depend on a single vendor's proprietary response format.

## Observability

Use structured logs with correlation/request IDs, error tracking with sensitive-data scrubbing, health/readiness checks, database monitoring and backup alerts. Never log passwords, access tokens, private message bodies or raw voice recordings.

## Architectural non-goals

- No microservices in MVP.
- No Kubernetes.
- No mandatory paid AI.
- No public-scale real-time infrastructure before social feature validation.
- No oversized offline database.
