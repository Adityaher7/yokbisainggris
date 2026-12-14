# Security Threat Model — Initial

## Assets
Credentials, sessions, profiles, learning history, private messages, audio, consent records, invitations, admin capabilities, AI provider secrets, backups and reward ledgers.

## Trust boundaries
Browser ↔ API; API ↔ database; API ↔ AI/speech/email provider; admin ↔ moderation/CMS; local offline store ↔ server sync; backup store ↔ restore environment.

## Principal threats and controls

| Threat | Control |
|---|---|
| Credential theft | Adaptive password hashing, secure sessions, rate limits, recovery protections |
| IDOR/BOLA | Server-side ownership checks and negative tests |
| Injection/XSS/CSRF | Parameterized queries, output encoding, CSRF protection, CSP |
| Session theft/replay | Secure cookies/tokens, rotation, expiry, revocation |
| Invitation abuse | Single-use, expiry, revocation, rate limits, atomic redemption |
| AI data leakage | Per-participant consent, context minimization, provider review |
| Secret exposure | Server-side secrets, secret scanning, no frontend keys |
| Malicious uploads | Type/size validation, scanning, isolated storage, no executable serving |
| Moderator misuse | Least privilege, case-scoped access, access audit |
| Backup compromise | Encryption, access controls, restore drills |
| Reward manipulation | Server-authoritative scoring and immutable ledger |
| Offline replay | Idempotency keys, event validation and duplicate detection |

This is an initial threat model. Update it after architecture and provider choices, and before Private Alpha conduct a structured security review.
