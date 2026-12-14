# 17 — Cost and Infrastructure Strategy

## Cost policy

Target Rp0 during local development where possible. Do not spend money without explicit approval. Free tiers have limits and can change; verify current provider terms and prices at selection time.

## Stage strategy

| Stage | Preferred approach | Cost caveat |
|---|---|---|
| Local development | Existing laptop, local frontend/API, open-source tooling | Electricity/device limits |
| Database development | Local PostgreSQL when needed; SQLite only for limited prototypes | Installation and maintenance time |
| Private Alpha | Compare reputable free tiers or low-cost managed services | Sleep limits, quotas, backup limitations, data region |
| Public production | Costed managed infrastructure or controlled self-hosting | Domain, compute, database, storage, email, monitoring |

## Cost categories

- Hosting/compute.
- Database.
- Object storage and bandwidth.
- Domain and DNS.
- Email delivery.
- AI inference.
- Speech recognition/TTS.
- Monitoring.
- Backups.
- Legal review and operational support.

## AI cost policy

AI features remain optional. Introduce provider budget limits, per-user fair-use controls, token limits and emergency kill switches. Do not make paid AI necessary for the basic learning path.

## Free-tier selection checklist

Verify:
- Current pricing and quota.
- Whether sleeping/cold starts occur.
- Data location and processing terms.
- Backup/export capability.
- Service-level commitments.
- Bandwidth/storage caps.
- Account suspension policy.
- Migration/export options.
- Security controls.

No provider is selected in this document because provider availability and terms must be verified at the time of deployment.
