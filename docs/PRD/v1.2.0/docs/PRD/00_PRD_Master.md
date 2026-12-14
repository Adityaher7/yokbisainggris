# 00 — Product Requirements Document: yokbisainggris

**Version:** 1.1.0
**Status:** Product contract; normative implementation details in `docs/IMPLEMENTATION/`
**Owner:** Product Owner
**Last updated:** 14 December 2026

## 1. Executive summary

This master PRD is paired with the normative implementation specifications in `docs/IMPLEMENTATION/`. Where a detailed implementation contract is more specific, it refines—not overrides—the confirmed product contract in this document. The implementation package defines technical defaults, testable behavior, data/API contracts and release gates.

yokbisainggris is a multi-user English-learning platform that combines structured CEFR-aligned learning, adaptive practice, AI assistance, social learning, speaking development, educational short-form content, gamification, companion cats, progress intelligence, and selected offline capabilities.

The product is intended to serve learners from beginner through advanced levels and support practical English for education, work, travel, and daily life. The first release is not a public launch. It is a cost-conscious, invitation-only product that validates core learning value and operational safety before wider access.

## 2. Product vision and outcomes

**Vision:** help learners build usable English ability through consistent, understandable, motivating practice.

Product outcomes:
1. Users can begin at an appropriate level and receive a coherent learning path.
2. Users can practice multiple skills and see evidence-based progress.
3. Users can learn in short sessions when time or energy is limited.
4. Users can receive AI assistance without making AI mandatory.
5. Users can practice with friends safely and with explicit privacy boundaries.
6. Users can access selected learning materials offline.
7. The platform can evolve without replacing its foundational architecture.

Success is measured by learning engagement quality, completion of learning objectives, review retention, successful practice, user-reported usefulness, safety, reliability, and cost—not by screen time alone.

## 3. Target users

Primary personas:
- Beginner learner who needs simple explanations and a guided start.
- University student preparing for study, assignments, presentations, and future employment.
- Employee or professional improving workplace communication.
- Independent learner who wants flexible self-paced practice.
- Intermediate/advanced learner who wants natural expression, fluency, and challenging material.

The system must not infer that a learner has the same level in every skill.

## 4. Confirmed product contract

### 4.1 Multi-user foundation — CONFIRMED
The product starts with individual accounts, server-enforced authorization, user-data isolation, and restricted invitation/approval access. The architecture should support future public registration without designing for speculative massive scale in MVP.

### 4.2 Native Mode — CONFIRMED
Native Mode is one ON/OFF toggle:
- ON: application experience is English-only, including UI, navigation, learning instructions, AI, social, games, notifications, and cat interactions. It does not automatically translate into Indonesian.
- OFF: Indonesian support and translations are available.
- Difficulty continues to adapt to ability. Native Mode is not a proficiency level and must not force advanced content.
- Users can change it without losing progress.

Critical consent and legal comprehension must be handled responsibly. The recommended approach is a clearly disclosed, legally reviewed consent flow that offers understandable language before consent is recorded. This is not permission to silently redefine Native Mode.

### 4.3 CEFR and challenge — CONFIRMED
A1, A2, B1, B2, C1, and C2 are supported. Native-style Challenge is a separate optional challenge category, not a CEFR level or certification.

### 4.4 Cat identities — CONFIRMED
- DBZ Mickey: male, orange, long-haired.
- Bryan: male, entirely white, long-haired.
- Mini: female, entirely black, fluffy.
- Amoy: female, short-haired mackerel/tabby pattern described as “mujaer color”.
- Memey: senior male, short-haired black-and-white naturally striped pattern, zebra-like but not an actual zebra.

Every cat may accompany every learning activity. Memey may optionally be associated with Native Speaker/advanced content, but no cat is restricted to a role. Users may start with a small cat that grows or choose a fully grown appearance. Cats should feel like casual, friendly companions. Voice/personality details not explicitly approved remain recommendations, not confirmed facts.

### 4.5 Cost and platform constraints — CONFIRMED
Development should target Rp0 wherever practical. No paid service, subscription, domain, AI API, or purchase becomes mandatory without explicit approval. Existing stack is React + TypeScript + Vite and Python + FastAPI using pnpm and uv. Do not claim the product is already implemented.

## 5. Scope

### In scope for the product
Core learning across vocabulary, grammar, reading, listening, writing, speaking, pronunciation, sentence building, expressions, idioms, phrasal verbs, and practical English; adaptive sessions; AI companion; learning techniques; social learning; competition; cat companions; feed and Learning Break; offline library; assessment; personalization; account, privacy, and administration capabilities.

### Not required for initial MVP
- Public registration and public launch.
- Native mobile apps or Play Store publication.
- Advanced AI voice conversation.
- Automatic pronunciation scoring requiring paid services.
- Full public social network scale.
- Large-scale creator marketplace.
- Real-time global matchmaking at public scale.
- Microservices or complex orchestration.

These remain possible future capabilities, not deleted product ideas.

## 6. Delivery definition

- Phase 0: Product and technical foundation.
- Phase 1: Core learning foundation.
- Phase 2: MVP completion.
- Private Alpha: invite-only validation after MVP exit criteria.
- Phase 3+: staged advanced capabilities.
- Public Launch: only after safety, legal, content, reliability, and operations readiness.

MVP is the coherent release candidate at the end of Phase 2. Private Alpha is a controlled release gate, not public launch.

## 7. Product quality principles

Learning effectiveness, privacy, security, accessibility, reliability, maintainability, cost transparency, user control, and encouragement without guilt are mandatory design principles.

## 8. Release blockers

Before real users are invited, the owner must approve the age policy and legal readiness. The recommended temporary Alpha policy is 18+ until child-safety controls and legal review are ready. A qualified Indonesian legal professional must review applicable obligations, including Law No. 27 of 2022 on Personal Data Protection and relevant child-data rules. This PRD is not legal advice or a compliance certification.

Before Private Alpha: secure authentication, authorization, isolation tests, privacy notice, consent, invitation flow, backup/restore test, account deletion and basic export, monitoring, content readiness, and no unresolved critical security findings.

## 9. Product success metrics

Initial targets are proposed and must be calibrated after baseline data:
- Onboarding completion rate.
- First meaningful learning activity completion.
- Weekly active learners who complete at least one learning objective.
- Lesson completion and review completion.
- Self-reported clarity/usefulness.
- Error-free session rate.
- API availability and latency.
- Data isolation/security test pass rate.
- Backup restore success.
- Cost per active learner and AI cost per opted-in user.

Do not optimize solely for daily streaks, session length, or feed consumption.

## 10. Constraints and assumptions

- Web-first product.
- Existing local development foundation.
- Database and hosting remain to be selected.
- AI providers are not selected.
- Content corpus and licensing must be produced/verified.
- No paid service has been approved.
- User age policy is an open decision with a conservative 18+ Alpha recommendation.
