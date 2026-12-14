# 02 — Complete Feature Inventory

Priority: P0 = required foundation or release safety; P1 = core product; P2 = important expansion; P3 = future capability. Phase labels are planning recommendations, not feature deletion.

| ID | Domain | Scope | Priority | Planned phase |
|---|---|---|---|---|
| F01 | Core Learning | Vocabulary, grammar, reading, listening, writing, speaking, pronunciation, sentence building, expressions, idioms, phrasal verbs, practical English | P0/P1 | 1–3 |
| F02 | AI Companion | Free conversation, corrections, natural wording, roleplay, scenarios, adaptive explanations | P2 | 3+ |
| F03 | Learning Hacks | Chunking, comprehensible input, shadowing, active recall, SRS, immersion, interleaving, elaboration, dual coding, self-explanation, deliberate practice, microlearning, contextual learning, thinking in English, confidence/productivity habits | P1 | 2 |
| F04 | Life Mode | 2/5/10/20–30 minute adaptive sessions, pause/resume/stop, Rescue Session | P1 | 2 |
| F05 | Learning Break | Mini quizzes, stories, memes, expressions, facts, audio, dictation | P2 | 3 |
| F06 | Educational Feed | Serious/funny/relaxed, contextual clips, wordless clips, recommendations, accessibility | P2 | 3+ |
| F07 | Connect | Partner practice, speaking rooms, invitations, session controls | P2 | 3+ |
| F08 | Friends | Search, requests, friend list, optional online state, block/report | P2 | 3 |
| F09 | AI-assisted Chat | Private feedback, suggestions, consent for both participants, opt-out | P2 | 3+ |
| F10 | Speaking Intelligence | Recording, playback, shadowing, STT, IPA, stress, intonation, rhythm, voice partner | P1/P2 | 1–4 staged |
| F11 | Competition | 1v1, quick match, teams, timed, survival, daily, boss; XP, badges, leaderboards | P2 | 3+ |
| F12 | Cats | Five characters, selection, companion interactions, growth, optional AI/TTS | P1 | 2 basic; advanced later |
| F13 | Native Mode | One ON/OFF toggle; English-only vs Indonesian support | P0 | 1 |
| F14 | Offline Library | Download packs, offline progress, versioning, sync, conflict handling | P2 | 2 basic; 3 advanced |
| F15 | Assessment & Progress | Placement, skill-specific estimates, weakness, recommendations, review | P0/P1 | 1 |
| F16 | Onboarding | Goals, profile, skills, time, preferences, assessment | P0 | 1 |
| F17 | User & Platform | Auth, roles, isolation, invitation, privacy, moderation, backup, export/delete | P0 | 0–Private Alpha |
| F18 | CMS | Draft/review/publish/archive, CEFR/category, media rights, versioning | P1 | 1–2 |
| F19 | Search | Learning content, vocabulary, grammar, users/friends subject to privacy | P2 | 2–3 |
| F20 | Data Ownership | Export, deletion, recovery, session/device management | P0 | 0–Private Alpha |
| F21 | Notifications | In-app center, preferences, reminders, social notices | P1 | 1 basic; 3 expanded |
| F22 | Administration | Admin console, roles, invitations, moderation, audit, feature flags | P0 | 0–Private Alpha |
| F23 | Consent | Consent ledger for AI, microphone, recording, external processing | P0 | 1 |
| F24 | Observability | Error monitoring, operational metrics, audit events | P0 | 0–Private Alpha |
| F25 | Accessibility | Keyboard, screen reader, contrast, captions, reduced motion | P0 | Throughout |

## Feature boundaries

- Speaking remains in the product. Advanced STT and AI pronunciation analysis are staged; MVP may use learning content and local playback/recording if feasible.
- Connect, social chat and advanced competition are post-MVP unless later evidence changes priority.
- Native Mode foundation and locale-aware content are Phase 1, not postponed until after onboarding.
- Search has a phase assignment; basic content search may precede social search.
- Notification foundations must exist for security and essential account events; promotional reminders are optional.
- Cat basic selection and static assets are MVP candidates; AI conversations and premium voice generation are later.
- Offline MVP is limited to selected packs and clearly declared offline actions; robust multi-device sync is later.
