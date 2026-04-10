# OralScreen AI

MVP monorepo for clinics to upload oral cavity images (PNG/JPEG), run **external** AI inference behind a provider abstraction, and review results in a clean dashboard. Built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, **Prisma**, **PostgreSQL**, **Vercel Blob**, and **Sharp** image normalization.

**Disclaimer (also in-app):** This tool is for screening support only and does not provide a diagnosis.

## Architecture (text)

```
Browser → Next.js UI + /api routes → PostgreSQL (Prisma)
              ↓ client upload token
         Vercel Blob (images)
              ↓ analyze (Node)
         Sharp normalize → InferenceProvider → External API or Mock
```

See [docs/architecture.md](docs/architecture.md) and [docs/api-contract.md](docs/api-contract.md).

## Animated UI (marketing + polish)

- **Framer Motion** drives section reveals, hovers, dashboard row stagger, case upload/drag states, confidence ring, and scan-line overlays. Root **`MotionConfig reducedMotion="user"`** in `components/app-providers.tsx` respects `prefers-reduced-motion`.
- **React Three Fiber** powers the **homepage hero only** (`components/scene/hero-scene.tsx`), loaded with **`next/dynamic` + `ssr: false`** via `components/marketing/hero-canvas-area.tsx`. If reduced motion is on, **`HeroFallbackVisual`** (CSS + motion cards) replaces WebGL.
- **Typography:** display headings use **Plus Jakarta Sans** (`--font-display`); body stays on Geist.
- **Assets:** add files under `public/assets/` as needed. See [docs/ui-assets.md](docs/ui-assets.md) for replacing the 3D scene, Lottie, or logo.

## Local setup

1. **Node 20+** and npm.

2. **PostgreSQL** — quick option:

   ```bash
   docker compose up -d
   ```

   Use `DATABASE_URL` from [.env.example](.env.example).

3. **Install**

   ```bash
   npm install
   ```

4. **Environment** — copy `.env.example` → `.env` and fill values (see below).

5. **Migrate**

   ```bash
   npx prisma migrate deploy
   # or during development:
   npm run db:migrate:dev
   ```

6. **Seed** (demo admin + sample cases)

   ```bash
   npm run db:seed
   ```

7. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000), sign in at `/login`, then use **Dashboard** (patient workspaces), **New patient** (`/patients/new`), or **Legacy cases** for the original single-image flow.

## Patient workflow (folders in DB + Blob prefixes)

Patients are **not** stored as OS folders. The app groups data with Prisma relations (`Patient` → `ScanCase` → `ScanImage` → `PredictionResult`) and uses **Blob pathnames** like:

`patients/{sanitizedPatientId}/{timestamp}-{random}-{filename}`

See [docs/patient-workflow.md](docs/patient-workflow.md) for routes, analyze-all behavior, and how this stays Vercel-compatible.

## Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `DEMO_ADMIN_EMAIL` | Yes | Demo admin email (seed + login) |
| `DEMO_ADMIN_PASSWORD` | Yes | Demo admin password (seed hashes this) |
| `SESSION_SECRET` | Yes | ≥ 32 chars; signs session cookie |
| `BLOB_READ_WRITE_TOKEN` | Yes | Vercel Blob read/write token |
| `APP_BASE_URL` | Yes | Public base URL, e.g. `http://localhost:3000` |
| `INFERENCE_API_URL` | No | If set, HTTP inference provider is used |
| `INFERENCE_API_KEY` | No | Optional `Authorization: Bearer` value |
| `SIGNUP_ENABLED` | No | Set to `true` or `1` to enable `/signup` and send unauthenticated users to sign up (with `next=`) instead of login only |

Copy [.env.example](.env.example) as a template.

## Mock vs external inference

- **Mock (default):** Leave `INFERENCE_API_URL` unset. The app uses `MockInferenceProvider` (deterministic demo output).
- **External:** Set `INFERENCE_API_URL` to your API. The server POSTs **multipart/form-data** with fields `image` (JPEG) and `caseId`. Optional bearer token via `INFERENCE_API_KEY`. Response JSON must match the schema in [docs/api-contract.md](docs/api-contract.md). Example response: [docs/examples/mock-inference-response.json](docs/examples/mock-inference-response.json).

The UI does **not** depend on which provider is active—only `lib/inference/factory.ts` chooses the implementation.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | `prisma generate` + production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` | Prettier write |
| `npm run test` | Vitest |
| `npm run test:e2e` | Playwright (install browsers once: `npx playwright install`) |
| `npm run db:migrate` | `prisma migrate deploy` |
| `npm run db:migrate:dev` | `prisma migrate dev` |
| `npm run db:seed` | Seed demo data |

## Deploying to Vercel

See [docs/deployment-vercel.md](docs/deployment-vercel.md). Summary:

1. Create Blob store + Postgres (e.g. Neon/Vercel Postgres).
2. Set all required env vars in the Vercel project.
3. Connect the Git repo; build command is already `prisma generate && next build` via `npm run build`.
4. Run `prisma migrate deploy` against production `DATABASE_URL` once per migration.
5. Optionally run `npm run db:seed` **once** from a trusted environment (avoid weak passwords in production).

## MVP limitations

- Demo admin from seed plus optional email/password sign-up when `SIGNUP_ENABLED=true` (cookie session).
- Synchronous analyze only (no job queue).
- Blob URL allowlist limited to `*.public.blob.vercel-storage.com` for server fetches.
- External inference contract is opinionated (multipart + JSON shape); adapt `ExternalHttpInferenceProvider` if your API differs.
- Seeded demo image URLs may not pass blob allowlist (by design); use real Blob uploads for end-to-end analyze.

## Next steps toward production

See [docs/future-roadmap.md](docs/future-roadmap.md).

## License

Private / your startup — adjust as needed.
