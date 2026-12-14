# 20 — Release Approvals and Risk Register

Implementation ambiguity has been closed with defaults in `docs/IMPLEMENTATION/01_Delivery_and_Decision_Baseline.md`. The items below are not missing engineering specifications; they are real-world approvals or provider selections that cannot truthfully be invented by the specification author. Local implementation may proceed with synthetic data.

## Release approvals

| ID | Required approval / selection | Default handling | Gate |
|---|---|---|---|
| G-001 | Minimum age and invite cohort | No external invitations until owner explicitly approves. 18+ is a conservative proposal, not a confirmed decision. | Private Alpha |
| G-002 | Privacy notice, terms, consent, retention and child-data review | Drafts remain unpublished until qualified Indonesian counsel reviews and operator approves. | Real-user data |
| G-003 | Operator identity, contact, support and incident owner | Do not invent a legal entity or contact. | Private Alpha |
| G-004 | Hosting/database/email/storage provider | PostgreSQL and adapter contracts are specified; select actual vendor only after current price, data region, terms, backup and exit review. | Provider enablement |
| G-005 | AI/speech provider and data terms | Keep adapters disabled until consent, retention, training-use policy, transfer, quality and cost are verified. | AI/speech release |
| G-006 | Cat character bible, final voices and production art | Basic approved identities and selection can be implemented; AI voice requires owner-approved character bible and licensed assets. | Voice/art release |
| G-007 | Starter content catalogue approval | A1/A2 coherent reviewed path required; actual catalogue and content volume approved before Alpha. | MVP/Alpha |

## Engineering defaults already decided

- Authentication: server-managed opaque cookie session with CSRF protection; do not leave auth model undecided during implementation.
- Production database: PostgreSQL.
- Architecture: modular monolith.
- Competition v1 scoring/state machine: `docs/IMPLEMENTATION/08_Competition_Specification.md`.
- Offline v1 event and conflict protocol: `docs/IMPLEMENTATION/10_Offline_and_Sync_Protocol.md`.
- Offline pack count: no arbitrary quantity; release gate is a coherent reviewed pack catalogue with checksum, storage and sync tests.
- AI provider: intentionally not selected because this is a commercial/privacy decision, not an engineering ambiguity.

## Risk register

| ID | Risk | Likelihood | Impact | Mitigation / trigger |
|---|---|---|---|---|
| R-01 | Scope exceeds solo/small-team capacity | High | High | Phase gates, vertical slices, feature flags; do not start social/feed before core learning quality. |
| R-02 | Free hosting limits disrupt Alpha | Medium | High | Verify quotas and export/restore; disable provider before unexpected charge. |
| R-03 | Child data collected before safeguards | Medium | Critical | No external access until age policy and counsel review. |
| R-04 | Cross-user data exposure | Medium | Critical | BOLA tests on every user-owned endpoint; security review before Alpha. |
| R-05 | AI processes non-consenting chat data | Medium | High | Per-participant consent matrix and context minimization tests. |
| R-06 | Copyright claim on media | Medium | High | Rights metadata, human review, takedown process; disable disputed asset. |
| R-07 | AI cost spikes or abuse | Medium | High | Per-user/global budgets, alert thresholds, kill switch, provider abstraction. |
| R-08 | Offline sync duplicates progress/rewards | Medium | Medium | Unique event IDs, idempotent transactions, server-authoritative ledger. |
| R-09 | CEFR/content mismatch | Medium | High | Human review and level rationale; no unvalidated level claims. |
| R-10 | Social/competition delays core learning | High | High | Separate phase; release only after MVP exit. |
| R-11 | Speech analysis misjudges accent/audio | Medium | Medium | Confidence, intelligibility focus, optional use and no false precision. |
| R-12 | Backup deletion expectations misunderstood | Medium | High | Tombstones on restore; published retention policy; restore drill. |
| R-13 | Cat AI conversation costs conflict with open-ended UX | Medium | High | No arbitrary message cap as product default; efficient provider routing and transparent graceful fallback under hard operating limits. |

## Change control

Changes to confirmed product decisions require explicit owner approval, dated decision-log entry, affected requirement IDs, data/API/UI migration impact and regression tests. Changes to implementation defaults require an ADR and must not silently alter product behavior or privacy promises.
