# 08 — Competition Specification

## 1. Modes and release sequence

Initial releaseable modes:
1. **Practice Duel (async):** two friends answer the same fixed set independently within a configurable window. Lowest latency dependency; suitable first mode.
2. **Timed 1v1:** both participants answer a synchronized server-issued question sequence.
3. **Daily Challenge:** solo, same daily question pool per tier; leaderboard optional.

Team, survival and boss challenges remain in the approved feature inventory but are deferred until their own rules, content and anti-abuse tests are implemented. This is sequencing, not removal.

## 2. Eligibility and levels

CEFR tiers A1–C2 are separate queues/pools. Native-style Challenge is an independent optional category and cannot be represented as C2 or “native certification”. Users may select current recommended tier or a lower practice tier. Matchmaking must not force a higher level.

Question pools are tagged by skill, CEFR, objective, estimated time and item version. Server snapshots the question set at match creation; published content changes do not mutate an active match.

## 3. Scoring v1

- Correct answer: 100 base points.
- Incorrect/blank/expired: 0 points.
- No negative points.
- Optional difficulty weighting is disabled in v1 to keep scoring explainable; all questions within a match use equal points.
- Speed is used only as a tie-breaker after equal correct score, using server receipt timestamp; cap speed bonus at 0–10 points only if the mode explicitly enables it. Default timed 1v1 uses no speed bonus in score, only earliest completion as tie-break.
- Hint use, if enabled in a practice mode, reduces that question to 50 points and is displayed before use.
- Score is calculated server-side; client timer/score is display-only.

## 4. Match state machine

`waiting → ready → active → completed`; terminal alternatives `cancelled`, `expired`, `forfeit`, `voided`. State transitions are server-authoritative and timestamped.

- Match starts only when required participants are ready.
- Each question has server-issued ID and answer deadline.
- Answers after deadline are rejected as late, not silently scored.
- Duplicate answer request with same idempotency key returns original result.
- Conflicting second answer for same question is rejected.
- If a participant disconnects, match clock continues only for the configured reconnect grace. Default grace 90 seconds; after expiry, participant forfeits unless both participants were affected by a platform outage, in which case match is voided.
- A platform outage or server error cannot award a win to a player based on incomplete state.
- Equal score and equal completion timestamp results in a draw.
- Cancel before active state has no reward; completed match rewards are immutable ledger events.

## 5. Rewards and ranking

XP reward is fixed per mode and configuration version; no pay-to-win items or purchasable competitive advantage. Daily Challenge leaderboard is opt-in and uses display name. Ranking uses points, then tie-break by completion time, then shared rank if still equal. Do not expose email or account name.

Repeated matches, collusion, scripted requests and suspicious answer timing may be flagged. Automated flagging does not alone cause permanent suspension. Staff review and appeal process apply.

## 6. API and event requirements

Match events include `match_created`, `participant_joined`, `match_started`, `question_issued`, `answer_accepted`, `participant_disconnected`, `participant_reconnected`, `match_completed`, `match_voided`. Events are append-only. Realtime delivery is a hint; clients can fetch event cursor after reconnect.

## 7. Acceptance tests

- Correct answer scores exactly configured points once.
- Wrong/late/duplicate answer cannot increase score.
- Client-submitted score is ignored.
- Match cannot start with insufficient participants.
- Reconnect inside grace restores state; after grace triggers deterministic forfeit/void policy.
- Equal score follows documented tie rules.
- Non-opted-in user never appears on public leaderboard.
- Question set does not change after match begins.
- Reward ledger is immutable and idempotent.
