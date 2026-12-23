# Agent Workflow and Approval Matrix

| Action | Default |
|---|---|
| Read source/docs/tests in workspace | Allowed |
| Create/edit scoped source, test, documentation files | Allowed after task scope is clear |
| Run local lint/typecheck/unit tests | Allowed when command is understood and isolated |
| Install/update dependencies | Ask first |
| Network access or browser interaction | Ask first unless specifically approved |
| Add MCP/plugin/provider integration | Ask first; security review required |
| Read `.env`, secrets, private keys, local DB dumps | Denied |
| Connect to production database/cloud | Denied |
| Apply development/test migration | Ask first |
| Destructive database operation | Denied unless explicit one-time approval |
| Delete/rename large sets of files | Ask first |
| Change authentication/privacy/security policy | Ask first |
| Commit/push/merge/deploy/publish | Ask first |
| Send email/message or incur charges | Ask first |

## Required final report
- Task and scope
- PRD version and requirements
- Files changed
- Tests/commands and exact results
- Security/privacy review
- Risks and unverified items
- Next recommended task
