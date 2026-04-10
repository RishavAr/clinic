import { jwtVerify } from "jose/jwt/verify";

export type SessionPayload = {
  sub: string;
  email: string;
};

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    const sub = payload.sub;
    const email = payload.email;
    if (typeof sub !== "string" || typeof email !== "string") return null;
    return { sub, email };
  } catch {
    return null;
  }
}
