# 18 — Consent and Native Mode Interaction Contract

This document resolves the interaction between the confirmed one-toggle Native Mode behavior and consent comprehension. It does not add another language toggle and does not weaken purpose-specific consent.

## 1. Binding behavior

- Native Mode remains exactly one persisted boolean: `native_mode_enabled`.
- ON means all supported product UI, navigation, notifications, learning instructions, AI responses and cat dialogue are English-only.
- OFF enables Indonesian support and localized explanations where available.
- Difficulty and CEFR placement are independent from the toggle.
- Consent screens are part of the product experience and follow the selected mode. Native ON consent copy is plain, beginner-accessible English; Native OFF consent copy may use Indonesian.
- Do not silently show Indonesian UI text while Native Mode is ON. A user may explicitly switch Native Mode OFF before starting an optional provider feature.
- This is not a legal conclusion that English-only consent is sufficient for every user. Alpha data collection is blocked until counsel approves the actual notice, consent wording and comprehension design.

## 2. Consent purposes and independent switches

The application must request consent at the point of use, separately for:
- `ai_text`: sending the user's submitted text to the selected AI provider.
- `ai_chat_shared`: processing messages authored by other conversation participants; each affected participant opts in independently.
- `microphone`: browser/device microphone capture for a specific speaking activity.
- `audio_storage`: retaining a recording beyond transient processing.
- `speech_provider`: sending audio/transcript to an external speech provider.
- Any future purpose must receive a new purpose key and policy version; no bundled blanket consent.

Core learning, reading, typed exercises, progress, SRS and cat selection must remain usable when all optional AI/audio consent is denied.

## 3. Consent screen state machine

States: `not_required → prompt_shown → granted | denied`; granted may transition to `withdrawn`. A policy version change may require a new prompt when the purpose or data handling materially changes.

At prompt:
1. State the exact purpose in plain language.
2. List the exact data categories sent or retained.
3. Identify whether processing is on-device or by an external provider.
4. State retention/deletion behavior and whether data is used to train provider models, only if verified from provider terms.
5. Explain the feature consequence of decline (feature unavailable; core learning remains).
6. Provide equal-weight `Allow` and `Not now` actions.
7. Store policy version, locale shown, content hash, purpose, timestamp, capture method and request ID.
8. Do not preselect Allow or bundle unrelated purposes.

## 4. Shared chat AI consent matrix

| Author of source message | Requesting participant consent | Other represented author consent | Permitted processing | Feedback visibility |
|---|---|---|---|---|
| Requester only | Granted | Not applicable | May process only requester-authored selected text | Private to requester by default |
| Other participant | Granted | Denied/missing | No processing of other participant text | No feedback |
| Other participant | Granted | Granted | May process selected text within disclosed scope | Private to requester unless all affected participants also opt into sharing |
| Multiple authors | Granted | Any one missing | Exclude non-consenting authors' text; process only consented/requester-authored segment if separable | Private |
| Any | Withdrawn before request | Any | Reject new processing | Existing output handled under deletion/retention policy |
| Any | Consent withdrawn after processing | Any | Stop future processing; honor deletion controls and provider deletion capability | Do not retroactively rewrite original chat |

No participant's consent may be inferred from joining a conversation, sending a message, or another participant enabling AI.

## 5. Consent withdrawal

- Withdrawal takes effect for new processing immediately.
- In-flight jobs are cancelled where technically possible; otherwise mark result unavailable and do not share it.
- Delete provider-held data where contract/API supports it; record outcome without retaining raw prompt.
- Preserve minimal consent event metadata needed to prove the choice, subject to approved retention.
- UI must show current status and a route to withdraw at any time.

## 6. Comprehension and accessibility

- Use short sentences, concrete examples, readable contrast, keyboard operation and screen-reader labels.
- Provide a concise “What happens if I allow?” and “What happens if I say no?” explanation.
- Optional comprehension check may confirm understanding but must not manipulate or force consent; wrong answer leads to re-explanation, not forced approval.
- No feature may treat consent as granted because a user passed a comprehension check.
- If user cannot understand the currently available notice language, do not collect that consent; offer switching Native Mode OFF where the user chooses, or keep the optional feature disabled.

## 7. Acceptance tests

- Native ON renders all consent strings in English; no Indonesian fallback leakage.
- Native OFF uses Indonesian localization where approved and available.
- Exactly one Native Mode boolean exists in profile/preferences schema and UI.
- Each purpose is independently grantable, deniable and withdrawable.
- AI chat cannot process another participant's text without that author's current consent.
- Consent denial does not block core non-AI learning.
- Policy version, exact locale and content hash are persisted.
- No consent is inferred from default, inactivity, joining a chat or enabling another purpose.
- Provider training-use claims are hidden until contract terms are verified; no unsupported promise is displayed.
