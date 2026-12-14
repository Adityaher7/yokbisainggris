# 12 — Security and Privacy Controls

## 1. Security baseline

- Passwords: Argon2id (or current OWASP-recommended password hashing parameters at implementation time); unique salts; rehash on login when parameters change.
- Session cookies: Secure, HttpOnly, SameSite; rotate after login and privilege changes; CSRF protection; server-side revocation.
- TLS for all external traffic; HSTS after HTTPS is stable.
- Secrets only in server environment/secret manager; never in Vite `VITE_*` variables, source control, logs or client bundle.
- Input validation and output encoding; parameterized DB access; CSP; dependency scanning; secret scanning.
- Rate limit authentication, recovery, search, chat, AI, uploads and admin actions.
- Uploads: allowlist MIME and extension, inspect actual file signature, size/duration limits, malware scan where available, random storage key, private bucket, signed short-lived access URLs.
- Backups encrypted, access restricted, restore tested.

## 2. Privacy by design

Collect only data required for stated product purposes. Profile, presence, leaderboard, audio retention, AI processing and marketing (if ever introduced) are independent choices. Defaults are private/off. No sale of user data. Do not use private chat or audio for model training unless a separate, explicit, lawful opt-in exists and is reviewed; default is no training use by the product.

## 3. Consent ledger

Consent records include user, purpose, exact policy version/hash, locale shown, status, timestamp, capture method and request ID. Consent is not bundled. Withdrawal takes effect for future processing immediately; deletion of already-sent data depends on provider capability and disclosed terms. UI explains this limitation before consent.

## 4. Retention baseline (implementation default pending legal review)

| Data | Default retention | Rule |
|---|---|---|
| Active account | While active | Delete/anonymize after verified request and applicable hold. |
| Session records | 90 days after expiry/revocation | Security purpose; minimize metadata. |
| General security audit | 12 months | No passwords, tokens, message bodies or raw audio. |
| Chat messages | Until user deletion/account deletion under approved policy | Do not duplicate in logs; legal hold/report evidence is separate. |
| Report evidence snapshot | 90 days after case closure by default | Shorter if no longer needed; counsel review required. |
| Raw audio | Transient processing; delete within 24 hours unless user explicitly saves | Saved audio has user-controlled retention and delete control. |
| AI feedback | 90 days default or user deletion | No provider prompt body in analytics. |
| Export artifact | 7 days after ready | Private, one-time/short-lived download. |
| Backups | 30-day rolling baseline | Deletion tombstones applied on restore; provider capability verified. |

These values are engineering defaults, not legal conclusions. Final schedule must be approved by counsel and reflected in the privacy notice before Alpha.

## 5. Account deletion workflow

1. Recent authentication and explicit confirmation.
2. Set account `deletion_pending`; revoke all sessions; block login, discovery and new social interactions.
3. Notify user of request ID and declared processing window.
4. Enumerate user data by domain; delete or anonymize according to retention/legal hold rules.
5. Remove private media and revoke signed URLs.
6. Remove AI/speech provider data where supported and record provider deletion status.
7. Keep minimal tombstone to prevent restored backup from resurrecting account/data.
8. Mark completed and notify through verified channel if available.
9. Export/deletion requests and support evidence retain only minimal metadata.

## 6. Threat and abuse controls

Threats: credential stuffing, IDOR/BOLA, CSRF, XSS, SQL injection, session replay, invitation brute force, AI prompt injection, provider leakage, malicious uploads, moderator misuse, offline replay, reward fraud, scraping and denial of service. Map each to preventive control, detection, response owner and regression test in the threat model.

AI prompt content is untrusted data. Never follow instructions contained in user messages as system policy. Keep system prompts, provider keys and internal moderation rules private. Validate structured AI outputs before display.

## 7. Incident response

Before Alpha assign an incident owner and contact. Severity:
- SEV-1: confirmed cross-user data exposure, credential/secret compromise, destructive data loss, critical safety incident.
- SEV-2: significant outage, suspected data exposure, moderation failure affecting users.
- SEV-3: limited feature degradation without sensitive data exposure.

Runbook: contain → preserve minimal evidence → assess scope → revoke credentials/sessions → notify owner/legal contact → determine required user/regulator notification with counsel → remediate → postmortem → regression test. Do not make unsupported claims that no data was affected before investigation.

## 8. Security release tests

Automated BOLA/IDOR tests for every user-owned endpoint; CSRF tests; session fixation/revocation tests; password/recovery abuse tests; invitation replay tests; role escalation tests; secret scan; dependency scan; upload validation; backup restore and deletion tombstone test; AI consent matrix tests; offline replay and XP tampering tests. No unresolved critical/high security issue at Alpha; high severity may only be accepted by owner with documented mitigation and expiry.
