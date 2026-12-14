# 04 — User Stories and User Flows

## A. Invitation and registration

1. Admin creates a single-use invitation with expiry and optional intended role.
2. Admin shares the code through an approved channel.
3. Invitee opens registration and submits the code.
4. Server validates token, expiry, use state and eligibility.
5. User completes registration and verifies any required contact method.
6. Server consumes the invitation atomically and creates the account.
7. User is routed to consent and onboarding.
8. Invalid, expired, revoked or used codes produce a safe explanation without leaking account data.

## B. Onboarding and placement

1. User sees product purpose and privacy summary.
2. User chooses learning goals and relevant profile.
3. Optional questions cover time, preferred skills and learning preferences.
4. User chooses Native Mode preference; can change later.
5. Placement activity estimates levels by skill.
6. Results explain that estimates are not official certification.
7. User receives a starting plan and can edit goals.
8. User reaches dashboard only after essential onboarding steps.

## C. Lesson journey

1. Dashboard recommends a lesson based on goal, level and prior activity.
2. User opens lesson and sees objective, level and estimated duration.
3. User studies explanation/examples and completes exercises.
4. System validates answers and provides actionable feedback.
5. Completed progress is saved idempotently.
6. User sees next step and optional review schedule.

## D. Life Mode

1. User chooses 2, 5, 10 or 20–30 minutes.
2. User may optionally report energy/time constraints.
3. System selects a short, achievable sequence.
4. User can pause, resume or stop.
5. Completed activities are saved; incomplete activities remain resumable where safe.
6. No failure message, lost streak punishment or guilt prompt is shown.

## E. Cat selection and growth

1. User views all five approved cats with clear visual distinction.
2. User selects a cat and chooses small-and-grow or fully grown appearance if supported.
3. Selected cat can accompany any learning area.
4. Growth is tied to positive progress milestones, not daily attendance.
5. User can change or hide the companion without losing learning progress.

## F. Friends and AI-assisted chat (post-MVP)

1. User searches for a discoverable profile and sends a request.
2. Recipient accepts or rejects.
3. Either user can block/report.
4. When starting AI assistance, each participant receives clear information about what messages may be processed.
5. Each participant opts in independently for their own messages.
6. AI feedback for a user's own message is private by default and appears as an expandable hint below the relevant message.
7. The other participant's message is not sent as AI context unless that participant also opted in.
8. Shared feedback requires explicit consent.
9. Either participant can disable AI; the conversation remains usable.

## G. Speaking practice

1. User selects a speaking activity.
2. App explains whether audio remains local or is sent to a service.
3. Microphone permission is requested only when needed.
4. User records, plays back, and optionally compares with reference audio.
5. Any analysis reports confidence/limitations.
6. User can delete the recording and revoke future permission.

## H. Competition

1. User chooses mode and eligible level.
2. Matchmaking pairs compatible participants or offers a solo challenge.
3. Rules, timer, scoring and disconnect policy are displayed before start.
4. Server validates answers and final score.
5. Results show accuracy, learning feedback and reward ledger.
6. Leaderboard display is opt-in and uses display name.

## I. Export and deletion

1. User requests export or account deletion from settings.
2. System re-authenticates for sensitive action.
3. User sees scope, expected processing and consequences.
4. Request is recorded and status shown.
5. Export is delivered through an authenticated, expiring mechanism.
6. Deletion removes or anonymizes active data according to policy and legal holds.
7. Backup copies expire under documented backup rotation; deletion is not falsely represented as immediate removal from every immutable backup.

## Error and edge flows

- Network loss during lesson: local unsent progress is queued only if supported; show sync status.
- Duplicate submission: idempotency key prevents duplicate XP.
- AI provider unavailable: show graceful fallback and preserve core learning.
- Low-quality audio: do not issue confident pronunciation judgment.
- Friend blocks user: hide contact/discovery and prevent new messages according to policy.
- Invitation race: only one atomic redemption succeeds.
- Account switch: clear private local caches before loading another account.
