# 06 — Learning Engine Specification

## 1. Curriculum structure

The content graph is organized by `skill → CEFR level → objective → lesson/unit → exercise/item`. Topics and learner goals are cross-cutting tags, not separate copies of content.

Initial skills: vocabulary, grammar, reading, listening, writing, speaking, pronunciation, sentence building and expressions. Idioms and phrasal verbs are content categories under vocabulary/expressions.

CEFR levels: A1, A2, B1, B2, C1, C2. Native-style Challenge is a separate challenge label with explicit prerequisites and no claim that a learner is “Native”.

Every learning item MUST include:
- stable content ID and immutable published version;
- skill, CEFR level and objective;
- prerequisites and estimated duration;
- learner-facing instructions in available locales;
- interaction schema and server-side answer/rubric;
- feedback/explanation;
- author/reviewer and CEFR rationale;
- accessibility metadata (transcript/captions/alt text where relevant);
- rights metadata for third-party media.

## 2. CEFR level policy

A level label describes task demand, not user identity or intelligence. A1 tasks use familiar concrete contexts and short simple language; complexity, abstraction, discourse length, inference and linguistic range increase progressively through C2. C2 does not mean flawless or identical to a native speaker.

Content reviewers assign level based on task complexity and expected language, not isolated vocabulary difficulty. Mixed-level content must identify its primary level and provide scaffolding. Level labels are reviewed by a qualified English-content reviewer; automated classification may suggest but cannot publish a level.

## 3. Assessment

Assessment is diagnostic and formative, not a certificate.

### Initial placement flow
1. Ask learner goal and prior exposure; optional self-assessment is supporting evidence only.
2. Present short diagnostic items across available skills.
3. Use calibrated item difficulty and objective coverage; do not infer speaking level from reading answers.
4. Estimate each skill separately and provide confidence (`low|medium|high`) based on item count/consistency.
5. If evidence is insufficient, show “starting estimate” and recommend a safe starting lesson.
6. Allow retake after meaningful learning interval; preserve history.

### Scoring model v1
For objectively scored items, compute weighted accuracy by objective and item difficulty. Convert to a provisional CEFR band using a reviewed mapping table maintained by content/assessment owners. Do not publish arbitrary percentage-to-CEFR thresholds. Threshold table is versioned and must be validated against a reviewed benchmark set before enabling level claims. Until validated, UI language is “recommended starting level”, not definitive level.

Speaking/writing require rubric-based evidence and/or optional human/AI feedback. AI output is advisory and cannot alone certify a CEFR level.

## 4. Lesson execution

Lesson states: `not_started → in_progress → completed`; `abandoned` is permitted and is not failure. Each attempt snapshots the published content version and rubric version. Server owns answer key, scoring, completion and XP.

Supported v1 exercise types:
- single choice and multiple select;
- fill-in-the-blank with normalized accepted variants;
- matching pairs;
- word/sentence ordering;
- short text with rubric feedback;
- reading/listening comprehension;
- audio playback with transcript hidden/revealed according to activity;
- shadowing prompt with local record/playback where permission is granted.

For objective scoring, normalize Unicode, whitespace and case according to question configuration. Do not strip punctuation or accept variants unless authored. Multiple-choice correct options are never sent before answer submission.

## 5. Progress and mastery

Progress is derived from immutable events and attempt records. The UI must distinguish:
- activity completed;
- objective practiced;
- objective demonstrated with repeated evidence;
- estimated skill band.

One correct answer does not imply mastery. A mastery recommendation requires repeated evidence across time and preferably varied item forms. Show date and evidence count where appropriate. Corrections to progress create compensating events, not silent history rewrites.

## 6. Spaced repetition v1

Use a configurable SM-2-inspired schedule for discrete review items. Initial grade mapping: `again=0`, `hard=3`, `good=4`, `easy=5`; values and intervals are configuration, versioned by algorithm. A simplified v1 schedule:
- Again: reset repetitions; due in 10 minutes (if active session) or 1 day otherwise.
- Hard: interval × 1.2, minimum 1 day.
- Good: first interval 1 day, second 3 days, thereafter interval × ease factor.
- Easy: interval × ease factor × 1.3.
Ease factor floor 1.3; no negative interval. Algorithm version is stored on each review result.

This is a practical initial algorithm, not a claim of optimal learning science. Tune only from observed retention and user feedback. User can postpone a review; do not shame or penalize.

Offline review events are queued with unique event IDs and observed schedule version. Server deduplicates and recalculates; client never writes `due_at` directly.

## 7. Life Mode planner

Inputs: chosen duration (2, 5, 10, 20–30 min), optional energy, user goals, due reviews, skill estimate, recent activity and content availability. Planner returns ordered session items and estimated durations.

Deterministic fallback order: (1) overdue review, (2) current lesson continuation, (3) highest-priority weak skill with available reviewed content, (4) short enjoyable practice. Do not select unavailable/blocked prerequisite content.

Session timer is informational. If time expires, prompt to finish current activity or stop; never interrupt a submitted answer or discard work. Pause/resume preserves completed items. Ending early stores completion truthfully and uses neutral language.

## 8. Learning Hacks catalogue

Required techniques: chunking, comprehensible input, shadowing, active recall, spaced repetition, thinking in English, confidence/productivity habits, immersion, interleaving, elaboration, dual coding, self-explanation, deliberate practice, microlearning and contextual learning.

Each technique page includes: plain-language definition, why/when useful, step-by-step exercise, 2-minute variant, common mistake, example, level adaptation and references/reviewer note where claims about learning effectiveness are made. Do not promise guaranteed fluency or fixed timelines.

## 9. Speaking and pronunciation pedagogy

Speaking practice must include communicative intent, not only imitation. Shadowing flow: listen → understand context → listen again → repeat → optional record → compare self-perception → retry. Accent is not scored as wrong merely for differing from one model accent. Feedback prioritizes intelligibility, stress, rhythm and specific phoneme contrasts only when evidence supports it.

Audio capture is opt-in, clear about purpose, and revocable. Local playback is preferred for basic practice. Provider-based STT/analysis is deferred behind a provider interface and consent gate.
