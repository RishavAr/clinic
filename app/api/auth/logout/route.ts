import { clearSessionCookie, getSessionFromCookies } from "@/lib/auth/session";
import { jsonOk } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";

export async function POST() {
  const session = await getSessionFromCookies();
  if (session) {
    await writeAuditLog({
      actorEmail: session.email,
      action: "auth.logout",
    });
  }
  await clearSessionCookie();
  return jsonOk({ done: true });
}
