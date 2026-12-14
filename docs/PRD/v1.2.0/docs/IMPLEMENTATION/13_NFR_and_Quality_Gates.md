# 13 — Non-Functional Requirements and Quality Gates

Targets below are initial engineering objectives for a small invitation-only web release, not measured claims. Validate on a documented test device/network and revise only through an ADR.

## 1. Performance

- Core page LCP target ≤ 2.5 s at p75 on agreed mid-range desktop/mobile network profile; INP ≤ 200 ms; CLS ≤ 0.1.
- API read p95 ≤ 500 ms and normal mutation p95 ≤ 800 ms excluding external provider processing.
- Content listing p95 ≤ 700 ms at Alpha dataset; pagination mandatory.
- No blocking AI/speech call on page load or core lesson submission.
- Lazy-load noncritical media; responsive images; compressed assets; cache immutable published content.

## 2. Reliability and recovery

- Alpha objective: monthly service availability 99.5% after public endpoint deployment, excluding announced maintenance; report actual measurement, not guarantee.
- RPO target ≤ 24 hours and RTO target ≤ 8 hours for Alpha; tighten only when infrastructure supports it.
- Backup restore rehearsal at least before Alpha and after major schema/storage changes.
- Background jobs retry with bounded attempts, exponential backoff and dead-letter visibility.
- Core learning degrades gracefully if AI, speech, realtime or feed provider fails.

## 3. Security

- Zero known critical vulnerabilities at release.
- All user-owned endpoint ownership checks covered by negative tests.
- Secrets absent from repository, client bundle, logs and artifacts.
- MFA required for staff/admin accounts before Alpha if supported by selected auth implementation; otherwise restrict admin access and document compensating control as a release gate.

## 4. Accessibility and usability

Target WCAG 2.2 AA for primary learner flows: semantic headings/landmarks, keyboard access, visible focus, contrast, labels, error announcements, reduced motion, captions/transcripts, alt text, non-color-only status and screen-reader testing. Avoid time limits unless pedagogically required; offer accommodations where feasible.

Responsive support: current stable Chrome, Edge, Firefox and Safari versions at release; mobile browser layouts supported. Native mobile apps are not required for MVP.

## 5. Maintainability and observability

- Type checking, lint, formatting, unit/integration tests and build run in CI.
- Domain modules do not import each other's persistence internals; use service interfaces.
- Structured logs include request ID, actor ID where safe, route, duration and result; redact sensitive values.
- Metrics: request count/latency/error, DB pool, job backlog, storage use, AI/speech usage and estimated cost, sync acceptance/rejection, backup status.
- Alerts for repeated auth failures, 5xx spikes, job backlog, budget threshold and backup failure.

## 6. Browser/data handling

No secret or authoritative score in browser. Use secure cookies, CSRF protection, CSP and safe rendering. Local cache may be cleared without losing server-confirmed progress. Offline events must be visibly pending until accepted.

## 7. Cost constraints

- No paid provider is enabled without product-owner approval.
- Every external provider has monthly hard budget, per-user cap, kill switch, timeout and fallback.
- Alert at 50%, 80%, 100% of configured budget; hard stop at cap unless owner explicitly approves override.
- Track cost per active learner and per AI/speech interaction without storing raw private content in analytics.
- If free-tier quotas or terms change, disable or migrate provider rather than silently incur charges.
