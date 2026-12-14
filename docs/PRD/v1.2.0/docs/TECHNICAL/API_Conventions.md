# API Conventions

- Version routes under `/api/v1`.
- Use nouns for resources and standard HTTP methods.
- Validate requests with explicit schemas.
- Return stable error codes and safe messages.
- Never expose stack traces, secrets or provider raw errors.
- Require authentication and explicit authorization for protected resources.
- Enforce object ownership on every request.
- Paginate collections and bound query sizes.
- Apply idempotency to reward/progress/sync operations.
- Use UTC timestamps in API payloads.
- Document rate limits and retry behavior.
- Add request IDs and structured redacted logs.
- Keep OpenAPI specification generated from the implementation and reviewed in CI.
