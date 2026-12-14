# 11 — CMS and Content Operations

## 1. Editorial roles and lifecycle

Content lifecycle: `draft → in_review → changes_requested → approved → published → archived`. A published version is immutable. Changes create a new version and restart review. Editor cannot approve/publish own version. Reviewer records approval/rejection reason. Publisher publishes only an approved version.

## 2. Required content fields

- stable content ID, version, type, title, objective, instructions;
- primary skill, CEFR level, secondary tags, topic and target persona;
- estimated duration and prerequisite;
- exercise type, prompt payload, answer key/rubric, feedback;
- locale and translation relationship;
- author, reviewer, reviewer note and publication timestamp;
- accessibility: alt text, transcript, captions, keyboard path;
- media rights: creator/source, license/version, attribution, permitted uses, territory, expiry, proof reference;
- content quality review and CEFR rationale.

## 3. Supported content types

Lesson, exercise set, vocabulary item, grammar explanation, reading passage, listening asset, speaking prompt, pronunciation prompt, Learning Hack, Life Mode activity, Learning Break item, feed clip, competition question and downloadable pack.

## 4. Validation before review

Automated checks: required fields, valid CEFR/skill, localization completeness for release locale, answer key schema, no duplicate IDs, media file type/size, transcript/alt text where required, rights metadata, link validity, and no unpublished references. Automated checks cannot replace linguistic review.

## 5. Human review checklist

- Correctness of English and explanation.
- CEFR demand appropriate to target level.
- Learning objective measurable and coherent.
- Instructions understandable in both supported locales where translation exists.
- Answer keys and distractors correct/unambiguous.
- Accessibility and media transcript/alt text.
- Copyright/license and attribution.
- No harmful, discriminatory or misleading claims.
- AI-generated material reviewed by a human before publication.

## 6. Content seed and coverage gate

Before MVP candidate, create a reviewed starter path for A1 and A2 with coverage across vocabulary, grammar, reading, listening, writing and speaking prompts. Each published lesson has at least one measurable objective and at least one validated exercise. Higher CEFR levels may be marked “coming later” until a reviewed corpus exists; do not show empty categories as if complete.

A content coverage report must show count by CEFR × skill × locale × content type, plus missing coverage. No arbitrary large content count is required; quality and coherence take precedence. Product owner approves the actual starter catalogue before Alpha.

## 7. Media rights and takedown

No public video, meme, social post, song or image is presumed reusable. Only original, commissioned, verified public-domain, compatible open-license or explicitly licensed assets may be published. Expired/disputed asset is disabled pending review; takedown request is logged with response owner and deadline.
