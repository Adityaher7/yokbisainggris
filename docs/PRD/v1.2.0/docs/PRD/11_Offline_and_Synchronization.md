# 11 — Offline and Synchronization

## Scope

MVP may support selected downloadable content packs and local completion where implementation effort is justified. Advanced cross-device offline synchronization is post-MVP.

## Offline availability matrix (proposed)

| Capability | Initial scope |
|---|---|
| Previously downloaded text lessons | Offline |
| Downloaded vocabulary/grammar packs | Offline |
| Downloaded reference audio | Offline if rights and storage permit |
| AI chat | Online only |
| Friends/chat/rooms | Online only |
| Competition/matchmaking | Online only |
| Progress from supported offline lessons | Queued locally |
| Account/profile changes | Online only |
| Export/deletion | Online request required |

## Sync model

- Every offline event has a client-generated unique event ID.
- Server accepts events idempotently.
- Pending XP is provisional until validated.
- Server is authoritative for rewards, ranking, and final progress.
- Client shows pending, syncing, synced, conflict, or failed state.
- Retries use bounded exponential backoff.
- A sync failure must not silently discard user work.
- Account switching clears or securely partitions cached private data.

## SRS conflict policy

Offline reviews are append-only events with the schedule version observed by the client. On sync, server deduplicates events and recalculates the schedule. If two devices review the same item, both valid events may be retained while the server computes a single next due date. Never overwrite a newer schedule using a stale client snapshot.

## Storage and integrity

Packs include version, manifest, checksum, locale, level, content rights metadata and size estimate. Users can remove packs. App must handle insufficient storage and partial downloads safely.

## Privacy

Local data must be scoped to the account and protected according to browser/platform capabilities. Do not promise strong encryption for browser storage unless actually implemented and tested. Clear sensitive cache on logout/account switch.
