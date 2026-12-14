# Architecture Decisions

## ADR-001 — Preserve existing application stack
**Status:** Confirmed baseline
React + TypeScript + Vite frontend and Python + FastAPI backend are retained. Replacement requires documented evidence.

## ADR-002 — Modular monolith first
**Status:** Recommended
Use domain modules within one backend deployment. Extract services only when scaling, team ownership, isolation or reliability demands justify it.

## ADR-003 — Multi-user isolation from inception
**Status:** Confirmed
Every user-owned resource is authorized server-side. No single-user shortcut.

## ADR-004 — Native Mode as one toggle
**Status:** Confirmed
A single persisted preference controls language experience. Locale-aware content is designed from Phase 1.

## ADR-005 — PostgreSQL target
**Status:** Recommended
Use PostgreSQL for production relational integrity. Validate local development and migration approach before Alpha.

## ADR-006 — Provider abstraction
**Status:** Recommended
AI, speech, TTS, email and storage integrations use interfaces to reduce lock-in and enable optionality.

## ADR-007 — No paid dependency without approval
**Status:** Confirmed
Cost and terms must be verified before provider commitment.
