# yokbisainggris Project Constitution

Status: Working engineering constitution. It does not replace the approved PRD.
Any change to this constitution that changes product scope, architecture, security,
privacy, or release criteria requires owner approval.

## Product principles
- Build a multi-user foundation with restricted initial access and a path to a public platform.
- Protect user data through tenant isolation, least privilege, privacy by design, and explicit consent.
- Prefer modular, maintainable architecture over premature microservices.
- Keep MVP infrastructure and provider costs controlled.
- Preserve accessibility, reliability, performance, and maintainability.
- Treat the approved PRD as the product contract, not optional inspiration.

## Engineering principles
- Implement in domain milestones with traceable acceptance criteria.
- Review and test every database migration.
- Use synthetic data for development.
- Keep security controls server-side; frontend controls are not authorization.
- Do not ship incomplete or fake functionality as complete.
- Make trade-offs explicit and document approved decisions.

## Agent authority
Agents may inspect and modify project code within approved scope, create tests and docs,
and run safe local checks. Agents may not decide product policy, expose secrets, access
production data, deploy, incur costs, or perform irreversible actions without approval.
