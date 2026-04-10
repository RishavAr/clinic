import { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/jwt-verify";
import { getServerEnv } from "@/lib/env";
import { jsonOk } from "@/lib/api-response";
import { SESSION_COOKIE_NAME } from "@/lib/constants";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;
  const env = getServerEnv();
  return jsonOk({
    authenticated: Boolean(session),
    signupEnabled: env.SIGNUP_ENABLED,
  });
}
