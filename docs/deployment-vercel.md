# Deploying to Vercel

## Prerequisites

1. **Vercel** project linked to this repo (single Next.js app).
2. **PostgreSQL** database (Vercel Postgres, Neon, Supabase, etc.).
3. **Vercel Blob** store + `BLOB_READ_WRITE_TOKEN` (read/write).

## Environment variables

Set in the Vercel project (Production + Preview as needed):

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `DEMO_ADMIN_EMAIL` | Yes | Must match seeded admin if you use `db:seed` |
| `DEMO_ADMIN_PASSWORD` | Yes | Used by seed locally; production should use a strong password and re-hash via seed or migration |
| `SESSION_SECRET` | Yes | ≥ 32 random characters |
| `BLOB_READ_WRITE_TOKEN` | Yes | From Blob store |
| `APP_BASE_URL` | Yes | `https://your-deployment.vercel.app` (no trailing slash) |
| `INFERENCE_API_URL` | No | If set, external HTTP provider is used |
| `INFERENCE_API_KEY` | No | Bearer token for external API |

## Build

The `build` script runs `prisma generate && next build`. `postinstall` also runs `prisma generate` so Vercel has a Prisma client.

## Migrations

Run against your production database from CI or your machine:

```bash
DATABASE_URL="postgresql://..." npx prisma migrate deploy
```

Do not rely on a writable filesystem for uploads; all images use Blob.

## Node routes

`/api/cases/[id]/analyze` sets `export const runtime = "nodejs"` for Sharp and buffer handling.

## After first deploy

1. Apply migrations (`migrate deploy`).
2. Run seed once if you want demo data (from a trusted environment with production `DATABASE_URL` — be careful): `npm run db:seed`.
3. Log in at `/login` with demo credentials.
