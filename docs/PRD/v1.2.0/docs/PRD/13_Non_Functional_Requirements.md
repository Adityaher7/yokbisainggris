# 13 — Non-Functional Requirements

Targets below are proposed initial engineering objectives and must be validated against actual hosting and device conditions.

| Area | Requirement / initial target |
|---|---|
| Availability | Private Alpha target 99.5% monthly excluding announced maintenance, subject to hosting capability |
| API latency | Typical read API p95 under 500 ms for simple requests in a healthy deployment; external AI excluded |
| Frontend | Core routes usable on current stable desktop/mobile browsers |
| Security | No unresolved critical/high findings at Alpha gate |
| Privacy | Data minimization, consent records, documented retention and deletion |
| Accessibility | WCAG 2.2 AA target for core user journeys |
| Reliability | Idempotent progress/reward writes; no duplicate XP on retries |
| Backup | Automated backups with documented RPO/RTO; restore test before Alpha |
| Maintainability | Typed interfaces, modular domains, linting, formatting, automated tests |
| Scalability | Modular monolith with stateless API where practical; scale only measured bottlenecks |
| Observability | Structured redacted logs, request IDs, error monitoring, health/readiness checks |
| Localization | Locale-aware content and UI architecture from Phase 1 |
| Compatibility | Current stable Chrome, Edge, Firefox, Safari; exact support matrix verified before release |
| Cost | Monthly operating cost tracked; no paid commitment without owner approval |

## Resilience

- External provider timeouts and circuit-breaking where appropriate.
- Graceful AI unavailability.
- Database transaction integrity.
- Safe retries.
- Backup restore runbook.
- Clear degraded-state UI.
- Feature flags for incomplete or failing modules.

## Performance discipline

Set budgets after measuring representative devices and network conditions. Avoid premature optimization but prevent oversized media, unnecessary bundles, unbounded feed requests and expensive database scans.
