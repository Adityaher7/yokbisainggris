---
trigger: always_on
description: Test strategy, quality gates, evidence, and honest completion reporting.
---

# Testing and Evidence

- Inspect existing tests and project scripts before adding or running checks.
- Add tests for behavior, validation, permissions, ownership isolation, error paths,
  idempotency, and boundary conditions.
- Prefer deterministic tests; avoid network calls and real provider credentials.
- Use synthetic fixtures and isolated test databases.
- Do not weaken, skip, xfail, or delete a test to make a build green without explicit
  explanation and approval.
- Run the narrowest relevant tests, then lint, formatting, type checking, and broader tests.
- Record exact commands and actual exit/results. A command not run is NOT VERIFIED.
- Review the final diff and inspect for secrets, generated junk, unrelated changes, and
  accidental API/schema changes.
- Report PASS / FAIL / BLOCKED / NOT VERIFIED for each acceptance criterion.
