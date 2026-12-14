# 14 — QA and Test Strategy

## Test layers

1. Unit tests: domain rules, validation, scoring, SRS, permissions.
2. Integration tests: database transactions, repositories, auth, external adapters.
3. API tests: schemas, status codes, ownership, rate limits and error behavior.
4. Frontend tests: components, forms, state and accessibility semantics.
5. End-to-end tests: invitation → onboarding → lesson → progress; settings; export/delete.
6. Security tests: IDOR/BOLA, auth/session, injection, XSS, CSRF, rate limits, secrets.
7. Accessibility tests: keyboard, screen reader semantics, contrast, zoom, captions.
8. Performance tests: representative API and content flows.
9. Offline tests: queue, duplicate events, reconnect, account switching.
10. Backup/restore tests: restore into clean environment and reapply deletion tombstones.
11. UAT: representative beginner and non-beginner users.

## Required test cases

- Expired, revoked, reused invitation rejected.
- User A cannot access User B's profile-private records, progress, sessions or exports.
- Session revocation takes effect.
- Native Mode toggle changes locale behavior without deleting progress.
- ON never accidentally displays Indonesian learning translation in ordinary learning UI.
- OFF exposes configured Indonesian explanations.
- A1 content remains beginner-appropriate in Native Mode ON.
- Lesson retry does not duplicate XP.
- Life Mode pause/resume/stop preserves completed work.
- Inactivity creates no punitive loss.
- Cat selection never restricts learning activity.
- Reported chat evidence is limited and access logged.
- AI does not process non-consenting participant messages.
- Voice recording permission is requested only when needed.
- Offline XP remains provisional until server validation.
- Duplicate sync events do not duplicate rewards.
- Account deletion and backup expiry behavior match published policy.
- Critical flows meet accessibility requirements.

## Release quality gates

No release proceeds with unresolved critical security issues, data isolation failures, broken backup/restore, incorrect consent behavior, or unrecoverable progress loss.
