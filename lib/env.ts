import { z } from "zod";

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).optional(),
  DATABASE_URL: z.string().min(1),
  DEMO_ADMIN_EMAIL: z.string().email(),
  DEMO_ADMIN_PASSWORD: z.string().min(1),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  BLOB_READ_WRITE_TOKEN: z.string().min(1),
  APP_BASE_URL: z.string().url(),
  /** When true, unauthenticated users hitting protected routes are sent to /signup (with next=) instead of /login. */
  SIGNUP_ENABLED: z
    .string()
    .optional()
    .transform((s) => s === "true" || s === "1"),
  INFERENCE_API_URL: z.string().url().optional(),
  INFERENCE_API_KEY: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    throw new Error(`Invalid environment: ${JSON.stringify(msg)}`);
  }
  cached = parsed.data;
  return parsed.data;
}

export function resetEnvCacheForTests() {
  cached = null;
}
