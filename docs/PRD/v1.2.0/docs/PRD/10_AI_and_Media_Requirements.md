# 10 — AI and Media Requirements

## AI product principles

- AI is optional and replaceable.
- Core lessons work without AI.
- AI must disclose uncertainty and limitations.
- Feedback should be relevant, constructive and level-appropriate.
- Do not present generated language as guaranteed correct in every context.
- Provider keys remain server-side.
- Apply timeout, retry limits, rate limits and cost ceilings.

## AI capabilities

1. Conversation practice.
2. Grammar correction.
3. Natural alternative wording.
4. Vocabulary/context explanations.
5. Roleplay and practical scenarios.
6. Chat feedback with participant consent.
7. Future voice conversation and pronunciation analysis.

## AI chat consent model

Each participant independently controls whether their own messages may be processed. A request involving both participants' text may proceed only when all included participants have opted in for that purpose. If not, the system limits context to the requesting user's own text or disables that feature. Private feedback is visible only to its recipient by default. Shared feedback requires explicit opt-in from all affected participants.

## Provider abstraction

Define interfaces for chat completion, structured correction, speech recognition and TTS. Normalize provider output, validate structured responses, enforce context limits, redact logs, and support provider outage fallback. Provider terms and data-processing settings must be reviewed before production.

## AI cost controls

Use per-user fair-use rate limits, daily/monthly budget ceilings, token/context limits, abuse detection and admin kill switches. Normal learning should not be arbitrarily restricted. Show graceful messages when a limit or provider outage is reached. Monitor estimated cost by feature and active user.

## Speech and pronunciation

Stages:
- Stage 1: curated listening materials and reference audio.
- Stage 2: local record/playback/shadowing where browser support permits.
- Stage 3: opt-in speech recognition and analysis.
- Stage 4: voice AI conversation.

Do not score accent identity. Focus on intelligibility, phoneme/word stress cues, rhythm and comprehensibility, and state confidence. Provide alternatives when audio is unclear.

## Media rules

Use original, commissioned, open-licensed or explicitly licensed assets. Maintain asset source, creator, license, permitted uses, attribution, territory/term restrictions and takedown contact. Do not scrape or republish third-party videos/memes without rights. Use content moderation and accessible descriptions/captions.

## Cat voice and interaction

The five cat identities are fixed. Detailed personalities and voice performances require owner approval. Initial MVP should use static assets and scripted text; AI conversation and generated voice are optional later capabilities. Do not imply that TTS voices or character artwork have already been licensed or produced.
