# yokbisainggris — Final Engineering Specification v1.2.0

**Status:** Active implementation specification baseline
**Supersedes:** v1.1.0 as the active package; v1.1.0 remains the source audit baseline.
**Product decisions:** Confirmed decisions in `DECISION_LOG.md` remain binding and are not changed by this release.

## Package structure

- `docs/PRD/` — product vision, feature inventory, functional requirements, UX, roadmap, cost and risk.
- `docs/IMPLEMENTATION/` — implementation contracts, data model, API, learning, social/AI, competition, cats, offline, CMS, security, tests, deployment, plus v1.2.0 closure documents.
- `docs/PRODUCT/` — licensing, moderation, privacy notice draft and terms draft.
- `docs/TECHNICAL/` — API conventions, architecture decisions, migrations and threat model.
- `DECISION_LOG.md` — confirmed product decisions, implementation defaults and release approvals.
- `FEATURE_BACKLOG.md` — phased delivery backlog.
- `PACKAGE_MANIFEST.json` — file count, byte sizes and SHA-256 checksums.

## v1.2.0 additions

1. `16_Physical_Schema_Dictionary.md` — table-level schema dictionary, constraints, indexes and migration invariants.
2. `17_API_Endpoint_Contracts_Addendum.md` — offline sync, notifications, moderation, CMS/media and Connect endpoint families.
3. `18_Consent_and_Native_Mode_Interaction.md` — one-toggle Native Mode and consent behavior contract.
4. `19_Requirement_Acceptance_Catalogue.md` — requirement-to-test acceptance catalogue.
5. `20_Operational_State_Machines.md` — notification, sync, moderation, CMS, export, deletion, competition and job lifecycle.
6. `21_Implementation_Readiness_Checklist.md` — Phase 0 entry/exit criteria and implementation order.

## Normative precedence

1. Confirmed product decisions in `DECISION_LOG.md` and `01_Delivery_and_Decision_Baseline.md`.
2. Domain behavior in `02_Domain_Requirements.md`.
3. Implementation contracts in `docs/IMPLEMENTATION/`.
4. Product/technical supporting documents.
5. Backlog ordering is delivery planning, not permission to remove a requirement.

If two documents conflict, do not silently choose one: create a tracked specification defect, preserve confirmed product behavior, and resolve it through change control.

## Important release approvals

The specification supports local development with synthetic data. It does not fabricate owner approvals for minimum age, operator identity, legal review, hosting/vendor, AI/speech provider or final voice/art approval. The relevant release gates in `docs/PRD/20_Open_Decisions_and_Risks.md` remain mandatory before real-user data or external release.

## Implementation start

Use `docs/IMPLEMENTATION/21_Implementation_Readiness_Checklist.md` for Phase 0. Each implementation ticket must cite requirement IDs and acceptance test IDs. Do not start external-provider features until their release approvals and consent controls are in place.
