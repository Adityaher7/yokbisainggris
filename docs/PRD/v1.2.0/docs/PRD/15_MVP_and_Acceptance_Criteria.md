# 15 — MVP Scope and Acceptance Criteria

## MVP definition

MVP is the coherent product release candidate completed after Phase 2. It is not the entire long-term platform. Private Alpha is the restricted validation release after the MVP exit gate.

## MVP scope

**Required foundation**
- Multi-user architecture and secure account foundation.
- Invitation-only access path.
- Onboarding and initial skill-specific placement.
- Native Mode single toggle and locale-aware architecture.
- Core learning foundation with a coherent starter curriculum.
- Progress recording and basic review.
- Basic Life Mode.
- Learning Hacks starter experience.
- Basic cat selection using approved identities and static/scripted assets.
- Essential settings, consent, accessibility and operational monitoring.
- Basic CMS/content workflow sufficient to manage reviewed content.
- Data export/deletion foundations and backup/restore capability for Alpha.

**Staged or post-MVP**
- Advanced AI companion.
- Social chat and Connect rooms.
- AI-assisted two-person chat.
- Advanced STT/pronunciation analysis.
- Full competition and public leaderboards.
- Rich educational feed and creator pipeline.
- Advanced offline multi-device sync.
- AI cat conversations and generated voices.

Speaking remains a product capability. MVP should include speaking learning content and, if reliable and privacy-safe within scope, local record/playback shadowing. Do not require paid speech recognition for MVP.

## Acceptance criteria

### AC-01 Invitation
- Given a valid unused invitation, registration succeeds once.
- Given an expired, revoked or redeemed invitation, registration is rejected.
- Concurrent redemption cannot create duplicate accounts.

### AC-02 Authentication and isolation
- Unauthenticated users cannot access protected endpoints.
- User A cannot access User B's private data by changing IDs or request payloads.
- Logout/revocation invalidates the relevant session.

### AC-03 Onboarding and placement
- Required onboarding fields are saved and optional fields can be skipped.
- Placement reports a level estimate by skill and explains it is not official certification.
- User can revise goals without losing assessment history.

### AC-04 Native Mode
- Exactly one ON/OFF toggle exists.
- ON renders supported application experience in English.
- OFF enables Indonesian support for localized content.
- Toggle changes do not erase progress or change skill level.
- A1 content remains appropriately simple when ON.
- Consent flow demonstrates comprehension before recording consent.

### AC-05 Learning
- A user can browse a published lesson by skill and level.
- Lesson objective, instructions, content and feedback are available.
- Completion is saved to the correct user.
- Retrying the same completion does not duplicate progress or XP.

### AC-06 Progress and review
- Progress is separated by skill and content.
- Due reviews are retrievable.
- Review completion updates the schedule consistently.

### AC-07 Life Mode
- User can select 2, 5, 10 or 20–30 minutes.
- Session can pause, resume and stop.
- Completed activities remain saved.
- Stopping early does not produce a punitive failure state.

### AC-08 Learning Hacks
- Each published technique has explanation and an actionable practice.
- User can access the technique appropriate to their level.

### AC-09 Cats
- All five approved cats are selectable.
- Any selected cat can accompany any supported activity.
- Cat selection does not gate content.
- User can choose growth mode or fully grown appearance when those assets are available.

### AC-10 Data ownership and Alpha readiness
- User can request an export and see request status.
- User can request deletion after re-authentication.
- Backup restore is tested and documented.
- Privacy notice and consent version are available before real-user data collection.

## Private Alpha entry gate

All of the following are mandatory:
- Owner-approved age policy and legal review plan.
- Authentication and authorization reviewed.
- Automated user-isolation tests pass.
- Invitation flow tested.
- Privacy notice and terms reviewed for use.
- Consent ledger works.
- Export and deletion workflows work at the declared scope.
- Backup and restore test passes.
- Error monitoring and security event logging are enabled.
- No unresolved critical security defects.
- MVP acceptance tests pass.
- Content is reviewed and rights-cleared.
- Support/reporting contact and moderation process exist.

## Public launch gate

Requires broader load/security testing, operational support, mature moderation, legal review, retention/deletion verification, content scale, incident response and a costed operating plan.
