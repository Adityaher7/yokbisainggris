# 19 — Requirement Acceptance Catalogue

This catalogue turns the stable requirement groups in `02_Domain_Requirements.md` into testable release evidence. Parent requirement IDs remain authoritative; add child test IDs rather than renumbering parent requirements.

## 1. Test record format

Every test case records: `test_id`, parent requirement ID(s), preconditions/fixtures, action, expected result, test level (unit/integration/contract/E2E/security/accessibility), automation status, evidence link, build/commit, result and defect ID. Tests must run against PostgreSQL for persistence/transaction behavior. Use synthetic accounts and fixtures.

## 2. Acceptance catalogue

| Test ID | Requirement IDs | Given / When | Then / measurable acceptance |
|---|---|---|---|
| AT-ID-001 | ID-001–003 | Invalid, expired, revoked, exhausted or wrong-email invitation is redeemed | No account is created; safe domain error; audit contains no raw token. |
| AT-ID-002 | ID-002 | Two concurrent requests redeem one single-use invitation | Exactly one succeeds; one redemption row and use_count increment. |
| AT-ID-003 | ID-004–006 | Login/recovery/session revocation/sensitive action | Generic auth errors; revoked session rejected on next request; recent-auth enforced. |
| AT-ID-004 | ID-007–009 | Export and deletion requested by user A while user B has related data | Export contains only A-owned data; deletion disables A login; B's data remains; tombstone survives restore. |
| AT-ONB-001 | ONB-001–002,007 | User skips optional fields and leaves onboarding midway | Required minimum captured; optional fields skippable; resume restores last completed step. |
| AT-ONB-002 | ONB-003–006 | Placement completed with mixed skill evidence | Separate per-skill estimates/confidence; unsupported skills say insufficient data; retake preserves history. |
| AT-LOC-001 | LOC-001–007 | Toggle OFF→ON→reload→OFF across all screens | One boolean persists; English-only coverage on ON; locale fallback explicit; progress/content IDs unchanged. |
| AT-LOC-002 | LOC-008 | Consent prompt opened in each mode | Consent text follows selected mode; exact locale/version/hash recorded; no hidden second toggle. |
| AT-LRN-001 | LRN-001–003,006–008 | Learner opens authored lesson and exercises | Objective/instructions/interactions/feedback/completion rule exist; only published version visible. |
| AT-LRN-002 | LRN-004–007 | Deterministic and open-text answers submitted | Deterministic rubric produces stable result; AI feedback is optional and labeled; retries idempotent. |
| AT-HACK-001 | HACK-001–002 | Catalogue coverage audit | All named techniques including thinking in English have explanation, use case, activity, example and limitations. |
| AT-LIFE-001 | LIFE-001–007 | 2/5/10/20–30 min session paused, resumed, ended early or timed out | Session state valid; completed work retained; no penalty; timeout does not discard activity; Rescue Session available. |
| AT-PRO-001 | PRO-001–007 | Duplicate completion/review events and missed streak | XP posted once; SRS server schedule stable; progress retained; streak does not gate or punish. |
| AT-CAT-001 | CAT-001–008 | Select each of five cats and use across all activity types | All five selectable; no exclusive role/advantage; growth event idempotent; dialogue optional; no inactivity decay. |
| AT-SOC-001 | SOC-001–004 | Search, request, accept/reject/cancel/remove/block users | Only discoverable minimal profiles shown; invalid/blocked requests rejected; presence hidden by default. |
| AT-SOC-002 | SOC-005–009 | Send/retry/read/report messages and Connect join/leave/reconnect | Membership enforced; duplicate send not duplicated; block stops new contact; mic/camera never forced. |
| AT-AI-001 | AI-001–007 | AI feedback with consent combinations | No provider call without required consent; private default; other-author text excluded without consent; annotation does not alter message. |
| AT-SPK-001 | SPK-001–004 | Record, cancel, analyze, revoke and delete audio | Mic is opt-in; transient retention expires; provider call requires separate consent; uncertainty/audio quality visible. |
| AT-CMP-001 | CMP-001–007 | Practice duel, timed 1v1, daily challenge, tie and disconnect | Correctness drives score; speed only tie-break; server time authoritative; reconnect deterministic; leaderboard opt-in. |
| AT-FEED-001 | FEED-001–006 | Browse finite feed and wordless clip in both modes | Categories correct; rights approved; context/vocab/prompt accessible; no forced infinite autoplay; language behavior correct. |
| AT-OFF-001 | OFF-001–004 | Download pack, go offline, complete content, sync/retry/remove | Manifest checksum verified; offline state visibly provisional; sync idempotent; server validates XP; storage usage updates. |
| AT-ADM-001 | ADM-001–006 | Editor submits, reviewer decides, publisher publishes, moderator handles report | Four-eyes rule enforced; role scopes enforced; evidence minimal; privileged actions audited. |
| AT-NFR-001 | NFR / SEC / ACC | Load, security, accessibility and recovery suites | Thresholds from `13_NFR_and_Quality_Gates.md` met; no unresolved critical security issue for Alpha. |

## 3. Required negative and boundary tests

- Every user-owned endpoint: attempt access using a second user's UUID and cursor; expect `404` or safe `403` without data leakage.
- Every mutation with idempotency: replay identical key/body; expect same logical result; replay same key/different body; expect `409 IDEMPOTENCY_CONFLICT`.
- Every enum, size, duration, cursor and upload field: boundary and malformed input.
- Every privileged route: learner, editor, moderator and admin role matrix.
- Every provider integration: timeout, 429, 5xx, invalid response, unavailable provider, consent withdrawn during job.
- Every background job: duplicate delivery, worker crash before/after commit, retry exhaustion and dead-letter handling.
- Every locale: missing translation, long strings, screen reader names and right error language.
- Every data deletion flow: normal completion, provider unavailable, legal hold, backup restore and partial failure.

## 4. Evidence and release rule

A test marked “passed” must link machine-readable CI result or signed manual evidence. A requirement is not done because code exists or a screen renders. A requirement is done only when its applicable tests pass, permission checks pass, documentation/OpenAPI are updated and no known blocker remains. Release exceptions require named owner, reason, mitigation, expiry date and affected requirement IDs.
