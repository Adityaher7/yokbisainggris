---
trigger: always_on
description: Security, privacy, secrets, user-data, authorization, and external-service rules.
---

# Security and Privacy

- Apply least privilege and deny-by-default authorization.
- Treat all user-owned records as tenant data. Scope every query and mutation to the
  authenticated user and required permission.
- Validate input at trust boundaries; encode output; use parameterized database operations.
- Use secure password hashing through a maintained password-hashing library and approved
  parameters. Never invent a cryptographic algorithm.
- Never store raw passwords, raw session tokens, raw reset tokens, or raw invitation tokens.
- Protect sessions against fixation, theft, CSRF, replay, and inappropriate lifetime.
- Apply rate limits and abuse controls to authentication, recovery, invitation redemption,
  and expensive AI/media endpoints.
- Do not reveal whether an email exists unless the approved product/security contract allows it.
- Do not log secrets or private content. Minimize IP/user-agent retention and follow the PRD.
- Treat audio, speech transcripts, chat messages, AI prompts/outputs, reports, and learning
  history as potentially sensitive.
- Do not send private content to AI/media providers until the provider, purpose, consent,
  retention, region, and data minimization are reviewed and approved.
- Use synthetic data in development and tests.
- Do not treat UUIDs, hidden UI controls, or client-side checks as authorization.
- Security-sensitive behavior requires negative tests (unauthenticated, wrong owner,
  wrong role, revoked/expired token, replay, rate limit, and invalid input as relevant).
- Any security regression, exposed secret, cross-user access, or unexplained personal-data
  flow is a release blocker.
