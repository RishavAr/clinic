import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { createSessionToken, setSessionCookie } from "@/lib/auth/session";
import { jsonError, jsonOk } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
  if (!user || !verifyPassword(body.password, user.passwordHash)) {
    return jsonError("Invalid email or password", 401);
  }

  const token = await createSessionToken({ sub: user.id, email: user.email });
  await setSessionCookie(token);
  await writeAuditLog({
    actorEmail: user.email,
    action: "auth.login",
    metadata: { userId: user.id },
  });

  return jsonOk({ email: user.email, role: user.role });
}
