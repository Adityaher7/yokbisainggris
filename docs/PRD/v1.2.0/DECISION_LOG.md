# Decision Log — Active Baseline 1.2.0

## Product-owner confirmed decisions (immutable without explicit owner approval)

| ID | Decision | Status |
|---|---|---|
| D-001 | Product name is yokbisainggris | CONFIRMED |
| D-002 | Multi-user foundation with initial invite/approval access | CONFIRMED |
| D-003 | Native Mode is one ON/OFF toggle; ON English-only, OFF Indonesian support | CONFIRMED |
| D-004 | CEFR A1–C2 supported with skill-specific estimates | CONFIRMED |
| D-005 | Native-style Challenge is separate from CEFR | CONFIRMED |
| D-006 | Five approved cat identities; any cat can accompany any activity | CONFIRMED |
| D-007 | Cost-conscious; no paid dependency without approval | CONFIRMED |
| D-008 | React/TypeScript/Vite and FastAPI foundation retained | CONFIRMED |
| D-009 | English-learning outcomes span reading, listening, writing, speaking and practical use | CONFIRMED |
| D-010 | Friends, AI-assisted practice, competition, Learning Break and educational feed remain in product vision | CONFIRMED |

## Implementation defaults (not new product-owner claims)

| ID | Default | Status |
|---|---|---|
| I-001 | Modular monolith with domain boundaries | IMPLEMENTATION DEFAULT |
| I-002 | PostgreSQL production database | IMPLEMENTATION DEFAULT |
| I-003 | Server-managed opaque cookie session with CSRF protection | IMPLEMENTATION DEFAULT |
| I-004 | REST JSON API under `/api/v1`, OpenAPI generated from FastAPI | IMPLEMENTATION DEFAULT |
| I-005 | UUID identifiers, UTC timestamps, IANA user timezone | IMPLEMENTATION DEFAULT |
| I-006 | Private-by-default profile, presence OFF, leaderboard opt-in OFF | IMPLEMENTATION DEFAULT |
| I-007 | Server-authoritative progress, SRS, XP and competition scoring | IMPLEMENTATION DEFAULT |
| I-008 | Provider adapters, opt-in AI/speech, budgets and kill switches | IMPLEMENTATION DEFAULT |
| I-009 | Daily encrypted backup target, 30-day rolling retention baseline, restore rehearsal | IMPLEMENTATION DEFAULT pending provider/legal verification |
| I-010 | Offline batch/event API contract and event validation in v1.2.0 addendum | IMPLEMENTATION DEFAULT |
| I-011 | In-app notification inbox canonical; email/push disabled until approved provider | IMPLEMENTATION DEFAULT |
| I-012 | Moderation appeals use an independent reviewer from original moderator where practicable | IMPLEMENTATION DEFAULT |

## Release approvals still required

| ID | Approval | Status |
|---|---|---|
| G-001 | Product-owner minimum-age policy and invite cohort | RELEASE BLOCKER before external Alpha |
| G-002 | Indonesian legal review of privacy notice, terms, consent, retention and child-data applicability | RELEASE BLOCKER before real-user data collection |
| G-003 | Operator identity/contact and support/incident owner | RELEASE BLOCKER before Alpha |
| G-004 | Hosting, email/recovery, storage and AI/speech provider selection after current terms/pricing review | RELEASE BLOCKER for enabling each external provider |
| G-005 | Final cat character bible, voice and art approval | RELEASE BLOCKER only before AI/voice/art assets ship; not for basic cat selection |

Technical defaults may change through an Architecture Decision Record if product behavior, privacy promises and cost constraints remain intact. A confirmed product decision may only change with explicit owner approval and a dated impact record.
