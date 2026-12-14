# 18 — Requirements Traceability Matrix

| Requirement | Feature | Specification | Phase | Acceptance/Test |
|---|---|---|---|---|
| FR-0001–0008 | User/platform | 03, 05, 09 | 0–Alpha | AC-01, AC-02; auth/isolation tests |
| FR-0101–0102 | Onboarding/assessment | 03, 04, 08 | 1 | AC-03; onboarding E2E |
| FR-0103–0105 | Native Mode/i18n | 00, 03, 08 | 1 | AC-04; locale tests |
| FR-0106–0109 | Core learning/progress | 03, 06, 07 | 1 | AC-05, AC-06; lesson/SRS tests |
| FR-0201–0203 | Life Mode | 03, 04, 08 | 2 | AC-07; session tests |
| FR-0204 | Learning Hacks | 02, 03 | 2 | AC-08; content QA |
| FR-0205–0208 | Cats | 00, 02, 10 | 2+ | AC-09; selection/growth tests |
| FR-0301–0308 | Social/AI/competition | 02, 03, 07, 09, 10 | 3+ | Consent, moderation, scoring tests |
| FR-0401–0404 | CMS/feed/media | 10, 12 | 1–4 | Rights, workflow, accessibility tests |
| FR-0405–0408 | Offline | 11 | 2–3 | Sync/idempotency tests |
| FR-0501–0506 | Admin/operations | 05, 07, 09, 14 | 0–Alpha | Admin, audit, backup tests |
| NFR baseline | Quality attributes | 13 | Throughout | Performance/security/accessibility suites |
| SEC baseline | Security/privacy | 09, TECH threat model | 0–Alpha | Threat model and security tests |
| ACC baseline | Accessibility | 08, 13 | Throughout | WCAG-oriented test suite |

Each implementation ticket must link its requirement ID and test case. Add granular rows when requirements are decomposed into implementation stories; do not remove the parent requirement.
