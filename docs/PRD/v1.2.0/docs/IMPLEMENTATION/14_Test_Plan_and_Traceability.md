# 14 — Test Plan and Traceability

## 1. Test pyramid

- Unit: domain rules, scoring, validation, SRS, localization fallback, permission evaluation.
- Integration: API + PostgreSQL transaction/constraints, session/consent, sync idempotency, provider adapters mocked.
- Contract: OpenAPI schema, API error envelope, realtime event schema, pack manifest.
- E2E: registration → onboarding → lesson → progress → review; Life Mode; Native Mode; cat selection; export/deletion request; social/chat; competition.
- Security: BOLA/IDOR, CSRF, session revocation, privilege escalation, invitation replay, consent matrix, upload and offline tampering.
- Accessibility: automated scan plus keyboard and screen-reader manual test.
- Performance: representative Alpha dataset and concurrent user scenarios.
- Recovery: backup restore, tombstone replay, migration rehearsal.

## 2. Definition of done for every requirement

A requirement is DONE only when: implementation is merged; migrations are reviewed; unit/integration/E2E tests appropriate to risk pass; permission/ownership tests pass; accessibility is checked for UI; telemetry and safe errors exist; docs/OpenAPI updated; no secret or debug artifact included; product behavior matches the requirement; and evidence is linked to the requirement ID.

## 3. Traceability matrix

| Requirement group | Specification | Minimum tests |
|---|---|---|
| ID-001–009 | 02,03,04,05,12 | invitation concurrency, auth, sessions, export/delete isolation |
| ONB-001–007 | 02,06 | onboarding resume, skill-specific estimates, uncertainty, retake |
| LOC-001–008 | 02,01 | toggle persistence, English-only coverage, locale fallback, same progress IDs, consent comprehension |
| LRN-001–008 | 02,06,11 | content validation, hidden answer key, scoring, retry/idempotency |
| HACK-001–002 / LIFE-001–006 | 02,06 | catalogue coverage, planner duration, pause/resume, early stop |
| PRO-001–007 | 02,04,06 | event ledger, SRS schedule, XP idempotency, streak non-punitive |
| CAT-001–006 | 02,04,09 | five cat seed, cross-activity, growth idempotency, no regression |
| SOC-001–009 | 02,03,05,07,12 | privacy search, request state machine, block, member access, reconnect |
| AI-001–006 / SPK-001–004 | 02,05,07,12 | consent matrix, context minimization, private visibility, mic/storage revocation |
| CMP-001–007 | 02,05,08 | server scoring, tie, disconnect, anti-cheat and opt-in leaderboard |
| FEED-001–005 / OFF-001–004 | 02,05,10,11 | finite pagination, rights, offline event replay and pack checksum |
| ADM-001–006 | 02,03,05,11,12 | role matrix, four-eyes publishing, case scope and audit redaction |
| NFR | 13,15 | performance, accessibility, recovery, observability |

## 4. Required E2E journeys

1. Invite → register → login → onboarding → skill estimate → first A1 lesson → completion → progress.
2. Native Mode OFF → ON → navigate all supported screens → verify English → return OFF → progress unchanged.
3. Life Mode 2-minute → complete one activity → end early → verify no penalty and progress retained.
4. Select each cat → open several activity types → switch growth mode → verify no feature lock.
5. Download pack → airplane mode → complete lesson → reconnect → sync → retry same batch → no duplicate XP.
6. Two users send/accept friend request → chat → block → verify contact prevention and privacy.
7. AI chat feedback: requester consent only vs both consent vs withdrawn consent; expected private/shared/denied behavior.
8. Competition: match → answers → disconnect/reconnect → finish → verify server score and leaderboard opt-in.
9. User requests export/deletion → access restriction → worker processing → tombstone survives restore.
10. Editor submits content → reviewer approves → publisher publishes → learner sees immutable published version only.

## 5. Release gate checklist

### MVP candidate
- All P0/P1 MVP requirements implemented or explicitly excluded by approved scope record.
- All ACs pass; no critical defects; high defects have owner-approved mitigation and expiry.
- A1/A2 starter curriculum reviewed; higher levels accurately marked as incomplete if not populated.
- Native Mode coverage test passes; accessibility audit for primary flows passes.
- Cost and provider use documented; no unapproved charges.

### Private Alpha
- All identity, isolation, consent, export/deletion, backup/restore, monitoring and moderation controls operational.
- Age policy and legal docs approved by owner/counsel; provider terms verified.
- Incident contact and support process staffed.
- No unresolved critical/high security issue without explicit documented exception.

### Public release
- Separate approval, load test, penetration test, legal review, abuse/moderation capacity, cost plan, support and incident response.
