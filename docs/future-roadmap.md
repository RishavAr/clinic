# Future roadmap (post-MVP)

- **Auth**: Replace demo cookie JWT with a managed provider (Auth.js, Clerk, etc.) and multi-tenant clinic accounts.
- **Jobs**: Async inference queue (Vercel Queue, Inngest, or external worker) instead of synchronous analyze.
- **HIPAA / compliance**: BAA with vendors, encryption, retention policies, audit requirements beyond `AuditLog`.
- **RLS / tenancy**: Row-level security or `clinicId` on all PHI-adjacent tables when multi-clinic.
- **Model lifecycle**: Version pinning, canary endpoints, evaluation datasets, human-in-the-loop review UI.
- **Observability**: Structured logging, metrics, tracing; PII-safe error reporting.
- **Testing**: Contract tests against a recorded inference API; broader Playwright flows with isolated Blob + DB.
