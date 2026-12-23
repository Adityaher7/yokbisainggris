---
name: security-review
description: Reviews yokbisainggris code and design for authentication, authorization, privacy, secrets, tenant isolation, abuse, and secure data handling.
---

# Security Review

Review the relevant PRD security requirements and threat model first.

Check:
- Authentication, password hashing, recovery, session lifecycle, cookies, CSRF, and rate limits.
- Authorization on every endpoint and resource; wrong-user and wrong-role access.
- Invitation token entropy, hashing, expiry, revocation, and atomic redemption.
- Input validation, output exposure, error messages, injection, SSRF, and unsafe file handling.
- Secrets handling, logging, configuration, dependency risk, and external data transfers.
- Privacy minimization, consent, retention, export, deletion, audio/chat/AI data handling.
- Audit events and abuse/moderation controls where required.
- Database constraints, transactions, idempotency, and ownership indexes.

For every finding provide severity (Critical/High/Medium/Low/Informational), file/line,
impact, reproducible evidence, and a concrete remediation.
Do not claim absence of vulnerabilities from static review alone. Do not run intrusive
scans, exploit production, or access real user data. Ask before installing scanners or
sending code to external analysis services.
