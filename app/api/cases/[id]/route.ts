import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const row = await prisma.case.findUnique({
    where: { id },
    include: {
      images: { orderBy: { uploadedAt: "desc" } },
      results: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!row) {
    return jsonError("Not found", 404);
  }

  return jsonOk({ case: row });
}
