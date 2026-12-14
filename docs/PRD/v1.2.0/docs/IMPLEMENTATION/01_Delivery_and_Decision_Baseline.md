# 01 — Delivery and Decision Baseline

## 1. Product decisions that MUST NOT drift

| ID | Binding product decision | Implementation rule |
|---|---|---|
| P-01 | Product is `yokbisainggris` | Keep repo, package, UI and docs naming consistent. |
| P-02 | Multi-user foundation, initially invite/approval-only | Every user-owned record is scoped and authorized server-side from day one. |
| P-03 | Future public platform path | Registration policy is a feature flag/policy, not a rewrite of identity architecture. |
| P-04 | Native Mode is exactly one ON/OFF toggle | Do not split into multiple language-mode switches. Persist one boolean preference. |
| P-05 | Native ON = English-only product experience; OFF = Indonesian support | Do not use Native Mode as a difficulty selector. Difficulty is independent. |
| P-06 | CEFR A1, A2, B1, B2, C1, C2 | Skill estimates can differ. No claim of official certification. |
| P-07 | Native-style Challenge is separate from CEFR | Store it as challenge category, never as a CEFR level. |
| P-08 | Five approved cats and no fixed learning roles | Every cat can accompany every supported activity. Memey association is optional only. |
| P-09 | Cost-conscious; no paid dependency without approval | Providers are replaceable; enforce budgets and kill switches. |
| P-10 | React + TypeScript + Vite; Python + FastAPI | Retain current stack absent a documented technical blocker. |

## 2. Technical defaults selected for implementation

These are engineering defaults, not changes to product requirements:

| Area | Default | Reason / change condition |
|---|---|---|
| Architecture | Modular monolith | One API deployment, domain modules, clear boundaries; split only after measured need. |
| Production DB | PostgreSQL | Transactions, constraints, relational integrity and mature migration support. |
| Local DB | PostgreSQL in dev where feasible; SQLite allowed for isolated tests only | Prevent SQLite-specific behavior from leaking into production. |
| API | REST JSON `/api/v1`; OpenAPI generated from FastAPI | Fits current stack and supports typed clients. |
| Identity | Server-managed opaque session in HttpOnly cookie | Simpler revocation and safer browser storage; CSRF protection required. |
| Session | Rotate on login/privilege change; idle and absolute expiry configurable | Avoid indefinite sessions. Initial default: 30-day absolute, 7-day idle; re-auth for sensitive actions. |
| IDs | UUIDv7 where library support is stable; otherwise UUIDv4 | Non-guessable identifiers; never treat IDs as authorization. |
| Time | UTC in storage/API; IANA timezone on profile | Stable ordering and correct local scheduling. |
| Frontend data | Server state is authoritative; local cache is disposable except declared offline packs/events | Avoid treating browser state as trusted. |
| Background jobs | Database-backed job table/worker initially | Avoid introducing a separate queue service in MVP. |
| Files | Private object storage adapter; local filesystem only in development | Never expose private audio or user uploads through public static paths. |
| Search | PostgreSQL full-text/trigram initially | Add a dedicated search service only after measured scale. |
| Realtime | WebSocket/SSE abstraction for chat/competition; REST fallback for reconnect/history | Avoid hard coupling to a vendor. |
| AI/speech | Provider interface, opt-in, server-side calls | No provider is mandatory or pre-approved. |

## 3. Defaults for unspecified product behavior

1. User profile visibility is private by default; friend discovery uses only fields explicitly marked discoverable.
2. Online presence is OFF until the user enables it.
3. Leaderboard participation is OFF until the user opts in.
4. AI feedback is private to the requesting participant by default.
5. No private chat body is written to general logs or analytics.
6. No raw audio is retained after processing unless the user explicitly chooses save/record and the purpose/retention are disclosed.
7. Streaks are encouragement only: missed days do not delete learning progress or impose penalties.
8. Offline XP/rewards remain provisional until server validation.
9. Content is unavailable to learners until approved and published.
10. Feed uses finite pagination and user controls; no forced infinite autoplay.
11. Deletion requests immediately disable login and public discoverability; purge/anonymization follows the published retention schedule and backup expiry.
12. If AI, speech, email, or storage provider is unavailable, core non-provider learning remains usable and the UI explains the temporary limitation.

## 4. Release gates and owner decisions

### Local development
No legal provider or age-policy approval is required to build locally with synthetic/test data.

### Private Alpha — mandatory approvals
- Product owner explicitly approves the minimum-age policy and invite cohort.
- Qualified Indonesian counsel reviews privacy notice, terms, consent language, retention and child-data applicability before collection of real participant data.
- Operator identity and contact channel are supplied; no placeholder legal entity may be published.
- Actual hosting, email/recovery, storage and database providers are selected after pricing, data-region, security, backup and exit-path review.
- Consent, data export/deletion, incident contact, moderation and restore procedures are operational.

**Default release policy if no age decision is made:** do not invite external users. A proposed 18+ Alpha restriction is a conservative recommendation, not an owner-confirmed product decision.

### Public release
Requires a separate launch approval, public registration abuse controls, load/security testing, mature moderation, support capacity, legal review and a costed operating plan.

## 5. Change control
A change to a confirmed product decision requires a dated decision record with owner approval, rationale, affected requirement IDs, data migration impact, UI/API impact, and tests. Technical defaults may change through an ADR if product behavior, privacy promises and cost constraints remain intact.
