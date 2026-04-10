# API contract (MVP)

All JSON responses use either:

- Success: `{ "ok": true, "data": ... }`
- Error: `{ "ok": false, "error": "message" }` with 4xx/5xx

Except **Vercel Blob `handleUpload`** responses, which follow `@vercel/blob` client protocol.

## Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Body: `{ email, password }`. Sets httpOnly session cookie. |
| POST | `/api/auth/logout` | Clears session cookie. |
| GET | `/api/auth/session` | Returns `{ email, role }` or 401. |
| GET | `/api/auth/check` | Public. `{ authenticated, signupEnabled }` for marketing CTAs (no cookie required). |
| POST | `/api/auth/signup` | Body: `{ email, password }` (password ≥ 8). Requires `SIGNUP_ENABLED=true`. Creates user, sets session cookie. Returns `{ email, role }`. 409 if email exists. |

## Patients (workspaces)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/patients` | Create `Patient` + default `ScanCase`, or return an existing row when `patientId` matches. Response: `{ patient, existing: boolean }`. **201** when created, **200** when reused (idempotent for uploads). |
| POST | `/api/patients/[id]/images` | Register blob URL after client upload. |
| POST | `/api/images/[id]/analyze` | Per-image analyze. Returns `{ image, screening }` (patient-level triage after recompute). |
| POST | `/api/patients/[id]/analyze-all` | Sequentially analyzes each image. |
| GET | `/api/patients/[id]/results` | All images serialized + `screening` aggregate fields. |

## Blob

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/blob/upload-token` | Authenticated. Body: Vercel `handleUpload` event JSON. Returns client token payload. |

Constraints: `image/png`, `image/jpeg`, max size from `MAX_UPLOAD_BYTES` (15MB).

## Cases

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/cases` | Create case + first image. Body: `patientRef`, `notes?`, `sourceType`, `blobUrl`, `originalMimeType`. |
| GET | `/api/cases` | Query: `q?`, `status?`. Lists recent cases with latest image/result preview. |
| GET | `/api/cases/[id]` | Case detail with images and latest result. |
| POST | `/api/cases/[id]/analyze` | **Node runtime.** Normalize image, run inference, store result. |
| GET | `/api/cases/[id]/result` | Latest inference row or `null`. |

## Health

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | `{ ok: true, service: "oralscreen-ai" }` |

## External inference (expected)

`ExternalHttpInferenceProvider` sends **multipart/form-data** with:

- `image` — JPEG bytes (`normalized.jpg`)
- `caseId` — string

Response **JSON** (validated with Zod):

```json
{
  "predictionLabel": "normal" | "suspicious" | "refer" | "insufficient_quality",
  "confidence": 0,
  "explanation": "string",
  "modelVersion": "string",
  "qualityScore": 0,
  "findings": ["string"]
}
```

`qualityScore` and `findings` are optional. Optional header: `Authorization: Bearer <INFERENCE_API_KEY>`.
