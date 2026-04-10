import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id: caseId } = await ctx.params;

  const exists = await prisma.case.findUnique({ where: { id: caseId }, select: { id: true } });
  if (!exists) {
    return jsonError("Not found", 404);
  }

  const result = await prisma.inferenceResult.findFirst({
    where: { caseId },
    orderBy: { createdAt: "desc" },
  });

  if (!result) {
    return jsonOk({ result: null });
  }

  return jsonOk({ result });
}
