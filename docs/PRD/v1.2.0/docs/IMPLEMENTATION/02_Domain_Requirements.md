# 02 — Domain Requirements and User-Visible Behavior

This document defines observable behavior. All requirements use stable IDs. A requirement is complete only when its acceptance tests pass.

## 2.1 Identity, invitation and account

- ID-001 Registration MUST require a valid, unexpired, unused invitation during restricted access.
- ID-002 Invitation redemption MUST be atomic: concurrent requests can produce at most one account redemption.
- ID-003 Invitations MUST support creator, intended email (optional), role ceiling, expiry, single-use count, revocation and audit event.
- ID-004 Login MUST return a generic failure message that does not disclose whether an email exists.
- ID-005 Sessions MUST be revocable individually and globally; users can inspect device/session metadata and revoke a session.
- ID-006 Sensitive actions (password/email change, export, deletion, role change) MUST require recent authentication.
- ID-007 Users MUST be able to update profile fields and privacy controls without losing learning history.
- ID-008 Account deletion MUST disable access immediately, then process data deletion/anonymization under the approved retention policy.
- ID-009 Export MUST include user-owned profile, preferences, progress, assessment history, learning activity and user-created content in documented JSON/CSV format; exclude secrets and other users' data.

Acceptance: invalid/expired/revoked/redeemed invitation rejected; replay/concurrency test passes; session revocation takes effect on next request; export contains only the requester’s data; deletion prevents login and re-applies tombstones after restore.

## 2.2 Onboarding and skill profile

- ONB-001 First-run onboarding MUST capture learning goal, context (study/work/daily/travel or custom), available time, preferred explanation language support and optional interests.
- ONB-002 Optional profile questions MUST be skippable.
- ONB-003 Placement MUST estimate each skill independently: reading, listening, writing, speaking, vocabulary/grammar as available.
- ONB-004 Assessment MUST show confidence/uncertainty and state that it is an estimate, not official certification.
- ONB-005 User MUST be able to retake or request reassessment; prior results remain in history.
- ONB-006 User MUST be able to override a recommended starting point, with a clear note that recommendations adapt over time.
- ONB-007 Onboarding completion MUST be resumable after interruption.

Default placement model: start with short diagnostic questions per available skill; use item difficulty tags and a calibrated rule-based score initially. Do not claim psychometric validity. Until enough reviewed items exist, label results “starting estimate”. Speaking is self-assessment or optional sample task until a validated assessment pipeline exists.

## 2.3 Native Mode and localization

- LOC-001 Provide exactly one Native Mode boolean toggle, persisted per user.
- LOC-002 ON selects English UI strings, navigation, system messages, notifications, AI responses, cat dialogue and learning instructions wherever translations exist.
- LOC-003 OFF enables Indonesian support and localized explanations where available.
- LOC-004 The same learning item, attempt and progress identity MUST be shared across locales; translation must not create duplicate progress.
- LOC-005 CEFR difficulty, content objective and assessment result MUST remain independent from Native Mode.
- LOC-006 Missing translations MUST use a documented fallback: use the source language with an explicit “translation unavailable” indication; never silently switch the entire app mode.
- LOC-007 Date, number and accessibility formatting follow locale/timezone separately from Native Mode.
- LOC-008 Consent and legal notices MUST be presented in a language the user can understand before consent. This is a consent-comprehension flow, not a second language-mode setting. Record the exact policy version and language shown. Legal counsel must approve wording before Alpha.

Acceptance: toggle changes all supported UI without refresh where practical; reload persists; progress IDs remain identical; A1 content stays A1 in English mode; unsupported translation is clearly identified.

## 2.4 Learning catalogue and lesson execution

- LRN-001 Content is discoverable by skill, CEFR level, objective, topic, estimated duration, prerequisite and format.
- LRN-002 A lesson MUST state objective, instructions, content, interaction, answer feedback and completion rule.
- LRN-003 Exercise types in initial engine: single/multiple choice, fill blank, matching, reorder words, short text, audio comprehension, reading comprehension, self-recorded shadowing.
- LRN-004 Each answer MUST be evaluated by a deterministic rubric where possible. Open responses may use human-reviewed rubric or opt-in AI feedback; do not present AI judgment as objective truth.
- LRN-005 A learner can retry; attempts are retained according to privacy policy and progress aggregation rules.
- LRN-006 Content prerequisites are advisory unless explicitly marked required; avoid dead ends.
- LRN-007 Learning feedback MUST explain why an answer is correct/incorrect when an explanation is authored.
- LRN-008 Content quality metadata includes CEFR rationale, skill, objective, author, reviewer and version.

## 2.5 Learning techniques and Life Mode

- HACK-001 Learning Hacks catalogue MUST include chunking, comprehensible input, shadowing, active recall, spaced repetition, thinking in English, confidence/productivity habits, immersion, interleaving, elaboration, dual coding, self-explanation, deliberate practice, microlearning and contextual learning.
- HACK-002 Each technique includes plain-language explanation, when to use it, a short guided activity, example and limitations/misconceptions.
- LIFE-001 Presets: 2 minutes, 5 minutes, 10 minutes and 20–30 minutes (user can choose a duration within the final range if the UI supports it).
- LIFE-002 Session planner uses skill needs, current objective, due review, available time, progress and optional energy check-in.
- LIFE-003 User can pause, resume, end early or abandon a session. Completed activities remain saved; unfinished activities remain incomplete.
- LIFE-004 No guilt messaging, lost progress, streak reset punishment or XP debt when a session ends early.
- LIFE-005 Session planner MUST have a fallback if recommendation service is unavailable: deterministic priority order (due review → unfinished objective → next recommended lesson).
- LIFE-006 A session timer is advisory and MUST not discard activity when time expires.
- LIFE-007 Rescue Session MUST offer a low-friction 2-minute recovery path when the learner is tired, busy or has missed sessions; it must not frame missed days as failure.

## 2.6 Progress, SRS and motivation

- PRO-001 Progress is tracked per user, skill, learning objective, content item and attempt.
- PRO-002 XP is awarded only by server-validated events; repeated submissions are idempotent.
- PRO-003 Skill level estimates update only when enough evidence exists; show “not enough data” otherwise.
- PRO-004 SRS review scheduling is user-specific and server-authoritative online.
- PRO-005 Streaks are optional encouragement; they do not gate lessons or delete progress.
- PRO-006 Users can inspect what contributes to progress and correct a mistaken completion via support/admin workflow.
- PRO-007 A user can pause reminders and hide streak display.

## 2.7 Cats

- CAT-001 All five approved cats MUST be selectable.
- CAT-002 Any selected cat may accompany any learning activity; no cat grants exclusive content or learning advantage.
- CAT-003 User chooses either growth progression (small-to-grown) or direct grown appearance where assets exist.
- CAT-004 Growth is based on positive learning milestones, never inactivity penalties; growth thresholds are configurable content data.
- CAT-005 Companion dialogue is optional and dismissible; it cannot block lesson completion.
- CAT-006 AI-generated dialogue/voice is a later capability behind consent, provider policy and budget controls.
- CAT-007 The long-term companion experience MUST support open-ended, natural, casual conversation without an arbitrary product-imposed message-count limit. This is a product behavior goal; implementation must use cost-aware provider routing, caching, efficient prompts and graceful service fallback rather than promising unlimited third-party compute.
- CAT-008 Each cat must have a distinct approved conversational style and voice direction; voice assets must remain consistent with the cat character presentation. The five cat identities and cross-activity freedom remain unchanged.

## 2.8 Friends, chat and Connect

- SOC-001 User search returns only discoverable accounts and minimal public fields; exact email/phone search is not exposed to other users.
- SOC-002 Friend requests support send, accept, reject, cancel, withdraw, list and remove friend.
- SOC-003 Duplicate, self-directed and blocked-user requests are rejected with safe errors.
- SOC-004 Presence is opt-in; default hidden. Users can appear offline without losing chat capability.
- SOC-005 Chat is available only to conversation members. Messages support send, delivery status, retry, pagination and report.
- SOC-006 Block immediately prevents new messages/invitations and hides presence; existing history handling follows the block policy and remains available to the blocker for evidence/reporting where lawful.
- SOC-007 Report supports category, optional description and selected message snapshot; ordinary audit logs never store message bodies.
- SOC-008 Connect session supports invitation, accept/decline, join/leave, session end, reconnect and participant consent state.
- SOC-009 No user is forced to expose microphone, camera or recording.

## 2.9 AI assistance and speaking

- AI-001 AI is optional; core lessons and progress remain usable without AI.
- AI-002 AI requests require purpose-specific consent and must disclose the data sent to the selected provider.
- AI-003 Private feedback is visible only to the requesting user by default.
- AI-004 Processing a conversation participant’s authored message requires that participant’s opt-in; shared feedback requires all affected participants’ consent.
- AI-005 AI feedback separates grammar, vocabulary, naturalness and pronunciation observations; uncertainty is shown and accent variation is not automatically an error.
- AI-006 User can dismiss, report or correct feedback; AI output is not written into the other participant’s message.
- AI-007 In friend chat, feedback is displayed as a separate annotation directly beneath or linked to the relevant message, not inserted as if authored by the participant; users can hide it without changing the original message.
- SPK-001 Speaking content is available from early learning phases through prompts, shadowing and repeat-after-me activities.
- SPK-002 Local record/playback is optional and only after explicit microphone permission; default retention is session-only unless user saves.
- SPK-003 Speech-to-text and pronunciation analysis are provider-backed optional features, never required for core learning.
- SPK-004 Feedback MUST avoid false precision; show confidence and audio-quality limitations.

## 2.10 Competition

- CMP-001 CEFR competition tiers are A1–C2; Native-style Challenge is separate and opt-in.
- CMP-002 Initial modes: practice duel (asynchronous), timed 1v1, daily challenge. Team/survival/boss modes remain defined future scope until their mode-specific rules are implemented.
- CMP-003 Match questions are selected server-side from approved level/skill pools.
- CMP-004 Score is server-authoritative and derived from answer correctness; speed is a secondary tie-breaker, not the primary score.
- CMP-005 Disconnect/rejoin, timeout, cancellation, tie and forfeit behavior are deterministic and documented in the competition specification.
- CMP-006 Leaderboard visibility is opt-in; display name is separate from legal/account name.
- CMP-007 Anti-cheat signals trigger review or invalidation only under documented rules; automated detection alone must not silently impose severe sanctions.

## 2.11 Feed, Learning Break and offline

- FEED-001 Feed categories are serious, funny and relaxed; all items remain English-learning content.
- FEED-002 Wordless clips include accessible context, vocabulary and learning prompt; captions/transcripts are provided when relevant.
- FEED-003 Media rights must be recorded and verified before publication.
- FEED-004 Feed uses finite pagination, explicit “load more”, mute/autoplay controls and a way to report content.
- FEED-005 Learning Break contains short stories, expressions, facts, memes (rights-cleared), audio and mini quizzes.
- FEED-006 Wordless contextual clips include an explanation of the visible context and a learning prompt; OFF mode may provide Indonesian support, while Native Mode ON keeps the app explanation in English.
- OFF-001 Users can download published packs with size/version/language/level metadata.
- OFF-002 Offline content and user progress are visibly distinguished from online-confirmed state.
- OFF-003 Sync is idempotent and server validates all events/rewards.
- OFF-004 Users can remove packs and see storage usage.

## 2.12 CMS and administration

- ADM-001 Admin can create/revoke invitations and assign roles within permitted ceilings.
- ADM-002 Editors can create and revise content but cannot publish their own content without reviewer permission (four-eyes rule).
- ADM-003 Reviewer approves, requests changes or rejects with reason.
- ADM-004 Publisher can publish only approved immutable content versions.
- ADM-005 Moderator can review scoped reports, apply documented actions and access only evidence necessary for the case.
- ADM-006 All privileged actions are audited with actor, action, target, timestamp, request ID and reason; no secrets or general private message bodies.
