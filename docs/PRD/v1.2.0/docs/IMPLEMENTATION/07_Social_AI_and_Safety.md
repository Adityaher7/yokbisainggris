# 07 — Social, Chat, Connect, AI and Safety Specification

## 1. Friendship state machine

`none → outgoing_pending → accepted`; recipient may `reject`; requester may `cancel`; either friend may `remove`. Blocking overrides every state and prevents new requests/messages. A unique canonical user pair prevents duplicate friendship records. Self-request is invalid.

Search returns only discoverable profiles and a minimal projection: display name, avatar, broad learning interests if opted in, and mutual-friend count only if enabled. Never expose email, phone, legal name, learning history, exact activity or precise location.

## 2. Chat behavior

- MVP social chat is 1:1 text-only. Attachments, group chat and end-to-end encryption are not implied; they require separate threat and product review before release.
- Message status: `sending`, `sent`, `delivered`, `failed`; read receipts are opt-in and independently controllable.
- Server assigns message ID and timestamp. Client-generated idempotency ID prevents duplicate sends after retry.
- Message history uses cursor pagination; new messages are delivered via realtime channel when available, with REST resync after reconnect.
- Editing/deleting a sent message is not part of initial chat unless separately specified. Users can remove a local view, but this does not imply deletion from recipient or report evidence.
- Block prevents new sends both directions and new invitations. Existing conversation history remains accessible to each participant subject to account/data policy; the blocked party cannot see presence or initiate contact.

## 3. AI feedback consent model

Consent is purpose-specific and independent:
- `ai_text`: user permits their selected text to be sent to AI for private feedback.
- `ai_chat_shared`: user permits their authored message in a shared conversation to be processed for shared feedback.
- `speech_provider`: user permits audio/transcript to be processed by an external speech provider.
- `audio_storage`: user asks to retain a recording beyond transient processing.

Private feedback on a participant's own authored text is visible only to that participant. If the AI context includes another participant's message, that other participant must have active `ai_chat_shared` consent. Shared feedback requires consent from every participant whose message/context is included. If consent is absent or withdrawn, exclude that participant's content; if the task cannot be completed without it, refuse the AI request with a clear explanation.

AI request flow:
1. UI explains data category, purpose, provider category and retention.
2. Verify current consent and policy version server-side.
3. Minimize context to selected text and necessary surrounding messages.
4. Redact identifiers and unrelated personal data.
5. Call provider through adapter with timeout and bounded token/audio units.
6. Validate output schema and safety; store only permitted feedback.
7. Display source attribution and uncertainty; allow dismiss/report.
8. Record usage metadata without raw prompt content in analytics.

## 4. AI feedback schema

Structured output fields: `summary`, `corrections[]` (`original`, `suggested`, `category`, `explanation`, `confidence`), `natural_alternatives[]`, `practice_prompt`, `limitations`. The UI must not automatically replace a user's message. Low-confidence output is labeled and can be hidden.

Categories: grammar, word choice, naturalness, clarity, register, pronunciation observation. Do not label dialect or accent variation as an error without a task-specific intelligibility reason.

## 5. Connect speaking session

Session states: `created → invited → active → ended|cancelled|expired`. Each participant joins independently and sees mic permission status. Host may end; any participant may leave. Reconnect window default 90 seconds, configurable. A participant who disconnects is marked reconnecting; do not score silence as a wrong answer. Recording is OFF by default and requires separate consent from all participants. Session may operate without recording or AI.

## 6. Moderation and reporting

Report categories: harassment, threats, hate, sexual exploitation, impersonation, spam/scam, privacy violation, unsafe content, other. A report can include a user-selected message snapshot and optional explanation. The system MUST NOT copy every chat message into moderation logs.

Moderator workflow: `new → triaged → investigating → actioned|dismissed → closed`; appeal can reopen a consequential action. Actions: warning, temporary communication restriction, temporary suspension, permanent suspension (owner/admin approval for severe cases). Every action has policy code, reason, duration, evidence reference and reviewer.

Moderators only see assigned case evidence and minimum profile context. Evidence expires according to the approved retention schedule. Emergency escalation process and contact must be defined before social Alpha.

## 7. Anti-abuse and rate limits

Initial configurable defaults (tune from observed abuse): login 10 attempts/15 min/IP+account bucket; recovery 3/hour/account and 10/hour/IP; friend requests 30/day/account; user search 30/minute/account; chat sends 30/minute and 500/day/account; AI feedback 10/minute and daily budget cap; reports 10/day/account with abuse review. Rate-limit responses include `Retry-After` and never disclose other users' data.

## 8. AI provider controls

- Provider selection is an explicit deployment configuration, not hard-coded.
- No provider is enabled until data terms, retention, training-use policy, data region/transfer and pricing are reviewed.
- Per-user and global daily budgets; circuit breaker; concurrency cap; request timeout; output token cap; retry only safe transient errors.
- If budget or provider unavailable, AI is disabled gracefully; core learning/chat remain usable.
- No paid provider is mandatory. A provider may be disabled completely while the rest of the product functions.
