---
name: project-audit
description: Performs a read-only audit of yokbisainggris repository progress, PRD traceability, architecture, security, tests, and gaps. Use before taking over existing work or planning a milestone.
---

# Project Audit (READ-ONLY)

Do not modify files, run migrations, install dependencies, connect to external services,
or access `.env`/secrets.

1. Inspect Git branch, `git status --short`, and recent commits.
2. Read root `AGENTS.md` and all applicable `.agents/rules/*.md`.
3. Identify active PRD version using README, version history, package manifest, and decision log.
4. Read the PRD master, final audit, open decisions/risks, roadmap, traceability matrix,
   security/privacy requirements, technical architecture, API conventions, data model,
   schema dictionary, migration strategy, and QA strategy as relevant.
5. Inspect repository structure and current code. Do not infer status from file names alone.
6. Inspect tests and package scripts. Do not run destructive or externally connected commands.
7. Build a traceability matrix: requirement, implementation evidence, test evidence, status.
8. Classify each item as IMPLEMENTED & VERIFIED, IMPLEMENTED BUT NOT VERIFIED,
   PARTIAL, NOT IMPLEMENTED, BLOCKED, or CONFLICT.
9. Identify security/privacy risks, dependency/infrastructure costs, and undocumented decisions.
10. Recommend the next smallest safe milestone.

Output:
- Executive summary
- Verified current baseline
- PRD version and documents consulted
- Feature/requirement status matrix
- Security and privacy findings with severity and evidence
- Tests and checks actually run
- Conflicts/open decisions
- Proposed next milestone and acceptance criteria

Do not change code or PRD. Do not claim a security audit is a penetration test.
