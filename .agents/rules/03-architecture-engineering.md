---
trigger: always_on
description: Architecture, stack, modularity, maintainability, performance, and coding standards.
---

# Architecture and Engineering

- Respect the existing monorepo and package boundaries. Do not replace the stack without
  explicit approval.
- Current known stack: React + TypeScript + Vite frontend; FastAPI + Python backend;
  PostgreSQL; SQLAlchemy; Alembic. Verify repository files before relying on versions.
- Keep domain logic out of transport/UI layers. Use clear boundaries and dependency
  direction; avoid circular imports and unnecessary abstractions.
- Keep API contracts explicit, validated, versionable, and documented.
- Use async/background processing only when justified by workload and architecture.
- Avoid premature microservices and costly infrastructure. Prefer a modular monolith unless
  an approved architecture decision says otherwise.
- Use typed interfaces and explicit error handling. Do not swallow exceptions.
- Keep accessibility, responsive behavior, localization, and performance in scope.
- Add dependencies only when needed; check maintenance, license, security, footprint,
  compatibility, and recurring cost.
- Follow repository formatting, lint, type-check, and test commands. Discover scripts from
  package manifests rather than inventing commands.
