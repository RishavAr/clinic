# OralScreen AI — Architecture

## Product flow (MVP)

### Primary: patient workspaces

1. Clinic user authenticates with email/password (demo admin from env + seeded `User` row).
2. User creates a **Patient** (required `patientId`, optional display name / notes) and uploads **one or many** images to **Vercel Blob** under `patients/{slug}/…` pathnames.
3. App persists **Patient** + **ScanCase** + **ScanImage** rows (blob URL + optional blob key); each image has `predictionStatus`.
4. User runs **Analyze** per image or **Analyze all** (sequential); the Node route downloads the blob, normalizes with Sharp, calls **InferenceProvider**, stores **PredictionResult** + raw JSON, updates status.
5. **Dashboard** lists patients with counts and latest prediction summary; **`/patients/[id]`** shows the full image grid and results.

See [patient-workflow.md](patient-workflow.md).

### Legacy: single-image cases

1. User creates a **Case** with `patientRef`, optional notes, and source type.
2. Single image upload → **Case** + **CaseImage**; analyze stores **InferenceResult** on the case.
3. Still available under **Dashboard → Legacy cases** (`/dashboard/legacy-cases`); APIs `/api/cases/*` unchanged.

## Text diagram

```
Browser (Next.js App Router)
  │  login / dashboard / cases
  ├─► Vercel Blob (direct client upload, token from API)
  └─► Next Route Handlers (/api/*)
         ├─► PostgreSQL (Prisma) — Patient, ScanCase, ScanImage, PredictionResult; Case, CaseImage, InferenceResult; AuditLog, User
         ├─► Sharp (normalize image, Node runtime)
         └─► InferenceProvider
                ├─ MockInferenceProvider (default when INFERENCE_API_URL unset)
                └─ ExternalHttpInferenceProvider (multipart POST to INFERENCE_API_URL)
```

## Layering

- **UI**: `app/` pages, `components/` (shadcn/ui + Tailwind).
- **API**: `app/api/**/route.ts` — Zod-validated JSON, cookie session checks, user-safe errors.
- **Domain**: `lib/inference/*`, `lib/image.ts`, `lib/data/cases.ts`.
- **Auth**: `lib/auth/session.ts` (cookie + JWT), `middleware.ts` (edge-safe `jose/jwt/verify`).
- **Persistence**: `prisma/schema.prisma`, `lib/prisma.ts` singleton.

## Runtime choices

- **Edge**: Middleware (JWT verify only, no Node APIs).
- **Node**: Image download + Sharp normalization + Prisma + external `fetch` with `FormData` for inference.

## Swapping inference

The UI never imports provider implementations. Only `lib/inference/factory.ts` selects `MockInferenceProvider` vs `ExternalHttpInferenceProvider` based on `INFERENCE_API_URL`. Add new providers by implementing `InferenceProvider` and extending the factory.
