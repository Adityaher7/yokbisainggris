---
name: test-and-verify
description: Selects and runs safe, relevant tests and quality checks for yokbisainggris, then reports evidence without overstating results.
---

# Test and Verify

1. Discover commands from root and package manifests, CI workflows, and READMEs.
2. Determine whether a command accesses network, production data, secrets, or external services.
3. Use isolated test configuration and synthetic data only.
4. Run focused tests first; then relevant lint, formatting, type checking, build, and integration tests.
5. Do not run migrations or destructive scripts unless the target is confirmed isolated and
   the owner approved the operation.
6. Capture exact command and result. Separate pass, fail, blocked, and not run.
7. Review changed files and check for secrets, generated files, and unrelated modifications.
8. If a check fails, diagnose root cause; do not disable the check or weaken security.
9. Provide a concise evidence-based completion report.
