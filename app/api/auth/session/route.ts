import { prisma } from "@/lib/prisma";
import { getSessionFromCookies } from "@/lib/auth/session";
import { jsonOk, jsonError } from "@/lib/api-response";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return jsonError("Unauthorized", 401);
  }
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { email: true, role: true },
  });
  if (!user) {
    return jsonError("Unauthorized", 401);
  }
  return jsonOk({ email: user.email, role: user.role });
}
