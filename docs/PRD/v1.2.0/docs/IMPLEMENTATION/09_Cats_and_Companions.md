# 09 — Cat Companions Specification

## 1. Approved character identity (immutable without owner approval)

| Cat | Sex | Appearance | Canonical slug |
|---|---|---|---|
| DBZ Mickey | Male | Orange, long-haired | `dbz-mickey` |
| Bryan | Male | Entirely white, long-haired | `bryan` |
| Mini | Female | Entirely black, fluffy | `mini` |
| Amoy | Female | Short-haired mackerel/tabby, “mujaer color” | `amoy` |
| Memey | Senior male | Short-haired black-and-white naturally striped coat; zebra-like, not a zebra | `memey` |

The names, sexes and visual identity above are confirmed product requirements. Art assets must match the approved reference concept and remain consistent across poses, UI sizes and growth stages. Do not invent breed or sensitive personality claims.

## 2. Selection and activity rules

- All five cats appear in the picker with large, legible art and accessible names.
- User may select any cat; any selected cat may accompany any supported learning activity.
- No exclusive cat-specific lessons, skill locks or competitive advantages.
- Memey may be offered as an optional Native Speaker/advanced association, but is never forced and does not imply that the other cats cannot support advanced learners.
- Cat interaction is dismissible and cannot block learning, navigation or completion.

## 3. Growth modes

At initial selection, user chooses:
- `grow`: begin with smaller presentation and unlock visual growth stages through positive learning milestones; or
- `grown`: start with the grown presentation.

Growth stages are visual only and must not gate learning features. Inactivity never reduces growth. Milestone event is idempotent and tied to completed learning activity, not raw screen time. The initial growth thresholds are configuration values and can be tuned without schema changes. A user can change visual mode without losing selected cat.

## 4. Dialogue and voice

MVP baseline: scripted/contextual dialogue with localized variants and a frequency setting (`off|low|normal`). Dialogue tone is casual supportive friend, not authoritarian teacher. No shame, guilt or manipulative pressure. Dialogue never fabricates learning results.

Future AI conversation/voice: optional, provider-backed, consented and budget-aware. The intended product experience is open-ended casual conversation without an arbitrary message-count cap. This does not authorize unbounded paid compute: use efficient context windows, response caching where safe, routing to a low-cost/local option when available, configurable abuse controls and a graceful fallback if a provider is unavailable or a hard operating budget is reached. Do not silently convert the product requirement into a tiny fixed daily message allowance. Each cat must have distinct approved voice direction and stable character bible before TTS generation. Gender-consistent voice presentation is a requirement for voice assets; do not use a voice model until quality and rights are verified.

## 5. Character bible and voice direction

Before AI dialogue/voice is released, create an owner-approved character bible for each cat containing conversational tone, vocabulary range, humor boundaries, emotional range, sample dialogue and prohibited behaviors. Distinctness must not change the approved identity, sex or coat appearance. Voice direction must be consistent with the character and gender presentation; no voice asset is presumed approved until reviewed. Memey may optionally be associated with Native Speaker/advanced conversation, but no other cat is barred from advanced content.

## 6. Accessibility and asset requirements

- Provide alt text that describes cat identity/pose without unnecessary verbosity.
- Do not encode status or growth only by color.
- Provide reduced-motion option; avoid flashing or excessive animation.
- Asset package includes source, license/ownership, dimensions, transparent background where needed, and version.
- Do not alter key coat markings between stages or generated assets.

## 7. Acceptance tests

All five cats selectable; all can accompany each supported activity; no role restriction; growth mode persists; inactivity never regresses; completed activity cannot grow twice from replay; dialogue can be disabled; visual identity matches approved reference set; companion conversations are not artificially capped by a fixed message-count rule; cost controls never block core learning; AI feedback annotations remain separate from original chat messages.
