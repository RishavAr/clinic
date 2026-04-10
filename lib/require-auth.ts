import { jsonError } from "@/lib/api-response";
import { getSessionFromCookies } from "@/lib/auth/session";
import type { SessionPayload } from "@/lib/auth/session";
import type { NextResponse } from "next/server";

export async function requireApiAuth(): Promise<
  { ok: true; session: SessionPayload } | { ok: false; response: NextResponse }
> {
  const session = await getSessionFromCookies();
  if (!session) {
    return { ok: false, response: jsonError("Unauthorized", 401) };
  }
  return { ok: true, session };
}
