import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getServerEnv } from "@/lib/env";
import { hashPassword } from "@/lib/password";
import { createSessionToken, setSessionCookie } from "@/lib/auth/session";
import { jsonError, jsonOk } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";
import { UserRole } from "@prisma/client";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  const env = getServerEnv();
  if (!env.SIGNUP_ENABLED) {
    return jsonError("Sign up is not enabled", 403);
  }

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const email = body.email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return jsonError("An account with this email already exists", 409);
  }

  const passwordHash = await hashPassword(body.password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: UserRole.STAFF,
    },
  });

  const token = await createSessionToken({ sub: user.id, email: user.email });
  await setSessionCookie(token);
  await writeAuditLog({
    actorEmail: user.email,
    action: "auth.signup",
    metadata: { userId: user.id },
  });

  return jsonOk({ email: user.email, role: user.role });
}
