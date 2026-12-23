---
name: implement-approved-module
description: Implements one approved yokbisainggris module against the active PRD with traceability, tests, and controlled changes.
---

# Implement One Approved Module

Preconditions:
- The owner has approved the module and scope.
- A current-state audit exists or the relevant files/tests have been inspected.
- Applicable PRD requirements and acceptance criteria are known.

Workflow:
1. Restate the approved scope and explicitly list out-of-scope items.
2. Map each requirement to code locations and tests.
3. Identify dependencies, data ownership, authorization, privacy, and migration impact.
4. Present a concise plan before broad or high-risk edits.
5. Implement in small, coherent changes following existing patterns.
6. Add tests for success, invalid input, unauthorized access, wrong-owner access,
   edge cases, and idempotency as applicable.
7. Run focused tests, then relevant lint/type/format/build checks.
8. Inspect the complete diff and search for secrets or accidental changes.
9. Update documentation and traceability records if behavior/contracts changed.
10. Report evidence and unresolved gaps honestly.

Never add a new feature, dependency, provider, table, API field, or architecture pattern
outside the approved scope without asking.
