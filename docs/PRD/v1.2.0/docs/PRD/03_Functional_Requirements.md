# 03 — Functional Requirements

The following requirements are normative. Acceptance details are expanded in `15_MVP_and_Acceptance_Criteria.md`.

## Account, access and consent

| ID | Requirement | Priority |
|---|---|---|
| FR-0001 | A user can register only with a valid invitation or approved access during restricted release. | P0 |
| FR-0002 | The system authenticates users securely and supports session revocation. | P0 |
| FR-0003 | Every protected request is authorized server-side against the authenticated user and role. | P0 |
| FR-0004 | A user cannot read or modify another user's private records by changing identifiers. | P0 |
| FR-0005 | The user can view and manage active sessions/devices. | P1 |
| FR-0006 | Consent for AI processing, microphone, recording and external processing is recorded separately and can be withdrawn where applicable. | P0 |
| FR-0007 | The user can request a basic data export and account deletion. | P0 |
| FR-0008 | Administrative roles and permissions are least-privilege and auditable. | P0 |

## Onboarding, localization and learning

| ID | Requirement | Priority |
|---|---|---|
| FR-0101 | Onboarding captures goals, relevant profile, available time and skill priorities with skippable optional questions. | P0 |
| FR-0102 | Initial placement estimates ability by skill and explains uncertainty. | P0 |
| FR-0103 | Native Mode is a single persistent ON/OFF preference. | P0 |
| FR-0104 | ON renders the application experience in English; OFF enables Indonesian support. | P0 |
| FR-0105 | Locale-aware content supports English and Indonesian variants without duplicating learning identity/progress. | P1 |
| FR-0106 | Learning content is organized by skill, objective, level and prerequisite. | P1 |
| FR-0107 | The user can complete lessons and receive relevant feedback. | P1 |
| FR-0108 | Progress is recorded per user, skill, content item and learning objective. | P1 |
| FR-0109 | Review scheduling supports spaced repetition and user-visible due items. | P1 |

## Adaptive practice and companions

| ID | Requirement | Priority |
|---|---|---|
| FR-0201 | Life Mode creates a session for 2, 5, 10 or 20–30 minutes. | P1 |
| FR-0202 | Life Mode can pause, resume and stop without losing valid completed activity. | P1 |
| FR-0203 | Life Mode recommendations consider ability, goals, time, progress and optional self-reported energy. | P1 |
| FR-0204 | Learning Hacks explain and provide practice for the named techniques. | P1 |
| FR-0205 | The user can select any of the five approved cats. | P1 |
| FR-0206 | Any selected cat can accompany any learning activity. | P1 |
| FR-0207 | Cat growth is optional and never penalizes inactivity. | P2 |
| FR-0208 | AI cat dialogue and generated voice are optional future capabilities. | P3 |

## Social, AI and competition

| ID | Requirement | Priority |
|---|---|---|
| FR-0301 | Users can search for and send/receive friend requests subject to privacy rules. | P2 |
| FR-0302 | Users can block and report other users. | P0 when social is released |
| FR-0303 | Conversation participants control whether their messages may be processed by AI. | P0 when AI chat is released |
| FR-0304 | Private AI feedback is visible only to its intended recipient by default. | P1 |
| FR-0305 | Shared feedback requires explicit participant consent. | P1 |
| FR-0306 | Speaking practice supports staged audio capabilities and clear permission prompts. | P1 |
| FR-0307 | Competition supports defined levels, rules, fair scoring and disconnection handling. | P2 |
| FR-0308 | Public leaderboard participation is opt-in and uses a display name. | P2 |

## Content, feed and offline

| ID | Requirement | Priority |
|---|---|---|
| FR-0401 | Content records include level, skill, locale, source/provenance and rights metadata. | P1 |
| FR-0402 | CMS content follows draft, review, publish and archive states. | P1 |
| FR-0403 | Feed items are categorized serious, funny or relaxed. | P2 |
| FR-0404 | Wordless clips include a meaningful visual-context explanation or accessible description. | P2 |
| FR-0405 | Users can download supported learning packs and see their offline availability. | P2 |
| FR-0406 | Offline XP remains provisional until server validation. | P2 |
| FR-0407 | Sync operations are idempotent and duplicate progress/rewards are prevented. | P2 |
| FR-0408 | Users can control storage and remove downloaded packs. | P2 |

## Operations and quality

| ID | Requirement | Priority |
|---|---|---|
| FR-0501 | Admins can issue, expire and revoke invitation codes. | P0 |
| FR-0502 | Admins can manage roles and review reports within authorized scope. | P0 for Alpha |
| FR-0503 | Security-relevant events are logged without placing private message bodies in general audit logs. | P0 |
| FR-0504 | Feature flags hide incomplete capabilities from users. | P1 |
| FR-0505 | The system exposes operational health and error monitoring. | P0 |
| FR-0506 | Backup and restore procedures are documented and tested before Alpha. | P0 |
