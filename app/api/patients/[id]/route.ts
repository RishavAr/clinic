import { NextRequest } from "next/server";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { getPatientDetailData } from "@/lib/data/patients";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const patient = await getPatientDetailData(id);
  if (!patient) {
    return jsonError("Not found", 404);
  }

  return jsonOk({ patient });
}
