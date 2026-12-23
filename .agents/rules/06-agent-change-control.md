---
trigger: always_on
description: Required agent workflow, approvals, scope limits, and reporting format.
---

# Agent Change Control

- Default to audit/plan before implementation when starting in an unfamiliar repository,
  touching multiple modules, changing schema/security, or changing more than a few files.
- For read-only audit tasks, do not edit files.
- Before edits, state scope, expected files, acceptance criteria, risks, and checks.
- Ask before: adding dependencies; changing architecture; editing PRD/decision records;
  changing auth/security/privacy behavior; database migrations or data operations;
  network/provider integration; deleting or renaming files; changing CI/deployment;
  publishing/deploying; or any operation with cost or irreversible impact.
- Never use broad destructive commands (`rm -rf`, recursive deletion, `git reset --hard`,
  `git clean -fd`, force push, database DROP/TRUNCATE) without explicit approval.
- Never overwrite user changes. If the working tree is dirty, inspect and preserve them.
- Do not commit, push, merge, tag, or deploy unless explicitly asked.
- Use separate Git worktrees for parallel implementation where supported. Do not let
  parallel agents edit the same files or shared migration chain concurrently.
- The main agent must integrate and review subagent work; delegation does not transfer
  responsibility.
- Final report format:
  1. Scope completed
  2. Files created/modified/deleted
  3. PRD requirements addressed
  4. Commands run and exact results
  5. Security/privacy considerations
  6. Known gaps and NOT VERIFIED items
  7. Recommended next step
