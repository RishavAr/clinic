# Patient workspace workflow

## Concepts

- **Patient** — one row per clinic patient identifier (`patientId`, required string, unique). Optional `displayName` and `notes` are UI-only metadata.
- **ScanCase** — a screening session / workspace bucket created with each new patient. Holds many images.
- **ScanImage** — one uploaded image (Blob URL + optional `blobKey`). Tracks `predictionStatus` (`UPLOADED` → `PROCESSING` → `COMPLETED` / `FAILED`).
- **PredictionResult** — per-image inference output (label, confidence, optional raw score, threshold, explanation, recommendation, model version).

Legacy **`Case` / `CaseImage` / `InferenceResult`** models are unchanged; use **Dashboard → Legacy cases** (`/dashboard/legacy-cases`) for the original flow.

## Logical “folders” (not filesystem)

There are **no** patient directories on disk or on the server VM. Grouping is:

1. **Database** — foreign keys from images to `Patient` and `ScanCase`.
2. **Blob pathname prefix** — uploads use paths under `patients/{slug}/…` where `slug` is derived from the clinic `patientId` (non-alphanumeric collapsed to `_`). This mirrors a folder tree in object storage only.

## User flow

1. Landing **Start screening** → `/patients/new` (or login with `?next=/patients/new` if signed out).
2. Enter **Patient ID** (required), optional display name / notes, attach **multiple** PNG/JPEG files.
3. Submit creates the patient + default scan case, uploads each file to Blob under the prefix, registers rows via the API.
4. Redirect to **`/patients/[id]`** (internal patient record id).
5. **Analyze** per image or **Analyze all** (sequential MVP loop).

## API routes (all require session cookie / same auth as cases)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/patients` | Create patient + initial scan case |
| `GET` | `/api/patients` | List patients (query: `q`, `predictionStatus`, `createdAfter`, `createdBefore`) |
| `GET` | `/api/patients/[id]` | Patient detail with images + latest predictions |
| `POST` | `/api/patients/[id]/upload-token` | Returns `{ pathPrefix }` for client uploads (optional; client may build paths with shared slug helper) |
| `POST` | `/api/patients/[id]/images` | Register a Blob URL after client upload (validates hostname + path prefix) |
| `POST` | `/api/patients/[id]/analyze-all` | Run inference on every image sequentially |
| `POST` | `/api/images/[id]/analyze` | Analyze one `ScanImage` by id |
| `GET` | `/api/patients/[id]/results` | All images with full prediction history |

Existing case APIs (`/api/cases/*`) are unchanged.

## Analyze-all

`POST /api/patients/[id]/analyze-all` loads all `ScanImage` rows for the patient, then calls the same inference pipeline as single-image analyze **one after another** (simple, predictable load on external APIs). Response:

```json
{
  "ok": true,
  "data": {
    "summary": { "total": 3, "completed": 2, "failed": 1 }
  }
}
```

Each successful run appends a **new** `PredictionResult` and sets the image’s `predictionStatus` to `COMPLETED` (or `FAILED` on error).

## Dashboard

`/dashboard` lists patients with image counts, latest upload time, latest image prediction status, and latest label/confidence. Filters: search, prediction status, created date range. **Legacy cases** live at `/dashboard/legacy-cases`.

## Post-login redirect

Internal `next` query parameter after login is restricted to `/dashboard`, `/cases`, and `/patients` paths (see `lib/auth/safe-post-login-path.ts`).

## Inference wiring & logs

- Each **Analyze** on a patient image runs `lib/patients/analyze-scan-image.ts`: same **`createInferenceProviderFromEnv()`** as legacy cases (mock if `INFERENCE_API_URL` is unset, otherwise **`ExternalHttpInferenceProvider`** to your FastAPI service).
- **Analyze all** loops the same function sequentially for every `ScanImage`.
- **PredictionResult** rows are created per successful run (same fields as parsed inference JSON, including optional `rawScore` / `threshold` / `recommendation`).

**Server logs (stdout)** — search the Next.js terminal for:

| Message | Meaning |
|---------|---------|
| `patient_image_analyze_start` | About to call the provider for this `scanImageId`. |
| `patient_image_analyze_success` | Model returned; includes `predictionLabel`, `confidence`, `modelVersion`, `provider` (`mock` / `external`). |
| `patient_image_analyze_failed` | Error path; image status set to `FAILED`. |
| `patient_analyze_all_start` / `patient_analyze_all_complete` | Batch job boundaries. |

**UI:** Dashboard and patient detail show an **Inference mode** banner: amber for **mock**, green for **external** (no URL leaked).

**API:** `GET /api/inference/status` returns `{ mode, label }` for authenticated clients (optional polling).
