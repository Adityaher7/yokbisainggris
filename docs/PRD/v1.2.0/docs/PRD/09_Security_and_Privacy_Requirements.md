# 09 — Security and Privacy Requirements

## Security objectives

Confidentiality, integrity, availability, user isolation, accountable administration, and safe recovery.

## Mandatory controls

1. Passwords hashed with a modern adaptive password hash (Argon2id preferred where supported); never store plaintext.
2. Session identifiers are unpredictable, protected, revocable, and rotated after authentication/privilege changes.
3. Use secure, HttpOnly, SameSite cookies for browser sessions where that model is selected; protect state-changing requests against CSRF.
4. Authorization is server-side and deny-by-default.
5. Validate object ownership on every user-scoped read/write to prevent IDOR/BOLA.
6. Parameterized database access and schema validation prevent injection.
7. Escape untrusted output and apply a suitable Content Security Policy.
8. Production HTTPS; secure headers; restricted CORS origins.
9. Rate limits and progressive abuse controls for login, recovery, invites, search and AI.
10. Secrets live in environment/secret management, never source control or frontend bundles.
11. Encrypt backups and restrict restore access.
12. Scrub tokens, passwords, private message content, audio and sensitive personal data from logs.
13. Admin actions require least privilege and audit events.
14. Dependencies are scanned and updated through a documented process.
15. Security incidents have triage, containment, notification and recovery procedures.

## Privacy requirements

- Collect only data needed for a stated purpose.
- Explain AI provider processing before the relevant data is sent.
- Separate consent purposes: AI, microphone, voice recording, external processing, optional analytics.
- Record consent version and timestamp.
- Provide withdrawal controls where applicable.
- Avoid using private chats for model training unless a separate valid, explicit process is designed and approved.
- Keep private AI coaching private by default.
- Do not send another participant's messages to AI without that participant's opt-in.
- Retain voice recordings only as long as necessary and let users delete them.
- Publish retention schedules and deletion limitations.
- Provide access/export and deletion request workflows.

## Moderation evidence

General audit logs must not contain message bodies. A reported-content workflow may create a limited snapshot of the specifically reported item and necessary surrounding context, with restricted moderator access, reason, access logging, and a defined retention period. Users must be informed through policy.

## Age and legal readiness

**OPEN DECISION:** product owner must approve minimum age and eligibility before real-user Alpha. **RECOMMENDED:** restrict initial Private Alpha to adults (18+) until child-safety, age assurance, parental/guardian processes where applicable, and legal review are complete.

Obtain qualified Indonesian legal review for UU PDP No. 27/2022, child personal data requirements, electronic system obligations, consumer terms and any other applicable rules. This document is not legal advice and does not certify compliance.

## Data retention baseline (proposed)

| Data | Proposed retention |
|---|---|
| Authentication/security events | 90–180 days, risk-based |
| General operational logs | 30–90 days |
| Private message content | While account/conversation exists, subject to user deletion and legal obligations |
| Reported message snapshot | Limited case period, e.g. 90 days after closure unless legally necessary |
| Raw voice recording | Prefer local/transient; server copies only with explicit purpose and short retention |
| AI request payload | Do not retain by default beyond transient processing; retain minimal usage metadata |
| Consent records | Retain as needed to demonstrate consent and meet legal requirements |
| Backups | Defined rolling schedule; deletion tombstones re-applied on restore |

These are design defaults, not final legal retention determinations. Validate with counsel and operational needs.
